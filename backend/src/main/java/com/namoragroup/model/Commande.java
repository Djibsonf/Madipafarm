package com.namoragroup.model;

import com.namoragroup.model.enums.StatutCommande;
import jakarta.persistence.*;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "commandes")
public class Commande extends AbstractEntity {

    @Column(nullable = false, unique = true)
    private String reference;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "client_id")
    private Client client;

    @Column(nullable = false)
    private String nomClient;
    @Column(nullable = false)
    private String telephoneClient;
    private String emailClient;
    private String localite;
    private String commentaire;

    @Column(columnDefinition = "TEXT")
    private String observationsInternes;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private StatutCommande statut = StatutCommande.NOUVELLE;

    @Column(nullable = false)
    private boolean manuelle = false;

    @Column(nullable = false)
    private BigDecimal totalEstime = BigDecimal.ZERO;

    @OneToMany(mappedBy = "commande", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<CommandeLigne> lignes = new ArrayList<>();

    public String getReference() { return reference; }
    public void setReference(String reference) { this.reference = reference; }
    public Client getClient() { return client; }
    public void setClient(Client client) { this.client = client; }
    public String getNomClient() { return nomClient; }
    public void setNomClient(String nomClient) { this.nomClient = nomClient; }
    public String getTelephoneClient() { return telephoneClient; }
    public void setTelephoneClient(String telephoneClient) { this.telephoneClient = telephoneClient; }
    public String getEmailClient() { return emailClient; }
    public void setEmailClient(String emailClient) { this.emailClient = emailClient; }
    public String getLocalite() { return localite; }
    public void setLocalite(String localite) { this.localite = localite; }
    public String getCommentaire() { return commentaire; }
    public void setCommentaire(String commentaire) { this.commentaire = commentaire; }
    public String getObservationsInternes() { return observationsInternes; }
    public void setObservationsInternes(String observationsInternes) { this.observationsInternes = observationsInternes; }
    public StatutCommande getStatut() { return statut; }
    public void setStatut(StatutCommande statut) { this.statut = statut; }
    public boolean isManuelle() { return manuelle; }
    public void setManuelle(boolean manuelle) { this.manuelle = manuelle; }
    public BigDecimal getTotalEstime() { return totalEstime; }
    public void setTotalEstime(BigDecimal totalEstime) { this.totalEstime = totalEstime; }
    public List<CommandeLigne> getLignes() { return lignes; }
    public void setLignes(List<CommandeLigne> lignes) { this.lignes = lignes; }
}
