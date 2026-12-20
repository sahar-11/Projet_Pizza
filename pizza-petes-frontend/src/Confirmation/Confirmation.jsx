import { useCallback, useEffect, useRef, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { getUser } from "../Auth";
import { createOrder } from "../api";
import ComposerPizza from "../Composer/ComposerPizza";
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

function saveOrder(order) {
  try {
    sessionStorage.setItem("pendingOrder", JSON.stringify(order));
  } catch {
    /* ignoré */
  }
}

function clearOrder() {
  try {
    sessionStorage.removeItem("pendingOrder");
  } catch {
    /* ignoré */
  }
}

export default function Confirmation() {
  const [order] = useState(loadOrder);
  const [orderDate] = useState(() => new Date().toLocaleString("fr-FR", { dateStyle: "long", timeStyle: "short" }));
  const [mode, setMode] = useState("livraison");
  const [user] = useState(getUser);

  // Envoi de la commande au backend : "sending" | "done" | "error"
  const [sendState, setSendState] = useState(order?.commandeId ? "done" : "sending");
  const [sendError, setSendError] = useState("");
  const [commandeId, setCommandeId] = useState(order?.commandeId ?? null);
  const sentRef = useRef(false); // évite d'envoyer deux fois la même commande

  const send = useCallback(() => {
    createOrder(user.id, order.pizzas || [order])
      .then((commande) => {
        setCommandeId(commande.id);
        setSendState("done");
        saveOrder({ ...order, commandeId: commande.id });
      })
      .catch((err) => {
        setSendError(err.message);
        setSendState("error");
      });
  }, [order, user]);

  useEffect(() => {
    if (sentRef.current || !order || !user?.id || order.commandeId) return;
    sentRef.current = true;
    send();
  }, [order, user, send]);

  const retry = () => {
    setSendError("");
    setSendState("sending");
    send();
  };

  // Page réservée aux utilisateurs connectés
  if (!user?.id) {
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

  const pizzas = order.pizzas || [order];

  return (
    <div className="conf-page">
      <div className="conf-card">
        {sendState === "done" && (
          <div className="conf-check" aria-hidden="true">
            <svg viewBox="0 0 52 52">
              <circle cx="26" cy="26" r="24" />
              <path d="M14 27 l8 8 l16 -17" />
            </svg>
          </div>
        )}

        <h1>
          {sendState === "done" ? "Commande confirmée !" : sendState === "sending" ? "Envoi de votre commande…" : "Commande non enregistrée"}
        </h1>
        {sendState === "done" && (
          <p className="conf-sub">
            Merci, votre commande a bien été passée et sera préparée très bientôt.
          </p>
        )}
        {sendState === "sending" && <p className="conf-sub">Veuillez patienter quelques secondes.</p>}
        {sendState === "error" && (
          <div className="conf-error">
            <p>{sendError}</p>
            <button type="button" className="conf-btn conf-btn-gold" onClick={retry}>
              Réessayer
            </button>
          </div>
        )}

        <div className="conf-meta">
          <span>
            N° <strong>{commandeId ? `PP-${commandeId}` : "…"}</strong>
          </span>
          <span>{orderDate}</span>
        </div>

        {pizzas.map((p, i) => (
          <div className="conf-recap" key={i}>
            <div className="conf-pizza">
              <ComposerPizza
                toppings={p.toppings || Object.fromEntries((p.toppingKeys || []).map((k) => [k, 1]))}
                crust={p.crust}
                sauce={p.sauce}
              />
            </div>
            <dl>
              {pizzas.length > 1 && (
                <div>
                  <dt>Pizza</dt>
                  <dd>n° {i + 1}</dd>
                </div>
              )}
              <div>
                <dt>Taille</dt>
                <dd>{p.sizeLabel}</dd>
              </div>
              {p.crustLabel && (
                <div>
                  <dt>Pâte</dt>
                  <dd>{p.crustLabel}</dd>
                </div>
              )}
              {p.sauceLabel && (
                <div>
                  <dt>Sauce</dt>
                  <dd>{p.sauceLabel}</dd>
                </div>
              )}
              <div>
                <dt>Garnitures</dt>
                <dd>{p.toppingLabels.length > 0 ? p.toppingLabels.join(", ") : "Tomate et mozzarella"}</dd>
              </div>
              <div className="conf-total">
                <dt>{pizzas.length > 1 ? "Prix" : "Total"}</dt>
                <dd>{formatPrice(p.total)}</dd>
              </div>
            </dl>
          </div>
        ))}

        {pizzas.length > 1 && (
          <div className="conf-grand">
            <span>Total de la commande ({pizzas.length} pizzas)</span>
            <strong>{formatPrice(order.total)}</strong>
          </div>
        )}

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
          <Link to="/" className="conf-btn conf-btn-ghost">
            Retour à l'accueil
          </Link>
        </div>
      </div>
    </div>
  );
}