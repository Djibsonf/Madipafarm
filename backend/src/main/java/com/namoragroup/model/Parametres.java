package com.namoragroup.model;

import jakarta.persistence.*;

@Entity
@Table(name = "parametres")
public class Parametres extends AbstractEntity {

    @Column(nullable = false)
    private String nomPlateforme = "Madipafarm";

    private String logoUrl = "/logo.webp";
    private String telephone = "+221 78 864 23 32";
    private String whatsapp = "221788642332";
    private String email = "Madipaa17@gmail.com";
    private String adresse = "Thiès, Sénégal";
    private String facebook = "https://www.facebook.com/p/Madipafarm-61580768814438/";
    private String tiktok = "https://www.tiktok.com/@madip_farm";
    private String instagram = "https://www.instagram.com/madipamadipa/";

    @Column(columnDefinition = "TEXT")
    private String texteFooter;

    @Column(nullable = false)
    private boolean notificationsActives = true;

    public String getNomPlateforme() { return nomPlateforme; }
    public void setNomPlateforme(String v) { this.nomPlateforme = v; }
    public String getLogoUrl() { return logoUrl; }
    public void setLogoUrl(String v) { this.logoUrl = v; }
    public String getTelephone() { return telephone; }
    public void setTelephone(String v) { this.telephone = v; }
    public String getWhatsapp() { return whatsapp; }
    public void setWhatsapp(String v) { this.whatsapp = v; }
    public String getEmail() { return email; }
    public void setEmail(String v) { this.email = v; }
    public String getAdresse() { return adresse; }
    public void setAdresse(String v) { this.adresse = v; }
    public String getFacebook() { return facebook; }
    public void setFacebook(String v) { this.facebook = v; }
    public String getTiktok() { return tiktok; }
    public void setTiktok(String v) { this.tiktok = v; }
    public String getInstagram() { return instagram; }
    public void setInstagram(String v) { this.instagram = v; }
    public String getTexteFooter() { return texteFooter; }
    public void setTexteFooter(String v) { this.texteFooter = v; }
    public boolean isNotificationsActives() { return notificationsActives; }
    public void setNotificationsActives(boolean v) { this.notificationsActives = v; }
}
