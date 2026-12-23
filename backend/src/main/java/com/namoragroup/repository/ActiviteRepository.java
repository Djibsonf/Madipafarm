package com.namoragroup.repository;

import com.namoragroup.model.Activite;
import com.namoragroup.model.enums.EtatPublication;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface ActiviteRepository extends JpaRepository<Activite, Long> {
    Optional<Activite> findBySlug(String slug);
    List<Activite> findByStatutOrderByOrdreAffichageAsc(EtatPublication statut);
}
