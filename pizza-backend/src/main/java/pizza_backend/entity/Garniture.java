package pizza_backend.entity;

import java.math.BigDecimal;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "garniture")
@Getter @Setter @NoArgsConstructor
public class Garniture {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @NotBlank
    private String nom;

    // colonne prix_supplement
    private BigDecimal prixSupplement = BigDecimal.ZERO;
}