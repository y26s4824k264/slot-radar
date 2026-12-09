import { useState } from 'react';
import { AlertBuilder, type BuilderSeed } from './components/AlertBuilder';
import { CampgroundScanner } from './components/CampgroundScanner';
import { TtpScanner } from './components/TtpScanner';
import { SLOT_RADAR_PARTNERS } from './config/monetization';

type ActiveTab = 'ttp' | 'parks' | 'builder';

export function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('ttp');
  const [seed, setSeed] = useState<BuilderSeed>({
    mode: 'ttp',
    ttpLocationId: 5180,
    ttpBeforeDate: '',
    campgroundId: '232447',
    checkInDate: '2027-01-10',
    checkOutDate: '2027-01-12',
    minConsecutiveNights: 2,
  });

  const handleTtpToBuilder = (locationId: number, beforeDate: string) => {
    setSeed((prev) => ({
      ...prev,
      mode: 'ttp',
      ttpLocationId: locationId,
      ttpBeforeDate: beforeDate,
    }));
    setActiveTab('builder');
  };

  const handleCampgroundToBuilder = (
    campgroundId: string,
    checkInDate: string,
    checkOutDate: string,
    minConsecutiveNights: number,
  ) => {
    setSeed((prev) => ({
      ...prev,
      mode: 'recreation_gov',
      campgroundId,
      checkInDate,
      checkOutDate,
      minConsecutiveNights,
    }));
    setActiveTab('builder');
  };

  return (
    <>
      <a className="skip-link" href="#main-radar">
        Skip to live radar
      </a>

      <header className="site-header">
        <div className="container header-bar">
          <div className="brand">
            <a href="https://y26s4824k264.github.io/" style={{ color: 'inherit' }}>
              EuroCompliance Studio
            </a>
            <span className="pill">Zero-CAPTCHA · Alert-Only</span>
          </div>

          <nav className="mode-nav" role="tablist" aria-label="Slot Radar Tools">
            <button
              type="button"
              role="tab"
              id="tab-ttp"
              aria-selected={activeTab === 'ttp'}
              className="nav-btn"
              onClick={() => setActiveTab('ttp')}
            >
              Global Entry / TTP
            </button>
            <button
              type="button"
              role="tab"
              id="tab-parks"
              aria-selected={activeTab === 'parks'}
              className="nav-btn"
              onClick={() => setActiveTab('parks')}
            >
              National Parks (Recreation.gov)
            </button>
            <button
              type="button"
              role="tab"
              id="tab-builder"
              aria-selected={activeTab === 'builder'}
              className="nav-btn"
              onClick={() => setActiveTab('builder')}
            >
              24/7 Telegram &amp; Webhook Builder
            </button>
          </nav>
        </div>
      </header>

      <main id="main-radar" className="container main-wrap">
        <div className="hero-head">
          <span className="pill">Direct Public Official APIs · Zero Login Required</span>
          <h1>Scarcity Slot &amp; Cancellation Radar</h1>
          <p className="hero-sub">
            Instantly check live cancellations for US Trusted Traveler interviews (Global Entry / NEXUS /
            SENTRI) and US National Park campgrounds in your browser, or export a ready-to-schedule config
            for 24/7 Telegram, Discord, Slack &amp; n8n alerts (plus EU Alpine huts &amp; Japan mountains).
          </p>
        </div>

        <section aria-label="Live Slot Radar Workspace">
          {activeTab === 'ttp' && <TtpScanner onSendToBuilder={handleTtpToBuilder} />}
          {activeTab === 'parks' && <CampgroundScanner onSendToBuilder={handleCampgroundToBuilder} />}
          {activeTab === 'builder' && <AlertBuilder seed={seed} />}
        </section>

        <section className="partner-section" aria-labelledby="partner-heading">
          <h2 id="partner-heading">Automate Alerts &amp; Cross-Border Tools</h2>
          <p className="hero-sub" style={{ marginBlockEnd: '1rem' }}>
            Built by EuroCompliance Studio — connect 24/7 cloud monitoring or jump to our EU/JP compliance suites:
          </p>
          <div className="partner-grid">
            {SLOT_RADAR_PARTNERS.map((card) => (
              <article key={card.id} className="partner-card">
                <div>
                  <span className="pill">{card.badge}</span>
                </div>
                <h3>{card.title}</h3>
                <p>{card.description}</p>
                <a
                  className="partner-cta"
                  href={card.url}
                  target="_blank"
                  rel={card.sponsored ? 'sponsored noopener noreferrer' : 'noopener noreferrer'}
                >
                  {card.cta}
                </a>
              </article>
            ))}
          </div>
        </section>

        <footer className="disclaimer">
          <p>
            Compliance Notice: Slot Radar strictly queries unauthenticated public availability endpoints for
            instant alert notifications. We do not bypass CAPTCHAs, automate logins, or place reservations.
          </p>
          <p>
            <a href="https://y26s4824k264.github.io/">EuroCompliance Studio Hub</a> ·{' '}
            <a href="https://y26s4824k264.github.io/euro-invoice-check/">EuroInvoiceCheck</a> ·{' '}
            <a href="https://y26s4824k264.github.io/eu-jp-calculators/">DE/FR/JP Calculators</a> ·{' '}
            <a href="https://y26s4824k264.github.io/excel-xray-jira/">Excel X-Ray for Jira</a>
          </p>
        </footer>
      </main>
    </>
  );
}
