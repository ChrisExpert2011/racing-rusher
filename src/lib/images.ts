import type { Product } from "../data/products";

const palettes: Record<string, [string, string]> = {
  laptops: ["#1b3a8c", "#0a1226"],
  desktops: ["#4c2a86", "#0d1020"],
  components: ["#0c6b7a", "#0a1226"],
  monitors: ["#7a2a52", "#140d1c"],
  peripherals: ["#8a5a1c", "#15101c"],
  accessories: ["#166b52", "#0b1418"],
};

const glyphs: Record<string, string> = {
  laptops: '<rect x="52" y="66" width="136" height="86" rx="8"/><path d="M40 158h160l-10 12H50z"/><rect x="62" y="76" width="116" height="66" rx="3" fill="#0b1020" opacity=".55"/>',
  desktops: '<rect x="74" y="48" width="92" height="144" rx="10"/><rect x="88" y="62" width="64" height="40" rx="4" fill="#0b1020" opacity=".5"/><circle cx="120" cy="140" r="22" fill="none" stroke="#fff" stroke-width="3" opacity=".5"/><path d="M112 140h16M120 132v16" stroke="#fff" stroke-width="3" opacity=".5"/>',
  components: '<rect x="50" y="62" width="140" height="104" rx="10"/><circle cx="92" cy="114" r="24" fill="none" stroke="#fff" stroke-width="3" opacity=".55"/><circle cx="148" cy="114" r="24" fill="none" stroke="#fff" stroke-width="3" opacity=".55"/><path d="M116 114h8M50 84h-14M190 84h14" stroke="#fff" stroke-width="3" opacity=".5"/>',
  monitors: '<rect x="38" y="58" width="164" height="102" rx="8"/><rect x="50" y="70" width="140" height="78" rx="3" fill="#0b1020" opacity=".5"/><path d="M104 160h32l6 22h-44zM86 184h68" stroke="#fff" stroke-width="4" opacity=".55"/>',
  peripherals: '<rect x="46" y="84" width="148" height="68" rx="12"/><path d="M60 100h16M88 100h16M116 100h16M144 100h16M60 118h16M88 118h16M116 118h16M144 118h16M74 136h56" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".5"/>',
  accessories: '<path d="M66 112v12a22 22 0 0 0 22 22h8v-34h-10a20 20 0 0 0-20 20zM174 112v12a22 22 0 0 1-22 22h-8v-34h10a20 20 0 0 1 20 20z" fill="#fff" opacity=".45"/><path d="M86 112v34c0 16 12 28 28 28h12c18 0 30-14 30-32v-30" fill="none" stroke="#fff" stroke-width="5" opacity=".45"/>',
};

export function placeholder(product: Pick<Product, "name" | "category" | "color">) {
  const [a, b] = palettes[product.category] ?? ["#1b3a8c", "#0a1226"];
  const label = product.name
    .replace(/[^a-zA-Z0-9 ]/g, "")
    .toUpperCase()
    .split(" ")
    .slice(0, 3)
    .join(" ");
  const glyph = glyphs[product.category] ?? glyphs.components;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="440" viewBox="0 0 240 240">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/>
      </linearGradient>
      <radialGradient id="r" cx="0.7" cy="0.2" r="0.9">
        <stop offset="0" stop-color="${product.color}" stop-opacity=".35"/>
        <stop offset="1" stop-color="${product.color}" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="240" height="240" fill="url(#g)"/>
    <rect width="240" height="240" fill="url(#r)"/>
    <g fill="${product.color}" opacity=".9" stroke="${product.color}" stroke-width="1.5">${glyph}</g>
    <text x="120" y="220" text-anchor="middle" font-family="Arial,sans-serif" font-size="11" letter-spacing="2" fill="#ffffff" opacity=".65">${label}</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export function categoryPlaceholder(name: string, color: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${color}" stop-opacity=".45"/><stop offset="1" stop-color="#0a1226"/></linearGradient></defs>
    <rect width="600" height="400" fill="url(#g)"/>
    <circle cx="480" cy="80" r="180" fill="${color}" opacity=".18"/>
    <text x="40" y="350" font-family="Arial,sans-serif" font-size="34" font-weight="bold" letter-spacing="4" fill="#fff" opacity=".85">${name.toUpperCase()}</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
