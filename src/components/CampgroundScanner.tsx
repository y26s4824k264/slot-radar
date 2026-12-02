import { useState } from 'react';
import { RECGOV_CAMPGROUNDS } from '../data/presets';
import { scanRecGovCampground, type LiveRecGovMatch } from '../lib/liveScanner';

interface Props {
  onSendToBuilder: (
    campgroundId: string,
    checkInDate: string,
    checkOutDate: string,
    minConsecutiveNights: number,
  ) => void;
}

export function CampgroundScanner({ onSendToBuilder }: Props) {
  const [campgroundId, setCampgroundId] = useState<string>('232447');
  const [checkInDate, setCheckInDate] = useState<string>('2027-01-10');
  const [checkOutDate, setCheckOutDate] = useState<string>('2027-01-12');
  const [minNights, setMinNights] = useState<number>(2);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [matches, setMatches] = useState<LiveRecGovMatch[] | null>(null);
  const [totalSitesChecked, setTotalSitesChecked] = useState<number>(0);

  const selectedCg = RECGOV_CAMPGROUNDS.find((c) => c.id === campgroundId);

  const handleScan = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await scanRecGovCampground(campgroundId, checkInDate, checkOutDate, minNights);
      setMatches(res.matches);
      setTotalSitesChecked(res.totalSitesChecked);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to query Recreation.gov API');
      setMatches(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="radar-grid">
      <div className="panel">
        <h2>US National Park Campground Window</h2>
        <div className="field-list">
          <div className="field">
            <label htmlFor="rg-camp">Campground (15 Verified Recreation.gov Facilities)</label>
            <select
              id="rg-camp"
              value={campgroundId}
              onChange={(e) => setCampgroundId(e.target.value)}
            >
              {RECGOV_CAMPGROUNDS.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.park} — {c.name} ({c.state}, #{c.id})
                </option>
              ))}
            </select>
          </div>

          <div className="field-row-2">
            <div className="field">
              <label htmlFor="rg-in">Check-In Date</label>
              <input
                id="rg-in"
                type="date"
                value={checkInDate}
                onChange={(e) => setCheckInDate(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="rg-out">Check-Out Date</label>
              <input
                id="rg-out"
                type="date"
                value={checkOutDate}
                onChange={(e) => setCheckOutDate(e.target.value)}
              />
            </div>
          </div>

          <div className="field">
            <label htmlFor="rg-nights">Minimum Consecutive Nights</label>
            <input
              id="rg-nights"
              type="number"
              min={1}
              max={14}
              step={1}
              value={minNights}
              onChange={(e) => setMinNights(Math.max(1, Number(e.target.value) || 1))}
            />
            <span className="field-hint">
              Automatically spans multi-month boundaries using Recreation.gov monthly calendars.
            </span>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
            <button
              type="button"
              className="action-btn action-btn-primary"
              disabled={loading}
              onClick={handleScan}
            >
              {loading ? 'Scanning Campground...' : 'Scan Campground Availability'}
            </button>

            <button
              type="button"
              className="action-btn"
              onClick={() => onSendToBuilder(campgroundId, checkInDate, checkOutDate, minNights)}
            >
              Automate 24/7 Alert →
            </button>
          </div>
        </div>
      </div>

      <div className="panel" aria-live="polite">
        <h2>Consecutive-Night Openings</h2>

        {error && (
          <div className="alert alert-err">
            <strong>Scan Error:</strong> {error}
          </div>
        )}

        {matches === null && !error && (
          <div className="alert alert-warn">
            Choose a campground &amp; date window and click <strong>Scan Campground Availability</strong>. By
            default, <strong>Upper Pines (Yosemite)</strong> on <strong>2027-01-10 → 2027-01-12</strong> queries
            all 236 campsites live in under 1 second.
          </div>
        )}

        {matches !== null && (
          <>
            <div className="kpi-grid">
              <div className="kpi">
                <span className="kpi-label">Sites Checked</span>
                <div className="kpi-value">{totalSitesChecked}</div>
              </div>
              <div className="kpi">
                <span className="kpi-label">Matching Runs</span>
                <div className="kpi-value">{matches.length}</div>
              </div>
              <div className="kpi">
                <span className="kpi-label">Campground</span>
                <div className="kpi-value" style={{ fontSize: '1rem' }}>
                  {selectedCg?.name ?? `#${campgroundId}`}
                </div>
              </div>
            </div>

            {matches.length === 0 ? (
              <div className="alert alert-warn">
                <strong>0 matching consecutive openings</strong> in that date window. National park cancellations
                drop unpredictably—export this config to the 24/7 Alert Builder to get instant pings.
              </div>
            ) : (
              <div className="table-wrapper" tabIndex={0}>
                <table>
                  <caption>Top Matching Campsite Windows (Showing up to 25 of {matches.length})</caption>
                  <thead>
                    <tr>
                      <th scope="col">Site</th>
                      <th scope="col">Loop / Type</th>
                      <th scope="col">Available Window</th>
                      <th scope="col">Book</th>
                    </tr>
                  </thead>
                  <tbody>
                    {matches.slice(0, 25).map((m) => (
                      <tr key={`${m.siteId}-${m.startDate}-${m.nights}`}>
                        <th scope="row">Site {m.siteNumber}</th>
                        <td>
                          {m.loop} ({m.campsiteType})
                        </td>
                        <td>
                          {m.startDate} → {m.endDate} ({m.nights}n)
                        </td>
                        <td>
                          <a href={m.bookingUrl} target="_blank" rel="noopener noreferrer">
                            Reserve →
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
