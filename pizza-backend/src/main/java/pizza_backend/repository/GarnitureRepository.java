package pizza_backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import pizza_backend.entity.Garniture;

public interface GarnitureRepository extends JpaRepository<Garniture, Integer> {
}
