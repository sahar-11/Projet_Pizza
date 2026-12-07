package pizza_backend.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import pizza_backend.entity.Commande;
import pizza_backend.entity.StatutCommande;
import pizza_backend.repository.CommandeRepository;

@RestController
@RequestMapping("/api/commandes")
@CrossOrigin(origins = "*")
public class CommandeController {

    private final CommandeRepository commandeRepository;

    public CommandeController(CommandeRepository commandeRepository) {
        this.commandeRepository = commandeRepository;
    }

    @GetMapping
    public List<Commande> getAll() {
        return commandeRepository.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Commande> getById(@PathVariable Integer id) {
        return commandeRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/utilisateur/{utilisateurId}")
    public List<Commande> getByUtilisateur(@PathVariable Integer utilisateurId) {
        return commandeRepository.findByUtilisateurId(utilisateurId);
    }

    @GetMapping("/statut/{statut}")
    public List<Commande> getByStatut(@PathVariable StatutCommande statut) {
        return commandeRepository.findByStatut(statut);
    }

    @PutMapping("/{id}/statut")
    public ResponseEntity<Commande> changerStatut(@PathVariable Integer id,
                                                  @RequestParam StatutCommande statut) {
        return commandeRepository.findById(id).map(c -> {
            c.setStatut(statut);
            return ResponseEntity.ok(commandeRepository.save(c));
        }).orElse(ResponseEntity.notFound().build());
    }
}
