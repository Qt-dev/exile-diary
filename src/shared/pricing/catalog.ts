export type AdapterName = 'exchange' | 'baseType' | 'wombgift' | 'item' | 'map' | 'uniqueMap' | 'forbiddenJewel' | 'beast' | 'valdoMap' | 'incursionTemple';
export type PoeNinjaEndpointFamily = 'exchange' | 'stash';

export const EXCHANGE_CATEGORIES = ['Currency', 'Fragment', 'Runegraft', 'AllflameEmber', 'Tattoo', 'Omen', 'DjinnCoin', 'Ducat', 'EnshroudingCrystal', 'DivinationCard', 'Artifact', 'Oil', 'DeliriumOrb', 'Scarab', 'Astrolabe', 'Fossil', 'Resonator', 'Essence'] as const;
export const STASH_CATEGORIES = ['Wombgift', 'Incubator', 'UniqueWeapon', 'UniqueArmour', 'UniqueAccessory', 'UniqueFlask', 'UniqueJewel', 'ForbiddenJewel', 'ShrineBelt', 'UniqueTincture', 'UniqueRelic', 'SkillGem', 'ImbuedGem', 'ClusterJewel', 'Map', 'BlightedMap', 'BlightRavagedMap', 'UniqueMap', 'ValdoMap', 'Invitation', 'Memory', 'IncursionTemple', 'BaseType', 'Flask', 'Beast', 'Vial'] as const;
export type PoeNinjaExchangeCategory = (typeof EXCHANGE_CATEGORIES)[number];
export type PoeNinjaStashCategory = (typeof STASH_CATEGORIES)[number];
export type PoeNinjaCategory = PoeNinjaExchangeCategory | PoeNinjaStashCategory;
export type PoeNinjaCategoryDefinition = { endpoint: PoeNinjaEndpointFamily; adapter: AdapterName; destination: string; pricingSupport: 'direct' | 'specialized' | 'historical' | 'unsupported' };

const currencyDestinations = new Set<PoeNinjaCategory>(['Currency', 'Runegraft', 'DjinnCoin', 'Ducat', 'EnshroudingCrystal', 'Artifact', 'Oil', 'DeliriumOrb', 'Astrolabe', 'Fossil', 'Resonator', 'Essence', 'Incubator', 'Beast', 'Vial']);
const uniqueDestinations = new Set<PoeNinjaCategory>(['UniqueWeapon', 'UniqueArmour', 'UniqueAccessory', 'UniqueFlask', 'UniqueJewel', 'ForbiddenJewel', 'ShrineBelt', 'UniqueTincture', 'UniqueRelic']);
function adapterFor(category: PoeNinjaCategory): AdapterName { if ((EXCHANGE_CATEGORIES as readonly string[]).includes(category)) return 'exchange'; if (category === 'ForbiddenJewel') return 'forbiddenJewel'; if (category === 'Beast') return 'beast'; if (category === 'ValdoMap') return 'valdoMap'; if (category === 'IncursionTemple') return 'incursionTemple'; if (category === 'BaseType' || category === 'Flask') return 'baseType'; if (category === 'Wombgift') return 'wombgift'; if (category === 'Map' || category === 'BlightedMap' || category === 'BlightRavagedMap') return 'map'; if (category === 'UniqueMap') return 'uniqueMap'; return 'item'; }
function destinationFor(category: PoeNinjaCategory): string { if (category === 'Tattoo' || category === 'Omen' || category === 'AllflameEmber') return category; if (currencyDestinations.has(category)) return 'Currency'; if (category === 'Fragment' || category === 'Scarab') return 'Fragment'; if (uniqueDestinations.has(category)) return 'UniqueItem'; if (category === 'SkillGem' || category === 'ImbuedGem') return 'SkillGem'; if (category === 'Map' || category === 'BlightedMap' || category === 'BlightRavagedMap') return 'Map'; return category; }
function pricingSupportFor(category: PoeNinjaCategory): PoeNinjaCategoryDefinition['pricingSupport'] { if (category === 'Memory') return 'historical'; if (category === 'Flask' || category === 'ImbuedGem' || category === 'IncursionTemple') return 'unsupported'; return ['AllflameEmber', 'ForbiddenJewel', 'ShrineBelt', 'ValdoMap', 'BlightedMap', 'BlightRavagedMap', 'Beast'].includes(category) ? 'specialized' : 'direct'; }
export const POE_NINJA_CATEGORIES: Readonly<Record<PoeNinjaCategory, PoeNinjaCategoryDefinition>> = Object.fromEntries([...EXCHANGE_CATEGORIES, ...STASH_CATEGORIES].map((category) => [category, { endpoint: (EXCHANGE_CATEGORIES as readonly string[]).includes(category) ? 'exchange' : 'stash', adapter: adapterFor(category), destination: destinationFor(category), pricingSupport: pricingSupportFor(category) }])) as Record<PoeNinjaCategory, PoeNinjaCategoryDefinition>;
export const POE_NINJA_CATALOG_REVISION = '2026-08-08.1';
export function buildPoeNinjaPath(category: PoeNinjaCategory, league: string): string { const definition = POE_NINJA_CATEGORIES[category]; return `/poe1/api/economy/${definition.endpoint === 'exchange' ? 'exchange/current/overview' : 'stash/current/item/overview'}?league=${encodeURIComponent(league)}&type=${encodeURIComponent(category)}`; }
export function normalizePoeNinjaLeagueName(league: string): string {
  const normalized = league.trim();
  const lower = normalized.toLowerCase();
  switch (lower) {
    case 'allflame':
    case 'curse of the allflame':
      return 'Allflame';
    case 'hardcore allflame':
    case 'hardcore curse of the allflame':
      return 'Hardcore Allflame';
    case 'covens':
    case 'covens of umbra':
      return 'Covens';
    case 'hardcore covens':
    case 'hardcore covens of umbra':
      return 'Hardcore Covens';
    default:
      return normalized;
  }
}
