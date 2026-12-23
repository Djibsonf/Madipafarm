package com.namoragroup.repository;

import com.namoragroup.model.Accouplement;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface AccouplementRepository extends JpaRepository<Accouplement, Long> {
    List<Accouplement> findByMaleIdOrFemelleIdOrderByDateSaillieDesc(Long maleId, Long femelleId);
}
