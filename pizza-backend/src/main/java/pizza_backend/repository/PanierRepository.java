package pizza_backend.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import pizza_backend.entity.Panier;
import pizza_backend.entity.StatutPanier;

public interface PanierRepository extends JpaRepository<Panier, Integer> {

    Optional<Panier> findFirstByUtilisateurIdAndStatut(Integer utilisateurId, StatutPanier statut);
}
