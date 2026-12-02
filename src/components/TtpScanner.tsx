import { useState } from 'react';
import { TTP_CENTERS } from '../data/presets';
import { scanTtpCenter, type LiveTtpSlot } from '../lib/liveScanner';

interface Props {
  onSendToBuilder: (locationId: number, beforeDate: string) => void;
}

export function TtpScanner({ onSendToBuilder }: Props) {
  const [selectedCenterId, setSelectedCenterId] = useState<number>(5180);
  const [beforeDate, setBeforeDate] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [slots, setSlots] = useState<LiveTtpSlot[] | null>(null);
  const [checkedAt, setCheckedAt] = useState<string | null>(null);

  const selectedMeta = TTP_CENTERS.find((c) => c.id === selectedCenterId);

  const handleScan = async () => {
    setLoading(true);
    setError(null);
    try {
      const found = await scanTtpCenter(selectedCenterId, beforeDate || undefined);
      setSlots(found);
      setCheckedAt(new Date().toLocaleTimeString());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to query DHS TTP API');
      setSlots(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="radar-grid">
      <div className="panel">
        <h2>Global Entry / NEXUS / SENTRI Center</h2>
        <div className="field-list">
          <div className="field">
            <label htmlFor="ttp-center">Enrollment Center (25 Verified Airports)</label>
            <select
              id="ttp-center"
              value={selectedCenterId}
              onChange={(e) => setSelectedCenterId(Number(e.target.value))}
            >
              {TTP_CENTERS.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.code} — {c.label} (#{c.id})
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label htmlFor="ttp-before">Only Show Slots On or Before (Optional)</label>
            <input
              id="ttp-before"
              type="date"
              value={beforeDate}
              onChange={(e) => setBeforeDate(e.target.value)}
            />
            <span className="field-hint">
              Leave empty to inspect the soonest upcoming interview slots immediately.
            </span>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
            <button
              type="button"
              className="action-btn action-btn-primary"
              disabled={loading}
              onClick={handleScan}
            >
              {loading ? 'Scanning Live DHS API...' : 'Scan Live Slots Now'}
            </button>

            <button
              type="button"
              className="action-btn"
              onClick={() => onSendToBuilder(selectedCenterId, beforeDate)}
            >
              Monitor 24/7 with Telegram / Discord →
            </button>
          </div>
        </div>
      </div>

      <div className="panel" aria-live="polite">
        <h2>Live DHS Scheduler Results</h2>

        {error && (
          <div className="alert alert-err">
            <strong>Live Check Error:</strong> {error}
          </div>
        )}

        {slots === null && !error && (
          <div className="alert alert-warn">
            Select an airport enrollment center (for example <strong>LAX #5180</strong> or{' '}
            <strong>SFO #5446</strong>) and click <strong>Scan Live Slots Now</strong> to query DHS CBP&apos;s
            official open endpoint directly from your browser.
          </div>
        )}

        {slots !== null && (
          <>
            <div className={`alert ${slots.length > 0 ? 'alert-ok' : 'alert-warn'}`}>
              {slots.length > 0 ? (
                <>
                  <strong>{slots.length} open slot(s) found</strong> at{' '}
                  <strong>{selectedMeta?.label ?? `#${selectedCenterId}`}</strong> (checked {checkedAt}).
                </>
              ) : (
                <>
                  <strong>No matching openings right now</strong> at{' '}
                  <strong>{selectedMeta?.label ?? `#${selectedCenterId}`}</strong> (checked {checkedAt}). Set up
                  5-minute automated Telegram/Discord cancellation monitoring to catch the next drop.
                </>
              )}
            </div>

            {slots.length > 0 && (
              <div className="table-wrapper" tabIndex={0}>
                <table>
                  <caption>Soonest Open TTP Interview Appointments</caption>
                  <thead>
                    <tr>
                      <th scope="col">Start Time</th>
                      <th scope="col">End Time</th>
                      <th scope="col">Format</th>
                      <th scope="col">Book</th>
                    </tr>
                  </thead>
                  <tbody>
                    {slots.map((s) => (
                      <tr key={s.startTimestamp}>
                        <th scope="row">{s.startTimestamp.replace('T', ' ')}</th>
                        <td>{s.endTimestamp.replace('T', ' ')}</td>
                        <td>{s.remoteInd ? 'Remote' : `In-person (${s.duration} min)`}</td>
                        <td>
                          <a href="https://ttp.cbp.dhs.gov" target="_blank" rel="noopener noreferrer">
                            Open TTP Portal →
                          </a>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
