package com.namoragroup.repository;

import com.namoragroup.model.OperationAgricole;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface OperationAgricoleRepository extends JpaRepository<OperationAgricole, Long> {
    List<OperationAgricole> findByParcelleIdOrderByDateOperationDesc(Long parcelleId);
    List<OperationAgricole> findByCultureIdOrderByDateOperationDesc(Long cultureId);
}
