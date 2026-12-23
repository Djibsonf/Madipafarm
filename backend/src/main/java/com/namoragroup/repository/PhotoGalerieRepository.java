package com.namoragroup.repository;

import com.namoragroup.model.PhotoGalerie;
import com.namoragroup.model.enums.EtatPublication;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface PhotoGalerieRepository extends JpaRepository<PhotoGalerie, Long> {
    List<PhotoGalerie> findByStatutOrderByOrdreAffichageAscCreatedAtDesc(EtatPublication statut);
}
