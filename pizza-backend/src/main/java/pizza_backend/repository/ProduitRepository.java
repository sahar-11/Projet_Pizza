package pizza_backend.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import pizza_backend.entity.Produit;

public interface ProduitRepository extends JpaRepository<Produit, Integer> {

    List<Produit> findByDisponibleTrue();

    Optional<Produit> findFirstByNom(String nom);
}
