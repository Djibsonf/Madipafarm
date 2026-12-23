package com.namoragroup.repository;

import com.namoragroup.model.MessageContact;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface MessageContactRepository extends JpaRepository<MessageContact, Long> {
    List<MessageContact> findByArchiveFalseOrderByCreatedAtDesc();
    List<MessageContact> findByTraiteFalseAndArchiveFalseOrderByCreatedAtDesc();
}
