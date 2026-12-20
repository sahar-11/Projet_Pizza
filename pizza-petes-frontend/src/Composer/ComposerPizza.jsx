import { ALL_TOPPINGS, AMOUNTS, CATS, CRUSTS, SAUCES } from "./composerData";

// Générateur pseudo-aléatoire : chaque garniture retombe toujours aux mêmes endroits
function rng(seed) {
  let a = [...seed].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7);
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function layout(id, n) {
  const r = rng(id + n);
  return Array.from({ length: n }, (_, i) => {
    const a = i * 2.39996 + r() * 0.8;
    const d = Math.sqrt((i + 0.6) / n) * 102 + r() * 8 - 4;
    return { x: Math.cos(a) * d, y: Math.sin(a) * d, rot: r() * 360 };
  });
}

// LAYOUT[id][niveau] = positions des morceaux (léger / normal / extra)
const LAYOUT = Object.fromEntries(
  ALL_TOPPINGS.map((t) => [t.id, AMOUNTS.map((a) => layout(t.id, Math.max(1, Math.ceil(t.count * a.factor))))])
);

/**
 * toppings : { idGarniture: niveau (0 léger, 1 normal, 2 extra) }
 */
export default function ComposerPizza({ toppings = {}, crust = "classique", sauce = "tomate" }) {
  const c = CRUSTS.find((x) => x.id === crust) || CRUSTS[0];
  const s = SAUCES.find((x) => x.id === sauce) || SAUCES[0];
  const hasCheese = CATS.fromage.items.some((t) => toppings[t.id] !== undefined);

  return (
    <svg viewBox="-150 -150 300 300" className="cmp-pizza" role="img" aria-label="Votre pizza">
      <defs>
        <radialGradient id="cmpCrustGrad">
          <stop offset=".85" stopColor={c.color} />
          <stop offset="1" stopColor="#b9792f" />
        </radialGradient>
      </defs>
      <circle r="146" fill="url(#cmpCrustGrad)" />
      <circle r="134" fill={c.inner} />
      {c.cheeseEdge && <circle r={(134 + c.sauceR) / 2} fill="none" stroke="#f6d27a" strokeWidth="11" opacity=".95" />}
      <circle r={c.sauceR} fill={s.color} style={{ transition: "fill .35s" }} />
      <circle r={c.sauceR - 4} fill="#f3c767" style={{ opacity: hasCheese ? 0.9 : 0, transition: "opacity .4s" }} />
      {ALL_TOPPINGS.filter((t) => toppings[t.id] !== undefined).map((t) => {
        const level = toppings[t.id];
        return (
          // key avec le niveau : l'animation rejoue quand on change la quantité
          <g key={`${t.id}-${level}`} className="cmp-tg">
            {LAYOUT[t.id][level].map((p, i) => (
              <g key={i} transform={`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${p.rot.toFixed(0)})`}>
                {t.draw()}
              </g>
            ))}
          </g>
        );
      })}
    </svg>
  );
}
