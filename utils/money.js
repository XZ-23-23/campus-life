/**
 * 金额工具：内部统一用「分」(整数) 存储，避免浮点误差
 */

/** '12.34' -> 1234 */
function yuan2fen(v) {
  if (v === '' || v === null || v === undefined) return 0;
  const n = Number(v);
  if (!isFinite(n)) return 0;
  return Math.round(n * 100);
}

/** 1234 -> '12.34'（带千分位，无符号） */
function fen2yuan(fen) {
  const n = Math.abs(Math.round(Number(fen) || 0));
  const int = Math.floor(n / 100);
  const dec = n % 100;
  return group(int) + '.' + (dec < 10 ? '0' : '') + dec;
}

/** 1234567 -> '12,345.67' 的整数千分位 */
function group(int) {
  return String(int).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

/** 1234 -> '12.34'（不带千分位，用于输入框回填） */
function fen2plain(fen) {
  const n = Math.abs(Math.round(Number(fen) || 0));
  return (n / 100).toFixed(2);
}

module.exports = {
  yuan2fen,
  fen2yuan,
  fen2plain,
  group
};