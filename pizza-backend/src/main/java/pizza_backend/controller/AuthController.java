package pizza_backend.controller;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import jakarta.validation.Valid;
import pizza_backend.dto.LoginRequest;
import pizza_backend.entity.Utilisateur;
import pizza_backend.repository.UtilisateurRepository;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthController {

    private final UtilisateurRepository utilisateurRepository;

    public AuthController(UtilisateurRepository utilisateurRepository) {
        this.utilisateurRepository = utilisateurRepository;
    }

    // Connexion : renvoie l'utilisateur si l'email et le mot de passe sont bons
    @PostMapping("/login")
    public Utilisateur login(@Valid @RequestBody LoginRequest request) {
        return utilisateurRepository.findByEmail(request.getEmail().trim())
                .filter(u -> u.getMotDePass().equals(request.getPassword()))
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED, "Email ou mot de passe incorrect"));
    }
}
