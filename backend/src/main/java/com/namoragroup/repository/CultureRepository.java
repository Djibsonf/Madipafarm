package com.namoragroup.repository;

import com.namoragroup.model.Culture;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface CultureRepository extends JpaRepository<Culture, Long> {
    List<Culture> findByParcelleIdOrderByDateSemisDesc(Long parcelleId);
}
