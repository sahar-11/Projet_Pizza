package pizza_backend.controller;

import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import pizza_backend.dto.LignePanierRequest;
import pizza_backend.entity.Commande;
import pizza_backend.entity.Panier;
import pizza_backend.service.PanierService;

@RestController
@RequestMapping("/api/paniers")
@CrossOrigin(origins = "*")
public class PanierController {

    private final PanierService panierService;

    public PanierController(PanierService panierService) {
        this.panierService = panierService;
    }

    // Panier en cours d'un utilisateur (créé s'il n'existe pas)
    @GetMapping("/utilisateur/{utilisateurId}")
    public Panier panierEnCours(@PathVariable Integer utilisateurId) {
        return panierService.panierEnCours(utilisateurId);
    }

    // Ajouter une ligne (produit + taille + garnitures + quantité)
    @PostMapping("/{panierId}/lignes")
    public Panier ajouterLigne(@PathVariable Integer panierId,
                               @Valid @RequestBody LignePanierRequest request) {
        return panierService.ajouterLigne(panierId, request);
    }

    // Retirer une ligne
    @DeleteMapping("/{panierId}/lignes/{ligneId}")
    public Panier supprimerLigne(@PathVariable Integer panierId, @PathVariable Integer ligneId) {
        return panierService.supprimerLigne(panierId, ligneId);
    }

    // Valider le panier : crée la commande
    @PostMapping("/{panierId}/valider")
    public Commande valider(@PathVariable Integer panierId) {
        return panierService.valider(panierId);
    }
}