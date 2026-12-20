package pizza_backend.service;

import java.math.BigDecimal;
import java.math.RoundingMode;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import pizza_backend.dto.CommandePersonnaliseeRequest;
import pizza_backend.dto.ReceptionRequest;
import pizza_backend.entity.Commande;
import pizza_backend.entity.LigneCommande;
import pizza_backend.entity.ModeReception;
import pizza_backend.entity.Produit;
import pizza_backend.entity.Taille;
import pizza_backend.entity.Utilisateur;
import pizza_backend.repository.CommandeRepository;
import pizza_backend.repository.ProduitRepository;
import pizza_backend.repository.TailleRepository;
import pizza_backend.repository.UtilisateurRepository;

@Service
public class CommandeService {

    private static final String PRODUIT_PERSONNALISE = "Pizza personnalisée";

    private final CommandeRepository commandeRepository;
    private final UtilisateurRepository utilisateurRepository;
    private final ProduitRepository produitRepository;
    private final TailleRepository tailleRepository;

    public CommandeService(CommandeRepository commandeRepository,
                           UtilisateurRepository utilisateurRepository,
                           ProduitRepository produitRepository,
                           TailleRepository tailleRepository) {
        this.commandeRepository = commandeRepository;
        this.utilisateurRepository = utilisateurRepository;
        this.produitRepository = produitRepository;
        this.tailleRepository = tailleRepository;
    }

    /** Crée une commande à partir des pizzas composées sur le site. */
    @Transactional
    public Commande creerPersonnalisee(CommandePersonnaliseeRequest req) {
        Utilisateur utilisateur = utilisateurRepository.findById(req.getUtilisateurId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Utilisateur introuvable"));

        Produit produit = produitPersonnalise();

        Commande commande = new Commande();
        commande.setUtilisateur(utilisateur);
        appliquerReception(commande, utilisateur, req.getModeReception(), req.getAdresseLivraison());

        BigDecimal total = BigDecimal.ZERO;
        for (CommandePersonnaliseeRequest.Ligne l : req.getLignes()) {
            Taille taille = tailleRepository.findFirstByNomIgnoreCase(l.getTaille().trim())
                    .orElseGet(() -> {
                        Taille t = new Taille();
                        t.setNom(l.getTaille().trim());
                        return tailleRepository.save(t);
                    });

            LigneCommande lc = new LigneCommande();
            lc.setCommande(commande);
            lc.setProduit(produit);
            lc.setTaille(taille);
            lc.setQuantite(l.getQuantite());
            lc.setPrixUnitaire(l.getPrixUnitaire().setScale(2, RoundingMode.HALF_UP));
            lc.setDetails(l.getDetails());
            commande.getLignes().add(lc);

            total = total.add(lc.getPrixUnitaire().multiply(BigDecimal.valueOf(lc.getQuantite())));
        }
        commande.setTotal(total.setScale(2, RoundingMode.HALF_UP));

        return commandeRepository.saveAndFlush(commande);
    }

    /**
     * US15 : recommander = créer une NOUVELLE commande identique à une ancienne.
     * Sans mode dans la requête, on reprend le mode (et l'adresse) de l'ancienne commande.
     */
    @Transactional
    public Commande recommander(Integer commandeId, ReceptionRequest reception) {
        Commande ancienne = commandeRepository.findById(commandeId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Commande introuvable"));

        Commande nouvelle = new Commande();
        nouvelle.setUtilisateur(ancienne.getUtilisateur());

        if (reception != null && reception.getModeReception() != null) {
            appliquerReception(nouvelle, ancienne.getUtilisateur(),
                    reception.getModeReception(), reception.getAdresseLivraison());
        } else {
            appliquerReception(nouvelle, ancienne.getUtilisateur(),
                    ancienne.getModeReception(), ancienne.getAdresseLivraison());
        }

        BigDecimal total = BigDecimal.ZERO;
        for (LigneCommande l : ancienne.getLignes()) {
            LigneCommande lc = new LigneCommande();
            lc.setCommande(nouvelle);
            lc.setProduit(l.getProduit());
            lc.setTaille(l.getTaille());
            lc.setQuantite(l.getQuantite());
            lc.setPrixUnitaire(l.getPrixUnitaire());
            lc.setDetails(l.getDetails());
            nouvelle.getLignes().add(lc);
            total = total.add(l.getPrixUnitaire().multiply(BigDecimal.valueOf(l.getQuantite())));
        }
        nouvelle.setTotal(total.setScale(2, RoundingMode.HALF_UP));
        return commandeRepository.saveAndFlush(nouvelle);
    }

    /** US7 : applique livraison / retrait sur une commande (adresse du profil si non précisée). */
    public static void appliquerReception(Commande commande, Utilisateur utilisateur,
                                          ModeReception mode, String adresse) {
        ModeReception m = (mode == null) ? ModeReception.RETRAIT : mode;
        commande.setModeReception(m);
        if (m == ModeReception.LIVRAISON) {
            String a = (adresse != null && !adresse.isBlank()) ? adresse.trim() : utilisateur.getAdresse();
            if (a == null || a.isBlank()) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Adresse de livraison obligatoire");
            }
            commande.setAdresseLivraison(a);
        } else {
            commande.setAdresseLivraison(null);
        }
    }

    // Produit "fourre-tout" pour les pizzas composées (créé une seule fois, caché du menu)
    private Produit produitPersonnalise() {
        return produitRepository.findFirstByNom(PRODUIT_PERSONNALISE).orElseGet(() -> {
            Produit p = new Produit();
            p.setNom(PRODUIT_PERSONNALISE);
            p.setDescription("Pizza composée par le client sur le site");
            p.setPrix(BigDecimal.TEN);
            p.setDisponible(false);
            return produitRepository.save(p);
        });
    }
}
