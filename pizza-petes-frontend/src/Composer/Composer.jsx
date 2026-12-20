import { useState } from "react";
import ComposerPizza from "./ComposerPizza";
import { ALL_TOPPINGS, AMOUNTS, CATS, CRUSTS, SAUCES, SIZES, TOPPING_BY_ID, formatPrice } from "./composerData";
import "./Composer.css";

const TABS = [
  { id: "crust", label: "Pâte" },
  { id: "sauce", label: "Sauce" },
  { id: "fromage", label: CATS.fromage.label },
  { id: "viande", label: CATS.viande.label },
  { id: "legume", label: CATS.legume.label },
];

// Pizza de base : taille moyenne, pâte classique, sauce tomate, sans supplément
const BASE = { size: "M", crust: "classique", sauce: "tomate", toppings: {} };

// Mini-dessin de 3 morceaux pour l'icône d'une garniture
function ToppingIcon({ draw }) {
  return (
    <svg width="44" height="44" viewBox="-20 -20 40 40" aria-hidden="true">
      <g transform="translate(-7 -6)">{draw()}</g>
      <g transform="translate(8 6) rotate(40)">{draw()}</g>
      <g transform="translate(6 -10) rotate(90) scale(.8)">{draw()}</g>
    </svg>
  );
}

export default function Composer({ onOrder }) {
  const [sizeId, setSizeId] = useState("M");
  const [crustId, setCrustId] = useState("classique");
  const [sauceId, setSauceId] = useState("tomate");
  const [toppings, setToppings] = useState({ mozzarella: 1, pepperoni: 1 });
  const [tab, setTab] = useState("fromage");
  const [cart, setCart] = useState([]); // pizzas déjà ajoutées à la commande
  const [dirty, setDirty] = useState(true); // la pizza en cours a-t-elle été modifiée ?

  const size = SIZES.find((s) => s.id === sizeId);
  const crust = CRUSTS.find((c) => c.id === crustId);
  const sauce = SAUCES.find((s) => s.id === sauceId);
  const keys = Object.keys(toppings);

  const currentTotal =
    size.price +
    crust.price +
    sauce.price +
    keys.reduce((sum, k) => sum + TOPPING_BY_ID[k].price * AMOUNTS[toppings[k]].mult, 0);

  // La pizza en cours est commandée si le panier est vide ou si elle a été modifiée
  const includeCurrent = cart.length === 0 || dirty;
  const cartTotal = cart.reduce((sum, p) => sum + p.total, 0);
  const grandTotal = cartTotal + (includeCurrent ? currentTotal : 0);
  const pizzaCount = cart.length + (includeCurrent ? 1 : 0);

  const buildPizza = () => ({
    sizeLabel: size.label,
    crustLabel: crust.label,
    sauceLabel: sauce.label,
    toppingKeys: keys,
    toppingLabels: keys.map((k) => {
      const level = toppings[k];
      return TOPPING_BY_ID[k].label + (level === 1 ? "" : ` (${AMOUNTS[level].label.toLowerCase()})`);
    }),
    toppings,
    crust: crust.id,
    sauce: sauce.id,
    total: currentTotal,
  });

  const pickSize = (id) => { setSizeId(id); setDirty(true); };
  const pickCrust = (id) => { setCrustId(id); setDirty(true); };
  const pickSauce = (id) => { setSauceId(id); setDirty(true); };

  const toggle = (id) => {
    setToppings((prev) => {
      const next = { ...prev };
      if (id in next) delete next[id];
      else next[id] = 1;
      return next;
    });
    setDirty(true);
  };

  const setAmount = (id, level) => {
    setToppings((prev) => ({ ...prev, [id]: level }));
    setDirty(true);
  };

  // Annule tous les suppléments : retour à la pizza de base
  const resetBuilder = (markDirty) => {
    setSizeId(BASE.size);
    setCrustId(BASE.crust);
    setSauceId(BASE.sauce);
    setToppings({});
    setDirty(markDirty);
  };

  const surprise = () => {
    const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
    const ids = ALL_TOPPINGS.map((t) => t.id).sort(() => Math.random() - 0.5).slice(0, 3 + Math.floor(Math.random() * 3));
    setToppings(Object.fromEntries(ids.map((id) => [id, 1])));
    setSizeId(pick(SIZES).id);
    setCrustId(pick(CRUSTS).id);
    setSauceId(pick(SAUCES).id);
    setDirty(true);
  };

  // Ajoute la pizza en cours à la commande et prépare la suivante
  const addAnother = () => {
    setCart((c) => [...c, buildPizza()]);
    resetBuilder(false);
  };

  const duplicate = (i) => setCart((c) => [...c, c[i]]);
  const remove = (i) => setCart((c) => c.filter((_, idx) => idx !== i));

  const order = () => {
    const pizzas = [...cart, ...(includeCurrent ? [buildPizza()] : [])];
    onOrder({ pizzas, total: pizzas.reduce((sum, p) => sum + p.total, 0) });
  };

  const countIn = (catId) => CATS[catId].items.filter((t) => t.id in toppings).length;
  const selectedHere = CATS[tab]?.items.filter((t) => t.id in toppings) || [];

  return (
    <>
      <div className="builder-preview cmp-preview">
        <div className="builder-pizza" style={{ transform: `scale(${size.scale})` }}>
          <ComposerPizza toppings={toppings} crust={crustId} sauce={sauceId} />
        </div>
        <p className="cmp-info">
          {cart.length > 0 ? `Pizza n° ${cart.length + 1} · ` : ""}
          {size.label} · {size.cm} cm · {keys.length} garniture{keys.length > 1 ? "s" : ""}
        </p>
      </div>

      <div className="builder-panel">
        <div className="cmp-actions">
          <button type="button" className="btn btn-surprise" onClick={surprise}>
            🎲 Surprise me
          </button>
          <button type="button" className="btn btn-reset" onClick={() => resetBuilder(cart.length === 0)}>
            ↺ Réinitialiser
          </button>
        </div>

        <h3>1. Taille</h3>
        <div className="pill-group">
          {SIZES.map((s) => (
            <button
              type="button"
              key={s.id}
              className={`pill ${sizeId === s.id ? "active" : ""}`}
              aria-pressed={sizeId === s.id}
              onClick={() => pickSize(s.id)}
            >
              {s.label}
              <small>{formatPrice(s.price)}</small>
            </button>
          ))}
        </div>

        <h3>2. Personnalisez</h3>
        <div className="cmp-tabs" role="tablist">
          {TABS.map((t) => {
            const n = t.id in CATS ? countIn(t.id) : 0;
            return (
              <button
                type="button"
                key={t.id}
                role="tab"
                aria-selected={tab === t.id}
                className={`cmp-tab ${tab === t.id ? "active" : ""}`}
                onClick={() => setTab(t.id)}
              >
                {t.label}
                {n > 0 && <i>{n}</i>}
              </button>
            );
          })}
        </div>

        <div className="cmp-grid">
          {tab === "crust" &&
            CRUSTS.map((c) => (
              <button type="button" key={c.id} className="cmp-opt" aria-pressed={crustId === c.id} onClick={() => pickCrust(c.id)}>
                <span className="cmp-ic">
                  <svg width="44" height="44" viewBox="-22 -22 44 44" aria-hidden="true">
                    <circle r="20" fill={c.color} />
                    <circle r={c.sauceR / 6.4} fill="#c2381b" />
                    {c.cheeseEdge && <circle r="16" fill="none" stroke="#f6d27a" strokeWidth="3" />}
                  </svg>
                </span>
                {c.label}
                {c.price > 0 && <small>+ {formatPrice(c.price)}</small>}
              </button>
            ))}

          {tab === "sauce" &&
            SAUCES.map((s) => (
              <button type="button" key={s.id} className="cmp-opt" aria-pressed={sauceId === s.id} onClick={() => pickSauce(s.id)}>
                <span className="cmp-ic">
                  <svg width="44" height="44" viewBox="-22 -22 44 44" aria-hidden="true">
                    <circle r="19" fill={s.color} stroke="rgba(0,0,0,.18)" strokeWidth="2" />
                    <circle r="19" fill="none" stroke="#fff" strokeOpacity=".25" strokeDasharray="30 90" strokeWidth="4" />
                  </svg>
                </span>
                {s.label}
                {s.price > 0 && <small>+ {formatPrice(s.price)}</small>}
              </button>
            ))}

          {CATS[tab] &&
            CATS[tab].items.map((t) => (
              <button type="button" key={t.id} className="cmp-opt" aria-pressed={t.id in toppings} onClick={() => toggle(t.id)}>
                <span className="cmp-ic">
                  <ToppingIcon draw={t.draw} />
                </span>
                {t.label}
                <small>+ {formatPrice(t.price)}</small>
              </button>
            ))}
        </div>

        {selectedHere.length > 0 && (
          <div className="cmp-amounts">
            <h4>Quantité</h4>
            {selectedHere.map((t) => (
              <div className="cmp-amount-row" key={t.id}>
                <span>{t.label}</span>
                <div className="cmp-seg" role="group" aria-label={`Quantité de ${t.label}`}>
                  {AMOUNTS.map((a, level) => (
                    <button type="button" key={a.id} aria-pressed={toppings[t.id] === level} onClick={() => setAmount(t.id, level)}>
                      {a.label}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {cart.length > 0 && (
          <div className="cmp-cart">
            <h4>Votre commande</h4>
            {cart.map((p, i) => (
              <div className="cmp-cart-row" key={i}>
                <div>
                  <b>
                    Pizza {i + 1} · {p.sizeLabel}
                  </b>
                  <span>{p.toppingLabels.length > 0 ? p.toppingLabels.join(", ") : "Tomate et mozzarella"}</span>
                </div>
                <strong>{formatPrice(p.total)}</strong>
                <button type="button" aria-label={`Dupliquer la pizza ${i + 1}`} title="Dupliquer" onClick={() => duplicate(i)}>
                  ⧉
                </button>
                <button type="button" aria-label={`Retirer la pizza ${i + 1}`} title="Retirer" onClick={() => remove(i)}>
                  ✕
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="builder-total">
          <span>{pizzaCount > 1 ? `Total (${pizzaCount} pizzas)` : "Total"}</span>
          <strong>{formatPrice(grandTotal)}</strong>
        </div>

        <button type="button" className="btn btn-surprise btn-block cmp-add" disabled={!includeCurrent} onClick={addAnother}>
          ＋ Ajouter une autre pizza
        </button>
        <button type="button" className="btn btn-tomato btn-lg btn-block" onClick={order}>
          Commander {pizzaCount > 1 ? `les ${pizzaCount} pizzas` : "cette pizza"}
        </button>
        <p className="builder-note">Prix donnés à titre d'exemple.</p>
      </div>
    </>
  );
}
