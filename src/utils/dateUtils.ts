import dayjs from "dayjs";
import {
  BANGLA_MONTHS,
  BANGLA_MONTHS_SHORT,
  toBanglaDigits,
} from "@/constants/reportLevels";

const parseDateInput = (dateInput?: string | Date | null) => {
  if (!dateInput) return null;
  const normalized =
    typeof dateInput === "string" && /^\d{4}-\d{2}-\d{2}$/.test(dateInput.trim())
      ? `${dateInput.trim()}T00:00:00`
      : dateInput;
  const d = dayjs(normalized);
  return d.isValid() ? d : null;
};

/**
 * Formats date to short Bangla format: "৯ ডিসে, ২০২৬"
 */
export const formatDateShort = (dateString?: string | Date | null): string => {
  const d = parseDateInput(dateString);
  if (!d) return "-";
  const day = toBanglaDigits(d.date());
  const month = BANGLA_MONTHS_SHORT[d.month()] || "";
  const year = toBanglaDigits(d.year());
  return `${day} ${month}, ${year}`;
};

/**
 * Formats date to full Bangla format: "৯ ডিসেম্বর, ২০২৬"
 */
export const formatDateFull = (dateString?: string | Date | null): string => {
  const d = parseDateInput(dateString);
  if (!d) return "-";
  const day = toBanglaDigits(d.date());
  const month = BANGLA_MONTHS[d.month()] || "";
  const year = toBanglaDigits(d.year());
  return `${day} ${month}, ${year}`;
};

export const formatPostClock = (dateString: string): string => {
  const d = parseDateInput(dateString);
  if (!d) return "-";
  return toBanglaDigits(d.format("h:mm A"));
};

export const formatPostDate = (dateString: string): string => {
  return formatDateShort(dateString);
};

export const formatPostTime = (dateString: string): string => {
  const d = parseDateInput(dateString);
  if (!d) return "-";
  return `${formatDateShort(d.toDate())} • ${toBanglaDigits(d.format("h:mm A"))}`;
};

/**
 * Formats a date string with date and time separated by a dot in Bangla
 */
export const formatPostDateTime = (dateString: string): string => {
  const d = parseDateInput(dateString);
  if (!d) return "-";
  return `${formatDateShort(d.toDate())} • ${toBanglaDigits(d.format("hh:mm A"))}`;
};

/**
 * Formats a date string for relative time in Bangla
 */
export const formatRelativeTime = (dateString: string): string => {
  const d = parseDateInput(dateString);
  if (!d) return "-";
  const now = dayjs();
  const diffInMinutes = now.diff(d, "minute");
  const diffInHours = now.diff(d, "hour");
  const diffInDays = now.diff(d, "day");

  if (diffInMinutes < 1) return "এইমাত্র";
  if (diffInMinutes < 60) return `${toBanglaDigits(diffInMinutes)} মিনিট আগে`;
  if (diffInHours < 24) return `${toBanglaDigits(diffInHours)} ঘণ্টা আগে`;
  if (diffInHours < 48) return "গতকাল";
  if (diffInDays < 7) return `${toBanglaDigits(diffInDays)} দিন আগে`;

  return formatDateShort(d.toDate());
};
