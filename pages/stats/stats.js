const store = require('../../utils/store');
const D = require('../../utils/date');
const M = require('../../utils/money');

const BAR_MAX = 220; // 柱状图最大高度 rpx

Page({
  data: {
    month: '',
    monthLabel: '',
    maxMonth: '',
    type: 'expense',
    totalText: '0.00',
    count: 0,
    avgText: '0.00',
    breakdown: [],
    hasData: false,
    trend: []
  },

  onLoad() {
    this.setData({
      month: D.thisMonth(),
      maxMonth: D.thisMonth()
    });
  },

  onShow() {
    this.refresh();
  },

  refresh() {
    const month = this.data.month;
    const type = this.data.type;
    const records = store.getRecords();

    let total = 0;
    let count = 0;
    const byCat = {};
    const order = [];

    records.forEach(function (r) {
      if (!r || !r.date) return;
      if (r.date.slice(0, 7) !== month) return;
      if (r.type !== type) return;
      total += r.amount;
      count += 1;
      if (!byCat[r.categoryId]) {
        byCat[r.categoryId] = 0;
        order.push(r.categoryId);
      }
      byCat[r.categoryId] += r.amount;
    });

    const breakdown = order.map(function (id) {
      const cat = store.categoryById(type, id);
      return {
        id: id,
        name: cat.name,
        icon: cat.icon,
        color: cat.color,
        bg: cat.bg,
        amount: byCat[id],
        amountText: '¥' + M.fen2yuan(byCat[id]),
        percent: total > 0 ? Math.round((byCat[id] / total) * 1000) / 10 : 0
      };
    });

    breakdown.sort(function (a, b) {
      return b.amount - a.amount;
    });

    const maxAmount = breakdown.length ? breakdown[0].amount : 0;
    breakdown.forEach(function (item) {
      const ratio = maxAmount > 0 ? item.amount / maxAmount : 0;
      item.barWidth = Math.max(2, Math.round(ratio * 100));
      item.percentText = item.percent.toFixed(1) + '%';
    });

    this.setData({
      monthLabel: D.monthLabel(month),
      totalText: M.fen2yuan(total),
      count: count,
      avgText: count > 0 ? M.fen2yuan(Math.round(total / count)) : '0.00',
      breakdown: breakdown,
      hasData: breakdown.length > 0,
      trend: this.buildTrend(records, type, month)
    });
  },

  buildTrend(records, type, month) {
    const months = [];
    for (let i = 5; i >= 0; i--) {
      months.push(D.shiftMonth(month, -i));
    }

    const sums = months.map(function (ym) {
      let sum = 0;
      records.forEach(function (r) {
        if (!r || !r.date) return;
        if (r.date.slice(0, 7) !== ym) return;
        if (r.type !== type) return;
        sum += r.amount;
      });
      return sum;
    });

    let max = 0;
    sums.forEach(function (v) {
      if (v > max) max = v;
    });

    return months.map(function (ym, i) {
      const p = ym.split('-');
      const h = max > 0 ? Math.max(3, Math.round((sums[i] / max) * BAR_MAX)) : 3;
      return {
        ym: ym,
        label: Number(p[1]) + '月',
        fullLabel: p[0] + '年' + Number(p[1]) + '月',
        value: sums[i],
        valueText: sums[i] > 0 ? M.fen2yuan(sums[i]) : '',
        height: h,
        current: i === 5
      };
    });
  },

  onPrevMonth() {
    this.setData({ month: D.shiftMonth(this.data.month, -1) });
    this.refresh();
  },

  onNextMonth() {
    const next = D.shiftMonth(this.data.month, 1);
    if (next > this.data.maxMonth) {
      wx.showToast({ title: '还没到那个月', icon: 'none' });
      return;
    }
    this.setData({ month: next });
    this.refresh();
  },

  onMonthChange(e) {
    this.setData({ month: e.detail.value });
    this.refresh();
  },

  onType(e) {
    const type = e.currentTarget.dataset.t;
    if (type === this.data.type) return;
    this.setData({ type: type });
    this.refresh();
  }
});