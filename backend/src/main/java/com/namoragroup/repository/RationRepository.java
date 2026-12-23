package com.namoragroup.repository;

import com.namoragroup.model.Ration;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RationRepository extends JpaRepository<Ration, Long> {
}
