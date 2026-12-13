const store = require('../../utils/store');
const D = require('../../utils/date');
const M = require('../../utils/money');

const KEYS = [
  { k: '1', t: '1' }, { k: '2', t: '2' }, { k: '3', t: '3' },
  { k: '4', t: '4' }, { k: '5', t: '5' }, { k: '6', t: '6' },
  { k: '7', t: '7' }, { k: '8', t: '8' }, { k: '9', t: '9' },
  { k: '.', t: '.' }, { k: '0', t: '0' }, { k: 'del', t: '⌫' }
];

function buildCategories(type) {
  return store.categoriesOf(type).map(function (c) {
    return { id: c.id, name: c.name, icon: c.icon, bg: c.bg };
  });
}

Page({
  data: {
    editId: '',
    type: 'expense',
    amountStr: '',
    amountDisplay: '0.00',
    categories: [],
    categoryId: '',
    date: '',
    dateLabel: '',
    today: '',
    note: '',
    canSave: false,
    keys: KEYS
  },

  onLoad(options) {
    const today = D.today();

    // 编辑已有记录
    if (options && options.id) {
      const rec = store.getRecord(options.id);
      if (rec) {
        const plain = M.fen2plain(rec.amount);
        this.setData({
          editId: rec.id,
          type: rec.type,
          amountStr: plain,
          amountDisplay: plain,
          categories: buildCategories(rec.type),
          categoryId: rec.categoryId,
          date: rec.date,
          dateLabel: D.dayLabel(rec.date),
          today: today,
          note: rec.note || '',
          canSave: rec.amount > 0
        });
        wx.setNavigationBarTitle({ title: '编辑记录' });
        return;
      }
    }

    // 新建
    const cats = buildCategories('expense');
    this.setData({
      type: 'expense',
      categories: cats,
      categoryId: cats[0].id,
      date: today,
      dateLabel: D.dayLabel(today),
      today: today
    });
  },

  /* ---------------- 收支切换 ---------------- */

  onType(e) {
    const type = e.currentTarget.dataset.t;
    if (type === this.data.type) return;
    const cats = buildCategories(type);
    let categoryId = cats[0].id;
    for (let i = 0; i < cats.length; i++) {
      if (cats[i].id === this.data.categoryId) categoryId = cats[i].id;
    }
    this.setData({
      type: type,
      categories: cats,
      categoryId: categoryId
    });
  },

  onCategory(e) {
    this.setData({ categoryId: e.currentTarget.dataset.id });
  },

  /* ---------------- 数字键盘 ---------------- */

  onKey(e) {
    const k = e.currentTarget.dataset.k;
    let s = this.data.amountStr;

    if (k === 'del') {
      s = s.slice(0, -1);
    } else if (k === '.') {
      if (s.indexOf('.') > -1) return;
      if (!s) s = '0';
      s += '.';
    } else {
      const dot = s.indexOf('.');
      if (dot > -1) {
        // 小数部分最多两位
        if (s.length - dot - 1 >= 2) return;
      } else {
        if (s === '0') s = '';
        // 整数部分最多 7 位
        if (s.length >= 7) return;
      }
      s += k;
    }

    this.setData({
      amountStr: s,
      amountDisplay: s === '' ? '0.00' : s,
      canSave: M.yuan2fen(s) > 0
    });
  },

  onDate(e) {
    const d = e.detail.value;
    this.setData({ date: d, dateLabel: D.dayLabel(d) });
  },

  onNote(e) {
    this.setData({ note: e.detail.value });
  },

  /* ---------------- 保存 / 删除 ---------------- */

  onSave() {
    const amount = M.yuan2fen(this.data.amountStr);
    if (!amount) {
      wx.showToast({ title: '请输入金额', icon: 'none' });
      return;
    }
    if (!this.data.categoryId) {
      wx.showToast({ title: '请选择分类', icon: 'none' });
      return;
    }

    const payload = {
      type: this.data.type,
      amount: amount,
      categoryId: this.data.categoryId,
      date: this.data.date,
      note: (this.data.note || '').trim()
    };

    if (this.data.editId) {
      store.updateRecord(this.data.editId, payload);
    } else {
      store.addRecord(payload);
    }

    wx.navigateBack();
    wx.showToast({ title: '已保存', icon: 'success' });
  },

  onDelete() {
    const that = this;
    wx.showModal({
      title: '删除这条记录？',
      content: '删除后无法恢复',
      confirmText: '删除',
      confirmColor: '#E8524A',
      success(res) {
        if (!res.confirm) return;
        store.deleteRecord(that.data.editId);
        wx.navigateBack();
        wx.showToast({ title: '已删除', icon: 'none' });
      }
    });
  }
});