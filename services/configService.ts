
import { AppConfig, ProductItem, Language } from "../types";
import { PROMPTS } from "../constants";

const STORAGE_KEY_PREFIX = "mystic_ai_config_";

// Default products to seed if empty
const DEFAULT_PRODUCTS: ProductItem[] = [
  {
    id: "p1",
    name: "五行转运珠",
    type: "手链",
    price: "¥12,800",
    description: "由金木水火土五种材质组成的转运珠，平衡命局五行缺失。",
    imageUrl: "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&q=80&w=800"
  },
  {
    id: "p2",
    name: "紫水晶洞",
    type: "摆件",
    price: "¥58,000",
    description: "聚气招财，提升智慧，特别适合需要提升事业运的命局。",
    imageUrl: "https://images.unsplash.com/photo-1567690187548-f1711388b501?auto=format&fit=crop&q=80&w=800"
  },
  {
    id: "p3",
    name: "黑曜石貔貅",
    type: "吊坠",
    price: "¥8,800",
    description: "强力辟邪化煞，招财进宝，适合身弱或犯太岁者。",
    imageUrl: "https://images.unsplash.com/photo-1606760227091-3dd870d97f1d?auto=format&fit=crop&q=80&w=800"
  }
];

export const getConfig = (lang: Language): AppConfig => {
  const key = `${STORAGE_KEY_PREFIX}${lang}`;
  const stored = localStorage.getItem(key);
  
  if (stored) {
    return JSON.parse(stored);
  }

  // Return defaults from constants if nothing stored
  return {
    prompts: {
      system: PROMPTS[lang].SYSTEM,
      bazi: PROMPTS[lang].BAZI || "", // Bazi prompts are dynamically generated in service, but we allow override base
      face: PROMPTS[lang].FACE,
      palm: PROMPTS[lang].PALM,
      feng_shui: PROMPTS[lang].FENG_SHUI,
    },
    products: DEFAULT_PRODUCTS
  };
};

export const saveConfig = (lang: Language, config: AppConfig) => {
  const key = `${STORAGE_KEY_PREFIX}${lang}`;
  localStorage.setItem(key, JSON.stringify(config));
};

export const resetConfig = (lang: Language) => {
  const key = `${STORAGE_KEY_PREFIX}${lang}`;
  localStorage.removeItem(key);
};
