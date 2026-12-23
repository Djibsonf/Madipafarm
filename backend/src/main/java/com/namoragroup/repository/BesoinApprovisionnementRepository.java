package com.namoragroup.repository;

import com.namoragroup.model.BesoinApprovisionnement;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface BesoinApprovisionnementRepository extends JpaRepository<BesoinApprovisionnement, Long> {
    List<BesoinApprovisionnement> findByFournisseurIdOrderByDateBesoinDesc(Long fournisseurId);
}
