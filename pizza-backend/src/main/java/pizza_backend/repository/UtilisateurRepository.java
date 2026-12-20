package pizza_backend.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import pizza_backend.entity.Utilisateur;

public interface UtilisateurRepository extends JpaRepository<Utilisateur, Integer> {

    Optional<Utilisateur> findByEmail(String email);
}