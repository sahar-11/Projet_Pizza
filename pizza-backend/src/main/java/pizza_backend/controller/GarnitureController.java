package pizza_backend.controller;

import java.util.List;

import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import pizza_backend.entity.Garniture;
import pizza_backend.repository.GarnitureRepository;

@RestController
@RequestMapping("/api/garnitures")
@CrossOrigin(origins = "*")
public class GarnitureController {

    private final GarnitureRepository garnitureRepository;

    public GarnitureController(GarnitureRepository garnitureRepository) {
        this.garnitureRepository = garnitureRepository;
    }

    @GetMapping
    public List<Garniture> getAll() {
        return garnitureRepository.findAll();
    }

    @PostMapping
    public Garniture add(@Valid @RequestBody Garniture garniture) {
        garniture.setId(null);
        return garnitureRepository.save(garniture);
    }
}
