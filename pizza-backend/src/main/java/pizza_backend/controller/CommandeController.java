package pizza_backend.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import pizza_backend.dto.CommandePersonnaliseeRequest;
import pizza_backend.dto.ReceptionRequest;
import pizza_backend.entity.Commande;
import pizza_backend.entity.StatutCommande;
import pizza_backend.repository.CommandeRepository;
import pizza_backend.service.CommandeService;

@RestController
@RequestMapping("/api/commandes")
@CrossOrigin(origins = "*")
public class CommandeController {

    private final CommandeRepository commandeRepository;
    private final CommandeService commandeService;

    public CommandeController(CommandeRepository commandeRepository, CommandeService commandeService) {
        this.commandeRepository = commandeRepository;
        this.commandeService = commandeService;
    }

    // Commande envoyée par le site : une ou plusieurs pizzas composées par le client
    @PostMapping("/personnalisee")
    public Commande creerPersonnalisee(@Valid @RequestBody CommandePersonnaliseeRequest request) {
        return commandeService.creerPersonnalisee(request);
    }

    // Sprint 2 (US15) : recommander une ancienne commande (crée une nouvelle commande identique)
    @PostMapping("/{id}/recommander")
    @ResponseStatus(HttpStatus.CREATED)
    public Commande recommander(@PathVariable Integer id,
                                @RequestBody(required = false) ReceptionRequest reception) {
        return commandeService.recommander(id, reception);
    }

    @GetMapping
    public List<Commande> getAll() {
        return commandeRepository.findAll();
    }

    // US12 : suivi du statut d'une commande
    @GetMapping("/{id}")
    public ResponseEntity<Commande> getById(@PathVariable Integer id) {
        return commandeRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // US13 : historique des commandes d'un utilisateur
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
