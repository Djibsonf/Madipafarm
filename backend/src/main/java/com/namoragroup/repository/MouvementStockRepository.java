package com.namoragroup.repository;

import com.namoragroup.model.MouvementStock;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface MouvementStockRepository extends JpaRepository<MouvementStock, Long> {
    List<MouvementStock> findByArticleIdOrderByDateMouvementDesc(Long articleId);
    List<MouvementStock> findByFournisseurIdOrderByDateMouvementDesc(Long fournisseurId);
}
