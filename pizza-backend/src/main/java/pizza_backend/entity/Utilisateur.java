package pizza_backend.entity;

import com.fasterxml.jackson.annotation.JsonProperty;

import jakarta.persistence.*;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "utilisateur")
@Getter @Setter @NoArgsConstructor
public class Utilisateur {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @NotBlank
    private String nom;

    @NotBlank
    private String prenom;

    @NotBlank
    @Email
    @Column(unique = true)
    private String email;

    // colonne mot_de_passe ; n'apparaît jamais dans les réponses JSON
    @NotBlank
    @Column(name = "mot_de_passe")
    @JsonProperty(access = JsonProperty.Access.WRITE_ONLY)
    private String motDePass;

    // Sprint 2 (US3 profil, US7 livraison) : nouvelles colonnes, facultatives
    private String telephone;

    private String adresse;
}
