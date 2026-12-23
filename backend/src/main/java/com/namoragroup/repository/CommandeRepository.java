package com.namoragroup.repository;

import com.namoragroup.model.Commande;
import com.namoragroup.model.enums.StatutCommande;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface CommandeRepository extends JpaRepository<Commande, Long> {
    Optional<Commande> findByReference(String reference);
    boolean existsByReference(String reference);
    List<Commande> findByClientIdOrderByCreatedAtDesc(Long clientId);
    List<Commande> findByStatut(StatutCommande statut);
    List<Commande> findByCreatedAtBetweenOrderByCreatedAtDesc(LocalDateTime debut, LocalDateTime fin);
    long countByStatut(StatutCommande statut);
}
