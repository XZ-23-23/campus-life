/**
 * 日期工具：全局统一使用 'YYYY-MM-DD' 字符串 + 本地时间零点
 */

function pad2(n) {
  return n < 10 ? '0' + n : '' + n;
}

/** Date -> 'YYYY-MM-DD' */
function fmt(d) {
  return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
}

/** 'YYYY-MM-DD' -> Date（本地零点） */
function parse(s) {
  if (!s || typeof s !== 'string') return new Date();
  const p = s.split('-');
  if (p.length < 3) return new Date();
  return new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
}

/** 今天 'YYYY-MM-DD' */
function today() {
  return fmt(new Date());
}

/** 本月 'YYYY-MM' */
function thisMonth() {
  const d = new Date();
  return d.getFullYear() + '-' + pad2(d.getMonth() + 1);
}

/** 'YYYY-MM' -> '2026年11月' */
function monthLabel(ym) {
  const p = String(ym || '').split('-');
  if (p.length < 2) return '';
  return p[0] + '年' + Number(p[1]) + '月';
}

/** 月份平移 */
function shiftMonth(ym, delta) {
  const p = String(ym || '').split('-');
  const d = new Date(Number(p[0]), Number(p[1]) - 1 + delta, 1);
  return d.getFullYear() + '-' + pad2(d.getMonth() + 1);
}

/** 日期加减天数 */
function addDays(dateStr, n) {
  const d = parse(dateStr);
  d.setDate(d.getDate() + n);
  return fmt(d);
}

/** b - a 的天数差 */
function diffDays(a, b) {
  return Math.round((parse(b).getTime() - parse(a).getTime()) / 86400000);
}

/** 所在周的周一 */
function mondayOf(dateStr) {
  const d = parse(dateStr);
  const offset = (d.getDay() + 6) % 7;
  d.setDate(d.getDate() - offset);
  return fmt(d);
}

/** '周几' */
function weekdayName(dateStr) {
  const names = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  return names[parse(dateStr).getDay()];
}

/** 'M/D' */
function shortDate(dateStr) {
  const d = parse(dateStr);
  return d.getMonth() + 1 + '/' + d.getDate();
}

/** '11月25日 周二' */
function dayLabel(dateStr) {
  const d = parse(dateStr);
  return d.getMonth() + 1 + '月' + d.getDate() + '日 ' + weekdayName(dateStr);
}

/** 给定学期开始日（周一），算某天是第几周 */
function weekOf(semesterStart, dateStr) {
  if (!semesterStart) return 1;
  return Math.floor(diffDays(semesterStart, dateStr) / 7) + 1;
}

module.exports = {
  pad2,
  fmt,
  parse,
  today,
  thisMonth,
  monthLabel,
  shiftMonth,
  addDays,
  diffDays,
  mondayOf,
  weekdayName,
  shortDate,
  dayLabel,
  weekOf
};