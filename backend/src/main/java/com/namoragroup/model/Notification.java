package com.namoragroup.model;

import com.namoragroup.model.enums.TypeNotification;
import jakarta.persistence.*;

@Entity
@Table(name = "notifications")
public class Notification extends AbstractEntity {

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private TypeNotification type;

    @Column(nullable = false)
    private String titre;

    @Column(columnDefinition = "TEXT")
    private String message;

    private String entityType;
    private String entityId;

    @Column(nullable = false)
    private boolean lue = false;

    public TypeNotification getType() { return type; }
    public void setType(TypeNotification type) { this.type = type; }
    public String getTitre() { return titre; }
    public void setTitre(String titre) { this.titre = titre; }
    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
    public String getEntityType() { return entityType; }
    public void setEntityType(String entityType) { this.entityType = entityType; }
    public String getEntityId() { return entityId; }
    public void setEntityId(String entityId) { this.entityId = entityId; }
    public boolean isLue() { return lue; }
    public void setLue(boolean lue) { this.lue = lue; }
}
