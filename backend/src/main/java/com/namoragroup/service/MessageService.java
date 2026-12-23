package com.namoragroup.service;

import com.namoragroup.dto.request.MessageRequest;
import com.namoragroup.exception.ResourceNotFoundException;
import com.namoragroup.model.MessageContact;
import com.namoragroup.model.enums.TypeNotification;
import com.namoragroup.repository.MessageContactRepository;
import com.namoragroup.util.WhatsappUtil;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class MessageService {

    private final MessageContactRepository repository;
    private final AuditService audit;
    private final NotificationService notifications;
    private final MailService mail;

    public MessageService(MessageContactRepository repository, AuditService audit,
                          NotificationService notifications, MailService mail) {
        this.repository = repository;
        this.audit = audit;
        this.notifications = notifications;
        this.mail = mail;
    }

    public List<MessageContact> findAll() {
        return repository.findByArchiveFalseOrderByCreatedAtDesc();
    }

    public MessageContact findById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Message introuvable."));
    }

    @Transactional
    public MessageContact creer(MessageRequest req) {
        MessageContact m = new MessageContact();
        m.setNom(req.nom());
        m.setTelephone(WhatsappUtil.normaliser(req.telephone()));
        m.setEmail(req.email());
        m.setMessage(req.message());
        MessageContact saved = repository.save(m);
        audit.record("CREATION", "MessageContact", saved.getId(), saved.getNom());
        notifications.notifier(TypeNotification.NOUVEAU_MESSAGE, "Nouveau message de " + saved.getNom(),
                saved.getTelephone(), "MessageContact", saved.getId());
        if (saved.getEmail() != null && !saved.getEmail().isBlank()) {
            mail.accuseContact(saved.getEmail(), saved.getNom());
        }
        return saved;
    }

    @Transactional
    public MessageContact traiter(Long id, boolean traite) {
        MessageContact m = findById(id);
        m.setTraite(traite);
        MessageContact saved = repository.save(m);
        audit.record("TRAITEMENT", "MessageContact", id, "Traité : " + traite);
        return saved;
    }

    @Transactional
    public MessageContact archiver(Long id, boolean archive) {
        MessageContact m = findById(id);
        m.setArchive(archive);
        MessageContact saved = repository.save(m);
        audit.record("ARCHIVAGE", "MessageContact", id, "Archivé : " + archive);
        return saved;
    }

    @Transactional
    public MessageContact observer(Long id, String observations) {
        MessageContact m = findById(id);
        m.setObservationsInternes(observations);
        MessageContact saved = repository.save(m);
        audit.record("OBSERVATION", "MessageContact", id, "Observations mises à jour");
        return saved;
    }

    @Transactional
    public void supprimer(Long id) {
        MessageContact m = findById(id);
        repository.delete(m);
        audit.record("SUPPRESSION", "MessageContact", id, m.getNom());
    }
}
