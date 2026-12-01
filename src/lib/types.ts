export type ProjectStatus = "launching-soon" | "now-selling" | "sold-out";
export type UnitType =
  | "studio" | "1br" | "2br" | "3br" | "4br" | "5br" | "townhouse" | "villa";
export type Tag =
  | "featured" | "new" | "fast-moving" | "waterfront" | "branded-residence" | "golden-visa-eligible";

export interface PaymentPlan {
  downPct: number;
  constructionPct: number;
  onHandoverPct: number;
  postHandoverPct: number;
  postHandoverMonths: number;
  notes?: string;
}

export interface UnitRow {
  type: UnitType;
  sizeSqft: [number, number];
  startingPriceAED: number;
}

export interface Project {
  name: string;
  slug: string;
  developer: string;
  area: string;
  subCommunity?: string;
  status: ProjectStatus;
  launchDate: string; // ISO date
  expectedCompletion: { quarter: 1 | 2 | 3 | 4; year: number };
  /** Details the developer hasn't published yet. The matching JSON values are placeholders and are never shown. */
  pending?: PendingField[];
  /** Short line shown under "Price at launch", e.g. "Reported from about AED 3M". */
  priceNote?: string;
  startingPriceAED: number;
  priceRangeAED: [number, number];
  unitTypes: UnitType[];
  units?: UnitRow[];
  sizeRangeSqft: [number, number];
  paymentPlan: PaymentPlan;
  highlights: string[];
  description: string;
  amenities: string[];
  location: { lat: number; lng: number };
  nearby: { place: string; driveMins: number }[];
  media: {
    hero: string;
    gallery: string[];
    floorPlans: string[];
    brochurePdf?: string;
    floorPlanPdf?: string;
    credit?: string;
    /** Short line overlaid on every image, e.g. "For representation purposes only". */
    imageNote?: string;
    videoUrl?: string;
    virtualTourUrl?: string;
  };
  tags: Tag[];
  faqs?: { q: string; a: string }[];
  marketingAuthorised: boolean;
  lastUpdated: string;
  sample?: boolean;
  // internal — never rendered
  reraProjectNo?: string;
  internalNotes?: string;
}

export interface Developer {
  name: string;
  slug: string;
  logo?: string;
  profile: string;
  founded?: number;
  deliveredProjects?: number;
  website?: string;
  sample?: boolean;
}

export interface Area {
  name: string;
  slug: string;
  hero: string;
  snapshot: string;
  whoItSuits: string[];
  connectivity: string[];
  landmarks: string[];
  location: { lat: number; lng: number };
  relatedInsights?: string[];
}

export interface SiteConfig {
  siteName: string;
  operator: string;
  siteUrl: string;
  /** Slug of the project shown on the right of the homepage hero. */
  featuredProject?: string;
  /** Up to four slugs rotated in the homepage hero (takes precedence over featuredProject). */
  featuredProjects?: string[];
  /** Up to six area slugs shown as buttons under the homepage search. */
  heroAreas?: string[];
  legalEntityName: string;
  orn: string;
  tradeLicenceNo: string;
  officeAddress: string;
  phone: string;
  phoneIndia?: string;
  whatsappNumber: string;
  email: string;
  officeHours: string;
  inrPerAed: number;
  inrRateUpdated: string;
  goldenVisaThresholdAED: number;
  goldenVisaNote: string;
  advisors: { name: string; role: string; languages: string[] }[];
}

/** Public-safe project shape for client components & search index. */
export interface ProjectSummary {
  name: string;
  slug: string;
  developer: string;
  developerName: string;
  area: string;
  areaName: string;
  status: ProjectStatus;
  launchDate: string;
  handover: string; // "Q4 2028"
  handoverYear: number;
  handoverSort: number;
  startingPriceAED: number;
  priceRangeAED: [number, number];
  /** "AED 1.2M – 3M", or "Price at launch" when pending. */
  priceLabel: string;
  sizeLabel: string;
  imageNote?: string;
  unitTypes: UnitType[];
  sizeRangeSqft: [number, number];
  planLabel: string;
  hasPostHandover: boolean;
  tags: Tag[];
  hero: string;
  location: { lat: number; lng: number };
  sample?: boolean;
}

export type PendingField = "price" | "plan" | "handover" | "sizes";
