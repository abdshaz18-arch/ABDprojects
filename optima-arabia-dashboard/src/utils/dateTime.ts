import { DateTimeSettings, DateFormat, TimeFormat } from '../types';

export const DEFAULT_DATE_TIME_SETTINGS: DateTimeSettings = {
  timezone: 'Asia/Riyadh', // Default to Trade Destination (KSA AST)
  dateFormat: 'DD MMM YYYY',
  timeFormat: '12h',
  showSeconds: false,
  showLiveClockInHeader: true,
  showDualTimezone: true,
  showHijriDate: true,
  customIssueDate: '', // Empty means live current date
  validityDays: 30,
  workDaysPerWeek: 6, // Guangxi paper cup factories typically operate on 6-day production schedules
  overdueDaysThreshold: 30, // Default 30 days before unpaid invoice turns red
};

export interface TimezoneOption {
  value: string;
  label: string;
  city: string;
  region: string;
  offset: string;
  flag: string;
}

export const TIMEZONE_OPTIONS: TimezoneOption[] = [
  {
    value: 'Asia/Riyadh',
    label: 'Riyadh (AST)',
    city: 'Riyadh, KSA',
    region: 'Buyer / Destination',
    offset: 'UTC+3',
    flag: '🇸🇦',
  },
  {
    value: 'Asia/Shanghai',
    label: 'Shanghai / Nanning (CST)',
    city: 'Guangxi / China',
    region: 'Supplier / Factory',
    offset: 'UTC+8',
    flag: '🇨🇳',
  },
  {
    value: 'Asia/Dubai',
    label: 'Dubai (GST)',
    city: 'Dubai, UAE',
    region: 'Gulf Regional Hub',
    offset: 'UTC+4',
    flag: '🇦🇪',
  },
  {
    value: 'Europe/London',
    label: 'London (GMT/BST)',
    city: 'London, UK',
    region: 'Western Europe',
    offset: 'UTC+0/+1',
    flag: '🇬🇧',
  },
  {
    value: 'America/New_York',
    label: 'New York (EST/EDT)',
    city: 'New York, USA',
    region: 'North America',
    offset: 'UTC-5/-4',
    flag: '🇺🇸',
  },
  {
    value: 'UTC',
    label: 'Coordinated Universal Time (UTC)',
    city: 'UTC Standard',
    region: 'Global Standard',
    offset: 'UTC+0',
    flag: '🌐',
  },
  {
    value: 'auto',
    label: 'Auto (Browser Local Time)',
    city: 'Your System',
    region: 'Local Device',
    offset: 'Local',
    flag: '💻',
  },
];

export const DATE_FORMAT_OPTIONS: { value: DateFormat; label: string; example: string }[] = [
  { value: 'DD MMM YYYY', label: 'Day Mon Year (e.g. 16 Aug 2026)', example: '16 Aug 2026' },
  { value: 'DD/MM/YYYY', label: 'UK / KSA / Intl (DD/MM/YYYY)', example: '16/08/2026' },
  { value: 'YYYY-MM-DD', label: 'ISO Standard (YYYY-MM-DD)', example: '2026-08-16' },
  { value: 'MM/DD/YYYY', label: 'US Standard (MM/DD/YYYY)', example: '08/16/2026' },
  { value: 'DD MMMM YYYY', label: 'Full Month Name (e.g. 16 August 2026)', example: '16 August 2026' },
];

/**
 * Gets effective IANA timezone string
 */
export function getEffectiveTimezone(tzSetting: string): string {
  if (!tzSetting || tzSetting === 'auto') {
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Riyadh';
    } catch {
      return 'Asia/Riyadh';
    }
  }
  return tzSetting;
}

/**
 * Formats a Date object or ISO string based on user's DateFormat and timezone
 */
export function formatCustomDate(
  dateInput: Date | string | number | undefined,
  settings: DateTimeSettings
): string {
  if (!dateInput) return '—';
  const d = typeof dateInput === 'string' || typeof dateInput === 'number' ? new Date(dateInput) : dateInput;
  if (isNaN(d.getTime())) return 'Invalid Date';

  const tz = getEffectiveTimezone(settings.timezone);

  try {
    const year = d.toLocaleDateString('en-US', { timeZone: tz, year: 'numeric' });
    const monthNum = d.toLocaleDateString('en-US', { timeZone: tz, month: '2-digit' });
    const monthShort = d.toLocaleDateString('en-US', { timeZone: tz, month: 'short' });
    const monthLong = d.toLocaleDateString('en-US', { timeZone: tz, month: 'long' });
    const day = d.toLocaleDateString('en-US', { timeZone: tz, day: '2-digit' });
    const dayNum = d.toLocaleDateString('en-US', { timeZone: tz, day: 'numeric' });

    switch (settings.dateFormat) {
      case 'YYYY-MM-DD':
        return `${year}-${monthNum}-${day}`;
      case 'DD/MM/YYYY':
        return `${day}/${monthNum}/${year}`;
      case 'MM/DD/YYYY':
        return `${monthNum}/${day}/${year}`;
      case 'DD MMM YYYY':
        return `${dayNum} ${monthShort} ${year}`;
      case 'DD MMMM YYYY':
        return `${dayNum} ${monthLong} ${year}`;
      default:
        return `${dayNum} ${monthShort} ${year}`;
    }
  } catch {
    return d.toLocaleDateString();
  }
}

/**
 * Formats the time string according to user's 12h/24h and showSeconds setting
 */
export function formatCustomTime(
  dateInput: Date | string | number | undefined,
  settings: DateTimeSettings,
  overrideTz?: string
): string {
  if (!dateInput) return '—';
  const d = typeof dateInput === 'string' || typeof dateInput === 'number' ? new Date(dateInput) : dateInput;
  if (isNaN(d.getTime())) return 'Invalid Time';

  const tz = overrideTz || getEffectiveTimezone(settings.timezone);

  try {
    const hour12 = settings.timeFormat === '12h';
    return d.toLocaleTimeString('en-US', {
      timeZone: tz,
      hour12: hour12,
      hour: '2-digit',
      minute: '2-digit',
      second: settings.showSeconds ? '2-digit' : undefined,
    });
  } catch {
    return d.toLocaleTimeString();
  }
}

/**
 * Formats both Date and Time into a clean combined string
 */
export function formatCustomDateTime(
  dateInput: Date | string | number | undefined,
  settings: DateTimeSettings
): string {
  const dateStr = formatCustomDate(dateInput, settings);
  const timeStr = formatCustomTime(dateInput, settings);
  return `${dateStr} ${timeStr}`;
}

/**
 * Computes Islamic Hijri date formatted string
 */
export function getHijriDateString(dateInput: Date | string | number | undefined): string {
  if (!dateInput) return '';
  const d = typeof dateInput === 'string' || typeof dateInput === 'number' ? new Date(dateInput) : dateInput;
  if (isNaN(d.getTime())) return '';

  try {
    const hijriFormatter = new Intl.DateTimeFormat('en-US-u-ca-islamic-umalqura', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
    return hijriFormatter.format(d) + ' AH';
  } catch {
    try {
      const fallbackFormatter = new Intl.DateTimeFormat('en-US-u-ca-islamic', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      });
      return fallbackFormatter.format(d) + ' AH';
    } catch {
      return '';
    }
  }
}

/**
 * Calculates accurate fulfillment timeline milestones taking working days into account
 */
export function calculateFulfillmentTimeline(
  leadTimeWorkingDays: number,
  transitDaysMin: number,
  transitDaysMax: number,
  settings: DateTimeSettings,
  customBaseDate?: string
) {
  const baseDate = customBaseDate && customBaseDate.trim() ? new Date(customBaseDate) : new Date();
  const validBase = isNaN(baseDate.getTime()) ? new Date() : baseDate;

  // Work days to calendar days multiplier
  // 5-day week = ~1.4 multiplier, 6-day week = ~1.17 multiplier, 7-day week = 1.0 multiplier
  const multiplier = settings.workDaysPerWeek === 7 ? 1.0 : settings.workDaysPerWeek === 6 ? 1.17 : 1.4;
  const calendarLeadDays = Math.ceil(leadTimeWorkingDays * multiplier);

  const productionReadyDate = new Date(validBase);
  productionReadyDate.setDate(validBase.getDate() + calendarLeadDays);

  const avgTransitDays = Math.round((transitDaysMin + transitDaysMax) / 2);
  const estimatedArrivalDate = new Date(productionReadyDate);
  estimatedArrivalDate.setDate(productionReadyDate.getDate() + avgTransitDays);

  // Quote expiration date based on validity days
  const quoteExpiryDate = new Date(validBase);
  quoteExpiryDate.setDate(validBase.getDate() + (settings.validityDays || 30));

  return {
    issueDate: validBase,
    productionReadyDate,
    estimatedArrivalDate,
    quoteExpiryDate,
    calendarLeadDays,
    avgTransitDays,
    totalFulfillmentDays: calendarLeadDays + avgTransitDays,
  };
}
