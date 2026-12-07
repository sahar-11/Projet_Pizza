package pizza_backend.controller;

import java.util.List;

import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import pizza_backend.entity.Taille;
import pizza_backend.repository.TailleRepository;

@RestController
@RequestMapping("/api/tailles")
@CrossOrigin(origins = "*")
public class TailleController {

    private final TailleRepository tailleRepository;

    public TailleController(TailleRepository tailleRepository) {
        this.tailleRepository = tailleRepository;
    }

    @GetMapping
    public List<Taille> getAll() {
        return tailleRepository.findAll();
    }

    @PostMapping
    public Taille add(@Valid @RequestBody Taille taille) {
        taille.setId(null);
        return tailleRepository.save(taille);
    }
}
