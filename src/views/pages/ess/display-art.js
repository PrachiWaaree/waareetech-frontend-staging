// Experience Centre display: animated pictures for the home screen tiles.
// CMS tile "art": products | chain | apps | benefits | factory | store | globe
// Built from the product drawings (ess-art) and icons; the motion is CSS
// (.da-* classes in ess-display.css) so it is light and stops for reduced motion.
import { essArt } from "./ess-art";
import { ESS_ICONS } from "./ess-icons";

export const ESSD_ART_KINDS = ["products", "chain", "apps", "benefits", "factory", "store", "globe"];

// place a drawing (its own <svg viewBox>) inside the tile at x, y, w, h
const place = (svg, x, y, w, h, cls = "", style = "") =>
    svg.replace("<svg ", `<svg x="${x}" y="${y}" width="${w}" height="${h}" class="${cls}" style="${style}" `);

const icon = (name, x, y, s) =>
    `<svg x="${x}" y="${y}" width="${s}" height="${s}" viewBox="0 0 24 24">${ESS_ICONS[name] || ""}</svg>`;

const ground = (cx, cy, rx, ry) =>
    `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="var(--essd-accent)" opacity=".16"/><ellipse class="da-ring" cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" stroke="var(--essd-accent)" stroke-width="1.5" opacity=".55"/>`;

const products = () =>
    `<svg viewBox="0 0 420 260" aria-hidden="true">${ground(210, 222, 185, 22)}
    ${place(essArt("container"), 150, 64, 270, 208, "da-float", "--d:.6s")}
    ${place(essArt("cabinet"), 82, 40, 170, 196, "da-float", "--d:.3s")}
    ${place(essArt("resi"), 10, 66, 130, 160, "da-float", "--d:0s")}
    <g class="da-spark"><circle cx="70" cy="60" r="3"/><circle cx="330" cy="46" r="2.5"/><circle cx="250" cy="30" r="2"/></g></svg>`;

const chain = () => {
    const items = [
        ["cell", 18, 40, 92, 92, 70, 152],
        ["pack", 112, 112, 120, 92, 168, 214],
        ["cabinet", 212, 18, 100, 104, 262, 140],
        ["container", 300, 96, 118, 96, 360, 214],
    ];
    const path = "M70 152 L168 214 L262 140 L360 214";
    return `<svg viewBox="0 0 420 260" aria-hidden="true">
    <path d="${path}" fill="none" stroke="var(--essd-accent-ink)" stroke-width="2" stroke-dasharray="4 7" opacity=".55"/>
    <path class="da-flow" d="${path}" fill="none" stroke="var(--essd-teal)" stroke-width="3" stroke-linecap="round" stroke-dasharray="14 400"/>
    ${items
        .map(
            ([kind, x, y, w, h, nx, ny], i) =>
                `${place(essArt(kind), x, y, w, h, "da-float", `--d:${i * 0.35}s`)}<g class="da-pop" style="--d:${0.3 + i * 0.25}s"><circle cx="${nx}" cy="${ny}" r="14" fill="var(--essd-accent)"/><text x="${nx}" y="${ny + 5}" text-anchor="middle" font-family="Arial Black,Arial" font-size="13" fill="#fff">${i + 1}</text></g>`
        )
        .join("")}</svg>`;
};

const apps = () => {
    const names = ["home", "factory", "warehouse", "server", "sun", "tower", "ev"];
    const cx = 210;
    const cy = 210;
    const r = 132;
    const nodes = names
        .map((n, i) => {
            const a = Math.PI - (i * Math.PI) / (names.length - 1);
            const x = cx + r * Math.cos(a);
            const y = cy - r * Math.sin(a);
            return `<g class="da-pop" style="--d:${0.2 + i * 0.15}s"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="22" fill="var(--essd-surface-solid)" stroke="var(--essd-line-strong)" stroke-width="1.5"/><g color="var(--essd-accent-ink)">${icon(n, (x - 12).toFixed(1), (y - 12).toFixed(1), 24)}</g></g>`;
        })
        .join("");
    return `<svg viewBox="0 0 420 260" aria-hidden="true">
    <path d="M${cx - r} ${cy} A${r} ${r} 0 0 1 ${cx + r} ${cy}" fill="none" stroke="var(--essd-line-strong)" stroke-width="10" stroke-linecap="round"/>
    <path class="da-arc" d="M${cx - r} ${cy} A${r} ${r} 0 0 1 ${cx + r} ${cy}" fill="none" stroke="url(#essd-grad)" stroke-width="10" stroke-linecap="round" pathLength="100"/>
    ${place(essArt("cabinet"), cx - 52, 112, 104, 120, "da-float", "--d:.2s")}${nodes}</svg>`;
};

// a day of demand: without storage the evening peaks; with storage it is capped
const curve = (capped) => {
    const pts = [];
    for (let h = 0; h <= 24; h += 0.5) {
        let v = 40 + 20 * Math.exp(-((h - 11) ** 2) / 8) + 46 * Math.exp(-((h - 18.5) ** 2) / 3);
        if (capped) v = Math.min(v, 66) + (h < 6 ? 14 : 0);
        pts.push(`${(20 + (h / 24) * 380).toFixed(1)} ${(220 - v * 1.6).toFixed(1)}`);
    }
    return `M${pts.join("L")}`;
};

const benefits = () =>
    `<svg viewBox="0 0 420 260" aria-hidden="true">
    ${[77, 128, 179].map((y) => `<line x1="20" x2="400" y1="${y}" y2="${y}" stroke="var(--essd-line)"/>`).join("")}
    <path d="${curve(false)}L400 230L20 230Z" fill="var(--essd-accent)" opacity=".1"/>
    <path d="${curve(false)}" fill="none" stroke="var(--essd-teal)" stroke-width="3" opacity=".8"/>
    <path class="da-draw" d="${curve(true)}" fill="none" stroke="var(--essd-accent)" stroke-width="3.5" pathLength="100"/>
    <g class="da-pop" style="--d:1.2s"><rect x="300" y="38" width="108" height="26" rx="13" fill="var(--essd-surface-solid)" stroke="var(--essd-accent)"/><text x="354" y="56" text-anchor="middle" font-family="Arial" font-weight="700" font-size="12" fill="var(--essd-title)">Peak demand cut</text></g>
    <circle class="da-pulse" cx="313" cy="73" r="5" fill="var(--essd-teal)"/></svg>`;

const factory = () =>
    `<svg viewBox="0 0 480 270" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
    <circle class="da-sun" cx="380" cy="70" r="34" fill="var(--essd-accent)" opacity=".35"/>
    <path d="M30 150l40-34v34l40-34v34l40-34v34l40-34v34l40-34v34l40-34v34z" fill="#EEF3F1" stroke="#B9C6C1"/>
    ${[0, 1, 2, 3, 4, 5].map((i) => `<path class="da-shine" style="--d:${i * 0.25}s" d="M${34 + i * 40} 146l36-30" stroke="#2FC5BB" stroke-width="5"/>`).join("")}
    <rect x="30" y="150" width="240" height="64" fill="#EEF3F1" stroke="#B9C6C1"/><rect x="30" y="150" width="240" height="8" fill="#37B34B"/>
    ${[0, 1, 2, 3, 4, 5].map((i) => `<rect x="${44 + i * 36}" y="170" width="22" height="16" rx="2" fill="#9FB1AA"/>`).join("")}
    <rect x="120" y="190" width="40" height="24" fill="#6F8580"/>
    <rect x="270" y="120" width="120" height="94" fill="#F7FAF9" stroke="#B9C6C1"/>
    <text x="330" y="114" text-anchor="middle" font-family="Arial Black,Arial" font-size="15" fill="var(--essd-accent-ink)">WAAREE</text>
    ${[0, 1, 2, 3].map((r) => [0, 1, 2, 3].map((c) => `<rect class="da-win" style="--d:${(r * 4 + c) * 0.18}s" x="${282 + c * 26}" y="${132 + r * 20}" width="18" height="12" fill="#2FC5BB"/>`).join("")).join("")}
    ${[48, 84, 120, 200, 236].map((x) => `<circle cx="${x}" cy="222" r="11" fill="#1F7A5C"/>`).join("")}
    <rect x="0" y="228" width="480" height="8" fill="#5D706B"/><path d="M0 232h480" stroke="#fff" stroke-dasharray="14 10" stroke-width="2" class="da-road"/>
    <g class="da-truck"><rect x="-70" y="206" width="48" height="20" rx="2" fill="#F7FAF9" stroke="#B9C6C1"/><rect x="-22" y="212" width="16" height="14" rx="2" fill="#37B34B"/><circle cx="-58" cy="228" r="4" fill="#333"/><circle cx="-14" cy="228" r="4" fill="#333"/></g></svg>`;

const store = () =>
    `<svg viewBox="0 0 480 270" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
    <circle class="da-sun" cx="400" cy="60" r="30" fill="var(--essd-accent)" opacity=".3"/>
    <rect x="40" y="70" width="400" height="44" fill="#C7D3CE"/>
    ${[0, 1, 2, 3, 4, 5].map((i) => `<rect x="${50 + i * 64}" y="78" width="54" height="28" fill="#AFC0BA"/>`).join("")}
    <rect x="80" y="114" width="320" height="110" fill="#F7FAF9" stroke="#B9C6C1"/>
    <rect x="96" y="122" width="288" height="26" rx="3" fill="#00793F"/><text x="240" y="141" text-anchor="middle" font-family="Arial Black,Arial" font-size="15" fill="#fff">WAAREE</text>
    <path d="M90 156h300l-12 16H102z" fill="#37B34B"/>${[0, 1, 2, 3, 4, 5, 6].map((i) => `<path d="M${110 + i * 40} 156l-8 16h16l8-16z" fill="#00793F" opacity=".5"/>`).join("")}
    <rect class="da-glow" x="98" y="178" width="110" height="46" fill="#BFE8E3"/><path d="M110 214l18-28h20l-18 28zM140 214l18-28h20l-18 28z" fill="#2FC5BB" opacity=".8"/>
    <rect x="214" y="178" width="44" height="46" fill="#6F8580"/><path d="M236 178v46" stroke="#4E625D"/>
    <rect class="da-glow" style="--d:.8s" x="264" y="178" width="120" height="46" fill="#BFE8E3"/><rect x="276" y="188" width="18" height="30" fill="#fff" stroke="#9FB1AA"/><rect x="300" y="188" width="24" height="30" fill="#fff" stroke="#9FB1AA"/><rect x="330" y="196" width="40" height="22" fill="#fff" stroke="#9FB1AA"/>
    <path d="M52 224V160" stroke="#9FB1AA" stroke-width="4"/><path class="da-panel" d="M44 162l30-18 6 8-30 18z" fill="#2FC5BB"/>
    <circle cx="420" cy="214" r="12" fill="#1F7A5C"/><rect x="0" y="224" width="480" height="46" fill="#9FB1AA" opacity=".6"/></svg>`;

const globe = () => {
    const cx = 210;
    const cy = 130;
    const r = 104;
    const lat = [-60, -30, 0, 30, 60]
        .map((d) => {
            const y = cy - r * Math.sin((d * Math.PI) / 180);
            const rx = r * Math.cos((d * Math.PI) / 180);
            return `<ellipse cx="${cx}" cy="${y.toFixed(1)}" rx="${rx.toFixed(1)}" ry="${(rx * 0.18).toFixed(1)}" fill="none" stroke="var(--essd-line-strong)"/>`;
        })
        .join("");
    const lon = [0, 1, 2, 3, 4, 5]
        .map((i) => `<ellipse class="da-meridian" style="--d:${-i}s" cx="${cx}" cy="${cy}" rx="${r}" ry="${r}" fill="none" stroke="var(--essd-line-strong)"/>`)
        .join("");
    const hub = [cx + 34, cy - 6];
    const spots = [
        [cx - 72, cy - 38],
        [cx - 10, cy - 58],
        [cx + 4, cy + 22],
        [cx + 70, cy + 30],
        [cx + 52, cy - 50],
    ];
    const arcs = spots
        .map(([x, y], i) => {
            const mx = (hub[0] + x) / 2;
            const my = Math.min(hub[1], y) - 30;
            return `<path class="da-route" style="--d:${i * 0.4}s" d="M${hub[0]} ${hub[1]}Q${mx} ${my} ${x} ${y}" fill="none" stroke="var(--essd-accent-ink)" stroke-width="2" stroke-dasharray="5 5" pathLength="100"/><circle class="da-pop" style="--d:${0.6 + i * 0.4}s" cx="${x}" cy="${y}" r="5" fill="var(--essd-accent-ink)"/>`;
        })
        .join("");
    return `<svg viewBox="0 0 420 260" aria-hidden="true">
    <circle cx="${cx}" cy="${cy}" r="${r + 18}" fill="var(--essd-accent)" opacity=".08"/>
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="var(--essd-surface-solid)" stroke="var(--essd-line-strong)" stroke-width="1.5"/>
    <clipPath id="essd-globe-clip"><circle cx="${cx}" cy="${cy}" r="${r}"/></clipPath>
    <g clip-path="url(#essd-globe-clip)">${lat}${lon}</g>${arcs}
    <circle class="da-pulse" cx="${hub[0]}" cy="${hub[1]}" r="9" fill="var(--essd-accent)"/><circle cx="${hub[0]}" cy="${hub[1]}" r="6" fill="#fff" stroke="var(--essd-accent)" stroke-width="3"/></svg>`;
};

const KINDS = { products, chain, apps, benefits, factory, store, globe };

export const doorArt = (kind) => (KINDS[String(kind || "").trim()] || products)();
