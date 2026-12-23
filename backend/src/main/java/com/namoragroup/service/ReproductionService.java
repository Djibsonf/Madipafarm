package com.namoragroup.service;

import com.namoragroup.exception.BusinessException;
import com.namoragroup.exception.ResourceNotFoundException;
import com.namoragroup.model.*;
import com.namoragroup.model.enums.ModeAcquisition;
import com.namoragroup.model.enums.Sexe;
import com.namoragroup.model.enums.StatutGestation;
import com.namoragroup.repository.*;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.*;

@Service
public class ReproductionService {

    private final AccouplementRepository accouplements;
    private final GestationRepository gestations;
    private final NaissanceRepository naissances;
    private final AnimalRepository animaux;
    private final AuditService audit;

    public ReproductionService(AccouplementRepository accouplements, GestationRepository gestations,
                               NaissanceRepository naissances, AnimalRepository animaux, AuditService audit) {
        this.accouplements = accouplements;
        this.gestations = gestations;
        this.naissances = naissances;
        this.animaux = animaux;
        this.audit = audit;
    }

    // ---------- Accouplements ----------

    public List<Accouplement> listerAccouplements() {
        return accouplements.findAll(Sort.by(Sort.Direction.DESC, "dateSaillie"));
    }

    @Transactional
    public Accouplement creerAccouplement(Accouplement req) {
        if (req.getMaleId() == null || req.getFemelleId() == null) {
            throw new BusinessException("Le mâle et la femelle reproducteurs sont obligatoires.");
        }
        if (req.getMaleId().equals(req.getFemelleId())) {
            throw new BusinessException("Le mâle et la femelle doivent être deux animaux différents.");
        }
        if (req.getDateSaillie() == null) throw new BusinessException("La date de saillie est obligatoire.");
        Animal male = animal(req.getMaleId());
        Animal femelle = animal(req.getFemelleId());
        if (male.getSexe() == Sexe.FEMELLE) throw new BusinessException("Le reproducteur mâle indiqué est une femelle.");
        if (femelle.getSexe() == Sexe.MALE) throw new BusinessException("La reproductrice indiquée est un mâle.");
        Accouplement a = new Accouplement();
        appliquerAccouplement(a, req);
        Accouplement saved = accouplements.save(a);
        audit.record("CREATION", "Accouplement", saved.getId(),
                male.getIdentifiant() + " x " + femelle.getIdentifiant() + " le " + saved.getDateSaillie());
        return saved;
    }

    @Transactional
    public Accouplement modifierAccouplement(Long id, Accouplement req) {
        Accouplement a = accouplements.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Accouplement introuvable."));
        if (req.getDateSaillie() == null) throw new BusinessException("La date de saillie est obligatoire.");
        appliquerAccouplement(a, req);
        Accouplement saved = accouplements.save(a);
        audit.record("MODIFICATION", "Accouplement", id, "Saillie du " + saved.getDateSaillie());
        return saved;
    }

    @Transactional
    public void supprimerAccouplement(Long id) {
        Accouplement a = accouplements.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Accouplement introuvable."));
        accouplements.delete(a);
        audit.record("SUPPRESSION", "Accouplement", id, "Saillie du " + a.getDateSaillie());
    }

    // ---------- Gestations ----------

    public List<Gestation> listerGestations(StatutGestation statut, boolean aVenir) {
        LocalDate limite = LocalDate.now().plusDays(30);
        return gestations.findAll(Sort.by(Sort.Direction.ASC, "dateMiseBasPrevue")).stream()
                .filter(g -> statut == null || g.getStatut() == statut)
                .filter(g -> !aVenir || (g.getStatut() == StatutGestation.EN_COURS
                        && g.getDateMiseBasPrevue() != null && !g.getDateMiseBasPrevue().isAfter(limite)))
                .toList();
    }

    @Transactional
    public Gestation creerGestation(Gestation req) {
        if (req.getFemelleId() == null) throw new BusinessException("La femelle concernée est obligatoire.");
        animal(req.getFemelleId());
        if (req.getDateDebut() == null) throw new BusinessException("La date de début de gestation est obligatoire.");
        Gestation g = new Gestation();
        appliquerGestation(g, req);
        if (g.getStatut() == null) g.setStatut(StatutGestation.EN_COURS);
        Gestation saved = gestations.save(g);
        audit.record("CREATION", "Gestation", saved.getId(),
                "Femelle #" + saved.getFemelleId() + " — mise bas prévue " + saved.getDateMiseBasPrevue());
        return saved;
    }

    @Transactional
    public Gestation modifierGestation(Long id, Gestation req) {
        Gestation g = gestations.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Gestation introuvable."));
        appliquerGestation(g, req);
        Gestation saved = gestations.save(g);
        audit.record("MODIFICATION", "Gestation", id, "Statut : " + saved.getStatut());
        return saved;
    }

    @Transactional
    public void supprimerGestation(Long id) {
        Gestation g = gestations.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Gestation introuvable."));
        gestations.delete(g);
        audit.record("SUPPRESSION", "Gestation", id, "Femelle #" + g.getFemelleId());
    }

    // ---------- Naissances ----------

    public List<Naissance> listerNaissances(LocalDate debut, LocalDate fin) {
        return naissances.findAll(Sort.by(Sort.Direction.DESC, "dateNaissance")).stream()
                .filter(n -> debut == null || !n.getDateNaissance().isBefore(debut))
                .filter(n -> fin == null || !n.getDateNaissance().isAfter(fin))
                .toList();
    }

    @Transactional
    public Naissance creerNaissance(Naissance req) {
        if (req.getDateNaissance() == null) throw new BusinessException("La date de naissance est obligatoire.");
        if (req.getEspece() == null) throw new BusinessException("L'espèce du nouveau-né est obligatoire.");
        if (req.getMereId() != null) animal(req.getMereId());
        if (req.getPereId() != null) animal(req.getPereId());

        Naissance n = new Naissance();
        n.setDateNaissance(req.getDateNaissance());
        n.setEspece(req.getEspece());
        n.setSexe(req.getSexe());
        n.setMereId(req.getMereId());
        n.setPereId(req.getPereId());
        n.setPoidsNaissance(req.getPoidsNaissance());
        n.setEtatSante(req.getEtatSante());
        n.setObservations(req.getObservations());
        Naissance saved = naissances.save(n);

        // Création automatique de l'animal nouveau-né et mise à jour de la gestation
        Animal petit = new Animal();
        petit.setIdentifiant("N-" + saved.getId());
        petit.setEspece(saved.getEspece());
        petit.setSexe(saved.getSexe());
        petit.setDateNaissance(saved.getDateNaissance());
        petit.setPoids(saved.getPoidsNaissance());
        petit.setMereId(saved.getMereId());
        petit.setPereId(saved.getPereId());
        petit.setModeAcquisition(ModeAcquisition.NAISSANCE);
        petit.setOrigine("Naissance à la ferme");
        petit.setObservations(saved.getObservations());
        Animal petitSaved = animaux.save(petit);
        saved.setAnimalId(petitSaved.getId());
        naissances.save(saved);

        int gestationsMaj = 0;
        if (saved.getMereId() != null) {
            for (Gestation g : gestations.findByFemelleIdOrderByDateDebutDesc(saved.getMereId())) {
                if (g.getStatut() == StatutGestation.EN_COURS) {
                    g.setStatut(StatutGestation.TERMINEE);
                    g.setDateMiseBasReelle(saved.getDateNaissance());
                    gestations.save(g);
                    gestationsMaj++;
                    break;
                }
            }
        }
        audit.record("CREATION", "Naissance", saved.getId(),
                saved.getEspece() + " le " + saved.getDateNaissance()
                        + (saved.getMereId() == null ? "" : " — mère #" + saved.getMereId())
                        + " — animal " + petitSaved.getIdentifiant()
                        + (gestationsMaj > 0 ? " (gestation clôturée)" : ""));
        return saved;
    }

    @Transactional
    public Naissance modifierNaissance(Long id, Naissance req) {
        Naissance n = naissances.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Naissance introuvable."));
        if (req.getDateNaissance() == null) throw new BusinessException("La date de naissance est obligatoire.");
        if (req.getEspece() == null) throw new BusinessException("L'espèce du nouveau-né est obligatoire.");
        n.setDateNaissance(req.getDateNaissance());
        n.setEspece(req.getEspece());
        n.setSexe(req.getSexe());
        n.setMereId(req.getMereId());
        n.setPereId(req.getPereId());
        n.setPoidsNaissance(req.getPoidsNaissance());
        n.setEtatSante(req.getEtatSante());
        n.setObservations(req.getObservations());
        Naissance saved = naissances.save(n);
        audit.record("MODIFICATION", "Naissance", id, saved.getEspece() + " du " + saved.getDateNaissance());
        return saved;
    }

    @Transactional
    public void supprimerNaissance(Long id) {
        Naissance n = naissances.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Naissance introuvable."));
        naissances.delete(n);
        audit.record("SUPPRESSION", "Naissance", id, n.getEspece() + " du " + n.getDateNaissance());
    }

    /** Historique reproductif d'un animal (mâle ou femelle). */
    public Map<String, Object> historiqueAnimal(Long animalId) {
        Animal a = animal(animalId);
        Map<String, Object> out = new LinkedHashMap<>();
        out.put("animal", a);
        out.put("accouplements", accouplements.findByMaleIdOrFemelleIdOrderByDateSaillieDesc(animalId, animalId));
        out.put("gestations", gestations.findByFemelleIdOrderByDateDebutDesc(animalId));
        out.put("naissances", naissances.findAll().stream()
                .filter(n -> animalId.equals(n.getMereId()) || animalId.equals(n.getPereId())).toList());
        return out;
    }

    private Animal animal(Long id) {
        return animaux.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Animal introuvable (" + id + ")."));
    }

    private void appliquerAccouplement(Accouplement a, Accouplement req) {
        a.setMaleId(req.getMaleId());
        a.setFemelleId(req.getFemelleId());
        a.setDateSaillie(req.getDateSaillie());
        a.setDifficultes(req.getDifficultes());
        a.setObservations(req.getObservations());
    }

    private void appliquerGestation(Gestation g, Gestation req) {
        if (req.getFemelleId() != null) g.setFemelleId(req.getFemelleId());
        if (req.getMaleId() != null) g.setMaleId(req.getMaleId());
        if (req.getAccouplementId() != null) g.setAccouplementId(req.getAccouplementId());
        if (req.getDateDebut() != null) g.setDateDebut(req.getDateDebut());
        g.setDateMiseBasPrevue(req.getDateMiseBasPrevue());
        g.setDateMiseBasReelle(req.getDateMiseBasReelle());
        if (req.getStatut() != null) g.setStatut(req.getStatut());
        g.setDifficultes(req.getDifficultes());
        g.setObservations(req.getObservations());
    }
}
