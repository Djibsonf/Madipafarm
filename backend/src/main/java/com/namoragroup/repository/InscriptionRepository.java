package com.namoragroup.repository;

import com.namoragroup.model.Inscription;
import com.namoragroup.model.enums.StatutInscription;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface InscriptionRepository extends JpaRepository<Inscription, Long> {
    Optional<Inscription> findByReference(String reference);
    boolean existsByReference(String reference);
    List<Inscription> findByFormationIdOrderByCreatedAtDesc(Long formationId);
    List<Inscription> findByClientIdOrderByCreatedAtDesc(Long clientId);
    List<Inscription> findByStatut(StatutInscription statut);
    boolean existsByFormationIdAndTelephone(Long formationId, String telephone);
    long countByFormationIdAndStatutNot(Long formationId, StatutInscription statut);
    long countByFormationIdAndStatutIn(Long formationId, java.util.Collection<StatutInscription> statuts);
    long countByStatut(StatutInscription statut);

    /** Une seule requête pour compter les places occupées de toutes les formations. */
    @Query("select i.formation.id, count(i) from Inscription i where i.statut in :statuts group by i.formation.id")
    List<Object[]> compterParFormation(@Param("statuts") Collection<StatutInscription> statuts);
}
