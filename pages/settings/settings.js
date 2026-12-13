const store = require('../../utils/store');
const D = require('../../utils/date');
const M = require('../../utils/money');

Page({
  data: {
    budgetInput: '',
    semesterStart: '',
    totalWeeks: 20,
    showWeekend: true,
    sections: [],
    recordCount: 0,
    courseCount: 0,
    totalRecords: 0
  },

  onShow() {
    this.load();
  },

  load() {
    const settings = store.getSettings();
    const records = store.getRecords();
    const courses = store.getCourses();

    let income = 0;
    let expense = 0;
    records.forEach(function (r) {
      if (r.type === 'income') income += r.amount;
      else expense += r.amount;
    });

    const sections = settings.sections.map(function (s, i) {
      return { idx: i + 1, start: s.start, end: s.end };
    });

    this.setData({
      budgetInput: settings.budget > 0 ? M.fen2plain(settings.budget) : '',
      semesterStart: settings.semesterStart,
      totalWeeks: settings.totalWeeks,
      showWeekend: settings.showWeekend,
      sections: sections,
      recordCount: records.length,
      courseCount: courses.length,
      totalRecords: records.length,
      totalExpense: M.fen2yuan(expense),
      totalIncome: M.fen2yuan(income)
    });
  },

  /* ---------------- 预算 ---------------- */

  onBudgetInput(e) {
    this.setData({ budgetInput: e.detail.value });
  },

  onBudgetBlur(e) {
    const val = e.detail.value;
    const fen = M.yuan2fen(val);
    store.saveSettings({ budget: fen > 0 ? fen : 0 });
    this.setData({ budgetInput: fen > 0 ? M.fen2plain(fen) : '' });
    wx.showToast({ title: fen > 0 ? '预算已更新' : '已关闭预算', icon: 'none' });
  },

  /* ---------------- 学期 ---------------- */

  onStartDate(e) {
    const date = e.detail.value;
    store.saveSettings({ semesterStart: D.mondayOf(date) });
    this.setData({ semesterStart: D.mondayOf(date) });
    getApp().globalData.needWeekSync = true;
    wx.showToast({ title: '已设为第 1 周周一', icon: 'none' });
  },

  onWeeksInput(e) {
    this.setData({ totalWeeks: e.detail.value });
  },

  onWeeksBlur(e) {
    let n = parseInt(e.detail.value, 10);
    if (!n || n < 1) n = 20;
    if (n > 30) n = 30;
    store.saveSettings({ totalWeeks: n });
    this.setData({ totalWeeks: n });
    getApp().globalData.needWeekSync = true;
    wx.showToast({ title: '共 ' + n + ' 周', icon: 'none' });
  },

  onWeekendChange(e) {
    const on = e.detail.value;
    store.saveSettings({ showWeekend: on });
    this.setData({ showWeekend: on });
  },

  /* ---------------- 节次时间 ---------------- */

  onSectionTime(e) {
    const index = Number(e.currentTarget.dataset.index);
    const field = e.currentTarget.dataset.field;
    const value = e.detail.value;

    const sections = this.data.sections.map(function (s) {
      return { idx: s.idx, start: s.start, end: s.end };
    });
    sections[index][field] = value;

    store.saveSettings({
      sections: sections.map(function (s) {
        return { start: s.start, end: s.end };
      })
    });
    this.setData({ sections: sections });
  },

  onAddSection() {
    const sections = this.data.sections.slice();
    if (sections.length >= 16) {
      wx.showToast({ title: '最多 16 节', icon: 'none' });
      return;
    }
    const last = sections[sections.length - 1];
    sections.push({
      idx: sections.length + 1,
      start: addMinutes(last ? last.end : '08:00', 10),
      end: addMinutes(last ? last.end : '08:00', 55)
    });
    this.saveSections(sections);
  },

  onRemoveSection() {
    const sections = this.data.sections.slice();
    if (sections.length <= 6) {
      wx.showToast({ title: '最少 6 节', icon: 'none' });
      return;
    }
    const removed = sections.pop();
    sections.forEach(function (s, i) {
      s.idx = i + 1;
    });
    this.saveSections(sections);
    wx.showToast({ title: '已删除第 ' + removed.idx + ' 节', icon: 'none' });
  },

  saveSections(sections) {
    store.saveSettings({
      sections: sections.map(function (s) {
        return { start: s.start, end: s.end };
      })
    });
    this.setData({ sections: sections });
  },

  /* ---------------- 数据备份 ---------------- */

  onExport() {
    const text = store.exportData();
    wx.setClipboardData({
      data: text,
      success() {
        wx.showModal({
          title: '备份已复制',
          content: '内容已复制到剪贴板，建议粘贴到自己的文件传输助手或备忘录里保存。共 ' + text.length + ' 个字符。',
          showCancel: false,
          confirmText: '知道了'
        });
      }
    });
  },

  onImport() {
    const that = this;
    wx.getClipboardData({
      success(res) {
        const text = res.data || '';
        if (!text || text.indexOf('campus-life') === -1) {
          wx.showModal({
            title: '没找到备份内容',
            content: '请先把之前导出的备份文本复制到剪贴板，再点导入。',
            showCancel: false
          });
          return;
        }
        wx.showModal({
          title: '导入会覆盖现有数据',
          content: '当前的记账和课表会被备份里的内容替换，确定继续吗？',
          confirmText: '覆盖导入',
          confirmColor: '#E8524A',
          success(r) {
            if (!r.confirm) return;
            try {
              const result = store.importData(text);
              that.load();
              getApp().globalData.needWeekSync = true;
              wx.showModal({
                title: '导入成功',
                content: '恢复了 ' + result.records + ' 条记录、' + result.courses + ' 门课程。',
                showCancel: false
              });
            } catch (err) {
              wx.showModal({
                title: '导入失败',
                content: err.message || '备份内容无法解析',
                showCancel: false
              });
            }
          }
        });
      },
      fail() {
        wx.showToast({ title: '读取剪贴板失败', icon: 'none' });
      }
    });
  },

  onClear() {
    const that = this;
    wx.showModal({
      title: '清空所有数据？',
      content: '记账记录、课程和设置都会删除，且无法恢复。建议先导出备份。',
      confirmText: '清空',
      confirmColor: '#E8524A',
      success(res) {
        if (!res.confirm) return;
        store.clearAll();
        that.load();
        getApp().globalData.needWeekSync = true;
        wx.showToast({ title: '已清空', icon: 'none' });
      }
    });
  }
});

/* 时间加分钟：'08:45' + 10 -> '08:55' */
function addMinutes(time, minutes) {
  const p = String(time || '08:00').split(':');
  let total = Number(p[0]) * 60 + Number(p[1]) + minutes;
  total = ((total % 1440) + 1440) % 1440;
  const h = Math.floor(total / 60);
  const m = total % 60;
  return (h < 10 ? '0' + h : h) + ':' + (m < 10 ? '0' + m : m);
}