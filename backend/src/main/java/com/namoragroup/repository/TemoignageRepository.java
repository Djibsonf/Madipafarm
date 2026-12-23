package com.namoragroup.repository;

import com.namoragroup.model.Temoignage;
import com.namoragroup.model.enums.EtatPublication;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface TemoignageRepository extends JpaRepository<Temoignage, Long> {
    List<Temoignage> findByStatutOrderByOrdreAffichageAsc(EtatPublication statut);
}
