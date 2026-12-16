// Draws a simple pack illustration for every sample product, so the demo needs
// no stock photos. Writes frontend/public/products/*.svg.
//
//   npm run images
const fs = require("fs");
const path = require("path");
const { products } = require("../seeds/catalogue");

const OUT = path.join(__dirname, "..", "..", "frontend", "public", "products");
const BACKGROUNDS = { 1: "#f4ecd9", 2: "#fbe6d4", 3: "#e2efe6", 4: "#e5ecf2", 5: "#f3e4ea", 6: "#e3eef3" };

const escape = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");

// Mixes a hex colour with white (amount > 0) or black (amount < 0).
function shade(hex, amount) {
  const target = amount > 0 ? 255 : 0;
  const part = (i) => {
    const v = parseInt(hex.slice(i, i + 2), 16);
    return Math.round(v + (target - v) * Math.abs(amount)).toString(16).padStart(2, "0");
  };
  return `#${part(1)}${part(3)}${part(5)}`;
}

function wrap(text, max) {
  const lines = [""];
  for (const word of text.split(" ")) {
    const last = lines[lines.length - 1];
    if (last && `${last} ${word}`.length > max) lines.push(word);
    else lines[lines.length - 1] = last ? `${last} ${word}` : word;
  }
  return lines;
}

// Each pack: its drawing, and the box its label goes in.
const PACKS = {
  pouch: (c) => ({
    art: `<path d="M138 92h204l-8 24 14 268a16 16 0 0 1-16 17H148a16 16 0 0 1-16-17l14-268z" fill="${c}"/>
      <path d="M138 92h204l-8 24H146z" fill="${shade(c, -0.22)}"/>
      <path d="M146 116l-14 268a16 16 0 0 0 16 17h14l8-285z" fill="#fff" opacity=".16"/>
      <path d="M134 372h212l1 14a16 16 0 0 1-15 15H148a16 16 0 0 1-15-15z" fill="${shade(c, -0.22)}"/>`,
    label: { x: 160, y: 160, w: 160, h: 178 },
  }),
  sack: (c) => ({
    art: `<path d="M122 110q118-26 236 0l10 130-10 150q-118 22-236 0l-10-150z" fill="${shade(c, 0.12)}"/>
      <path d="M122 110q118-26 236 0l2 24q-120-24-240 0z" fill="${shade(c, -0.25)}"/>
      <path d="M130 122q110-20 220 0" stroke="#fff" stroke-width="3" stroke-dasharray="9 7" fill="none" opacity=".8"/>
      <path d="M122 134l-10 106 10 150 20 3-8-150 10-112z" fill="#fff" opacity=".18"/>`,
    label: { x: 146, y: 162, w: 188, h: 190 },
  }),
  box: (c) => ({
    art: `<path d="M126 104l22-24h226l-22 24z" fill="${shade(c, 0.28)}"/>
      <path d="M352 104l22-24v290l-22 28z" fill="${shade(c, -0.3)}"/>
      <rect x="126" y="104" width="226" height="294" fill="${c}"/>
      <rect x="126" y="356" width="226" height="42" fill="${shade(c, -0.2)}"/>`,
    label: { x: 146, y: 132, w: 186, h: 196 },
  }),
  carton: (c) => ({
    art: `<path d="M166 138l30-46h104l30 46z" fill="${shade(c, 0.25)}"/>
      <rect x="196" y="72" width="104" height="22" rx="3" fill="${shade(c, -0.2)}"/>
      <path d="M166 138h164v248a14 14 0 0 1-14 14H180a14 14 0 0 1-14-14z" fill="${c}"/>
      <path d="M166 350q41-24 82 0t82 0v36a14 14 0 0 1-14 14H180a14 14 0 0 1-14-14z" fill="${shade(c, -0.22)}"/>`,
    label: { x: 178, y: 158, w: 140, h: 168 },
  }),
  bottle: (c) => ({
    art: `<rect x="208" y="58" width="64" height="38" rx="7" fill="${shade(c, -0.4)}"/>
      <path d="M216 96h48v20c0 20 62 26 62 66v198a22 22 0 0 1-22 22H176a22 22 0 0 1-22-22V182c0-40 62-46 62-66z" fill="${c}"/>
      <path d="M216 96h12v24c0 22-56 28-56 66v194a22 22 0 0 0 8 22h-4a22 22 0 0 1-22-22V182c0-40 62-46 62-66z" fill="#fff" opacity=".25"/>`,
    label: { x: 154, y: 196, w: 172, h: 156, square: true },
  }),
  jar: (c) => ({
    art: `<rect x="146" y="92" width="188" height="46" rx="9" fill="${shade(c, -0.38)}"/>
      <path d="M152 110h176M152 122h176" stroke="#fff" stroke-width="2" opacity=".25"/>
      <path d="M152 138h176q22 14 22 44v184a34 34 0 0 1-34 34H164a34 34 0 0 1-34-34V182q0-30 22-44z" fill="${c}"/>
      <path d="M152 138h16q-22 14-22 44v184a34 34 0 0 0 26 34h-8a34 34 0 0 1-34-34V182q0-30 22-44z" fill="#fff" opacity=".25"/>`,
    label: { x: 130, y: 184, w: 220, h: 164, square: true },
  }),
  tube: (c) => ({
    art: `<path d="M152 78h176l-18 274H170z" fill="${c}"/>
      <rect x="148" y="66" width="184" height="24" rx="4" fill="${shade(c, -0.25)}"/>
      <rect x="188" y="352" width="104" height="50" rx="8" fill="#fff"/>
      <path d="M204 358v38M220 358v38M236 358v38M252 358v38M268 358v38" stroke="${shade(c, 0.6)}" stroke-width="3"/>`,
    label: { x: 174, y: 122, w: 132, h: 196 },
  }),
  bar: (c) => ({
    art: `<rect x="92" y="180" width="296" height="196" rx="20" fill="${shade(c, -0.28)}"/>
      <rect x="92" y="148" width="296" height="200" rx="20" fill="${c}"/>
      <path d="M112 148h18v200h-18a20 20 0 0 1-20-20V168a20 20 0 0 1 20-20z" fill="#fff" opacity=".18"/>`,
    label: { x: 146, y: 168, w: 188, h: 160 },
  }),
  broom: (c) => ({
    art: `<rect x="228" y="54" width="24" height="150" rx="11" fill="${shade(c, -0.45)}"/>
      <path d="M214 190h52l62 206q-88 22-176 0z" fill="${c}"/>
      <path d="M222 208l-46 186M232 208l-22 196M240 208v198M248 208l22 196M258 208l46 186" stroke="${shade(c, -0.28)}" stroke-width="4"/>
      <path d="M210 196h60l5 20h-70z" fill="#b4452c"/>`,
    label: { x: 168, y: 262, w: 144, h: 112 },
  }),
};

function draw(p) {
  const { art, label } = PACKS[p.pack](p.colour);
  const dark = shade(p.colour, -0.55);
  // Pick the biggest type size at which the name fits its label.
  let size = 30;
  let lines;
  for (; size >= 13; size--) {
    lines = wrap(p.name, Math.max(6, Math.floor((label.w - 18) / (size * 0.58))));
    const widest = Math.max(...lines.map((l) => l.length)) * size * 0.58;
    if (widest <= label.w - 18 && lines.length * size * 1.16 <= label.h - 78) break;
  }
  const cx = label.x + label.w / 2;
  const blockHeight = lines.length * size * 1.16;
  const top = label.y + 40 + (label.h - 78 - blockHeight) / 2 + size * 0.88;
  const brand = p.brand.toUpperCase();
  const brandSize = Math.min(13, (label.w - 20) / (brand.length * 0.74));
  const unitWidth = p.unit.length * 8.4 + 24;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 480" width="480" height="480" font-family="'Plus Jakarta Sans','Segoe UI',Roboto,Arial,sans-serif" text-anchor="middle">
  <title>${escape(`${p.brand} ${p.name}, ${p.unit}`)}</title>
  <rect width="480" height="480" fill="${BACKGROUNDS[p.category_id]}"/>
  <circle cx="240" cy="232" r="186" fill="#fff" opacity=".5"/>
  <ellipse cx="240" cy="406" rx="140" ry="15" fill="${dark}" opacity=".2"/>
  ${art}
  <rect x="${label.x}" y="${label.y}" width="${label.w}" height="${label.h}" rx="${label.square ? 0 : 12}" fill="#fffdf7"/>
  <text x="${cx}" y="${label.y + 28}" font-size="${brandSize.toFixed(1)}" font-weight="700" letter-spacing=".8" fill="${shade(p.colour, -0.25)}">${escape(brand)}</text>
  ${lines.map((l, i) => `<text x="${cx}" y="${(top + i * size * 1.16).toFixed(1)}" font-size="${size}" font-weight="800" fill="${dark}">${escape(l)}</text>`).join("\n  ")}
  <rect x="${cx - unitWidth / 2}" y="${label.y + label.h - 34}" width="${unitWidth}" height="24" rx="12" fill="${shade(p.colour, -0.25)}"/>
  <text x="${cx}" y="${label.y + label.h - 17}" font-size="13" font-weight="700" fill="#fff">${escape(p.unit)}</text>
</svg>
`;
}

fs.mkdirSync(OUT, { recursive: true });
for (const p of products) fs.writeFileSync(path.join(OUT, path.basename(p.image)), draw(p));
console.log(`Wrote ${products.length} images to ${path.relative(process.cwd(), OUT)}`);
