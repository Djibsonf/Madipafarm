package com.namoragroup.service;

import com.namoragroup.exception.BusinessException;
import com.namoragroup.exception.ResourceNotFoundException;
import com.namoragroup.model.Animal;
import com.namoragroup.model.EvenementSanitaire;
import com.namoragroup.model.enums.TypeEvenementSanitaire;
import com.namoragroup.repository.AnimalRepository;
import com.namoragroup.repository.EvenementSanitaireRepository;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
public class SanteService {

    private final EvenementSanitaireRepository repository;
    private final AnimalRepository animaux;
    private final AuditService audit;

    public SanteService(EvenementSanitaireRepository repository, AnimalRepository animaux, AuditService audit) {
        this.repository = repository;
        this.animaux = animaux;
        this.audit = audit;
    }

    public List<EvenementSanitaire> lister(Long animalId, String lot, TypeEvenementSanitaire type,
                                           LocalDate debut, LocalDate fin) {
        return repository.findAll(Sort.by(Sort.Direction.DESC, "dateEvenement")).stream()
                .filter(e -> animalId == null || animalId.equals(e.getAnimalId()))
                .filter(e -> lot == null || lot.isBlank() || (e.getLot() != null && e.getLot().equalsIgnoreCase(lot.trim())))
                .filter(e -> type == null || e.getType() == type)
                .filter(e -> debut == null || !e.getDateEvenement().isBefore(debut))
                .filter(e -> fin == null || !e.getDateEvenement().isAfter(fin))
                .toList();
    }

    public EvenementSanitaire findById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Événement sanitaire introuvable."));
    }

    public List<EvenementSanitaire> historiqueAnimal(Long animalId) {
        Animal a = animaux.findById(animalId)
                .orElseThrow(() -> new ResourceNotFoundException("Animal introuvable."));
        return repository.findByAnimalIdOrderByDateEvenementDesc(animalId).stream()
                .toList();
    }

    @Transactional
    public EvenementSanitaire creer(EvenementSanitaire req) {
        valider(req);
        EvenementSanitaire e = new EvenementSanitaire();
        appliquer(e, req);
        EvenementSanitaire saved = repository.save(e);
        audit.record("CREATION", "EvenementSanitaire", saved.getId(),
                saved.getType() + (saved.getAnimalId() == null ? " (lot " + saved.getLot() + ")" : " — animal #" + saved.getAnimalId())
                        + (saved.getMaladie() == null ? "" : " : " + saved.getMaladie()));
        return saved;
    }

    @Transactional
    public EvenementSanitaire modifier(Long id, EvenementSanitaire req) {
        valider(req);
        EvenementSanitaire e = findById(id);
        appliquer(e, req);
        EvenementSanitaire saved = repository.save(e);
        audit.record("MODIFICATION", "EvenementSanitaire", id, saved.getType() + " du " + saved.getDateEvenement());
        return saved;
    }

    @Transactional
    public EvenementSanitaire marquerResolu(Long id) {
        EvenementSanitaire e = findById(id);
        e.setResolu(true);
        EvenementSanitaire saved = repository.save(e);
        audit.record("MODIFICATION", "EvenementSanitaire", id, "Maladie clôturée / guérie");
        return saved;
    }

    @Transactional
    public void supprimer(Long id) {
        EvenementSanitaire e = findById(id);
        repository.delete(e);
        audit.record("SUPPRESSION", "EvenementSanitaire", id, e.getType() + " du " + e.getDateEvenement());
    }

    private void valider(EvenementSanitaire req) {
        if (req.getType() == null) throw new BusinessException("Le type d'événement sanitaire est obligatoire.");
        if (req.getDateEvenement() == null) throw new BusinessException("La date de l'événement est obligatoire.");
        if (req.getAnimalId() == null && (req.getLot() == null || req.getLot().isBlank())) {
            throw new BusinessException("Indiquez l'animal concerné ou le lot.");
        }
        if (req.getAnimalId() != null && !animaux.existsById(req.getAnimalId())) {
            throw new BusinessException("Animal introuvable.");
        }
    }

    private void appliquer(EvenementSanitaire e, EvenementSanitaire req) {
        e.setAnimalId(req.getAnimalId());
        e.setLot(req.getLot());
        e.setType(req.getType());
        e.setMaladie(req.getMaladie());
        e.setSymptomes(req.getSymptomes());
        e.setDateEvenement(req.getDateEvenement());
        e.setMedicament(req.getMedicament());
        e.setDose(req.getDose());
        e.setVeterinaire(req.getVeterinaire());
        e.setDateRappel(req.getDateRappel());
        e.setObservations(req.getObservations());
        e.setDocumentUrl(req.getDocumentUrl());
        e.setResolu(req.isResolu());
    }
}
