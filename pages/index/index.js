const store = require('../../utils/store');
const D = require('../../utils/date');
const M = require('../../utils/money');

Page({
  data: {
    month: '',
    monthLabel: '',
    maxMonth: '',
    filter: 'all',
    summary: {
      expenseText: '0.00',
      incomeText: '0.00',
      balanceText: '0.00',
      balanceNegative: false
    },
    groups: [],
    hasData: false,
    hasBudget: false,
    budgetText: '',
    budgetPercent: 0,
    budgetPercentText: '',
    budgetOver: false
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

  /* ---------------- 数据组装 ---------------- */

  refresh() {
    const month = this.data.month;
    const filter = this.data.filter;
    const records = store.getRecords();
    const settings = store.getSettings();

    let expense = 0;
    let income = 0;
    const inMonth = [];

    records.forEach(function (r) {
      if (!r || !r.date || r.date.slice(0, 7) !== month) return;
      inMonth.push(r);
      if (r.type === 'income') income += r.amount;
      else expense += r.amount;
    });

    const shown = inMonth.filter(function (r) {
      return filter === 'all' || r.type === filter;
    });

    // 按日期分组
    const byDate = {};
    const dates = [];
    shown.forEach(function (r) {
      if (!byDate[r.date]) {
        byDate[r.date] = [];
        dates.push(r.date);
      }
      byDate[r.date].push(r);
    });
    dates.sort(function (a, b) {
      return a < b ? 1 : -1;
    });

    const groups = dates.map(function (dateStr) {
      const list = byDate[dateStr].slice().sort(function (a, b) {
        return (b.createdAt || 0) - (a.createdAt || 0);
      });

      let e = 0;
      let i = 0;
      list.forEach(function (r) {
        if (r.type === 'income') i += r.amount;
        else e += r.amount;
      });

      const items = list.map(function (r) {
        const cat = store.categoryById(r.type, r.categoryId);
        return {
          id: r.id,
          type: r.type,
          icon: cat.icon,
          bg: cat.bg,
          color: cat.color,
          name: cat.name,
          note: r.note || '',
          amountText: (r.type === 'income' ? '+' : '-') + M.fen2yuan(r.amount)
        };
      });

      let sumLabel = '';
      if (e) sumLabel += '支 ¥' + M.fen2yuan(e);
      if (i) sumLabel += (sumLabel ? '　' : '') + '收 ¥' + M.fen2yuan(i);

      return {
        date: dateStr,
        dateLabel: D.dayLabel(dateStr),
        sumLabel: sumLabel,
        items: items
      };
    });

    const budget = settings.budget || 0;
    const balance = income - expense;
    let percent = 0;
    if (budget > 0) percent = Math.round((expense / budget) * 100);

    this.setData({
      monthLabel: D.monthLabel(month),
      summary: {
        expenseText: M.fen2yuan(expense),
        incomeText: M.fen2yuan(income),
        balanceText: M.fen2yuan(Math.abs(balance)),
        balanceNegative: balance < 0
      },
      groups: groups,
      hasData: groups.length > 0,
      hasBudget: budget > 0,
      budgetText: M.fen2yuan(budget),
      budgetPercent: percent > 100 ? 100 : percent,
      budgetPercentText: percent + '%',
      budgetOver: budget > 0 && expense > budget
    });
  },

  /* ---------------- 交互 ---------------- */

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

  onFilter(e) {
    this.setData({ filter: e.currentTarget.dataset.f });
    this.refresh();
  },

  onAdd() {
    wx.navigateTo({ url: '/pages/record/record' });
  },

  onEditRecord(e) {
    wx.navigateTo({ url: '/pages/record/record?id=' + e.currentTarget.dataset.id });
  }
});