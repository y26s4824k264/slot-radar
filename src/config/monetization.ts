export interface PartnerCard {
  id: string;
  badge: string;
  title: string;
  description: string;
  cta: string;
  url: string;
  sponsored?: boolean;
}

export const APIFY_SLOT_RADAR_URL =
  'https://apify.com/eurocompliance_dev/scarcity-slot-availability-radar';

/**
 * Zero-dead-link monetization cards.
 * Active CJ Affiliate partner links (payout via Payoneer) use `sponsored: true`
 * and render with `rel="sponsored noopener noreferrer"`.
 */
export const SLOT_RADAR_PARTNERS: PartnerCard[] = [
  {
    id: 'apify-247-monitor',
    badge: '24/7 Cloud Schedule · $0.003/check',
    title: 'Run Automated 5-Minute Cloud Monitoring (Telegram / Discord)',
    description:
      'Need 24/7 background polling while you sleep? Run our official Scarcity Slot Radar Actor on Apify Cloud with built-in 30-day deduplication & instant alerts.',
    cta: 'Launch Cloud Monitor on Apify →',
    url: APIFY_SLOT_RADAR_URL,
  },
  {
    id: 'partner-eu-calc',
    badge: 'DE / FR / JP Travelers & Nomads',
    title: 'DE / FR / JP 2026–2027 Tax & Freelance Calculator Hub',
    description:
      'Relocating, working remotely, or invoicing clients in Germany, France, or Japan? Compute exact net take-home & URSSAF / § 32a / Invoice System liabilities locally.',
    cta: 'Open Tax Calculators →',
    url: 'https://y26s4824k264.github.io/eu-jp-calculators/',
  },
  {
    id: 'partner-surfshark',
    badge: 'Partner · Travel Privacy',
    title: 'Surfshark VPN for Airports, Hotels & Remote Access',
    description:
      'Protect travel bookings, banking, and sensitive accounts on airport or hotel Wi-Fi across unlimited devices. (Affiliate link — we may earn a commission at no extra cost to you.)',
    cta: 'Visit Surfshark →',
    url: 'https://www.kqzyfj.com/click-101948434-15438547',
    sponsored: true,
  },
];
