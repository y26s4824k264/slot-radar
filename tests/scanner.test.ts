import { describe, expect, it } from 'vitest';
import {
  buildApifyInputJson,
  filterTtpSlots,
  findConsecutiveCampgroundRuns,
  listMonthStartDates,
} from '../src/lib/liveScanner';

describe('Slot Radar Web Scanner & Configurator', () => {
  it('computes Recreation.gov month anchors across year boundaries', () => {
    expect(listMonthStartDates('2026-12-30', '2027-01-03')).toEqual([
      '2026-12-01T00:00:00.000Z',
      '2027-01-01T00:00:00.000Z',
    ]);
  });

  it('finds consecutive available nights in campground calendars', () => {
    const runs = findConsecutiveCampgroundRuns(
      '232447',
      {
        '101': {
          campsite_id: '101',
          site: '005',
          loop: 'Upper Pines',
          campsite_type: 'STANDARD NONELECTRIC',
          availabilities: {
            '2027-01-10T00:00:00Z': 'Available',
            '2027-01-11T00:00:00Z': 'Available',
            '2027-01-12T00:00:00Z': 'Reserved',
          },
        },
        '102': {
          campsite_id: '102',
          site: '006',
          loop: 'Upper Pines',
          campsite_type: 'STANDARD NONELECTRIC',
          availabilities: {
            '2027-01-10T00:00:00Z': 'Available',
            '2027-01-11T00:00:00Z': 'Reserved',
          },
        },
      },
      '2027-01-10',
      '2027-01-13',
      2,
    );

    expect(runs).toHaveLength(1);
    expect(runs[0].siteId).toBe('101');
    expect(runs[0].startDate).toBe('2027-01-10');
    expect(runs[0].endDate).toBe('2027-01-12');
    expect(runs[0].nights).toBe(2);
  });

  it('filters inactive and past-cutoff TTP slots', () => {
    const filtered = filterTtpSlots(
      [
        { locationId: 5180, startTimestamp: '2026-12-05T10:00', endTimestamp: '2026-12-05T10:15', active: true, duration: 15, remoteInd: false },
        { locationId: 5180, startTimestamp: '2026-12-06T10:00', endTimestamp: '2026-12-06T10:15', active: false, duration: 15, remoteInd: false },
        { locationId: 5180, startTimestamp: '2027-02-01T10:00', endTimestamp: '2027-02-01T10:15', active: true, duration: 15, remoteInd: false },
      ],
      '2026-12-31',
    );
    expect(filtered).toHaveLength(1);
    expect(filtered[0].startTimestamp).toBe('2026-12-05T10:00');
  });

  it('builds valid Apify Actor JSON for Telegram alerts', () => {
    const json = JSON.parse(
      buildApifyInputJson({
        mode: 'ttp',
        ttpLocationIds: [5180, 5446],
        ttpBeforeDate: '2027-03-01',
        alertChannel: 'telegram',
      }),
    );
    expect(json.mode).toBe('ttp');
    expect(json.ttpLocationIds).toEqual([5180, 5446]);
    expect(json.enableDeduplication).toBe(true);
    expect(json.telegramBotToken).toBeDefined();
  });
});
