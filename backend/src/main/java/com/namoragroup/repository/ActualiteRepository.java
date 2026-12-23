package com.namoragroup.repository;

import com.namoragroup.model.Actualite;
import com.namoragroup.model.enums.EtatPublication;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ActualiteRepository extends JpaRepository<Actualite, Long> {
    List<Actualite> findByStatutOrderByDatePublicationDesc(EtatPublication statut);
}
