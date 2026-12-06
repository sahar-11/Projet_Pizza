import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { getUser } from "../Auth";
import { clearCart } from "../Cart";
import { PizzaSvg } from "../Home/Home";
import "./Confirmation.css";

const formatPrice = (n) => `${n.toString().replace(".", ",")} DT`;

const MODES = [
  { id: "livraison", label: "🛵 Livraison" },
  { id: "retrait", label: "🏪 Retrait sur place" },
];

const STATUS = ["Commande reçue", "En préparation", "Prête", "Terminée"];

function loadOrder() {
  try {
    const raw = sessionStorage.getItem("pendingOrder");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function clearOrder() {
  try {
    sessionStorage.removeItem("pendingOrder");
  } catch {
    /* ignoré */
  }
  // La commande est passée : on vide aussi le panier
  clearCart();
}

export default function Confirmation() {
  const [order] = useState(loadOrder);
  const [orderNumber] = useState(() => `PP-${Math.floor(1000 + Math.random() * 9000)}`);
  const [orderDate] = useState(() => new Date().toLocaleString("fr-FR", { dateStyle: "long", timeStyle: "short" }));
  const [mode, setMode] = useState("livraison");

  // Page réservée aux utilisateurs connectés
  if (!getUser()) {
    return <Navigate to="/login" />;
  }

  if (!order) {
    return (
      <div className="conf-page">
        <div className="conf-card conf-empty">
          <h1>Aucune commande en cours</h1>
          <p>Composez d'abord votre pizza sur la page d'accueil.</p>
          <Link to="/" className="conf-btn conf-btn-gold">
            Retour à l'accueil
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="conf-page">
      <div className="conf-card">
        <div className="conf-check" aria-hidden="true">
          <svg viewBox="0 0 52 52">
            <circle cx="26" cy="26" r="24" />
            <path d="M14 27 l8 8 l16 -17" />
          </svg>
        </div>

        <h1>Commande confirmée !</h1>
        <p className="conf-sub">
          Merci, votre commande a bien été passée et sera préparée très bientôt.
        </p>

        <div className="conf-meta">
          <span>
            N° <strong>{orderNumber}</strong>
          </span>
          <span>{orderDate}</span>
        </div>

        {order.items.map((it) => (
          <div className="conf-recap" key={it.id}>
            <div className="conf-pizza">
              <PizzaSvg toppings={it.toppingKeys} />
            </div>
            <dl>
              <div>
                <dt>Taille</dt>
                <dd>
                  {it.sizeLabel} × {it.qty}
                </dd>
              </div>
              <div>
                <dt>Garnitures</dt>
                <dd>
                  {it.toppingLabels.length > 0
                    ? it.toppingLabels.join(", ")
                    : "Tomate et mozzarella"}
                </dd>
              </div>
              <div>
                <dt>Sous-total</dt>
                <dd>{formatPrice(Math.round(it.unitPrice * it.qty * 100) / 100)}</dd>
              </div>
            </dl>
          </div>
        ))}

        <div className="conf-grand-total">
          <span>Total</span>
          <strong>{formatPrice(order.total)}</strong>
        </div>

        <h2>Mode de réception</h2>
        <div className="conf-modes">
          {MODES.map((m) => (
            <button
              type="button"
              key={m.id}
              className={`conf-mode ${mode === m.id ? "active" : ""}`}
              onClick={() => setMode(m.id)}
            >
              {m.label}
            </button>
          ))}
        </div>
        <p className="conf-info">
          {mode === "livraison"
            ? "Votre pizza vous sera livrée à l'adresse de votre compte."
            : "Vous pourrez retirer votre pizza directement à la pizzeria."}
        </p>

        <h2>Suivi de la commande</h2>
        <ol className="conf-status">
          {STATUS.map((s, i) => (
            <li key={s} className={i === 0 ? "done" : ""}>
              <span className="dot">{i === 0 ? "✓" : i + 1}</span>
              {s}
            </li>
          ))}
        </ol>

        <div className="conf-actions">
          <Link to="/" className="conf-btn conf-btn-gold" onClick={clearOrder}>
            Nouvelle commande
          </Link>
          <Link to="/" className="conf-btn conf-btn-ghost" onClick={clearOrder}>
            Retour à l'accueil
          </Link>
        </div>
      </div>
    </div>
  );
}