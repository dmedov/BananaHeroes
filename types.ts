export interface HeroImage {
  base64: string;
  mimeType: string;
  previewUrl: string;
}

export interface Motivation {
  imageUrl: string;
  text: string;
  doseNumber: number;
}

export type MotivationMode = 'gentle' | 'middle' | 'hard' | 'comedy' | 'random_fun';
