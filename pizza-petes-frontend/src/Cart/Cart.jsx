import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getUser } from "../Auth";
import {
  getCart,
  updateQty,
  removeFromCart,
  clearCart,
  cartCount,
  cartTotal,
  lineTotal,
  createPendingOrder,
} from "../Cart";
import { PizzaSvg } from "../Home/Home";
import "./Cart.css";

const formatPrice = (n) => `${n.toString().replace(".", ",")} DT`;

export default function Cart() {
  const [items, setItems] = useState(getCart);
  const navigate = useNavigate();

  const total = cartTotal(items);
  const count = cartCount(items);

  const handleClear = () => {
    clearCart();
    setItems([]);
  };

  // Valider : si pas connecté, on passe par la connexion
  // (Login/Register redirigent ensuite vers /confirmation)
  const handleCheckout = () => {
    createPendingOrder(items);
    navigate(getUser() ? "/confirmation" : "/login");
  };

  if (items.length === 0) {
    return (
      <div className="cart-page">
        <div className="cart-card cart-empty">
          <h1>Votre panier est vide</h1>
          <p>Composez une pizza et ajoutez-la au panier.</p>
          <Link to="/" className="cart-btn cart-btn-gold">
            Composer une pizza
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <div className="cart-card">
        <h1>Mon panier</h1>
        <p className="cart-sub">
          {count} pizza{count > 1 ? "s" : ""} dans votre panier
        </p>

        <ul className="cart-list">
          {items.map((it) => (
            <li className="cart-item" key={it.id}>
              <div className="cart-pizza">
                <PizzaSvg toppings={it.toppingKeys} />
              </div>

              <div className="cart-info">
                <strong>Pizza personnalisée</strong>
                <span>{it.sizeLabel}</span>
                <small>
                  {it.toppingLabels.length > 0
                    ? it.toppingLabels.join(", ")
                    : "Tomate et mozzarella"}
                </small>
                <button
                  type="button"
                  className="cart-remove"
                  onClick={() => setItems(removeFromCart(it.id))}
                >
                  Supprimer
                </button>
              </div>

              <div className="cart-side">
                <div className="cart-qty">
                  <button
                    type="button"
                    aria-label="Diminuer la quantité"
                    onClick={() => setItems(updateQty(it.id, it.qty - 1))}
                  >
                    −
                  </button>
                  <span>{it.qty}</span>
                  <button
                    type="button"
                    aria-label="Augmenter la quantité"
                    onClick={() => setItems(updateQty(it.id, it.qty + 1))}
                  >
                    +
                  </button>
                </div>
                <strong className="cart-line">{formatPrice(lineTotal(it))}</strong>
              </div>
            </li>
          ))}
        </ul>

        <div className="cart-total">
          <span>Total</span>
          <strong>{formatPrice(total)}</strong>
        </div>

        <div className="cart-actions">
          <button type="button" className="cart-btn cart-btn-gold" onClick={handleCheckout}>
            Valider la commande
          </button>
          <Link to="/" className="cart-btn cart-btn-ghost">
            Continuer mes achats
          </Link>
        </div>
        <button type="button" className="cart-clear" onClick={handleClear}>
          Vider le panier
        </button>
      </div>
    </div>
  );
}
