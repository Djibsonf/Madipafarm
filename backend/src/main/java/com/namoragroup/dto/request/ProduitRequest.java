package com.namoragroup.dto.request;

import com.namoragroup.model.enums.EtatPublication;
import jakarta.validation.constraints.NotBlank;
import java.math.BigDecimal;
import java.util.List;

public record ProduitRequest(
        @NotBlank(message = "Le nom du produit est obligatoire.") String nom,
        String description,
        @NotBlank(message = "La catégorie est obligatoire.") String categorie,
        BigDecimal prix,
        Boolean disponible,
        Boolean enVedette,
        EtatPublication statut,
        List<String> images,
        String informationsComplementaires,
        Integer ordreAffichage
) {}
