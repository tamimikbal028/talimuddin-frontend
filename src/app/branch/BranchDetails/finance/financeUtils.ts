import { BANGLA_MONTHS, toBanglaDigits } from "@/constants/reportLevels";
import { formatDateShort, formatPostDateTime } from "@/utils/dateUtils";

export const formatCurrency = (amount: number) => {
  const rounded = Math.round(amount * 100) / 100;
  return toBanglaDigits(
    new Intl.NumberFormat("en-BD", {
      style: "decimal",
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(rounded)
  );
};

export const getMonthName = (month: number) => {
  return BANGLA_MONTHS[month - 1] || "অজানা";
};

export const formatDate = (dateStr: string | null | undefined) => {
  return formatDateShort(dateStr);
};

export const formatDateTime = (dateStr: string | null | undefined) => {
  if (!dateStr) return "-";
  return formatPostDateTime(dateStr);
};
