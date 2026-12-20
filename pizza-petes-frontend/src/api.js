// Communication avec le backend Spring Boot.
// L'adresse du serveur se règle dans le fichier .env (VITE_API_URL).
const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8080";

async function request(path, options = {}) {
  let res;
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      headers: { "Content-Type": "application/json" },
      ...options,
    });
  } catch {
    throw new Error("Impossible de joindre le serveur. Vérifiez que le backend est démarré.");
  }
  if (!res.ok) {
    const err = new Error(`Erreur ${res.status}`);
    err.status = res.status;
    throw err;
  }
  return res.status === 204 ? null : res.json();
}

// Inscription : crée l'utilisateur dans la base de données
export function registerUser({ lastName, firstName, email, password }) {
  return request("/api/utilisateurs", {
    method: "POST",
    body: JSON.stringify({ nom: lastName, prenom: firstName, email, motDePass: password }),
  });
}

// Connexion : renvoie l'utilisateur si l'email et le mot de passe sont bons
export function loginUser({ email, password }) {
  return request("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

// Une pizza composée -> une ligne de commande
function pizzaToLine(p) {
  const garnitures = p.toppingLabels && p.toppingLabels.length > 0 ? p.toppingLabels.join(", ") : "aucune";
  const details = [p.crustLabel && `Pâte : ${p.crustLabel}`, p.sauceLabel && `Sauce : ${p.sauceLabel}`, `Garnitures : ${garnitures}`]
    .filter(Boolean)
    .join(" | ");
  return { taille: p.sizeLabel, quantite: 1, prixUnitaire: Number(p.total.toFixed(2)), details };
}

// Envoie la commande (une ou plusieurs pizzas) au backend
export function createOrder(userId, pizzas) {
  return request("/api/commandes/personnalisee", {
    method: "POST",
    body: JSON.stringify({ utilisateurId: userId, lignes: pizzas.map(pizzaToLine) }),
  });
}
