package com.namoragroup.config;

import com.namoragroup.model.Activite;
import com.namoragroup.model.Actualite;
import com.namoragroup.model.Formation;
import com.namoragroup.model.PageContenu;
import com.namoragroup.model.Parametres;
import com.namoragroup.model.PhotoGalerie;
import com.namoragroup.model.Produit;
import com.namoragroup.model.Temoignage;
import com.namoragroup.model.Utilisateur;
import com.namoragroup.model.enums.CategorieGalerie;
import com.namoragroup.model.enums.EtatPublication;
import com.namoragroup.model.enums.RoleName;
import com.namoragroup.model.enums.StatutFormation;
import com.namoragroup.repository.*;
import com.namoragroup.service.UtilisateurService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

/** Alimente initialement la base avec les contenus et le compte admin de la vitrine Madipafarm. */
@Component
@ConditionalOnProperty(name = "app.seed.enabled", havingValue = "true", matchIfMissing = true)
public class DataInitializer implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(DataInitializer.class);

    private static final String ADMIN_EMAIL = "admin@madipafarm.sn";
    private static final String ADMIN_PASSWORD = "madipa";

    private final ParametresRepository parametres;
    private final PageContenuRepository pages;
    private final ActiviteRepository activites;
    private final ProduitRepository produits;
    private final FormationRepository formations;
    private final PhotoGalerieRepository photos;
    private final ActualiteRepository actualites;
    private final TemoignageRepository temoignages;
    private final UtilisateurService utilisateurs;
    private final UtilisateurRepository utilisateursRepo;
    private final PasswordEncoder encoder;

    public DataInitializer(ParametresRepository parametres, PageContenuRepository pages,
                           ActiviteRepository activites, ProduitRepository produits,
                           FormationRepository formations, PhotoGalerieRepository photos,
                           ActualiteRepository actualites, TemoignageRepository temoignages,
                           UtilisateurService utilisateurs, UtilisateurRepository utilisateursRepo,
                           PasswordEncoder encoder) {
        this.parametres = parametres;
        this.pages = pages;
        this.activites = activites;
        this.produits = produits;
        this.formations = formations;
        this.photos = photos;
        this.actualites = actualites;
        this.temoignages = temoignages;
        this.utilisateurs = utilisateurs;
        this.utilisateursRepo = utilisateursRepo;
        this.encoder = encoder;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        try {
            initialiser();
            log.info("Initialisation des données Madipafarm terminée.");
        } catch (Exception ex) {
            log.warn("Initialisation des données ignorée : {}", ex.getMessage());
        }
    }

    private void initialiser() {
        if (parametres.count() == 0) parametres.save(new Parametres());
        seedAdmin();
        seedPages();
        seedActivites();
        seedProduits();
        seedFormations();
        seedPhotos();
        seedActualites();
        seedTemoignages();
    }

    /** Crée le premier compte administrateur, ou met à jour ses informations s'il existe déjà. */
    private void seedAdmin() {
        Utilisateur u = utilisateursRepo.findByEmailIgnoreCase(ADMIN_EMAIL).orElse(null);
        if (u == null) {
            utilisateurs.creer("Farm", "Madipa", ADMIN_EMAIL, "+221788642332",
                    ADMIN_PASSWORD, RoleName.ADMINISTRATEUR);
            return;
        }
        u.setNom("Farm");
        u.setPrenom("Madipa");
        u.setPasswordHash(encoder.encode(ADMIN_PASSWORD));
        u.setRole(RoleName.ADMINISTRATEUR);
        u.setActif(true);
        if (u.getTelephone() == null || u.getTelephone().isBlank()) u.setTelephone("+221788642332");
        utilisateursRepo.save(u);
    }

    private void seedPages() {
        if (pages.count() > 0) return;
        pages.save(page("accueil", "L’élevage de demain commence aujourd’hui.",
                "Une ferme intégrée au service de l’agriculture et de l’élevage."));
        pages.save(page("apropos", "À propos de Madipafarm",
                "Une ferme intégrée qui associe production animale, agriculture, pisciculture, transmission des savoir-faire et engagement social."));
        pages.save(page("contact", "Nous contacter", "Coordonnées, localisation et formulaire de contact de Madipafarm."));
    }

    private PageContenu page(String cle, String titre, String sousTitre) {
        PageContenu p = new PageContenu();
        p.setCle(cle);
        p.setTitre(titre);
        p.setSousTitre(sousTitre);
        p.setStatut(EtatPublication.PUBLIE);
        return p;
    }

    private void seedActivites() {
        if (activites.count() > 0) return;
        String[][] data = {
                {"bovins", "Élevage bovin", "Élevage et embouche bovine.", "/photos/activite-bovins.webp"},
                {"ovins-caprins", "Élevage ovin et caprin", "Conduite de troupeaux de moutons et de chèvres.", "/photos/activite-ovins-caprins.webp"},
                {"aviculture", "Aviculture", "Production avicole de la ferme.", "/photos/activite-aviculture.webp"},
                {"agriculture", "Agriculture et horticulture", "Cultures horticoles et fruitières.", "/photos/activite-agriculture.webp"},
                {"pisciculture", "Pisciculture", "Élevage en bassins piscicoles.", "/photos/activite-pisciculture.webp"},
        };
        for (int i = 0; i < data.length; i++) {
            Activite a = new Activite();
            a.setSlug(data[i][0]);
            a.setTitre(data[i][1]);
            a.setDescriptionCourte(data[i][2]);
            a.setDescriptionDetaillee(data[i][2] + " Activité intégrée aux cycles de production de Madipafarm.");
            a.setImageUrl(data[i][3]);
            a.setStatut(EtatPublication.PUBLIE);
            a.setOrdreAffichage(i);
            activites.save(a);
        }
    }

    private void seedProduits() {
        if (produits.count() > 0) return;
        String[][] data = {
                {"Lait et produits laitiers", "Lait et produits laitiers", "Lait et produits laitiers", "/photos/activite-bovins.webp"},
                {"Bovins et viande", "Bovins et viande", "Viandes et élevage", "/photos/activite-bovins.webp"},
                {"Moutons et chèvres", "Moutons et chèvres", "Viandes et élevage", "/photos/activite-ovins-caprins.webp"},
                {"Volailles et œufs", "Volailles et œufs", "Volailles et œufs", "/photos/activite-aviculture.webp"},
                {"Produits agricoles et fruitiers", "Produits agricoles et fruitiers", "Agriculture", "/photos/activite-agriculture.webp"},
                {"Produits piscicoles", "Produits piscicoles", "Pisciculture", "/photos/activite-pisciculture.webp"},
        };
        for (int i = 0; i < data.length; i++) {
            Produit p = new Produit();
            p.setNom(data[i][0]);
            p.setDescription("Production issue des activités de Madipafarm. Disponibilités et modalités confirmées avec la ferme.");
            p.setCategorie(data[i][2]);
            p.setImages(List.of(data[i][3]));
            p.setStatut(EtatPublication.PUBLIE);
            p.setDisponible(true);
            p.setOrdreAffichage(i);
            produits.save(p);
        }
    }

    private void seedFormations() {
        if (formations.count() > 0) return;
        String[][] data = {
                {"Embouche bovine", "Comprendre les bases de l’embouche, le choix des animaux, l’alimentation et la commercialisation.", "/photos/formations.webp", "20"},
                {"Conduite d’un élevage laitier", "Alimentation, hygiène, traite et organisation de la production laitière.", "/photos/vie-1.webp", "15"},
                {"Embouche ovine et caprine", "Élevage des moutons et chèvres, alimentation, entretien et vente.", "/photos/vie-3.webp", "20"},
                {"Pisciculture", "Bassins piscicoles, qualité de l’eau, alimentation et cycle de production.", "/photos/activite-pisciculture.webp", "15"},
                {"Agriculture et horticulture", "Préparation des parcelles, cultures et suivi des plants.", "/photos/activite-agriculture.webp", "20"},
                {"Gestion d’une ferme intégrée", "Articuler plusieurs filières et organiser un projet agricole viable.", "/photos/vie-2.webp", "15"},
        };
        for (int i = 0; i < data.length; i++) {
            Formation f = new Formation();
            f.setTitre(data[i][0]);
            f.setDescription(data[i][1]);
            f.setImageCouverture(data[i][2]);
            f.setPlacesMax(Integer.parseInt(data[i][3]));
            f.setDuree("À définir avec l’équipe");
            f.setLieu("Madipafarm, Thiès");
            f.setStatut(StatutFormation.PUBLIE);
            formations.save(f);
        }
    }

    private void seedPhotos() {
        if (photos.count() > 0) return;
        Object[][] data = {
                {"/photos/vie-1.webp", "Suivi du troupeau", CategorieGalerie.ELEVAGE},
                {"/photos/vie-2.webp", "Travaux à la ferme", CategorieGalerie.INSTALLATIONS},
                {"/photos/vie-3.webp", "Vie du troupeau", CategorieGalerie.ELEVAGE},
                {"/photos/vie-4.webp", "Moment de formation", CategorieGalerie.EVENEMENTS},
                {"/photos/vie-5.webp", "Activité sur le terrain", CategorieGalerie.FORMATIONS},
                {"/photos/activite-agriculture.webp", "Cultures horticoles", CategorieGalerie.AGRICULTURE},
                {"/photos/activite-aviculture.webp", "Élevage de volailles", CategorieGalerie.AVICULTURE},
                {"/photos/activite-pisciculture.webp", "Bassin piscicole", CategorieGalerie.PISCICULTURE},
                {"/photos/presentation.webp", "La fondatrice et le troupeau", CategorieGalerie.ELEVAGE},
        };
        for (int i = 0; i < data.length; i++) {
            PhotoGalerie p = new PhotoGalerie();
            p.setUrl((String) data[i][0]);
            p.setMiniatureUrl((String) data[i][0]);
            p.setTitre((String) data[i][1]);
            p.setCategorie((CategorieGalerie) data[i][2]);
            p.setOrdreAffichage(i);
            p.setStatut(EtatPublication.PUBLIE);
            photos.save(p);
        }
    }

    private void seedActualites() {
        if (actualites.count() > 0) return;
        Object[][] data = {
                {"Journée de formation à la ferme intégrée", "Partage de pratiques entre éleveurs, agriculteurs et porteurs de projets.", "Formation", "/photos/formations.webp", LocalDate.of(2026, 11, 18)},
                {"« Un Daara, une ferme » : transmettre les métiers agricoles", "Familiariser des jeunes avec les techniques modernes d’agriculture et d’élevage.", "Engagement", "/photos/vie-4.webp", LocalDate.of(2026, 10, 5)},
                {"Nouvelle saison de production horticole", "Les parcelles entrent dans un nouveau cycle de cultures maraîchères et fruitières.", "Actualité", "/photos/activite-agriculture.webp", LocalDate.of(2026, 9, 12)},
        };
        for (Object[] d : data) {
            Actualite a = new Actualite();
            a.setTitre((String) d[0]);
            a.setDescription((String) d[1]);
            a.setCategorie((String) d[2]);
            a.setImageUrl((String) d[3]);
            a.setDatePublication((LocalDate) d[4]);
            a.setStatut(EtatPublication.PUBLIE);
            actualites.save(a);
        }
    }

    private void seedTemoignages() {
        if (temoignages.count() > 0) return;
        String[][] data = {
                {"Awa D.", "Participante à une formation", "Une formation concrète, directement sur le terrain, qui m’a permis de mieux organiser mon projet d’élevage."},
                {"Mamadou F.", "Client", "Échange très clair sur les disponibilités et les modalités de retrait. Je recommande Madipafarm."},
        };
        for (int i = 0; i < data.length; i++) {
            Temoignage t = new Temoignage();
            t.setNom(data[i][0]);
            t.setRole(data[i][1]);
            t.setTexte(data[i][2]);
            t.setStatut(EtatPublication.PUBLIE);
            t.setOrdreAffichage(i);
            temoignages.save(t);
        }
    }
}
