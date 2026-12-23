package com.namoragroup.repository;

import com.namoragroup.model.Aliment;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AlimentRepository extends JpaRepository<Aliment, Long> {
}
