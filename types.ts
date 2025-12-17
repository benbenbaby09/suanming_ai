
export type Language = 'ja' | 'zh';

export enum ReadingType {
  FACE = 'FACE',
  PALM = 'PALM',
  FENG_SHUI = 'FENG_SHUI',
  BAZI = 'BAZI'
}

export enum AppState {
  HOME = 'HOME',
  INPUT = 'INPUT',
  ANALYZING = 'ANALYZING',
  RESULT = 'RESULT',
  PRODUCT_DETAIL = 'PRODUCT_DETAIL',
  ADMIN = 'ADMIN', // New Admin State
  ERROR = 'ERROR'
}

export interface BaziInput {
  birthDate: string;
  birthTime: string;
  gender: 'male' | 'female';
}

export interface ProductItem {
  id: string;
  name: string;
  type: string;
  price: string;
  description: string;
  imageUrl?: string;
}

export interface AppConfig {
  prompts: {
    system: string;
    bazi: string;
    face: string;
    palm: string;
    feng_shui: string;
  };
  products: ProductItem[];
}

export interface AnalysisResult {
  title: string;
  summary: string;
  details: {
    trait: string;
    description: string;
  }[];
  fortune: {
    love: string;
    career: string;
    wealth: string;
  };
  lucky_item: {
    name: string;
    type: string;
    description: string;
    price_range: string;
  };
  advice: string;
}

export interface UploadState {
  image: File | null;
  previewUrl: string | null;
}
