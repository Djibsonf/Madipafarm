package com.namoragroup.repository;

import com.namoragroup.model.JournalActivite;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Collection;
import java.util.List;

public interface JournalActiviteRepository extends JpaRepository<JournalActivite, Long> {
    List<JournalActivite> findTop100ByOrderByCreatedAtDesc();
    List<JournalActivite> findTop200ByOrderByCreatedAtDesc();
    List<JournalActivite> findByEntiteInOrderByCreatedAtDesc(Collection<String> entites);
    List<JournalActivite> findByActionIgnoreCaseContainingOrEntiteIgnoreCaseContainingOrderByCreatedAtDesc(String action, String entite);
}
