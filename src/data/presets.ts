export interface TtpCenterPreset {
  id: number;
  label: string;
  city: string;
  state: string;
  code: string;
}

export interface RecGovCampgroundPreset {
  id: string;
  name: string;
  park: string;
  state: string;
}

export interface WatchPreset {
  id: string;
  title: string;
  region: string;
  description: string;
  target: {
    name: string;
    url: string;
    matchType: 'json_path' | 'contains_text' | 'not_contains_text';
    jsonPath?: string;
    expectedValue?: string;
    keyword?: string;
  };
}

export const TTP_CENTERS: TtpCenterPreset[] = [
  { id: 5180, label: 'Los Angeles International (LAX)', city: 'Los Angeles', state: 'CA', code: 'LAX' },
  { id: 5446, label: 'San Francisco International (SFO)', city: 'San Francisco', state: 'CA', code: 'SFO' },
  { id: 5140, label: 'New York JFK International (JFK)', city: 'Jamaica', state: 'NY', code: 'JFK' },
  { id: 5444, label: 'Newark Liberty International (EWR)', city: 'Newark', state: 'NJ', code: 'EWR' },
  { id: 5441, label: 'Boston Logan International (BOS)', city: 'East Boston', state: 'MA', code: 'BOS' },
  { id: 5420, label: 'Seattle-Tacoma International (SEA)', city: 'SeaTac', state: 'WA', code: 'SEA' },
  { id: 5183, label: "Chicago O'Hare International (ORD)", city: 'Chicago', state: 'IL', code: 'ORD' },
  { id: 11981, label: 'Chicago Field Office Loop', city: 'Chicago', state: 'IL', code: 'ORD-FO' },
  { id: 5142, label: 'Washington Dulles International (IAD)', city: 'Sterling', state: 'VA', code: 'IAD' },
  { id: 8120, label: 'Washington DC Reagan Building', city: 'Washington', state: 'DC', code: 'DCA' },
  { id: 5300, label: 'Dallas-Fort Worth International (DFW)', city: 'DFW Airport', state: 'TX', code: 'DFW' },
  { id: 5141, label: 'Houston Intercontinental (IAH)', city: 'Houston', state: 'TX', code: 'IAH' },
  { id: 7480, label: 'Houston Hobby Airport (HOU)', city: 'Houston', state: 'TX', code: 'HOU' },
  { id: 5181, label: 'Miami International (MIA)', city: 'Miami', state: 'FL', code: 'MIA' },
  { id: 5182, label: 'Atlanta International (ATL)', city: 'Atlanta', state: 'GA', code: 'ATL' },
  { id: 6940, label: 'Denver International (DEN)', city: 'Denver', state: 'CO', code: 'DEN' },
  { id: 5360, label: 'Las Vegas Enrollment Center (LAS)', city: 'Las Vegas', state: 'NV', code: 'LAS' },
  { id: 7160, label: 'Phoenix Sky Harbor (PHX)', city: 'Phoenix', state: 'AZ', code: 'PHX' },
  { id: 16547, label: 'San Diego Airport (SAN)', city: 'San Diego', state: 'CA', code: 'SAN' },
  { id: 5445, label: 'Philadelphia International (PHL)', city: 'Philadelphia', state: 'PA', code: 'PHL' },
  { id: 5380, label: 'Orlando International (MCO)', city: 'Orlando', state: 'FL', code: 'MCO' },
  { id: 7820, label: 'Austin-Bergstrom International (AUS)', city: 'Austin', state: 'TX', code: 'AUS' },
  { id: 7960, label: 'Portland International (PDX)', city: 'Portland', state: 'OR', code: 'PDX' },
  { id: 7600, label: 'Salt Lake City International (SLC)', city: 'Salt Lake City', state: 'UT', code: 'SLC' },
  { id: 14321, label: 'Charlotte Douglas International (CLT)', city: 'Charlotte', state: 'NC', code: 'CLT' },
];

export const RECGOV_CAMPGROUNDS: RecGovCampgroundPreset[] = [
  { id: '232447', name: 'Upper Pines', park: 'Yosemite National Park', state: 'CA' },
  { id: '232450', name: 'Lower Pines', park: 'Yosemite National Park', state: 'CA' },
  { id: '232449', name: 'North Pines', park: 'Yosemite National Park', state: 'CA' },
  { id: '232446', name: 'Wawona', park: 'Yosemite National Park', state: 'CA' },
  { id: '232448', name: 'Tuolumne Meadows', park: 'Yosemite National Park', state: 'CA' },
  { id: '232445', name: 'Watchman', park: 'Zion National Park', state: 'UT' },
  { id: '232493', name: 'Mather Campground', park: 'Grand Canyon National Park', state: 'AZ' },
  { id: '232508', name: 'Blackwoods', park: 'Acadia National Park', state: 'ME' },
  { id: '234059', name: 'Devils Garden', park: 'Arches National Park', state: 'UT' },
  { id: '272300', name: 'Jumbo Rocks', park: 'Joshua Tree National Park', state: 'CA' },
  { id: '232496', name: 'Fish Creek', park: 'Glacier National Park', state: 'MT' },
  { id: '232492', name: 'Many Glacier', park: 'Glacier National Park', state: 'MT' },
  { id: '232462', name: 'Moraine Park', park: 'Rocky Mountain National Park', state: 'CO' },
  { id: '232459', name: 'North Campground', park: 'Bryce Canyon National Park', state: 'UT' },
  { id: '232487', name: 'Fruita Campground', park: 'Capitol Reef National Park', state: 'UT' },
];

export const GLOBAL_WATCH_PRESETS: WatchPreset[] = [
  {
    id: 'alpine-hut',
    title: 'European Alpine Huts / Tour du Mont-Blanc',
    region: 'EU (FR / IT / CH / AT)',
    description: 'Watch any public refuge reservation page or JSON availability feed for sold-out text disappearing ("Complet" / "Ausgebucht").',
    target: {
      name: 'Refuge Elizabeth / TMB Example',
      url: 'https://example.org/refuge-availability.json',
      matchType: 'json_path',
      jsonPath: 'status.availableBeds',
      expectedValue: '1',
    },
  },
  {
    id: 'japan-yamagoya',
    title: 'Japan Mountain Huts & High-Demand Campgrounds',
    region: 'Japan (富士山・北アルプス・なっぷ)',
    description: 'Alert when "満室" / "受付終了" disappears from a public reservation calendar page (no CAPTCHA / login bypass).',
    target: {
      name: 'Kamikochi / Northern Alps Hut Example',
      url: 'https://example.jp/yoyaku/calendar',
      matchType: 'not_contains_text',
      keyword: '満室',
    },
  },
  {
    id: 'exam-seat',
    title: 'Language / Licensing Exam Public Feed',
    region: 'Global (DE / FR / JP / US)',
    description: 'Check any public JSON status endpoint published by an exam board or municipal service calendar.',
    target: {
      name: 'Exam Calendar Open Seat Feed',
      url: 'https://example.org/api/exam-seats.json',
      matchType: 'json_path',
      jsonPath: 'data.openSeatsCount',
      expectedValue: '1',
    },
  },
  {
    id: 'restock',
    title: 'Hardware / Limited Release Public Restock Page',
    region: 'Global',
    description: 'Trigger Telegram/Discord/n8n alerts the instant "Add to Cart" or "In Stock" appears on a public storefront page.',
    target: {
      name: 'Studio Gear Restock Watch',
      url: 'https://example.com/product/availability',
      matchType: 'contains_text',
      keyword: 'In Stock',
    },
  },
];
