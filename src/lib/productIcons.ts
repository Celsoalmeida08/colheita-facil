// Twemoji cartoon-style SVG icons for products
// CDN: jsDelivr serving jdecked/twemoji

const TWEMOJI_BASE = "https://cdn.jsdelivr.net/gh/jdecked/twemoji@15.1.0/assets/svg/";

// Unicode hex -> product keyword mapping
const PRODUCT_ICONS: Array<{ keywords: string[]; code: string }> = [
  { keywords: ["batata doce"], code: "1f360" },
  { keywords: ["batata"], code: "1f954" },
  { keywords: ["tomate"], code: "1f345" },
  { keywords: ["cebola"], code: "1f9c5" },
  { keywords: ["alho"], code: "1f9c4" },
  { keywords: ["cenoura"], code: "1f955" },
  { keywords: ["brocolis", "brócolis"], code: "1f966" },
  { keywords: ["alface", "folhas"], code: "1f96c" },
  { keywords: ["pimentao", "pimentão", "pimenta"], code: "1fad1" },
  { keywords: ["pepino"], code: "1f952" },
  { keywords: ["berinjela"], code: "1f346" },
  { keywords: ["milho"], code: "1f33d" },
  { keywords: ["abacate"], code: "1f951" },
  { keywords: ["cogumelo"], code: "1f344" },
  { keywords: ["feijao", "feijão", "feijoes"], code: "1fad8" },
  { keywords: ["arroz"], code: "1f35a" },
  { keywords: ["castanha"], code: "1f330" },
  { keywords: ["amendoim"], code: "1f95c" },
  { keywords: ["pao", "pão"], code: "1f35e" },
  { keywords: ["queijo"], code: "1f9c0" },
  { keywords: ["ovo"], code: "1f95a" },
  { keywords: ["leite"], code: "1f95b" },
  { keywords: ["mel"], code: "1f36f" },
  { keywords: ["maca", "maça", "maçã"], code: "1f34e" },
  { keywords: ["pera"], code: "1f350" },
  { keywords: ["banana"], code: "1f34c" },
  { keywords: ["laranja"], code: "1f34a" },
  { keywords: ["limao", "limão"], code: "1f34b" },
  { keywords: ["morango"], code: "1f353" },
  { keywords: ["uva"], code: "1f347" },
  { keywords: ["manga"], code: "1f96d" },
  { keywords: ["abacaxi"], code: "1f34d" },
  { keywords: ["melancia"], code: "1f349" },
  { keywords: ["melao", "melão"], code: "1f348" },
  { keywords: ["kiwi"], code: "1f95d" },
  { keywords: ["coco"], code: "1f965" },
  { keywords: ["cereja"], code: "1f352" },
  { keywords: ["peixe"], code: "1f41f" },
  { keywords: ["camarao", "camarão"], code: "1f990" },
  { keywords: ["frango", "galinha"], code: "1f357" },
  { keywords: ["carne"], code: "1f969" },
];

// Default fallback - green leaf
const DEFAULT_CODE = "1f33f";

function normalize(s: string): string {
  return s.toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .trim();
}

export function getProductIcon(name: string): string {
  const normalized = normalize(name);
  for (const entry of PRODUCT_ICONS) {
    for (const kw of entry.keywords) {
      if (normalized.includes(normalize(kw))) {
        return TWEMOJI_BASE + entry.code + ".svg";
      }
    }
  }
  return TWEMOJI_BASE + DEFAULT_CODE + ".svg";
}
