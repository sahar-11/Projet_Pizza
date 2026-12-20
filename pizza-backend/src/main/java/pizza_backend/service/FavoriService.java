package pizza_backend.service;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import pizza_backend.dto.FavoriRequest;
import pizza_backend.dto.ReceptionRequest;
import pizza_backend.entity.Commande;
import pizza_backend.entity.Favori;
import pizza_backend.entity.Utilisateur;
import pizza_backend.repository.CommandeRepository;
import pizza_backend.repository.FavoriRepository;
import pizza_backend.repository.UtilisateurRepository;

/** US14 (ajouter aux favoris) et US15 (recommander une commande favorite). */
@Service
public class FavoriService {

    private final FavoriRepository favoriRepository;
    private final UtilisateurRepository utilisateurRepository;
    private final CommandeRepository commandeRepository;
    private final CommandeService commandeService;

    public FavoriService(FavoriRepository favoriRepository,
                         UtilisateurRepository utilisateurRepository,
                         CommandeRepository commandeRepository,
                         CommandeService commandeService) {
        this.favoriRepository = favoriRepository;
        this.utilisateurRepository = utilisateurRepository;
        this.commandeRepository = commandeRepository;
        this.commandeService = commandeService;
    }

    public List<Favori> listeParUtilisateur(Integer utilisateurId) {
        return favoriRepository.findByUtilisateurId(utilisateurId);
    }

    @Transactional
    public Favori ajouter(FavoriRequest req) {
        Utilisateur u = utilisateurRepository.findById(req.getUtilisateurId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Utilisateur introuvable"));
        Commande c = commandeRepository.findById(req.getCommandeId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Commande introuvable"));
        if (!c.getUtilisateur().getId().equals(u.getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Cette commande n'est pas la vôtre");
        }
        if (favoriRepository.existsByUtilisateurIdAndCommandeId(u.getId(), c.getId())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Cette commande est déjà dans vos favoris");
        }
        Favori f = new Favori();
        f.setUtilisateur(u);
        f.setCommande(c);
        f.setNom((req.getNom() == null || req.getNom().isBlank()) ? "Commande #" + c.getId() : req.getNom().trim());
        return favoriRepository.save(f);
    }

    public void supprimer(Integer id) {
        if (!favoriRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Favori introuvable");
        }
        favoriRepository.deleteById(id);
    }

    /** US15 : crée une nouvelle commande identique à la commande favorite. */
    @Transactional
    public Commande recommander(Integer favoriId, ReceptionRequest reception) {
        Favori f = favoriRepository.findById(favoriId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Favori introuvable"));
        return commandeService.recommander(f.getCommande().getId(), reception);
    }
}
