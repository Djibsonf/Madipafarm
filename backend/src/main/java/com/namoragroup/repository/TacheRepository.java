package com.namoragroup.repository;

import com.namoragroup.model.Tache;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface TacheRepository extends JpaRepository<Tache, Long> {
    List<Tache> findByEmployeIdOrderByDateLimiteDesc(Long employeId);
}
