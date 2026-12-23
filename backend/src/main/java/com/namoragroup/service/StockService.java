package com.namoragroup.service;

import com.namoragroup.exception.BusinessException;
import com.namoragroup.exception.ResourceNotFoundException;
import com.namoragroup.model.ArticleStock;
import com.namoragroup.model.MouvementStock;
import com.namoragroup.model.enums.CategorieStock;
import com.namoragroup.model.enums.TypeMouvementStock;
import com.namoragroup.repository.ArticleStockRepository;
import com.namoragroup.repository.MouvementStockRepository;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Service
public class StockService {

    private final ArticleStockRepository articles;
    private final MouvementStockRepository mouvements;
    private final AuditService audit;

    public StockService(ArticleStockRepository articles, MouvementStockRepository mouvements, AuditService audit) {
        this.articles = articles;
        this.mouvements = mouvements;
        this.audit = audit;
    }

    public List<ArticleStock> lister(CategorieStock categorie, String recherche) {
        String q = recherche == null ? "" : recherche.trim().toLowerCase();
        return articles.findAll(Sort.by(Sort.Direction.ASC, "nom")).stream()
                .filter(a -> categorie == null || a.getCategorie() == categorie)
                .filter(a -> q.isEmpty() || (a.getNom() != null && a.getNom().toLowerCase().contains(q)))
                .toList();
    }

    public ArticleStock findById(Long id) {
        return articles.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Article de stock introuvable."));
    }

    @Transactional
    public ArticleStock creer(ArticleStock req) {
        if (req.getNom() == null || req.getNom().isBlank()) throw new BusinessException("Le nom de l'article est obligatoire.");
        if (req.getCategorie() == null) throw new BusinessException("La catégorie de stock est obligatoire.");
        if (req.getQuantite() != null && req.getQuantite().signum() < 0) {
            throw new BusinessException("La quantité ne peut pas être négative.");
        }
        if (req.getSeuilAlerte() != null && req.getSeuilAlerte().signum() < 0) {
            throw new BusinessException("Le seuil d'alerte ne peut pas être négatif.");
        }
        ArticleStock a = new ArticleStock();
        appliquer(a, req);
        ArticleStock saved = articles.save(a);
        audit.record("CREATION", "ArticleStock", saved.getId(),
                saved.getNom() + " — " + saved.getQuantite() + " " + (saved.getUnite() == null ? "" : saved.getUnite()));
        return saved;
    }

    @Transactional
    public ArticleStock modifier(Long id, ArticleStock req) {
        ArticleStock a = findById(id);
        appliquer(a, req);
        ArticleStock saved = articles.save(a);
        audit.record("MODIFICATION", "ArticleStock", id, saved.getNom() + " — quantité " + saved.getQuantite());
        return saved;
    }

    @Transactional
    public void supprimer(Long id) {
        ArticleStock a = findById(id);
        articles.delete(a);
        audit.record("SUPPRESSION", "ArticleStock", id, a.getNom());
    }

    public List<MouvementStock> listerMouvements(Long articleId) {
        if (articleId == null) return mouvements.findAll(Sort.by(Sort.Direction.DESC, "dateMouvement"));
        return mouvements.findByArticleIdOrderByDateMouvementDesc(articleId);
    }

    /** Enregistre une entrée ou une sortie et met à jour le stock disponible. */
    @Transactional
    public MouvementStock creerMouvement(MouvementStock req) {
        if (req.getArticleId() == null) throw new BusinessException("L'article est obligatoire.");
        if (req.getType() == null) throw new BusinessException("Le type de mouvement est obligatoire.");
        if (req.getQuantite() == null || req.getQuantite().signum() <= 0) {
            throw new BusinessException("La quantité du mouvement doit être strictement positive.");
        }
        ArticleStock article = findById(req.getArticleId());
        BigDecimal stock = article.getQuantite() == null ? BigDecimal.ZERO : article.getQuantite();
        if (req.getType() == TypeMouvementStock.SORTIE) {
            if (stock.compareTo(req.getQuantite()) < 0) {
                throw new BusinessException("Stock insuffisant pour « " + article.getNom() + " » : "
                        + stock + " " + (article.getUnite() == null ? "" : article.getUnite()) + " disponible(s).");
            }
            article.setQuantite(stock.subtract(req.getQuantite()));
        } else {
            article.setQuantite(stock.add(req.getQuantite()));
        }
        articles.save(article);

        MouvementStock m = new MouvementStock();
        m.setArticleId(req.getArticleId());
        m.setType(req.getType());
        m.setQuantite(req.getQuantite());
        m.setDateMouvement(req.getDateMouvement() == null ? LocalDate.now() : req.getDateMouvement());
        m.setFournisseurId(req.getFournisseurId());
        m.setMotif(req.getMotif());
        m.setObservations(req.getObservations());
        MouvementStock saved = mouvements.save(m);
        audit.record("CREATION", "MouvementStock", saved.getId(),
                saved.getType() + " — " + article.getNom() + " : " + saved.getQuantite()
                        + " (nouveau stock " + article.getQuantite() + ")");
        return saved;
    }

    @Transactional
    public void supprimerMouvement(Long id) {
        MouvementStock m = mouvements.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Mouvement de stock introuvable."));
        ArticleStock article = findById(m.getArticleId());
        BigDecimal stock = article.getQuantite() == null ? BigDecimal.ZERO : article.getQuantite();
        if (m.getType() == TypeMouvementStock.ENTREE) {
            if (stock.compareTo(m.getQuantite()) < 0) {
                throw new BusinessException("Impossible d'annuler cette entrée : le stock a déjà été consommé.");
            }
            article.setQuantite(stock.subtract(m.getQuantite()));
        } else {
            article.setQuantite(stock.add(m.getQuantite()));
        }
        articles.save(article);
        mouvements.delete(m);
        audit.record("SUPPRESSION", "MouvementStock", id, m.getType() + " annulé — " + m.getQuantite());
    }

    private void appliquer(ArticleStock a, ArticleStock req) {
        if (req.getNom() != null && !req.getNom().isBlank()) a.setNom(req.getNom().trim());
        if (req.getCategorie() != null) a.setCategorie(req.getCategorie());
        if (req.getUnite() != null) a.setUnite(req.getUnite());
        if (req.getQuantite() != null) a.setQuantite(req.getQuantite());
        if (req.getSeuilAlerte() != null) a.setSeuilAlerte(req.getSeuilAlerte());
        a.setDatePeremption(req.getDatePeremption());
        a.setFournisseurId(req.getFournisseurId());
        a.setObservations(req.getObservations());
    }
}
