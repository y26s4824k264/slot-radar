export interface LiveTtpSlot {
  locationId: number;
  startTimestamp: string;
  endTimestamp: string;
  active: boolean;
  duration: number;
  remoteInd: boolean;
}

export interface LiveRecGovMatch {
  campgroundId: string;
  siteId: string;
  siteNumber: string;
  loop: string;
  campsiteType: string;
  startDate: string;
  endDate: string;
  nights: number;
  bookingUrl: string;
}

interface RawRecGovCampsite {
  campsite_id: string;
  site?: string;
  loop?: string;
  campsite_type?: string;
  availabilities?: Record<string, string>;
}

function parseIsoDateUtc(dateStr: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr.trim())) return null;
  const d = new Date(`${dateStr.trim()}T00:00:00.000Z`);
  return Number.isNaN(d.getTime()) ? null : d;
}

function formatUtcDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

export function listMonthStartDates(checkInDate: string, checkOutDate: string): string[] {
  const start = parseIsoDateUtc(checkInDate);
  const end = parseIsoDateUtc(checkOutDate);
  if (!start || !end || end <= start) return [];

  const lastNight = new Date(end.getTime() - 86_400_000);
  const months: string[] = [];
  let y = start.getUTCFullYear();
  let m = start.getUTCMonth();
  const endY = lastNight.getUTCFullYear();
  const endM = lastNight.getUTCMonth();

  while (y < endY || (y === endY && m <= endM)) {
    const mm = String(m + 1).padStart(2, '0');
    months.push(`${y}-${mm}-01T00:00:00.000Z`);
    m += 1;
    if (m > 11) {
      m = 0;
      y += 1;
    }
  }
  return months;
}

export function enumerateStayDates(checkInDate: string, checkOutDate: string): string[] {
  const start = parseIsoDateUtc(checkInDate);
  const end = parseIsoDateUtc(checkOutDate);
  if (!start || !end || end <= start) return [];

  const dates: string[] = [];
  for (let t = start.getTime(); t < end.getTime(); t += 86_400_000) {
    dates.push(formatUtcDate(new Date(t)));
  }
  return dates;
}

export function filterTtpSlots(slots: LiveTtpSlot[], beforeDate?: string): LiveTtpSlot[] {
  const cutoff = beforeDate?.trim();
  return slots.filter((s) => {
    if (s.active === false || !s.startTimestamp) return false;
    if (cutoff && s.startTimestamp.slice(0, 10) > cutoff) return false;
    return true;
  });
}

export async function scanTtpCenter(
  locationId: number,
  beforeDate?: string,
  fetchFn: typeof fetch = fetch,
): Promise<LiveTtpSlot[]> {
  const url = `https://ttp.cbp.dhs.gov/schedulerapi/slots?orderBy=soonest&limit=15&locationId=${locationId}&minimum=1`;
  const res = await fetchFn(url);
  if (!res.ok) {
    throw new Error(`DHS TTP API returned HTTP ${res.status}`);
  }
  const data = (await res.json()) as LiveTtpSlot[];
  return filterTtpSlots(Array.isArray(data) ? data : [], beforeDate);
}

export function findConsecutiveCampgroundRuns(
  campgroundId: string,
  campsites: Record<string, RawRecGovCampsite>,
  checkInDate: string,
  checkOutDate: string,
  minConsecutiveNights: number,
): LiveRecGovMatch[] {
  const stayDates = enumerateStayDates(checkInDate, checkOutDate);
  if (stayDates.length === 0) return [];
  const minNights = Math.max(1, minConsecutiveNights);
  const matches: LiveRecGovMatch[] = [];

  for (const [siteId, site] of Object.entries(campsites)) {
    const dayStatus = new Map<string, string>();
    for (const [isoKey, val] of Object.entries(site.availabilities ?? {})) {
      dayStatus.set(isoKey.slice(0, 10), val);
    }

    let runStartIdx: number | null = null;
    const emitRun = (startIdx: number, endIdxInclusive: number) => {
      const nights = endIdxInclusive - startIdx + 1;
      if (nights < minNights) return;
      const startDate = stayDates[startIdx];
      const endDate = formatUtcDate(new Date(parseIsoDateUtc(stayDates[endIdxInclusive])!.getTime() + 86_400_000));
      matches.push({
        campgroundId,
        siteId,
        siteNumber: site.site ?? siteId,
        loop: site.loop ?? '',
        campsiteType: site.campsite_type ?? 'STANDARD',
        startDate,
        endDate,
        nights,
        bookingUrl: `https://www.recreation.gov/camping/campsites/${siteId}`,
      });
    };

    for (let d = 0; d < stayDates.length; d++) {
      const avail = dayStatus.get(stayDates[d]) === 'Available';
      if (avail && runStartIdx === null) runStartIdx = d;
      else if (!avail && runStartIdx !== null) {
        emitRun(runStartIdx, d - 1);
        runStartIdx = null;
      }
    }
    if (runStartIdx !== null) {
      emitRun(runStartIdx, stayDates.length - 1);
    }
  }

  return matches.sort((a, b) => a.startDate.localeCompare(b.startDate) || b.nights - a.nights);
}

export async function scanRecGovCampground(
  campgroundId: string,
  checkInDate: string,
  checkOutDate: string,
  minConsecutiveNights: number,
  fetchFn: typeof fetch = fetch,
): Promise<{ matches: LiveRecGovMatch[]; totalSitesChecked: number }> {
  const months = listMonthStartDates(checkInDate, checkOutDate);
  if (months.length === 0) {
    throw new Error('Check-out date must be after check-in date.');
  }

  const merged: Record<string, RawRecGovCampsite> = {};
  for (const monthStart of months) {
    const url = `https://www.recreation.gov/api/camps/availability/campground/${encodeURIComponent(
      campgroundId,
    )}/month?start_date=${encodeURIComponent(monthStart)}`;
    const res = await fetchFn(url, { headers: { Accept: 'application/json' } });
    if (!res.ok) {
      throw new Error(`Recreation.gov API returned HTTP ${res.status}`);
    }
    const json = (await res.json()) as { campsites?: Record<string, RawRecGovCampsite> };
    for (const [siteId, site] of Object.entries(json.campsites ?? {})) {
      if (!merged[siteId]) {
        merged[siteId] = { ...site, availabilities: { ...(site.availabilities ?? {}) } };
      } else {
        Object.assign(merged[siteId].availabilities!, site.availabilities ?? {});
      }
    }
  }

  return {
    matches: findConsecutiveCampgroundRuns(
      campgroundId,
      merged,
      checkInDate,
      checkOutDate,
      minConsecutiveNights,
    ),
    totalSitesChecked: Object.keys(merged).length,
  };
}

export function buildApifyInputJson(params: {
  mode: 'ttp' | 'recreation_gov' | 'generic_watch';
  ttpLocationIds?: number[];
  ttpBeforeDate?: string;
  campgroundIds?: string[];
  checkInDate?: string;
  checkOutDate?: string;
  minConsecutiveNights?: number;
  watchTargets?: Array<Record<string, unknown>>;
  alertChannel?: 'telegram' | 'discord' | 'slack' | 'webhook';
}): string {
  const payload: Record<string, unknown> = {
    mode: params.mode,
    enableDeduplication: true,
    dedupStoreName: 'slot-radar-seen',
    dryRunAlerts: false,
  };

  if (params.mode === 'ttp') {
    payload.ttpServiceName = 'Global Entry';
    payload.ttpLocationIds = params.ttpLocationIds?.length ? params.ttpLocationIds : [5180, 5446];
    if (params.ttpBeforeDate) payload.ttpBeforeDate = params.ttpBeforeDate;
  } else if (params.mode === 'recreation_gov') {
    payload.campgroundIds = params.campgroundIds?.length ? params.campgroundIds : ['232447'];
    payload.checkInDate = params.checkInDate ?? '2027-06-15';
    payload.checkOutDate = params.checkOutDate ?? '2027-06-17';
    payload.minConsecutiveNights = params.minConsecutiveNights ?? 1;
  } else {
    payload.watchTargets = params.watchTargets ?? [];
  }

  if (params.alertChannel === 'telegram') {
    payload.telegramBotToken = '<YOUR_TELEGRAM_BOT_TOKEN>';
    payload.telegramChatId = '<YOUR_CHAT_ID>';
  } else if (params.alertChannel === 'discord') {
    payload.discordWebhookUrl = 'https://discord.com/api/webhooks/<ID>/<TOKEN>';
  } else if (params.alertChannel === 'slack') {
    payload.slackWebhookUrl = 'https://hooks.slack.com/services/<WORKSPACE>/<CHANNEL>/<TOKEN>';
  } else {
    payload.genericWebhookUrl = 'https://hook.eu2.make.com/<YOUR_WEBHOOK>';
  }

  return JSON.stringify(payload, null, 2);
}
