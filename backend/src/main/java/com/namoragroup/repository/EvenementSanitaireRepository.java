package com.namoragroup.repository;

import com.namoragroup.model.EvenementSanitaire;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface EvenementSanitaireRepository extends JpaRepository<EvenementSanitaire, Long> {
    List<EvenementSanitaire> findByAnimalIdOrderByDateEvenementDesc(Long animalId);
    List<EvenementSanitaire> findByLotOrderByDateEvenementDesc(String lot);
}
