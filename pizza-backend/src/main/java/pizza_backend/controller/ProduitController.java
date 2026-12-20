package pizza_backend.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import pizza_backend.entity.Produit;
import pizza_backend.repository.ProduitRepository;

@RestController
@RequestMapping("/api/produits")
@CrossOrigin(origins = "*")
public class ProduitController {

    private final ProduitRepository produitRepository;

    public ProduitController(ProduitRepository produitRepository) {
        this.produitRepository = produitRepository;
    }

    // Tous les produits
    @GetMapping
    public List<Produit> getAll() {
        return produitRepository.findAll();
    }

    // Seulement les produits disponibles
    @GetMapping("/disponibles")
    public List<Produit> getDisponibles() {
        return produitRepository.findByDisponibleTrue();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Produit> getById(@PathVariable Integer id) {
        return produitRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public Produit add(@Valid @RequestBody Produit produit) {
        produit.setId(null);
        return produitRepository.save(produit);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Produit> update(@PathVariable Integer id, @Valid @RequestBody Produit nouveau) {
        return produitRepository.findById(id).map(p -> {
            p.setNom(nouveau.getNom());
            p.setDescription(nouveau.getDescription());
            p.setPrix(nouveau.getPrix());
            p.setDisponible(nouveau.isDisponible());
            return ResponseEntity.ok(produitRepository.save(p));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Integer id) {
        if (!produitRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        produitRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}