package com.namoragroup.repository;

import com.namoragroup.model.Notification;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface NotificationRepository extends JpaRepository<Notification, Long> {
    List<Notification> findByLueFalseOrderByCreatedAtDesc();
    long countByLueFalse();
}
