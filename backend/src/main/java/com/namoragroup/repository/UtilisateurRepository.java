package com.namoragroup.repository;

import com.namoragroup.model.Utilisateur;
import com.namoragroup.model.enums.RoleName;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface UtilisateurRepository extends JpaRepository<Utilisateur, Long> {
    Optional<Utilisateur> findByEmail(String email);
    Optional<Utilisateur> findByEmailIgnoreCase(String email);
    boolean existsByEmail(String email);
    long countByRoleAndActifTrue(RoleName role);
}
