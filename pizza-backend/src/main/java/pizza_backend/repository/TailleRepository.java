package pizza_backend.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import pizza_backend.entity.Taille;

public interface TailleRepository extends JpaRepository<Taille, Integer> {

    Optional<Taille> findFirstByNomIgnoreCase(String nom);
}