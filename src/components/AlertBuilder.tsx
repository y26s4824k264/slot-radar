import { useMemo, useState } from 'react';
import { APIFY_SLOT_RADAR_URL } from '../config/monetization';
import { GLOBAL_WATCH_PRESETS } from '../data/presets';
import { buildApifyInputJson } from '../lib/liveScanner';

export interface BuilderSeed {
  mode: 'ttp' | 'recreation_gov' | 'generic_watch';
  ttpLocationId: number;
  ttpBeforeDate: string;
  campgroundId: string;
  checkInDate: string;
  checkOutDate: string;
  minConsecutiveNights: number;
}

interface Props {
  seed: BuilderSeed;
}

export function AlertBuilder({ seed }: Props) {
  const [mode, setMode] = useState<'ttp' | 'recreation_gov' | 'generic_watch'>(seed.mode);
  const [ttpIdsText, setTtpIdsText] = useState<string>(String(seed.ttpLocationId));
  const [ttpBeforeDate, setTtpBeforeDate] = useState<string>(seed.ttpBeforeDate);
  const [campgroundIdsText, setCampgroundIdsText] = useState<string>(seed.campgroundId);
  const [checkInDate, setCheckInDate] = useState<string>(seed.checkInDate);
  const [checkOutDate, setCheckOutDate] = useState<string>(seed.checkOutDate);
  const [minNights, setMinNights] = useState<number>(seed.minConsecutiveNights);
  const [watchPresetId, setWatchPresetId] = useState<string>(GLOBAL_WATCH_PRESETS[0].id);
  const [customWatchUrl, setCustomWatchUrl] = useState<string>(GLOBAL_WATCH_PRESETS[0].target.url);
  const [alertChannel, setAlertChannel] = useState<'telegram' | 'discord' | 'slack' | 'webhook'>('telegram');
  const [copied, setCopied] = useState(false);

  const selectedWatchPreset = GLOBAL_WATCH_PRESETS.find((p) => p.id === watchPresetId) ?? GLOBAL_WATCH_PRESETS[0];

  const jsonConfig = useMemo(() => {
    const ttpLocationIds = ttpIdsText
      .split(',')
      .map((s) => Number(s.trim()))
      .filter((n) => Number.isInteger(n) && n > 0);
    const campgroundIds = campgroundIdsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    return buildApifyInputJson({
      mode,
      ttpLocationIds,
      ttpBeforeDate: ttpBeforeDate || undefined,
      campgroundIds,
      checkInDate,
      checkOutDate,
      minConsecutiveNights: minNights,
      watchTargets: [
        {
          ...selectedWatchPreset.target,
          url: customWatchUrl || selectedWatchPreset.target.url,
        },
      ],
      alertChannel,
    });
  }, [
    mode,
    ttpIdsText,
    ttpBeforeDate,
    campgroundIdsText,
    checkInDate,
    checkOutDate,
    minNights,
    selectedWatchPreset,
    customWatchUrl,
    alertChannel,
  ]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(jsonConfig);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="radar-grid">
      <div className="panel">
        <h2>Configure 24/7 Cloud Schedule Input</h2>
        <div className="field-list">
          <div className="field">
            <label htmlFor="ab-mode">Radar Mode</label>
            <select
              id="ab-mode"
              value={mode}
              onChange={(e) => setMode(e.target.value as 'ttp' | 'recreation_gov' | 'generic_watch')}
            >
              <option value="ttp">US Global Entry / NEXUS / SENTRI (TTP)</option>
              <option value="recreation_gov">US National Parks (Recreation.gov)</option>
              <option value="generic_watch">EU / JP Mountain Huts, Exams &amp; Custom Public Watch</option>
            </select>
          </div>

          {mode === 'ttp' && (
            <>
              <div className="field">
                <label htmlFor="ab-ttp-ids">TTP Location IDs (comma-separated)</label>
                <input
                  id="ab-ttp-ids"
                  type="text"
                  value={ttpIdsText}
                  onChange={(e) => setTtpIdsText(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="ab-ttp-date">Cutoff Date (YYYY-MM-DD, optional)</label>
                <input
                  id="ab-ttp-date"
                  type="date"
                  value={ttpBeforeDate}
                  onChange={(e) => setTtpBeforeDate(e.target.value)}
                />
              </div>
            </>
          )}

          {mode === 'recreation_gov' && (
            <>
              <div className="field">
                <label htmlFor="ab-cg-ids">Campground Facility IDs (comma-separated)</label>
                <input
                  id="ab-cg-ids"
                  type="text"
                  value={campgroundIdsText}
                  onChange={(e) => setCampgroundIdsText(e.target.value)}
                />
              </div>
              <div className="field-row-2">
                <div className="field">
                  <label htmlFor="ab-in">Check-In</label>
                  <input
                    id="ab-in"
                    type="date"
                    value={checkInDate}
                    onChange={(e) => setCheckInDate(e.target.value)}
                  />
                </div>
                <div className="field">
                  <label htmlFor="ab-out">Check-Out</label>
                  <input
                    id="ab-out"
                    type="date"
                    value={checkOutDate}
                    onChange={(e) => setCheckOutDate(e.target.value)}
                  />
                </div>
              </div>
              <div className="field">
                <label htmlFor="ab-nights">Min Consecutive Nights</label>
                <input
                  id="ab-nights"
                  type="number"
                  min={1}
                  max={14}
                  step={1}
                  value={minNights}
                  onChange={(e) => setMinNights(Math.max(1, Number(e.target.value) || 1))}
                />
              </div>
            </>
          )}

          {mode === 'generic_watch' && (
            <>
              <div className="field">
                <label htmlFor="ab-watch-preset">Global Watch Template (EU / JP / Exams)</label>
                <select
                  id="ab-watch-preset"
                  value={watchPresetId}
                  onChange={(e) => {
                    const next = GLOBAL_WATCH_PRESETS.find((p) => p.id === e.target.value);
                    setWatchPresetId(e.target.value);
                    if (next) setCustomWatchUrl(next.target.url);
                  }}
                >
                  {GLOBAL_WATCH_PRESETS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.region} — {p.title}
                    </option>
                  ))}
                </select>
                <span className="field-hint">{selectedWatchPreset.description}</span>
              </div>
              <div className="field">
                <label htmlFor="ab-watch-url">Public HTTPS Target URL (Zero CAPTCHA)</label>
                <input
                  id="ab-watch-url"
                  type="url"
                  value={customWatchUrl}
                  onChange={(e) => setCustomWatchUrl(e.target.value)}
                />
              </div>
            </>
          )}

          <div className="field">
            <label htmlFor="ab-channel">Notification Channel</label>
            <select
              id="ab-channel"
              value={alertChannel}
              onChange={(e) =>
                setAlertChannel(e.target.value as 'telegram' | 'discord' | 'slack' | 'webhook')
              }
            >
              <option value="telegram">Telegram Bot Instant Message</option>
              <option value="discord">Discord Channel Webhook</option>
              <option value="slack">Slack Incoming Webhook</option>
              <option value="webhook">n8n / Make / Custom JSON Webhook</option>
            </select>
          </div>
        </div>
      </div>

      <div className="panel">
        <h2>Ready-to-Run Apify Input JSON</h2>
        <div className="alert alert-ok">
          <strong>30-Day Deduplication Included:</strong> Paste this JSON into our{' '}
          <a href={APIFY_SLOT_RADAR_URL} target="_blank" rel="noopener noreferrer">
            Apify Slot Radar Actor
          </a>{' '}
          and add an Apify Schedule (e.g., every 5 minutes). Only <strong>$0.003 per check</strong> +{' '}
          <strong>$0.02 per new opening alert</strong>.
        </div>

        <pre className="code-block">
          <code>{jsonConfig}</code>
        </pre>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', marginBlockStart: '0.9rem' }}>
          <button type="button" className="action-btn action-btn-primary" onClick={handleCopy}>
            {copied ? 'Copied JSON!' : 'Copy Actor Input JSON'}
          </button>
          <a
            className="action-btn"
            href={APIFY_SLOT_RADAR_URL}
            target="_blank"
            rel="noopener noreferrer"
          >
            Open in Apify Console →
          </a>
        </div>
      </div>
    </div>
  );
}
