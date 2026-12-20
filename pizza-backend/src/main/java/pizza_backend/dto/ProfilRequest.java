package pizza_backend.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

/** US3 : modification du profil (le mot de passe n'est changé que si nouveauMotDePasse est rempli). */
@Data
public class ProfilRequest {

    @NotBlank
    private String nom;

    @NotBlank
    private String prenom;

    @NotBlank
    @Email
    private String email;

    private String telephone;

    private String adresse;

    private String ancienMotDePasse;

    private String nouveauMotDePasse;
}
