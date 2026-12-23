package com.namoragroup.service;

import com.namoragroup.exception.BusinessException;
import com.namoragroup.exception.ResourceNotFoundException;
import com.namoragroup.model.Tache;
import com.namoragroup.model.enums.PrioriteTache;
import com.namoragroup.model.enums.StatutTache;
import com.namoragroup.repository.TacheRepository;
import com.namoragroup.repository.UtilisateurRepository;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class TacheService {

    private final TacheRepository repository;
    private final UtilisateurRepository utilisateurs;
    private final AccesExploitationService acces;
    private final AuditService audit;

    public TacheService(TacheRepository repository, UtilisateurRepository utilisateurs,
                        AccesExploitationService acces, AuditService audit) {
        this.repository = repository;
        this.utilisateurs = utilisateurs;
        this.acces = acces;
        this.audit = audit;
    }

    /** Liste filtrable par état : A_FAIRE, EN_COURS, TERMINEE, EN_RETARD. */
    public List<Tache> lister(String etat, Long employeId) {
        String filtre = etat == null ? "" : etat.trim().toUpperCase();
        return repository.findAll(Sort.by(Sort.Direction.ASC, "dateLimite")).stream()
                .filter(t -> employeId == null || employeId.equals(t.getEmployeId()))
                .filter(t -> switch (filtre) {
                    case "A_FAIRE", "EN_ATTENTE" -> t.getStatut() == StatutTache.A_FAIRE;
                    case "EN_COURS" -> t.getStatut() == StatutTache.EN_COURS;
                    case "TERMINEE" -> t.getStatut() == StatutTache.TERMINEE;
                    case "EN_RETARD" -> t.isEnRetard();
                    default -> true;
                })
                .toList();
    }

    public Tache findById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Tâche introuvable."));
    }

    @Transactional
    public Tache creer(Tache req) {
        if (req.getTitre() == null || req.getTitre().isBlank()) throw new BusinessException("Le titre de la tâche est obligatoire.");
        if (req.getEmployeId() != null && !utilisateurs.existsById(req.getEmployeId())) {
            throw new BusinessException("Employé introuvable.");
        }
        validerDates(req);
        Tache t = new Tache();
        appliquer(t, req);
        if (t.getStatut() == null) t.setStatut(StatutTache.A_FAIRE);
        Tache saved = repository.save(t);
        audit.record("CREATION", "Tache", saved.getId(), saved.getTitre()
                + (saved.getEmployeId() == null ? "" : " — employé #" + saved.getEmployeId()));
        return saved;
    }

    @Transactional
    public Tache modifier(Long id, Tache req) {
        Tache t = findById(id);
        if (req.getEmployeId() != null && !utilisateurs.existsById(req.getEmployeId())) {
            throw new BusinessException("Employé introuvable.");
        }
        validerDates(req);
        appliquer(t, req);
        Tache saved = repository.save(t);
        audit.record("MODIFICATION", "Tache", id, saved.getTitre() + " (" + saved.getStatut() + ")");
        return saved;
    }

    @Transactional
    public Tache changerStatut(Long id, StatutTache statut, Integer avancement, String observations) {
        Tache t = findById(id);
        if (statut != null) t.setStatut(statut);
        if (avancement != null) {
            if (avancement < 0 || avancement > 100) throw new BusinessException("L'avancement doit être entre 0 et 100.");
            t.setAvancement(avancement);
        }
        if (observations != null) t.setObservations(observations);
        if (t.getStatut() == StatutTache.TERMINEE) {
            t.setAvancement(100);
            if (t.getDateValidation() == null) {
                t.setDateValidation(LocalDateTime.now());
                t.setValidePar(acces.acteur());
            }
        }
        Tache saved = repository.save(t);
        audit.record("MODIFICATION", "Tache", id, "Statut : " + saved.getStatut() + " — avancement " + saved.getAvancement() + "%");
        return saved;
    }

    /** Valide une tâche terminée. */
    @Transactional
    public Tache valider(Long id) {
        Tache t = findById(id);
        t.setStatut(StatutTache.TERMINEE);
        t.setAvancement(100);
        t.setValidePar(acces.acteur());
        t.setDateValidation(LocalDateTime.now());
        Tache saved = repository.save(t);
        audit.record("MODIFICATION", "Tache", id, "Tâche validée terminée");
        return saved;
    }

    @Transactional
    public void supprimer(Long id) {
        Tache t = findById(id);
        repository.delete(t);
        audit.record("SUPPRESSION", "Tache", id, t.getTitre());
    }

    private void validerDates(Tache req) {
        if (req.getDateDebut() != null && req.getDateLimite() != null && req.getDateLimite().isBefore(req.getDateDebut())) {
            throw new BusinessException("La date limite ne peut pas précéder la date de début.");
        }
        if (req.getDateLimite() == null && req.getDateDebut() != null) {
            req.setDateLimite(req.getDateDebut());
        }
    }

    private void appliquer(Tache t, Tache req) {
        if (req.getTitre() != null && !req.getTitre().isBlank()) t.setTitre(req.getTitre().trim());
        t.setDescription(req.getDescription());
        t.setEmployeId(req.getEmployeId());
        t.setDateDebut(req.getDateDebut() == null ? (t.getDateDebut() == null ? LocalDate.now() : t.getDateDebut()) : req.getDateDebut());
        if (req.getDateLimite() != null) t.setDateLimite(req.getDateLimite());
        if (req.getPriorite() != null) t.setPriorite(req.getPriorite());
        if (req.getStatut() != null) t.setStatut(req.getStatut());
        if (req.getAvancement() != null) {
            if (req.getAvancement() < 0 || req.getAvancement() > 100) {
                throw new BusinessException("L'avancement doit être entre 0 et 100.");
            }
            t.setAvancement(req.getAvancement());
        }
        t.setObservations(req.getObservations());
        if (t.getStatut() == StatutTache.TERMINEE && t.getAvancement() == null) t.setAvancement(100);
    }
}
