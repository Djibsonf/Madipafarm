package com.namoragroup.repository;

import com.namoragroup.model.CommandeLigne;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface CommandeLigneRepository extends JpaRepository<CommandeLigne, Long> {

    @Query("""
            select l.nomProduitSnapshot as nom, sum(l.quantite) as quantite, sum(l.sousTotal) as total
            from CommandeLigne l join l.commande c
            where c.statut <> com.namoragroup.model.enums.StatutCommande.ANNULEE
            group by l.nomProduitSnapshot order by sum(l.quantite) desc
            """)
    List<Object[]> topProduits();
}
