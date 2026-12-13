import type {
  ActivistRecord,
  VehicleRecord,
  CampaignRecord,
  EventRecord,
  DeckRecord,
  TagsTaxonomy,
  SourceRecord,
  FrameworksData,
  CompanyLinkage,
  Manifest,
} from '../types/decode';

import activistData from '../data/activists.json';
import vehicleData from '../data/vehicles.json';
import campaignData from '../data/campaigns.json';
import eventData from '../data/events.json';
import deckData from '../data/decks.json';
import tagData from '../data/tags.json';
import sourceData from '../data/sources.json';
import frameworkData from '../data/frameworks.json';
import companyLinkageData from '../data/companies_linkages.json';
import manifestData from '../data/_manifest.json';

export const activists = activistData as ActivistRecord[];
export const vehicles = vehicleData as VehicleRecord[];
export const campaigns = campaignData as CampaignRecord[];
export const events = eventData as EventRecord[];
export const decks = deckData as DeckRecord[];
export const tags = tagData as TagsTaxonomy;
export const sources = sourceData as SourceRecord[];
export const frameworks = frameworkData as FrameworksData;
export const companyLinkages = companyLinkageData as CompanyLinkage[];
export const manifest = manifestData as Manifest;

export function getActivistById(id: string): ActivistRecord | undefined {
  return activists.find((a) => a.id === id);
}

export function getCampaignsByActivist(managerId: string): CampaignRecord[] {
  return campaigns.filter((c) => c.managerId === managerId);
}

export function getCampaignsByTicker(ticker: string): CampaignRecord[] {
  return campaigns.filter((c) => c.ticker === ticker);
}

export function getEventsByCampaign(campaignId: string): EventRecord[] {
  return events.filter((e) => e.campaignId === campaignId);
}

export function getVehiclesByParent(parentId: string): VehicleRecord[] {
  return vehicles.filter((v) => v.parentId === parentId);
}

export function getCompanyByTicker(ticker: string): CompanyLinkage | undefined {
  return companyLinkages.find((c) => c.ticker === ticker);
}

export function getActivistCampaignCount(managerId: string): number {
  return campaigns.filter((c) => c.managerId === managerId).length;
}

export function getActivistsByIds(ids: string[]): ActivistRecord[] {
  return ids.map((id) => activists.find((a) => a.id === id)).filter(Boolean) as ActivistRecord[];
}

export function getOutcomeLabel(outcome: string): string {
  return tags.outcome.find((o) => o.code === outcome)?.label ?? outcome;
}

export function searchActivists(query: string): ActivistRecord[] {
  const q = query.toLowerCase();
  return activists.filter(
    (a) =>
      a.nameEn.toLowerCase().includes(q) ||
      a.nameJp.toLowerCase().includes(q) ||
      a.hqCountry.toLowerCase().includes(q) ||
      a.hqCity.toLowerCase().includes(q) ||
      a.specialty.toLowerCase().includes(q)
  );
}

export function searchCampaigns(query: string): CampaignRecord[] {
  const q = query.toLowerCase();
  return campaigns.filter(
    (c) =>
      c.manager.toLowerCase().includes(q) ||
      c.targetCompany.toLowerCase().includes(q) ||
      c.ticker.includes(q) ||
      c.tags.toLowerCase().includes(q) ||
      c.outcome.toLowerCase().includes(q)
  );
}

export function searchCompanies(query: string): CompanyLinkage[] {
  const q = query.toLowerCase();
  return companyLinkages.filter(
    (c) =>
      c.nameJp.toLowerCase().includes(q) ||
      c.ticker.includes(q) ||
      c.marketSegment.toLowerCase().includes(q)
  );
}
