package com.namoragroup.repository;

import com.namoragroup.model.Produit;
import com.namoragroup.model.enums.EtatPublication;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ProduitRepository extends JpaRepository<Produit, Long> {
    List<Produit> findByStatutOrderByOrdreAffichageAsc(EtatPublication statut);
    List<Produit> findByStatutAndDisponibleTrueOrderByOrdreAffichageAsc(EtatPublication statut);
    List<Produit> findByCategorieIgnoreCase(String categorie);
}
