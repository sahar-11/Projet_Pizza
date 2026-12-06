import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getUser, logoutUser } from "../Auth";
import { addToCart, getCart, cartCount } from "../Cart";
import "./Home.css";

/* ---------- Données ---------- */
const TOPPINGS = {
  pepperoni: { label: "Pepperoni", price: 2.5 },
  champignons: { label: "Champignons", price: 2 },
  olives: { label: "Olives", price: 1.5 },
  poivrons: { label: "Poivrons", price: 1.5 },
  basilic: { label: "Basilic", price: 1 },
};

const SIZES = [
  { id: "S", label: "Petite", price: 10, scale: 0.78 },
  { id: "M", label: "Moyenne", price: 14, scale: 0.89 },
  { id: "L", label: "Grande", price: 18, scale: 1 },
];

const CLASSICS = [
  { name: "Margherita", desc: "Tomate, mozzarella et basilic frais", toppings: ["basilic"], price: 12 },
  { name: "Pepperoni", desc: "Mozzarella fondante et pepperoni", toppings: ["pepperoni"], price: 15 },
  { name: "Végétarienne", desc: "Champignons, olives et poivrons", toppings: ["champignons", "olives", "poivrons"], price: 14 },
  { name: "Royale", desc: "Pepperoni, champignons et olives", toppings: ["pepperoni", "champignons", "olives"], price: 17 },
];

const MARQUEE = [
  "Craft-a-Pizza",
  "Prix calculé automatiquement",
  "Re-order my fave",
  "Surprise me",
  "Suivi de commande",
  "Web + Mobile",
];

const STEPS = [
  { n: "01", title: "Créez votre compte", text: "Une inscription rapide pour accéder à tous les services." },
  { n: "02", title: "Composez votre pizza", text: "Taille, pâte et garnitures : vous décidez de tout." },
  { n: "03", title: "Validez la commande", text: "Livraison ou retrait sur place, au choix." },
  { n: "04", title: "Suivez et recommandez", text: "Historique, favoris et état de la commande." },
];

const formatPrice = (n) => `${n.toString().replace(".", ",")} DT`;

/* ---------- Illustration : pizza en SVG ---------- */
function ring(n, r, offset = 0) {
  return Array.from({ length: n }, (_, i) => {
    const deg = (i * 360) / n + offset;
    const a = (deg * Math.PI) / 180;
    return { x: 100 + r * Math.cos(a), y: 100 + r * Math.sin(a), deg };
  });
}

const CHEESE_BIG = ring(8, 55, 20);
const CHEESE_SMALL = ring(6, 30, 0);
const POS = {
  pepperoni: ring(6, 46, 0),
  champignons: ring(4, 24, 45),
  olives: ring(8, 64, 0),
  poivrons: ring(6, 70, 22),
  basilic: ring(3, 12, 90),
};

export function PizzaSvg({ toppings = [], className = "" }) {
  const has = (t) => toppings.includes(t);
  return (
    <svg viewBox="0 0 200 200" className={`pizza-svg ${className}`} role="img" aria-label="Pizza">
      <circle cx="100" cy="100" r="96" fill="#d9a35b" />
      <circle cx="100" cy="100" r="96" fill="none" stroke="#b97d34" strokeWidth="2" />
      <circle cx="100" cy="100" r="82" fill="#d8402c" />
      <circle cx="100" cy="100" r="78" fill="#f7d77e" />

      {CHEESE_BIG.map((p, i) => (
        <circle key={`cb${i}`} cx={p.x} cy={p.y} r="9" fill="#fbe6a0" opacity="0.8" />
      ))}
      {CHEESE_SMALL.map((p, i) => (
        <circle key={`cs${i}`} cx={p.x} cy={p.y} r="7" fill="#efc65f" opacity="0.7" />
      ))}

      {has("pepperoni") &&
        POS.pepperoni.map((p, i) => (
          <g key={`pe${i}`} transform={`translate(${p.x} ${p.y})`}>
            <circle r="10" fill="#b3261e" stroke="#7f1914" strokeWidth="1.5" />
            <circle cx="-3" cy="-2" r="1.5" fill="#7f1914" />
            <circle cx="3" cy="2" r="1.5" fill="#7f1914" />
          </g>
        ))}

      {has("champignons") &&
        POS.champignons.map((p, i) => (
          <g key={`ch${i}`} transform={`translate(${p.x} ${p.y}) rotate(${p.deg})`}>
            <rect x="-2" y="1" width="4" height="7" rx="1.5" fill="#e6d8c1" />
            <ellipse rx="8" ry="6" fill="#efe4d2" stroke="#c9b79c" strokeWidth="1.2" />
          </g>
        ))}

      {has("olives") &&
        POS.olives.map((p, i) => (
          <circle key={`ol${i}`} cx={p.x} cy={p.y} r="4.5" fill="none" stroke="#2d2a26" strokeWidth="3" />
        ))}

      {has("poivrons") &&
        POS.poivrons.map((p, i) => (
          <rect
            key={`po${i}`}
            x={p.x - 6}
            y={p.y - 2.5}
            width="12"
            height="5"
            rx="2.5"
            fill="#3f9b4b"
            transform={`rotate(${p.deg + 90} ${p.x} ${p.y})`}
          />
        ))}

      {has("basilic") &&
        POS.basilic.map((p, i) => (
          <ellipse
            key={`ba${i}`}
            cx={p.x}
            cy={p.y}
            rx="8"
            ry="4"
            fill="#2f8a3c"
            stroke="#236b2e"
            strokeWidth="1"
            transform={`rotate(${p.deg} ${p.x} ${p.y})`}
          />
        ))}
    </svg>
  );
}

/* ---------- Page ---------- */
export default function Home() {
  const [sizeId, setSizeId] = useState("M");
  const [selected, setSelected] = useState(["pepperoni", "basilic"]);
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const [user, setUser] = useState(getUser);
  const [cartItems, setCartItems] = useState(getCart);
  const [added, setAdded] = useState(false);

  const handleLogout = () => {
    logoutUser();
    setUser(null);
  };

  const size = SIZES.find((s) => s.id === sizeId);
  const total =
    size.price + selected.reduce((sum, key) => sum + TOPPINGS[key].price, 0);

  const toggle = (key) =>
    setSelected((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );

  // Surprise me : taille et 2 à 4 garnitures au hasard
  const surprise = () => {
    const keys = Object.keys(TOPPINGS).sort(() => Math.random() - 0.5);
    const count = 2 + Math.floor(Math.random() * 3);
    setSelected(keys.slice(0, count));
    setSizeId(SIZES[Math.floor(Math.random() * SIZES.length)].id);
  };

  // La pizza composée, au format d'une ligne de panier
  const currentPizza = () => ({
    sizeId: size.id,
    sizeLabel: size.label,
    toppingKeys: selected,
    toppingLabels: selected.map((key) => TOPPINGS[key].label),
    unitPrice: total,
  });

  // Ajouter au panier : on reste sur la page pour continuer à composer
  const addPizza = () => {
    setCartItems(addToCart(currentPizza()));
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  // Commander : on ajoute la pizza puis on ouvre le panier
  const orderPizza = () => {
    addToCart(currentPizza());
    navigate("/cart");
  };

  return (
    <div className="home">
      {/* En-tête */}
      <header className="home-header">
        <a href="#accueil" className="home-logo">
          <PizzaSvg className="logo-pizza" toppings={["pepperoni"]} />
          <span>Pizza Pete's</span>
        </a>
        <button
          type="button"
          className="burger"
          aria-label="Menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span />
          <span />
          <span />
        </button>
        <div
          className={`home-menu ${menuOpen ? "open" : ""}`}
          onClick={() => setMenuOpen(false)}
        >
          <nav className="home-nav">
            <a href="#accueil">Accueil</a>
            <a href="#composer">Composer</a>
            <a href="#classiques">Classiques</a>
            <a href="#etapes">Étapes</a>
          </nav>
          <div className="home-actions">
            <Link to="/cart" className="cart-link" aria-label="Panier">
              🛒 Panier
              {cartCount(cartItems) > 0 && (
                <span className="cart-badge">{cartCount(cartItems)}</span>
              )}
            </Link>
            {user ? (
              <>
                <span className="home-hello">
                  Bonjour {user.firstName || user.email}
                </span>
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={handleLogout}
                >
                  Déconnexion
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn-ghost">
                  Connexion
                </Link>
                <Link to="/register" className="btn btn-gold">
                  S'inscrire
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero */}
      <section id="accueil" className="hero">
        <div className="hero-text">
          <span className="hero-badge">Web + Mobile · 100 % personnalisable</span>
          <h1>
            Pas deux pizzas <em>pareilles.</em>
          </h1>
          <p>
            Composez la vôtre en quelques clics, suivez votre commande et
            retrouvez vos favoris, depuis votre navigateur ou votre téléphone.
          </p>
          <div className="hero-buttons">
            <a href="#composer" className="btn btn-gold btn-lg">
              Composer ma pizza
            </a>
            <Link to="/register" className="btn btn-ghost btn-lg">
              Créer un compte
            </Link>
          </div>
        </div>
        <div className="hero-pizza">
          <PizzaSvg toppings={["pepperoni", "champignons", "olives", "basilic"]} />
        </div>
      </section>

      {/* Bandeau défilant */}
      <div className="marquee" aria-hidden="true">
        <div className="marquee-track">
          {[...MARQUEE, ...MARQUEE].map((item, i) => (
            <span key={i}>
              {item}
              <b>✦</b>
            </span>
          ))}
        </div>
      </div>

      {/* Composeur */}
      <section id="composer" className="section section-cream">
        <h2 className="section-title">Composez votre pizza</h2>
        <p className="section-sub">
          Choisissez la taille et vos garnitures : le prix se met à jour tout seul.
        </p>

        <div className="builder">
          <div className="builder-preview">
            <div className="builder-pizza" style={{ transform: `scale(${size.scale})` }}>
              <PizzaSvg toppings={selected} />
            </div>
          </div>

          <div className="builder-panel">
            <button type="button" className="btn btn-surprise" onClick={surprise}>
              🎲 Surprise me
            </button>

            <h3>1. Taille</h3>
            <div className="pill-group">
              {SIZES.map((s) => (
                <button
                  type="button"
                  key={s.id}
                  className={`pill ${sizeId === s.id ? "active" : ""}`}
                  onClick={() => setSizeId(s.id)}
                >
                  {s.label}
                  <small>{formatPrice(s.price)}</small>
                </button>
              ))}
            </div>

            <h3>2. Garnitures</h3>
            <div className="pill-group">
              {Object.entries(TOPPINGS).map(([key, t]) => (
                <button
                  type="button"
                  key={key}
                  className={`pill ${selected.includes(key) ? "active" : ""}`}
                  onClick={() => toggle(key)}
                >
                  {t.label}
                  <small>+ {formatPrice(t.price)}</small>
                </button>
              ))}
            </div>

            <div className="builder-total">
              <span>Total</span>
              <strong>{formatPrice(total)}</strong>
            </div>
            <button
              type="button"
              className="btn btn-outline btn-lg btn-block"
              onClick={addPizza}
            >
              Ajouter au panier
            </button>
            <button
              type="button"
              className="btn btn-tomato btn-lg btn-block btn-stack"
              onClick={orderPizza}
            >
              Commander cette pizza
            </button>
            {added && (
              <p className="builder-added" role="status">
                ✓ Pizza ajoutée au panier ({cartCount(cartItems)})
              </p>
            )}
            <p className="builder-note">Prix donnés à titre d'exemple.</p>
          </div>
        </div>
      </section>

      {/* Classiques */}
      <section id="classiques" className="section section-dark">
        <h2 className="section-title light">Nos classiques</h2>
        <p className="section-sub light">Une sélection pour commencer.</p>
        <div className="classics">
          {CLASSICS.map((c) => (
            <article className="classic-card" key={c.name}>
              <div className="classic-pizza">
                <PizzaSvg toppings={c.toppings} />
              </div>
              <h3>{c.name}</h3>
              <p>{c.desc}</p>
              <span className="classic-price">{formatPrice(c.price)}</span>
            </article>
          ))}
        </div>
      </section>

      {/* Étapes */}
      <section id="etapes" className="section section-cream">
        <h2 className="section-title">Comment ça marche</h2>
        <div className="steps">
          {STEPS.map((s) => (
            <div className="step" key={s.n}>
              <span className="step-n">{s.n}</span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Appel à l'action */}
      <section className="cta">
        <h2>Envie d'une pizza sur mesure ?</h2>
        <Link to="/register" className="btn btn-gold btn-lg">
          Créer mon compte
        </Link>
      </section>

      <footer className="home-footer">
        <span>© 2026 Pizza Pete's · 3LIG1 groupe 7 · ISG Bizerte</span>
        <span>
          <Link to="/login">Connexion</Link> · <Link to="/register">Inscription</Link>
        </span>
      </footer>
    </div>
  );
}