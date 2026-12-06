// Gestion du panier (côté navigateur uniquement).
// Le panier est gardé dans localStorage : il survit à un rechargement de page.
// À la validation, il est copié dans sessionStorage ("pendingOrder"),
// que la page Confirmation lit déjà.

const CART_KEY = "cart";
const ORDER_KEY = "pendingOrder";

const round = (n) => Math.round(n * 100) / 100;

export function getCart() {
  try {
    const raw = localStorage.getItem(CART_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveCart(items) {
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
  } catch {
    /* stockage indisponible : on ignore */
  }
}

// Ajoute une pizza. Deux pizzas identiques (même taille, mêmes garnitures)
// sont regroupées sur une seule ligne avec une quantité.
// pizza = { sizeId, sizeLabel, toppingKeys, toppingLabels, unitPrice }
export function addToCart(pizza) {
  const id = `${pizza.sizeId}-${[...pizza.toppingKeys].sort().join("+")}`;
  const items = getCart();
  const existing = items.find((it) => it.id === id);
  if (existing) {
    existing.qty += 1;
  } else {
    items.push({ ...pizza, id, qty: 1 });
  }
  saveCart(items);
  return items;
}

export function updateQty(id, qty) {
  const items = getCart()
    .map((it) => (it.id === id ? { ...it, qty } : it))
    .filter((it) => it.qty > 0);
  saveCart(items);
  return items;
}

export function removeFromCart(id) {
  const items = getCart().filter((it) => it.id !== id);
  saveCart(items);
  return items;
}

export function clearCart() {
  try {
    localStorage.removeItem(CART_KEY);
  } catch {
    /* ignoré */
  }
}

export function cartCount(items) {
  return items.reduce((sum, it) => sum + it.qty, 0);
}

export function cartTotal(items) {
  return round(items.reduce((sum, it) => sum + it.unitPrice * it.qty, 0));
}

export const lineTotal = (it) => round(it.unitPrice * it.qty);

// Valide le panier : on prépare la commande lue par /confirmation
export function createPendingOrder(items) {
  const order = { items, total: cartTotal(items) };
  try {
    sessionStorage.setItem(ORDER_KEY, JSON.stringify(order));
  } catch {
    /* ignoré */
  }
}
