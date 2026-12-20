package pizza_backend.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import pizza_backend.dto.FavoriRequest;
import pizza_backend.dto.ReceptionRequest;
import pizza_backend.entity.Commande;
import pizza_backend.entity.Favori;
import pizza_backend.service.FavoriService;

@RestController
@RequestMapping("/api/favoris")
@CrossOrigin(origins = "*")
public class FavoriController {

    private final FavoriService favoriService;

    public FavoriController(FavoriService favoriService) {
        this.favoriService = favoriService;
    }

    @GetMapping("/utilisateur/{utilisateurId}")
    public List<Favori> liste(@PathVariable Integer utilisateurId) {
        return favoriService.listeParUtilisateur(utilisateurId);
    }

    // US14
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Favori ajouter(@Valid @RequestBody FavoriRequest request) {
        return favoriService.ajouter(request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void supprimer(@PathVariable Integer id) {
        favoriService.supprimer(id);
    }

    // US15
    @PostMapping("/{id}/recommander")
    @ResponseStatus(HttpStatus.CREATED)
    public Commande recommander(@PathVariable Integer id,
                                @RequestBody(required = false) ReceptionRequest reception) {
        return favoriService.recommander(id, reception);
    }
}
