package com.namoragroup.service;

import com.namoragroup.model.Notification;
import com.namoragroup.model.enums.TypeNotification;
import com.namoragroup.repository.NotificationRepository;
import com.namoragroup.repository.ParametresRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class NotificationService {

    private final NotificationRepository repository;
    private final ParametresRepository parametresRepository;

    public NotificationService(NotificationRepository repository, ParametresRepository parametresRepository) {
        this.repository = repository;
        this.parametresRepository = parametresRepository;
    }

    @Transactional
    public void notifier(TypeNotification type, String titre, String message, String entityType, Object entityId) {
        boolean active = parametresRepository.findAll().stream()
                .findFirst().map(p -> p.isNotificationsActives()).orElse(true);
        if (!active) return;
        Notification n = new Notification();
        n.setType(type);
        n.setTitre(titre);
        n.setMessage(message);
        n.setEntityType(entityType);
        n.setEntityId(entityId == null ? null : String.valueOf(entityId));
        repository.save(n);
    }

    public List<Notification> findAll() {
        return repository.findAll(org.springframework.data.domain.Sort.by(
                org.springframework.data.domain.Sort.Direction.DESC, "createdAt"));
    }

    public List<Notification> findNonLues() {
        return repository.findByLueFalseOrderByCreatedAtDesc();
    }

    public long countNonLues() {
        return repository.countByLueFalse();
    }

    @Transactional
    public Notification marquerLue(Long id) {
        Notification n = repository.findById(id)
                .orElseThrow(() -> new com.namoragroup.exception.ResourceNotFoundException("Notification introuvable."));
        n.setLue(true);
        return repository.save(n);
    }

    @Transactional
    public int toutMarquerLue() {
        List<Notification> nonLues = findNonLues();
        nonLues.forEach(n -> n.setLue(true));
        repository.saveAll(nonLues);
        return nonLues.size();
    }

    @Transactional
    public void supprimer(Long id) {
        repository.deleteById(id);
    }
}
