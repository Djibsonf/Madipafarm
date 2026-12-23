package com.namoragroup.repository;

import com.namoragroup.model.OperationBassin;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface OperationBassinRepository extends JpaRepository<OperationBassin, Long> {
    List<OperationBassin> findByBassinIdOrderByDateOperationDesc(Long bassinId);
}
