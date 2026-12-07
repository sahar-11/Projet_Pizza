package pizza_backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import pizza_backend.entity.Taille;

public interface TailleRepository extends JpaRepository<Taille, Integer> {
}