package com.namoragroup.service;

import com.namoragroup.exception.BusinessException;
import com.namoragroup.exception.ResourceNotFoundException;
import com.namoragroup.model.Animal;
import com.namoragroup.model.Mortalite;
import com.namoragroup.model.enums.EtatAnimal;
import com.namoragroup.repository.AnimalRepository;
import com.namoragroup.repository.MortaliteRepository;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
public class MortaliteService {

    private final MortaliteRepository repository;
    private final AnimalRepository animaux;
    private final AuditService audit;

    public MortaliteService(MortaliteRepository repository, AnimalRepository animaux, AuditService audit) {
        this.repository = repository;
        this.animaux = animaux;
        this.audit = audit;
    }

    public List<Mortalite> lister(LocalDate debut, LocalDate fin) {
        return repository.findAll(Sort.by(Sort.Direction.DESC, "dateDeces")).stream()
                .filter(m -> debut == null || !m.getDateDeces().isBefore(debut))
                .filter(m -> fin == null || !m.getDateDeces().isAfter(fin))
                .toList();
    }

    public Mortalite findById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Mortalité introuvable."));
    }

    /** Enregistre un décès et passe l'animal concerné à l'état DECEDE. */
    @Transactional
    public Mortalite creer(Mortalite req) {
        if (req.getDateDeces() == null) throw new BusinessException("La date du décès est obligatoire.");
        if (req.getAnimalId() == null && (req.getLot() == null || req.getLot().isBlank())) {
            throw new BusinessException("Indiquez l'animal concerné ou le lot.");
        }
        if (req.getEspece() == null) {
            throw new BusinessException("L'espèce est obligatoire.");
        }
        if (req.getAnimalId() != null) {
            Animal animal = animaux.findById(req.getAnimalId())
                    .orElseThrow(() -> new ResourceNotFoundException("Animal introuvable."));
            animal.setEtat(EtatAnimal.DECEDE);
            animal.setDateDeces(req.getDateDeces());
            animaux.save(animal);
        }
        if (req.getNombre() == null || req.getNombre() < 1) req.setNombre(1);
        Mortalite m = new Mortalite();
        m.setAnimalId(req.getAnimalId());
        m.setLot(req.getLot());
        m.setEspece(req.getEspece());
        m.setNombre(req.getNombre());
        m.setDateDeces(req.getDateDeces());
        m.setCausePresumee(req.getCausePresumee());
        m.setObservations(req.getObservations());
        m.setDocumentUrl(req.getDocumentUrl());
        Mortalite saved = repository.save(m);
        audit.record("CREATION", "Mortalite", saved.getId(),
                saved.getEspece() + " — " + saved.getNombre() + " tête(s) le " + saved.getDateDeces()
                        + (saved.getCausePresumee() == null ? "" : " — cause : " + saved.getCausePresumee()));
        return saved;
    }

    @Transactional
    public void supprimer(Long id) {
        Mortalite m = findById(id);
        repository.delete(m);
        audit.record("SUPPRESSION", "Mortalite", id, m.getEspece() + " du " + m.getDateDeces());
    }
}
