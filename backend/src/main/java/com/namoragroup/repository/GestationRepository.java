package com.namoragroup.repository;

import com.namoragroup.model.Gestation;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface GestationRepository extends JpaRepository<Gestation, Long> {
    List<Gestation> findByFemelleIdOrderByDateDebutDesc(Long femelleId);
}
