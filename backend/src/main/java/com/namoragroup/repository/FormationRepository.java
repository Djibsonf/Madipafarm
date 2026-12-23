package com.namoragroup.repository;

import com.namoragroup.model.Formation;
import com.namoragroup.model.enums.StatutFormation;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface FormationRepository extends JpaRepository<Formation, Long> {
    List<Formation> findByStatut(StatutFormation statut);
    long countByStatut(StatutFormation statut);
}
