package pizza_backend.controller;

import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import pizza_backend.dto.LignePanierRequest;
import pizza_backend.dto.ReceptionRequest;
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

    // US9 : modifier la quantité d'une ligne
    @PutMapping("/{panierId}/lignes/{ligneId}")
    public Panier modifierQuantite(@PathVariable Integer panierId,
                                   @PathVariable Integer ligneId,
                                   @RequestParam int quantite) {
        return panierService.modifierQuantite(panierId, ligneId, quantite);
    }

    // US9 : retirer une ligne
    @DeleteMapping("/{panierId}/lignes/{ligneId}")
    public Panier supprimerLigne(@PathVariable Integer panierId, @PathVariable Integer ligneId) {
        return panierService.supprimerLigne(panierId, ligneId);
    }

    // Valider le panier : crée la commande (US7 : body facultatif avec modeReception + adresseLivraison)
    @PostMapping("/{panierId}/valider")
    public Commande valider(@PathVariable Integer panierId,
                            @RequestBody(required = false) ReceptionRequest reception) {
        return panierService.valider(panierId, reception);
    }
}
