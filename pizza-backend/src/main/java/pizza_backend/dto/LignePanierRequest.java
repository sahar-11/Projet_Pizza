package pizza_backend.dto;

import java.util.ArrayList;
import java.util.List;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class LignePanierRequest {

    @NotNull
    private Integer produitId;

    @NotNull
    private Integer tailleId;

    @Min(1)
    private int quantite = 1;

    private List<Integer> garnitureIds = new ArrayList<>();
}
