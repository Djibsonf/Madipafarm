package com.namoragroup.service;

import com.namoragroup.dto.request.ClientRequest;
import com.namoragroup.exception.BusinessException;
import com.namoragroup.exception.ResourceNotFoundException;
import com.namoragroup.model.Client;
import com.namoragroup.model.enums.OrigineClient;
import com.namoragroup.repository.ClientRepository;
import com.namoragroup.util.WhatsappUtil;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class ClientService {

    private final ClientRepository repository;
    private final AuditService audit;

    public ClientService(ClientRepository repository, AuditService audit) {
        this.repository = repository;
        this.audit = audit;
    }

    public List<Client> findAll() {
        return repository.findAll(org.springframework.data.domain.Sort.by(
                org.springframework.data.domain.Sort.Direction.DESC, "createdAt"));
    }

    public Client findById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Client introuvable."));
    }

    public Optional<Client> findByTelephone(String telephone) {
        return repository.findByTelephone(WhatsappUtil.normaliser(telephone));
    }

    /** Réutilise la fiche existante pour éviter les doublons (règle 5.3). */
    @Transactional
    public Client obtenirOuCreer(String nom, String prenom, String telephone, String email,
                                 String localite, OrigineClient origine) {
        String tel = WhatsappUtil.normaliser(telephone);
        if (tel.isEmpty()) throw new BusinessException("Le numéro de téléphone est obligatoire.");
        Optional<Client> existant = repository.findByTelephone(tel);
        if (existant.isPresent()) {
            Client c = existant.get();
            if (email != null && !email.isBlank() && c.getEmail() == null) c.setEmail(email);
            if (localite != null && !localite.isBlank() && c.getLocalite() == null) c.setLocalite(localite);
            if (prenom != null && !prenom.isBlank() && c.getPrenom() == null) c.setPrenom(prenom);
            return repository.save(c);
        }
        Client c = new Client();
        c.setNom(nom == null || nom.isBlank() ? "Client " + tel : nom);
        c.setPrenom(prenom);
        c.setTelephone(tel);
        c.setEmail(email);
        c.setLocalite(localite);
        c.setOrigine(origine == null ? OrigineClient.SITE_WEB : origine);
        Client saved = repository.save(c);
        audit.record("CREATION", "Client", saved.getId(), "Client créé automatiquement (" + saved.getOrigine() + ")");
        return saved;
    }

    @Transactional
    public Client creerManuel(ClientRequest req) {
        String tel = WhatsappUtil.normaliser(req.telephone());
        if (repository.findByTelephone(tel).isPresent()) {
            throw new BusinessException("Un client existe déjà avec ce numéro de téléphone.");
        }
        Client c = new Client();
        appliquer(c, req);
        c.setTelephone(tel);
        c.setOrigine(req.origine() == null ? OrigineClient.MANUEL : req.origine());
        Client saved = repository.save(c);
        audit.record("AJOUT_MANUEL", "Client", saved.getId(), "Ajout manuel d'un client");
        return saved;
    }

    @Transactional
    public Client modifier(Long id, ClientRequest req) {
        Client c = findById(id);
        String tel = WhatsappUtil.normaliser(req.telephone());
        Optional<Client> autre = repository.findByTelephone(tel);
        if (autre.isPresent() && !autre.get().getId().equals(id)) {
            throw new BusinessException("Ce numéro de téléphone appartient déjà à un autre client.");
        }
        appliquer(c, req);
        c.setTelephone(tel);
        Client saved = repository.save(c);
        audit.record("MODIFICATION", "Client", id, "Mise à jour de la fiche client");
        return saved;
    }

    @Transactional
    public Client changerActif(Long id, boolean actif) {
        Client c = findById(id);
        c.setActif(actif);
        Client saved = repository.save(c);
        audit.record(actif ? "REACTIVATION" : "DESACTIVATION", "Client", id, "Compte client " + (actif ? "activé" : "désactivé"));
        return saved;
    }

    public Map<String, Object> historique(Long id, List<?> commandes, List<?> inscriptions) {
        Map<String, Object> data = new LinkedHashMap<>();
        data.put("client", findById(id));
        data.put("commandes", commandes);
        data.put("inscriptions", inscriptions);
        return data;
    }

    private void appliquer(Client c, ClientRequest req) {
        c.setNom(req.nom());
        c.setPrenom(req.prenom());
        c.setEmail(req.email());
        c.setLocalite(req.localite());
        c.setAdresse(req.adresse());
        c.setObservations(req.observations());
    }
}
