package pizza_backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import pizza_backend.entity.Commande;
import pizza_backend.entity.StatutCommande;

public interface CommandeRepository extends JpaRepository<Commande, Integer> {

    List<Commande> findByUtilisateurId(Integer utilisateurId);

    List<Commande> findByStatut(StatutCommande statut);
}