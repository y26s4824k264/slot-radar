export interface PartnerCard {
  id: string;
  badge: string;
  title: string;
  description: string;
  cta: string;
  url: string;
}

export const APIFY_SLOT_RADAR_URL =
  'https://apify.com/eurocompliance_dev/scarcity-slot-availability-radar';

/**
 * Zero-dead-link monetization cards.
 * Replace `partner-esim` / `partner-fintech` URLs with approved Impact.com / CJ Affiliate
 * tracking links once onboarded (withdrawals via WorldFirst).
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
    id: 'partner-einvoice',
    badge: 'EU 2027 B2B Compliance',
    title: 'EuroInvoiceCheck (XRechnung & Factur-X EN 16931)',
    description:
      'Validate, inspect, and generate compliant European 2027 e-invoices 100% locally in your browser with zero server uploads.',
    cta: 'Open EuroInvoiceCheck →',
    url: 'https://y26s4824k264.github.io/euro-invoice-check/',
  },
];
