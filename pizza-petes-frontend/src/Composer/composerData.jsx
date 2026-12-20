// Données du composeur : tailles, pâtes, sauces, garnitures (prix en DT).
export const SIZES = [
  { id: "S", label: "Petite", cm: 22, price: 10, scale: 0.78 },
  { id: "M", label: "Moyenne", cm: 28, price: 14, scale: 0.89 },
  { id: "L", label: "Grande", cm: 34, price: 18, scale: 1 },
];

// Quantité d'une garniture : factor = nombre de morceaux, mult = prix
export const AMOUNTS = [
  { id: "light", label: "Léger", factor: 0.5, mult: 0.5 },
  { id: "regular", label: "Normal", factor: 1, mult: 1 },
  { id: "extra", label: "Extra", factor: 1.5, mult: 1.5 },
];

// sauceR = rayon de la sauce (plus petit = pâte plus épaisse)
export const CRUSTS = [
  { id: "classique", label: "Classique", price: 0, sauceR: 122, color: "#e2ad65", inner: "#edc07f" },
  { id: "fine", label: "Fine", price: 0, sauceR: 132, color: "#ebc17f", inner: "#f2cf97" },
  { id: "epaisse", label: "Épaisse", price: 2, sauceR: 112, color: "#d99a4c", inner: "#e6b06a" },
  { id: "fromage", label: "Bord fromage", price: 3, sauceR: 112, color: "#e2ad65", inner: "#edc07f", cheeseEdge: true },
];

export const SAUCES = [
  { id: "tomate", label: "Tomate", price: 0, color: "#c2381b" },
  { id: "creme", label: "Crème", price: 1, color: "#f1e6c8" },
  { id: "harissa", label: "Harissa", price: 1, color: "#a8180d" },
  { id: "bbq", label: "BBQ", price: 1, color: "#6b2a12" },
  { id: "pesto", label: "Pesto", price: 1.5, color: "#6c9a35" },
];

// draw() dessine UN morceau centré en (0,0)
export const CATS = {
  fromage: {
    label: "Fromages",
    items: [
      { id: "mozzarella", label: "Mozzarella", price: 2, count: 12, draw: () => <ellipse rx="11" ry="8" fill="#f6efdc" stroke="#e2d6b8" /> },
      { id: "cheddar", label: "Cheddar", price: 2, count: 44, draw: () => <path d="M-6-3l5 2M1 3l6-1M-3 5l2-4" stroke="#f2993a" strokeWidth="2.6" strokeLinecap="round" fill="none" /> },
      { id: "parmesan", label: "Parmesan", price: 2.5, count: 34, draw: () => <rect x="-4" y="-3" width="8" height="6" rx="1.5" fill="#f3e3b0" /> },
      { id: "feta", label: "Feta", price: 2, count: 16, draw: () => <rect x="-5" y="-5" width="10" height="10" rx="2" fill="#fbf7ea" stroke="#e5dcc2" /> },
      { id: "chevre", label: "Chèvre", price: 2.5, count: 10, draw: () => <circle r="7" fill="#fffaf0" stroke="#e9e0c8" /> },
      { id: "burrata", label: "Burrata", price: 3.5, count: 5, draw: () => (<><circle r="13" fill="#fffdf6" stroke="#eadfc6" strokeWidth="1.5" /><circle r="5" cx="-3" cy="-3" fill="#fff" /></>) },
    ],
  },
  viande: {
    label: "Viandes",
    items: [
      { id: "pepperoni", label: "Pepperoni", price: 2.5, count: 14, draw: () => (<><circle r="11" fill="#c8321f" stroke="#9c2214" strokeWidth="1.5" /><g fill="#e0573f"><circle cx="-3" cy="-3" r="1.6" /><circle cx="4" cy="2" r="1.6" /><circle cx="-2" cy="5" r="1.3" /></g></>) },
      { id: "merguez", label: "Merguez", price: 2.5, count: 16, draw: () => (<><circle r="6.5" fill="#a3341c" stroke="#6e1f0e" /><circle r="2" cx="-1" cy="-1" fill="#c9553a" /></>) },
      { id: "jambon", label: "Jambon", price: 2, count: 10, draw: () => <rect x="-8" y="-7" width="16" height="14" rx="4" fill="#e7a1a0" stroke="#cf7f80" /> },
      { id: "poulet", label: "Poulet", price: 2.5, count: 12, draw: () => <ellipse rx="9" ry="6" fill="#e6c28b" stroke="#c9a064" /> },
      { id: "thon", label: "Thon", price: 2.5, count: 14, draw: () => <path d="M-8 0q4-7 8-2t8 3q-4 6-8 2t-8-3z" fill="#e9b6a0" stroke="#cf917b" /> },
    ],
  },
  legume: {
    label: "Légumes",
    items: [
      { id: "champignons", label: "Champignons", price: 2, count: 12, draw: () => (<><path d="M-9 2a9 8 0 0118 0z" fill="#d9c4a5" stroke="#b79d78" /><rect x="-3" y="2" width="6" height="6" rx="2" fill="#efe3cf" /></>) },
      { id: "oignons", label: "Oignons", price: 1.5, count: 16, draw: () => <circle r="8" fill="none" stroke="#c985c0" strokeWidth="2.6" /> },
      { id: "poivrons", label: "Poivrons", price: 1.5, count: 14, draw: () => <path d="M-8 4a9 9 0 0116 0" fill="none" stroke="#5aa63a" strokeWidth="3.5" strokeLinecap="round" /> },
      { id: "tomates", label: "Tomates", price: 1.5, count: 12, draw: () => (<><circle r="8" fill="#e0382d" stroke="#b8261c" /><circle r="3" fill="#f58c80" /></>) },
      { id: "olives", label: "Olives", price: 1.5, count: 14, draw: () => <circle r="5.5" fill="none" stroke="#2c2c34" strokeWidth="3.2" /> },
      { id: "ananas", label: "Ananas", price: 1.5, count: 12, draw: () => <path d="M-8 6L0-8 8 6z" fill="#ffd23d" stroke="#d9a90f" strokeLinejoin="round" /> },
      { id: "epinards", label: "Épinards", price: 1.5, count: 16, draw: () => <ellipse rx="9" ry="5" fill="#2f7a3a" transform="rotate(-25)" /> },
      { id: "basilic", label: "Basilic", price: 1, count: 6, draw: () => <ellipse rx="8" ry="4.5" fill="#2f8a3c" stroke="#236b2e" transform="rotate(30)" /> },
    ],
  },
};

export const ALL_TOPPINGS = Object.values(CATS).flatMap((c) => c.items);
export const TOPPING_BY_ID = Object.fromEntries(ALL_TOPPINGS.map((t) => [t.id, t]));

export const formatPrice = (n) => `${parseFloat(n.toFixed(2)).toString().replace(".", ",")} DT`;
