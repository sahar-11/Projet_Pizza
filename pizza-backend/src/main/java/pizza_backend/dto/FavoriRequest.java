package pizza_backend.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class FavoriRequest {

    @NotNull
    private Integer utilisateurId;

    @NotNull
    private Integer commandeId;

    // facultatif : "Commande #12" par défaut
    private String nom;
}
