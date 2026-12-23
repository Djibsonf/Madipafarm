package com.namoragroup.repository;

import com.namoragroup.model.Naissance;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface NaissanceRepository extends JpaRepository<Naissance, Long> {
    List<Naissance> findByMereIdOrderByDateNaissanceDesc(Long mereId);
}
