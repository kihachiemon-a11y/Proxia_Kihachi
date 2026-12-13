export type ConfidenceLevel = 'A' | 'B' | 'C' | 'D';
export type HostilityLevel = 'Very High' | 'High' | 'Medium' | 'Low';
export type ActivistStatus = 'Active' | 'Inactive' | 'Dissolved';

export interface ActivistRecord {
  id: string;
  nameEn: string;
  nameJp: string;
  category: string;
  hqCountry: string;
  hqCity: string;
  founded: number | null;
  founder: string;
  aumJpyOku: number | null;
  strategyType: string;
  hostility: HostilityLevel;
  specialty: string;
  edinet: string;
  status: ActivistStatus;
  confidence: ConfidenceLevel;
  notes: string;
}

export interface VehicleRecord {
  id: string;
  parentId: string;
  parentName: string;
  nameEn: string;
  nameJp: string;
  role: string;
  edinet: string;
  address: string;
  representative: string;
  confidence: ConfidenceLevel;
  notes: string;
}

export interface CampaignRecord {
  campaignId: string;
  managerId: string;
  manager: string;
  vehicle: string;
  targetCompany: string;
  ticker: string;
  marketSegment: string;
  coHolders: string;
  eventCount: number;
  firstDate: string;
  latestDate: string;
  tags: string;
  outcome: string;
  primarySource: string;
  isNew: boolean;
  siteUrl: string;
  deckUrl: string;
  letterUrl: string;
  language: string;
  urlStatus: string;
}

export interface EventRecord {
  eventId: string;
  campaignId: string;
  managerId: string;
  manager: string;
  vehicle: string;
  targetCompany: string;
  ticker: string;
  marketSegment: string;
  date: string;
  eventType: string;
  proposalTags: string;
  outcome: string;
  mediaTags: string;
  summary: string;
  sourceUrl: string;
}

export interface DeckRecord {
  campaign_id: string;
  manager: string;
  manager_id: string;
  target: string;
  ticker: string;
  site_jp: string;
  site_en: string;
  deck_jp: string;
  deck_en: string;
  letter_jp: string;
  letter_en: string;
  supp: string;
  last_date: string;
  status: string;
  conf: ConfidenceLevel;
  access_summary: string;
  notes: string;
}

export interface TagItem {
  code: string;
  label: string;
  note: string;
}

export interface TagsTaxonomy {
  proposal: TagItem[];
  event: TagItem[];
  outcome: TagItem[];
  media: TagItem[];
}

export interface SourceRecord {
  category: string;
  title: string;
  url: string;
}

export interface TenQuestion {
  id: number;
  q: string;
  body: string;
}

export interface CaseTypologyItem {
  code: string;
  label: string;
  description: string;
}

export interface FrameworksData {
  tenQuestions: TenQuestion[];
  caseTypology: CaseTypologyItem[];
}

export interface CampaignRef {
  campaignId: string;
  manager: string;
  outcome: string;
  latestDate: string;
}

export interface CompanyLinkage {
  ticker: string;
  nameJp: string;
  marketSegment: string;
  activists: string[];
  campaigns: CampaignRef[];
  isCurrentTarget: boolean;
  outcomeHistory: string[];
}

export interface StakeholderItem {
  name: string;
  stance: string;
  weight: number;
}

export interface WhatsNextItem {
  date: string;
  label: string;
  probability: string;
}

export interface TenQuestionAnswer {
  id: number;
  answer: string;
}

export interface CaseEditorial {
  customTitle?: string;
  customSubtitle?: string;
  typology?: string | string[];
  overseasParallel?: string;
  aumDeployedOku?: number;
  targetMarketCapOku?: number;
  tenQuestions?: TenQuestionAnswer[];
  whatsNext?: WhatsNextItem[];
  stakeholderMap?: StakeholderItem[];
  advisors?: string[];
}

export interface SignaturePlay {
  label?: string;
  title?: string;
  note?: string;
  description?: string;
}

export interface ActivistEditorial {
  description?: string;
  signaturePlays?: SignaturePlay[];
  vehiclesDetail?: string;
  defenseAdvisorMandates?: string[];
}

export interface Manifest {
  version: string;
  generatedAt: string;
  source: string;
  files: Record<string, string>;
  totalRows: {
    activists: number;
    vehicles: number;
    campaigns: number;
    events: number;
    decks: number;
    companies_in_data: number;
  };
}
