package com.namoragroup.repository;

import com.namoragroup.model.Animal;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface AnimalRepository extends JpaRepository<Animal, Long> {
    Optional<Animal> findByIdentifiantIgnoreCase(String identifiant);
    boolean existsByIdentifiantIgnoreCase(String identifiant);
    long countByLot(String lot);
}
