// Generates neutral SVG placeholders for sample data. Real renders replace these.
// Usage: node scripts/make-placeholders.mjs
import fs from "fs";
import path from "path";
const root = process.cwd();
const out = (p, s) => { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, s); };
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const palettes = [["#0F1E33", "#2A3F5F"], ["#1B2C45", "#B8935A"], ["#22344F", "#F4EFE6"]];

function scene(title, sub, variant) {
  const [a, b] = palettes[variant % 3];
  const bars = Array.from({ length: 9 }, (_, i) => {
    const h = 120 + ((i * 53 + variant * 37) % 220);
    return `<rect x="${60 + i * 125}" y="${560 - h}" width="90" height="${h}" rx="6" fill="#fff" opacity="${0.06 + (i % 3) * 0.04}"/>`;
  }).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 675" width="1200" height="675">
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>
<rect width="1200" height="675" fill="url(#g)"/>${bars}
<rect y="560" width="1200" height="115" fill="#0F1E33" opacity=".35"/>
<text x="600" y="630" text-anchor="middle" font-family="Manrope,Arial,sans-serif" font-size="22" fill="#F4EFE6" opacity=".75">${esc(title)} · ${esc(sub)} · placeholder</text>
</svg>`;
}

const projDir = path.join(root, "content/projects");
for (const f of fs.readdirSync(projDir)) {
  const p = JSON.parse(fs.readFileSync(path.join(projDir, f), "utf8"));
  if (!p.media.hero.endsWith(".svg")) continue; // real renders already in place
  [1, 2, 3].forEach((n, i) =>
    out(path.join(root, "public/images/projects", `${p.slug}-${n}.svg`), scene(p.name, ["Exterior", "Amenities", "Interior"][i], i))
  );
}
const areaDir = path.join(root, "content/areas");
for (const f of fs.readdirSync(areaDir)) {
  const a = JSON.parse(fs.readFileSync(path.join(areaDir, f), "utf8"));
  if (!a.hero.endsWith(".svg")) continue;
  out(path.join(root, "public/images/areas", `${a.slug}.svg`), scene(a.name, "Dubai", 0));
}
const rooms = { studio: 1, "1br": 2, "2br": 3, "3br": 4, "4br": 5, "5br": 6, townhouse: 5, villa: 6 };
for (const [t, n] of Object.entries(rooms)) {
  const cells = Array.from({ length: n + 2 }, (_, i) => {
    const col = i % 3, row = Math.floor(i / 3);
    return `<rect x="${80 + col * 340}" y="${120 + row * 220}" width="320" height="200" fill="none" stroke="#0F1E33" stroke-width="4"/>`;
  }).join("");
  out(path.join(root, "public/images/projects", `floorplan-${t}.svg`),
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800" width="1200" height="800"><rect width="1200" height="800" fill="#fff"/>${cells}<text x="80" y="80" font-family="Arial" font-size="36" font-weight="700" fill="#0F1E33">Sample floor plan — ${t.toUpperCase()}</text></svg>`);
}
console.log("placeholders written");
