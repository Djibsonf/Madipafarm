package com.namoragroup.service;

import com.namoragroup.dto.request.FormationRequest;
import com.namoragroup.dto.response.FormationResponse;
import com.namoragroup.exception.BusinessException;
import com.namoragroup.exception.ResourceNotFoundException;
import com.namoragroup.model.Formation;
import com.namoragroup.model.enums.StatutFormation;
import com.namoragroup.model.enums.TypeNotification;
import com.namoragroup.repository.FormationRepository;
import com.namoragroup.repository.InscriptionRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class FormationService {

    private final FormationRepository repository;
    private final InscriptionRepository inscriptions;
    private final AuditService audit;
    private final NotificationService notifications;

    public FormationService(FormationRepository repository, InscriptionRepository inscriptions,
                            AuditService audit, NotificationService notifications) {
        this.repository = repository;
        this.inscriptions = inscriptions;
        this.audit = audit;
        this.notifications = notifications;
    }

    public List<Formation> findAll() {
        return repository.findAll(org.springframework.data.domain.Sort.by(
                org.springframework.data.domain.Sort.Direction.DESC, "createdAt"));
    }

    public List<FormationResponse> findPubliees() {
        return repository.findByStatut(StatutFormation.PUBLIE).stream()
                .map(f -> resume(f.getId())).toList();
    }

    public Formation findById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Formation introuvable."));
    }

    public FormationResponse resume(Long id) {
        Formation f = findById(id);
        long occupees = inscriptions.countByFormationIdAndStatutIn(id,
                List.of(com.namoragroup.model.enums.StatutInscription.EN_ATTENTE,
                        com.namoragroup.model.enums.StatutInscription.CONFIRMEE,
                        com.namoragroup.model.enums.StatutInscription.TERMINEE));
        boolean ouverte = f.getStatut() == StatutFormation.PUBLIE
                && (f.getDateLimiteInscription() == null || !f.getDateLimiteInscription().isBefore(java.time.LocalDate.now()))
                && occupees < f.getPlacesMax();
        return FormationResponse.of(f, occupees, ouverte);
    }

    public long placesOccupees(Long id) {
        return inscriptions.countByFormationIdAndStatutIn(id,
                List.of(com.namoragroup.model.enums.StatutInscription.EN_ATTENTE,
                        com.namoragroup.model.enums.StatutInscription.CONFIRMEE,
                        com.namoragroup.model.enums.StatutInscription.TERMINEE));
    }

    @Transactional
    public Formation creer(FormationRequest req) {
        Formation f = new Formation();
        appliquer(f, req);
        Formation saved = repository.save(f);
        audit.record("CREATION", "Formation", saved.getId(), saved.getTitre());
        return saved;
    }

    @Transactional
    public Formation modifier(Long id, FormationRequest req) {
        Formation f = findById(id);
        appliquer(f, req);
        Formation saved = repository.save(f);
        audit.record("MODIFICATION", "Formation", id, saved.getTitre());
        notifications.notifier(TypeNotification.FORMATION_MODIFIEE, "Formation modifiée",
                saved.getTitre(), "Formation", id);
        return saved;
    }

    @Transactional
    public Formation changerStatut(Long id, StatutFormation statut) {
        Formation f = findById(id);
        StatutFormation precedent = f.getStatut();
        f.setStatut(statut);
        Formation saved = repository.save(f);
        audit.record("CHANGEMENT_STATUT", "Formation", id, precedent + " -> " + statut);
        notifications.notifier(TypeNotification.FORMATION_MODIFIEE, "Statut de formation modifié",
                saved.getTitre() + " : " + statut, "Formation", id);
        return saved;
    }

    @Transactional
    public void supprimer(Long id) {
        Formation f = findById(id);
        if (placesOccupees(id) > 0) {
            throw new BusinessException("Cette formation possède des inscriptions : elle doit être clôturée ou annulée.",
                    org.springframework.http.HttpStatus.CONFLICT);
        }
        repository.delete(f);
        audit.record("SUPPRESSION", "Formation", id, f.getTitre());
    }

    private void appliquer(Formation f, FormationRequest req) {
        f.setTitre(req.titre());
        f.setDescription(req.description());
        f.setObjectifs(req.objectifs());
        f.setProgramme(req.programme());
        f.setImageCouverture(req.imageCouverture());
        f.setDuree(req.duree());
        f.setDateDebut(req.dateDebut());
        f.setDateFin(req.dateFin());
        f.setLieu(req.lieu());
        f.setPrix(req.prix());
        if (req.placesMax() != null) {
            long occupees = f.getId() == null ? 0 : placesOccupees(f.getId());
            if (req.placesMax() < occupees) {
                throw new BusinessException("La capacité ne peut pas être inférieure au nombre d'inscrits.");
            }
            f.setPlacesMax(req.placesMax());
        }
        f.setDateLimiteInscription(req.dateLimiteInscription());
        f.setConditionsParticipation(req.conditionsParticipation());
        if (req.statut() != null) f.setStatut(req.statut());
    }
}
