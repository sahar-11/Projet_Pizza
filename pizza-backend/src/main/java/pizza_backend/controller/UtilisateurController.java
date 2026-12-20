package pizza_backend.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import jakarta.validation.Valid;
import pizza_backend.dto.ProfilRequest;
import pizza_backend.entity.Utilisateur;
import pizza_backend.repository.UtilisateurRepository;

@RestController
@RequestMapping("/api/utilisateurs")
@CrossOrigin(origins = "*")
public class UtilisateurController {

    private final UtilisateurRepository utilisateurRepository;

    public UtilisateurController(UtilisateurRepository utilisateurRepository) {
        this.utilisateurRepository = utilisateurRepository;
    }

    @GetMapping
    public List<Utilisateur> getAll() {
        return utilisateurRepository.findAll();
    }

    // US3 : consulter le profil
    @GetMapping("/{id}")
    public ResponseEntity<Utilisateur> getById(@PathVariable Integer id) {
        return utilisateurRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public Utilisateur add(@Valid @RequestBody Utilisateur utilisateur) {
        utilisateur.setId(null);
        return utilisateurRepository.save(utilisateur);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Utilisateur> update(@PathVariable Integer id, @Valid @RequestBody Utilisateur nouveau) {
        return utilisateurRepository.findById(id).map(u -> {
            u.setNom(nouveau.getNom());
            u.setPrenom(nouveau.getPrenom());
            u.setEmail(nouveau.getEmail());
            u.setMotDePass(nouveau.getMotDePass());
            u.setTelephone(nouveau.getTelephone());
            u.setAdresse(nouveau.getAdresse());
            return ResponseEntity.ok(utilisateurRepository.save(u));
        }).orElse(ResponseEntity.notFound().build());
    }

    // US3 : modifier le profil (sans devoir renvoyer le mot de passe)
    @PutMapping("/{id}/profil")
    public Utilisateur modifierProfil(@PathVariable Integer id, @Valid @RequestBody ProfilRequest req) {
        Utilisateur u = utilisateurRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Utilisateur introuvable"));

        String email = req.getEmail().trim();
        utilisateurRepository.findByEmail(email)
                .filter(autre -> !autre.getId().equals(id))
                .ifPresent(autre -> {
                    throw new ResponseStatusException(HttpStatus.CONFLICT, "Cet email est déjà utilisé");
                });

        if (req.getNouveauMotDePasse() != null && !req.getNouveauMotDePasse().isBlank()) {
            if (req.getAncienMotDePasse() == null || !req.getAncienMotDePasse().equals(u.getMotDePass())) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Ancien mot de passe incorrect");
            }
            u.setMotDePass(req.getNouveauMotDePasse());
        }

        u.setNom(req.getNom().trim());
        u.setPrenom(req.getPrenom().trim());
        u.setEmail(email);
        u.setTelephone(req.getTelephone());
        u.setAdresse(req.getAdresse());
        return utilisateurRepository.save(u);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Integer id) {
        if (!utilisateurRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        utilisateurRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
