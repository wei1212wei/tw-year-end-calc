/**
 * 台灣年終獎金扣繳 5%・二代健保 2.11%（4 倍投保額）
 * ＋ 勞基法特休天數、未休折現與離職預告期運算引擎
 */

// 依實際給付年度的薪資所得扣繳稅額表，取配偶及受扶養親屬 0 人欄的起扣點。
export const BONUS_TAX_THRESHOLDS = Object.freeze({
  2025: 88501,
  2026: 90501,
  2027: 90501
});
export const DEFAULT_PAYMENT_YEAR = 2027;
// 保留舊版匯出名稱，只代表預設年度。
export const TAX_THRESHOLD_BONUS = BONUS_TAX_THRESHOLDS[DEFAULT_PAYMENT_YEAR];
export const TAX_RATE_BONUS = 0.05;
export const NHI_RATE = 0.0211;
export const NHI_SINGLE_CAP = 10000000;

/**
 * 計算台灣年終獎金（非每月給付薪資）預扣 5% 所得稅與 2.11% 二代健保補充保費。
 * 規則：
 * 1. 境內居住者單次給付達該年度起扣點，按整筆金額預扣 5% 所得稅。
 * 2. 同投保單位全年度累計獎金超過「投保金額 × 4 倍」之超出部分，課 2.11% 二代健保補充保費（單筆上限 1,000 萬）。
 */
export function calcYearEndBonus({
  paymentYear = DEFAULT_PAYMENT_YEAR,
  bonusAmount = 0,
  insuredSalary = 45800,
  priorYearBonuses = 0
} = {}) {
  const year = Number(paymentYear);
  const taxThreshold = BONUS_TAX_THRESHOLDS[year];
  if (!Number.isInteger(year) || taxThreshold === undefined) {
    throw new RangeError('查無該發放年度的年終獎金起扣點');
  }
  const bonus = Math.max(0, Number(bonusAmount) || 0);
  const insured = Math.max(0, Number(insuredSalary) || 0);
  const prior = Math.max(0, Number(priorYearBonuses) || 0);

  const withholdingTax = bonus >= taxThreshold ? Math.floor(bonus * TAX_RATE_BONUS) : 0;

  const threshold4x = insured * 4;
  const cumulativeBonus = prior + bonus;
  const priorExcess = Math.max(0, prior - threshold4x);
  const newExcess = Math.max(0, cumulativeBonus - threshold4x);
  const taxableNhiBase = Math.min(NHI_SINGLE_CAP, Math.max(0, newExcess - priorExcess));
  const nhiFee = Math.round(taxableNhiBase * NHI_RATE);

  const totalDeduction = withholdingTax + nhiFee;
  const netBonus = Math.max(0, bonus - totalDeduction);

  return {
    paymentYear: year,
    taxThreshold,
    bonus,
    insuredSalary: insured,
    priorYearBonuses: prior,
    threshold4x,
    cumulativeBonus,
    taxableNhiBase,
    withholdingTax,
    nhiFee,
    totalDeduction,
    netBonus,
    remainingFreeAllowance: Math.max(0, threshold4x - cumulativeBonus)
  };
}

/**
 * 依台灣《勞動基準法》第 38 條計算對應年資（月數）之法定特別休假天數。
 */
export function getStatutoryAnnualLeaveDays(tenureMonths = 0) {
  const m = Math.max(0, Number(tenureMonths) || 0);
  if (m < 6) return 0;
  if (m < 12) return 3;
  if (m < 24) return 7;
  if (m < 36) return 10;
  if (m < 60) return 14;
  if (m < 120) return 15;
  const fullYears = Math.floor(m / 12);
  return Math.min(30, 15 + (fullYears - 9));
}

/**
 * 依台灣《勞動基準法》第 15 / 16 條計算勞工自請離職法定預告天數。
 */
export function getNoticePeriodDays(tenureMonths = 0) {
  const m = Math.max(0, Number(tenureMonths) || 0);
  if (m < 3) return 0;
  if (m < 12) return 10;
  if (m < 36) return 20;
  return 30;
}

/**
 * 計算離職前特休未休折現工資（月薪 ÷ 30 × 未休天數）並反推最晚提離職日。
 */
export function calcResignPackage({
  monthlySalary = 45000,
  tenureMonths = 18,
  unusedLeaveDays = null,
  lastWorkDateIso = ''
} = {}) {
  const salary = Math.max(0, Number(monthlySalary) || 0);
  const months = Math.max(0, Number(tenureMonths) || 0);
  const statutoryLeaveDays = getStatutoryAnnualLeaveDays(months);
  const effectiveUnusedDays =
    unusedLeaveDays === null || unusedLeaveDays === undefined || unusedLeaveDays === ''
      ? statutoryLeaveDays
      : Math.max(0, Number(unusedLeaveDays) || 0);

  const dailyWage = salary / 30;
  const unusedLeaveCash = Math.round(dailyWage * effectiveUnusedDays);
  const noticeDays = getNoticePeriodDays(months);
  const latestNoticeDateIso = computeLatestNoticeDate(lastWorkDateIso, noticeDays);

  return {
    monthlySalary: salary,
    tenureMonths: months,
    statutoryLeaveDays,
    unusedLeaveDays: effectiveUnusedDays,
    dailyWage: Math.round(dailyWage),
    unusedLeaveCash,
    noticeDays,
    lastWorkDateIso: lastWorkDateIso || '',
    latestNoticeDateIso
  };
}

/**
 * 由最後在職日（YYYY-MM-DD）扣除法定預告日曆天數，推算最晚提離職日期（純 UTC 運算避免時區誤差）。
 */
export function computeLatestNoticeDate(lastWorkDateIso, noticeDays = 0) {
  if (!lastWorkDateIso || typeof lastWorkDateIso !== 'string') return '';
  const m = lastWorkDateIso.trim().match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (!m) return '';
  const utc = Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  const target = new Date(utc - Math.max(0, Number(noticeDays) || 0) * 86400000);
  const y = target.getUTCFullYear();
  const mo = String(target.getUTCMonth() + 1).padStart(2, '0');
  const d = String(target.getUTCDate()).padStart(2, '0');
  return `${y}-${mo}-${d}`;
}
