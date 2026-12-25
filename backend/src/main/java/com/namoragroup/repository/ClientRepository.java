package com.namoragroup.repository;

import com.namoragroup.model.Client;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface ClientRepository extends JpaRepository<Client, Long> {
    Optional<Client> findByTelephone(String telephone);
    Optional<Client> findFirstByEmailIgnoreCase(String email);
    boolean existsByTelephone(String telephone);
}
