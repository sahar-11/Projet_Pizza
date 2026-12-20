package pizza_backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import pizza_backend.entity.Favori;

public interface FavoriRepository extends JpaRepository<Favori, Integer> {

    List<Favori> findByUtilisateurId(Integer utilisateurId);

    boolean existsByUtilisateurIdAndCommandeId(Integer utilisateurId, Integer commandeId);
}
