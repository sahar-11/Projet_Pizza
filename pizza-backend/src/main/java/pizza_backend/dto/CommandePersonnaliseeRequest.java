package pizza_backend.dto;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;
import pizza_backend.entity.ModeReception;

@Data
public class CommandePersonnaliseeRequest {

    @NotNull
    private Integer utilisateurId;

    @NotEmpty
    @Valid
    private List<Ligne> lignes = new ArrayList<>();

    // Sprint 2 (US7) : facultatifs, RETRAIT par défaut (le site web actuel ne les envoie pas)
    private ModeReception modeReception;

    private String adresseLivraison;

    @Data
    public static class Ligne {

        // Nom de la taille : Petite, Moyenne ou Grande
        @NotBlank
        private String taille;

        // Pâte, sauce et garnitures choisies
        @Size(max = 1000)
        private String details;

        @Min(1)
        private int quantite = 1;

        @NotNull
        @DecimalMin("0.01")
        private BigDecimal prixUnitaire;
    }
}
