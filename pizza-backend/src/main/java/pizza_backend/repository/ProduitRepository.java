package pizza_backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import pizza_backend.entity.Produit;

public interface ProduitRepository extends JpaRepository<Produit, Integer> {

    List<Produit> findByDisponibleTrue();
}
