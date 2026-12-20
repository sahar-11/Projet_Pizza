package pizza_backend.service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import pizza_backend.dto.LignePanierRequest;
import pizza_backend.dto.ReceptionRequest;
import pizza_backend.entity.*;
import pizza_backend.repository.*;

@Service
public class PanierService {

    private final PanierRepository panierRepository;
    private final UtilisateurRepository utilisateurRepository;
    private final ProduitRepository produitRepository;
    private final TailleRepository tailleRepository;
    private final GarnitureRepository garnitureRepository;
    private final CommandeRepository commandeRepository;

    public PanierService(PanierRepository panierRepository,
                         UtilisateurRepository utilisateurRepository,
                         ProduitRepository produitRepository,
                         TailleRepository tailleRepository,
                         GarnitureRepository garnitureRepository,
                         CommandeRepository commandeRepository) {
        this.panierRepository = panierRepository;
        this.utilisateurRepository = utilisateurRepository;
        this.produitRepository = produitRepository;
        this.tailleRepository = tailleRepository;
        this.garnitureRepository = garnitureRepository;
        this.commandeRepository = commandeRepository;
    }

    /** Retourne le panier EN_COURS de l'utilisateur, le crée s'il n'existe pas. */
    @Transactional
    public Panier panierEnCours(Integer utilisateurId) {
        return panierRepository
                .findFirstByUtilisateurIdAndStatut(utilisateurId, StatutPanier.EN_COURS)
                .orElseGet(() -> {
                    Utilisateur u = utilisateurRepository.findById(utilisateurId)
                            .orElseThrow(() -> new ResponseStatusException(
                                    HttpStatus.NOT_FOUND, "Utilisateur introuvable"));
                    Panier p = new Panier();
                    p.setUtilisateur(u);
                    return panierRepository.save(p);
                });
    }

    @Transactional
    public Panier ajouterLigne(Integer panierId, LignePanierRequest req) {
        Panier panier = getPanierModifiable(panierId);

        Produit produit = produitRepository.findById(req.getProduitId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Produit introuvable"));
        if (!produit.isDisponible()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Produit non disponible : " + produit.getNom());
        }

        Taille taille = tailleRepository.findById(req.getTailleId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Taille introuvable"));

        List<Integer> ids = req.getGarnitureIds() == null ? List.of()
                : req.getGarnitureIds().stream().distinct().collect(Collectors.toList());
        Set<Garniture> garnitures = new HashSet<>(garnitureRepository.findAllById(ids));
        if (garnitures.size() != ids.size()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Garniture introuvable");
        }

        // Prix unitaire = prix du produit + supplément de taille + suppléments de garnitures
        BigDecimal prix = produit.getPrix().add(taille.getSupplement());
        for (Garniture g : garnitures) {
            prix = prix.add(g.getPrixSupplement());
        }

        LignePanier ligne = new LignePanier();
        ligne.setPanier(panier);
        ligne.setProduit(produit);
        ligne.setTaille(taille);
        ligne.setQuantite(req.getQuantite());
        ligne.setPrixUnitaire(prix.setScale(2, RoundingMode.HALF_UP));
        ligne.setGarnitures(garnitures);

        panier.getLignes().add(ligne);
        return panierRepository.saveAndFlush(panier);
    }

    /** US9 : modifier la quantité d'une ligne du panier. */
    @Transactional
    public Panier modifierQuantite(Integer panierId, Integer ligneId, int quantite) {
        if (quantite < 1) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "La quantité doit être au moins 1");
        }
        Panier panier = getPanierModifiable(panierId);
        LignePanier ligne = panier.getLignes().stream()
                .filter(l -> l.getId().equals(ligneId))
                .findFirst()
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Ligne introuvable dans ce panier"));
        ligne.setQuantite(quantite);
        return panierRepository.saveAndFlush(panier);
    }

    /** US9 : supprimer une ligne du panier. */
    @Transactional
    public Panier supprimerLigne(Integer panierId, Integer ligneId) {
        Panier panier = getPanierModifiable(panierId);
        boolean supprime = panier.getLignes().removeIf(l -> l.getId().equals(ligneId));
        if (!supprime) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Ligne introuvable dans ce panier");
        }
        return panierRepository.saveAndFlush(panier);
    }

    /** Transforme le panier en commande (US7 : avec livraison ou retrait) et marque le panier comme VALIDE. */
    @Transactional
    public Commande valider(Integer panierId, ReceptionRequest reception) {
        Panier panier = getPanierModifiable(panierId);
        if (panier.getLignes().isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Le panier est vide");
        }

        Commande commande = new Commande();
        commande.setUtilisateur(panier.getUtilisateur());
        CommandeService.appliquerReception(commande, panier.getUtilisateur(),
                reception == null ? null : reception.getModeReception(),
                reception == null ? null : reception.getAdresseLivraison());

        BigDecimal total = BigDecimal.ZERO;
        for (LignePanier lp : panier.getLignes()) {
            LigneCommande lc = new LigneCommande();
            lc.setCommande(commande);
            lc.setProduit(lp.getProduit());
            lc.setTaille(lp.getTaille());
            lc.setQuantite(lp.getQuantite());
            lc.setPrixUnitaire(lp.getPrixUnitaire());
            if (!lp.getGarnitures().isEmpty()) {
                lc.setDetails("Garnitures : " + lp.getGarnitures().stream()
                        .map(Garniture::getNom).sorted().collect(Collectors.joining(", ")));
            }
            commande.getLignes().add(lc);

            total = total.add(lp.getPrixUnitaire().multiply(BigDecimal.valueOf(lp.getQuantite())));
        }
        commande.setTotal(total.setScale(2, RoundingMode.HALF_UP));

        panier.setStatut(StatutPanier.VALIDE);
        panierRepository.save(panier);
        return commandeRepository.saveAndFlush(commande);
    }

    private Panier getPanierModifiable(Integer panierId) {
        Panier panier = panierRepository.findById(panierId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Panier introuvable"));
        if (panier.getStatut() != StatutPanier.EN_COURS) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Ce panier est déjà validé");
        }
        return panier;
    }
}
