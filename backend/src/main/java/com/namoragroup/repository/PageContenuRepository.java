package com.namoragroup.repository;

import com.namoragroup.model.PageContenu;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface PageContenuRepository extends JpaRepository<PageContenu, Long> {
    Optional<PageContenu> findByCle(String cle);
    List<PageContenu> findAllByOrderByCleAsc();
}
