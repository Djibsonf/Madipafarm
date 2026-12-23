package com.namoragroup.service;

import com.namoragroup.exception.ResourceNotFoundException;
import com.namoragroup.model.Tache;
import com.namoragroup.model.Utilisateur;
import com.namoragroup.model.enums.RoleName;
import com.namoragroup.repository.TacheRepository;
import com.namoragroup.repository.UtilisateurRepository;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * Consultation des employés affectés à l'exploitation.
 * La création des comptes et la gestion des rôles restent réservées à l'administrateur.
 */
@Service
public class EmployeService {

    private final UtilisateurRepository utilisateurs;
    private final TacheRepository taches;
    private final AuditService audit;

    public EmployeService(UtilisateurRepository utilisateurs, TacheRepository taches, AuditService audit) {
        this.utilisateurs = utilisateurs;
        this.taches = taches;
        this.audit = audit;
    }

    /** Employés = utilisateurs actifs de rôle RESPONSABLE (hors clients et administrateurs). */
    public List<Utilisateur> lister() {
        return utilisateurs.findAll(Sort.by(Sort.Direction.ASC, "nom")).stream()
                .filter(u -> u.getRole() == RoleName.RESPONSABLE && u.isActif())
                .toList();
    }

    public Utilisateur findById(Long id) {
        Utilisateur u = utilisateurs.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Employé introuvable."));
        if (u.getRole() != RoleName.RESPONSABLE) {
            throw new ResourceNotFoundException("Employé introuvable.");
        }
        return u;
    }

    /** Historique des tâches réalisées par un employé. */
    public Map<String, Object> historique(Long id) {
        Utilisateur u = findById(id);
        Map<String, Object> out = new LinkedHashMap<>();
        out.put("employe", resume(u));
        out.put("taches", taches.findByEmployeIdOrderByDateLimiteDesc(id));
        return out;
    }

    /** Observations ajoutées sur une tâche (intervention). */
    @Transactional
    public Tache ajouterObservation(Long tacheId, String observation) {
        Tache t = taches.findById(tacheId)
                .orElseThrow(() -> new ResourceNotFoundException("Tâche introuvable."));
        if (observation == null || observation.isBlank()) {
            throw new com.namoragroup.exception.BusinessException("L'observation est obligatoire.");
        }
        String existant = t.getObservations() == null ? "" : t.getObservations();
        t.setObservations(existant.isBlank() ? observation.trim() : existant + "\n" + observation.trim());
        Tache saved = taches.save(t);
        audit.record("MODIFICATION", "Tache", tacheId, "Observation ajoutée");
        return saved;
    }

    /** Fiche employé sans données sensibles. */
    public Map<String, Object> resume(Utilisateur u) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", u.getId());
        m.put("nom", u.getNom());
        m.put("prenom", u.getPrenom() == null ? "" : u.getPrenom());
        m.put("email", u.getEmail());
        m.put("telephone", u.getTelephone() == null ? "" : u.getTelephone());
        m.put("role", u.getRole());
        m.put("fonction", u.getFonction() == null ? "" : u.getFonction());
        m.put("affectation", u.getAffectation() == null ? "" : u.getAffectation());
        m.put("actif", u.isActif());
        List<Tache> sesTaches = taches.findByEmployeIdOrderByDateLimiteDesc(u.getId());
        m.put("tachesTotal", sesTaches.size());
        m.put("tachesTerminees", sesTaches.stream().filter(t -> t.getStatut() == com.namoragroup.model.enums.StatutTache.TERMINEE).count());
        m.put("tachesEnRetard", sesTaches.stream().filter(Tache::isEnRetard).count());
        return m;
    }
}
