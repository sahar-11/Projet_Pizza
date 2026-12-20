package pizza_backend.entity;

import java.math.BigDecimal;
import java.util.HashSet;
import java.util.Set;

import com.fasterxml.jackson.annotation.JsonIgnore;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "ligne_panier")
@Getter @Setter @NoArgsConstructor
public class LignePanier {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "panier_id")
    @JsonIgnore
    private Panier panier;

    @ManyToOne(optional = false)
    @JoinColumn(name = "produit_id")
    private Produit produit;

    @ManyToOne(optional = false)
    @JoinColumn(name = "taille_id")
    private Taille taille;

    private int quantite = 1;

    private BigDecimal prixUnitaire;

    @ManyToMany(fetch = FetchType.EAGER)
    @JoinTable(name = "ligne_panier_garniture",
            joinColumns = @JoinColumn(name = "ligne_panier_id"),
            inverseJoinColumns = @JoinColumn(name = "garniture_id"))
    private Set<Garniture> garnitures = new HashSet<>();
}
