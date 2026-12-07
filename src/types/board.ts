export type BoardCategory = "softboard" | "longboard" | "midlength" | "shortboard" | "fish";

export type SkillLevel = "beginner" | "intermediate" | "advanced";

export type RentalPeriod = "hourly" | "daily" | "weekly";

export interface RentalRates {
  /** LKR per board per hour */
  hourly: number;
  /** LKR per board per day */
  daily: number;
  /** LKR per board per week */
  weekly: number;
}

export interface BoardArtStyle {
  /** Deck colour */
  deck: string;
  /** Rail / outline colour */
  rail: string;
  /** Stripe colour */
  stripe: string;
}

export interface Board {
  id: string;
  slug: string;
  name: string;
  category: BoardCategory;
  brand?: string;
  /** Length in feet, e.g. 8 or 7.5 */
  lengthFt: number;
  /** Human readable length e.g. 8'0" */
  lengthLabel: string;
  volumeL?: number;
  material: string;
  skill: SkillLevel[];
  tagline: string;
  description: string;
  highlights: string[];
  rates: RentalRates;
  inclusions: string[];
  /** Optional real photograph path (public/). Falls back to illustrated board art. */
  image?: string;
  art: BoardArtStyle;
  /** true until the owner confirms stock + rates */
  placeholder: boolean;
}
