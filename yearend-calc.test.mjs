import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calcYearEndBonus,
  getStatutoryAnnualLeaveDays,
  getNoticePeriodDays,
  calcResignPackage,
  computeLatestNoticeDate
} from './yearend-calc.js';

test('calcYearEndBonus handles below-threshold bonus with 0 tax and 0 NHI', () => {
  const res = calcYearEndBonus({ bonusAmount: 80000, insuredSalary: 45800, priorYearBonuses: 10000 });
  assert.equal(res.withholdingTax, 0);
  assert.equal(res.nhiFee, 0);
  assert.equal(res.netBonus, 80000);
  assert.equal(res.threshold4x, 183200);
  assert.equal(res.remainingFreeAllowance, 93200);
});

test('calcYearEndBonus applies 5% tax >= 88501 and 2.11% NHI only on excess above 4x insured salary', () => {
  const res = calcYearEndBonus({ bonusAmount: 200000, insuredSalary: 45800, priorYearBonuses: 20000 });
  // threshold4x = 183,200; cumulative = 220,000; taxable excess = 36,800
  assert.equal(res.withholdingTax, 10000);
  assert.equal(res.taxableNhiBase, 36800);
  assert.equal(res.nhiFee, Math.round(36800 * 0.0211)); // 776
  assert.equal(res.netBonus, 200000 - 10000 - 776);
});

test('calcYearEndBonus does not double-tax prior bonus excess for 2nd-gen NHI', () => {
  // threshold4x = 160,000; prior = 180,000 (already 20k over); new bonus = 50,000 -> only 50,000 taxed this time
  const res = calcYearEndBonus({ bonusAmount: 50000, insuredSalary: 40000, priorYearBonuses: 180000 });
  assert.equal(res.withholdingTax, 0);
  assert.equal(res.taxableNhiBase, 50000);
  assert.equal(res.nhiFee, Math.round(50000 * 0.0211)); // 1055
});

test('getStatutoryAnnualLeaveDays and getNoticePeriodDays match Taiwan Labor Standards Act', () => {
  assert.equal(getStatutoryAnnualLeaveDays(2), 0);
  assert.equal(getStatutoryAnnualLeaveDays(6), 3);
  assert.equal(getStatutoryAnnualLeaveDays(12), 7);
  assert.equal(getStatutoryAnnualLeaveDays(24), 10);
  assert.equal(getStatutoryAnnualLeaveDays(36), 14);
  assert.equal(getStatutoryAnnualLeaveDays(60), 15);
  assert.equal(getStatutoryAnnualLeaveDays(120), 16);
  assert.equal(getStatutoryAnnualLeaveDays(300), 30);

  assert.equal(getNoticePeriodDays(2), 0);
  assert.equal(getNoticePeriodDays(6), 10);
  assert.equal(getNoticePeriodDays(18), 20);
  assert.equal(getNoticePeriodDays(40), 30);
});

test('calcResignPackage computes unused leave cash-out and latest notice date accurately', () => {
  const pkg = calcResignPackage({
    monthlySalary: 60000,
    tenureMonths: 36,
    unusedLeaveDays: 10,
    lastWorkDateIso: '2027-02-28'
  });
  assert.equal(pkg.statutoryLeaveDays, 14);
  assert.equal(pkg.unusedLeaveCash, 20000);
  assert.equal(pkg.noticeDays, 30);
  assert.equal(pkg.latestNoticeDateIso, '2027-01-29');
  assert.equal(computeLatestNoticeDate('2027-03-01', 20), '2027-02-09');
});
