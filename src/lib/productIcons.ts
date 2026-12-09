// Fluent UI Emoji icons (Microsoft open source) - professional cartoon style

const FLUENT_BASE = "https://cdn.jsdelivr.net/gh/microsoft/fluentui-emoji@main/assets/";

// Mapping: product keyword -> Fluent UI Emoji folder name
const PRODUCT_MAP: Array<{ keywords: string[]; folder: string }> = [
  { keywords: ["batata doce"], folder: "Roasted%20sweet%20potato" },
  { keywords: ["batata"], folder: "Potato" },
  { keywords: ["tomate"], folder: "Tomato" },
  { keywords: ["cebola"], folder: "Onion" },
  { keywords: ["alho"], folder: "Garlic" },
  { keywords: ["cenoura"], folder: "Carrot" },
  { keywords: ["brocolis", "brócolis"], folder: "Broccoli" },
  { keywords: ["alface", "folhas"], folder: "Leafy%20green" },
  { keywords: ["pimentao", "pimentão", "pimenta"], folder: "Bell%20pepper" },
  { keywords: ["pepino"], folder: "Cucumber" },
  { keywords: ["berinjela"], folder: "Eggplant" },
  { keywords: ["milho"], folder: "Ear%20of%20corn" },
  { keywords: ["abacate"], folder: "Avocado" },
  { keywords: ["cogumelo"], folder: "Red%20apple" },
  { keywords: ["feijao", "feijão", "feijoes"], folder: "Beans" },
  { keywords: ["arroz"], folder: "Cooked%20rice" },
  { keywords: ["castanha"], folder: "Chestnut" },
  { keywords: ["amendoim"], folder: "Peanuts" },
  { keywords: ["pao", "pão"], folder: "Bread" },
  { keywords: ["queijo"], folder: "Cheese%20wedge" },
  { keywords: ["ovo"], folder: "Egg" },
  { keywords: ["leite"], folder: "Glass%20of%20milk" },
  { keywords: ["mel"], folder: "Honey%20pot" },
  { keywords: ["maca", "maça", "maçã"], folder: "Red%20apple" },
  { keywords: ["pera"], folder: "Pear" },
  { keywords: ["banana"], folder: "Banana" },
  { keywords: ["laranja"], folder: "Tangerine" },
  { keywords: ["limao", "limão"], folder: "Lemon" },
  { keywords: ["morango"], folder: "Strawberry" },
  { keywords: ["uva"], folder: "Grapes" },
  { keywords: ["manga"], folder: "Mango" },
  { keywords: ["abacaxi"], folder: "Pineapple" },
  { keywords: ["melancia"], folder: "Watermelon" },
  { keywords: ["melao", "melão"], folder: "Melon" },
  { keywords: ["kiwi"], folder: "Kiwi%20fruit" },
  { keywords: ["coco"], folder: "Coconut" },
  { keywords: ["cereja"], folder: "Cherries" },
  { keywords: ["peixe"], folder: "Fish" },
  { keywords: ["camarao", "camarão"], folder: "Shrimp" },
  { keywords: ["frango", "galinha"], folder: "Poultry%20leg" },
  { keywords: ["carne"], folder: "Cut%20of%20meat" },
];

const DEFAULT_FOLDER = "Herb";

function normalize(s: string): string {
  return s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").trim();
}

function folderToFile(folder: string): string {
  // "Bell%20pepper" -> "bell_pepper_flat.svg"
  const decoded = decodeURIComponent(folder).toLowerCase().replace(/ /g, "_");
  return decoded + "_flat.svg";
}

export function getProductIcon(name: string): string {
  const normalized = normalize(name);
  for (const entry of PRODUCT_MAP) {
    for (const kw of entry.keywords) {
      if (normalized.includes(normalize(kw))) {
        return FLUENT_BASE + entry.folder + "/Flat/" + folderToFile(entry.folder);
      }
    }
  }
  return FLUENT_BASE + DEFAULT_FOLDER + "/Flat/" + folderToFile(DEFAULT_FOLDER);
}
