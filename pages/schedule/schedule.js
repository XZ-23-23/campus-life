const store = require('../../utils/store');
const D = require('../../utils/date');
const C = require('../../utils/constants');

// 每节课在课表里的高度（rpx）
const CELL_H = 96;

Page({
  data: {
    week: 1,
    currentWeek: 1,
    totalWeeks: 20,
    weekRange: '',
    heads: [],
    rows: [],
    cols: [],
    weekOptions: [],
    cellH: CELL_H,
    courseCount: 0,
    showWeekend: true
  },

  onLoad() {
    this.syncWeek();
  },

  onShow() {
    const app = getApp();
    if (app && app.globalData && app.globalData.needWeekSync) {
      app.globalData.needWeekSync = false;
      this.syncWeek();
    }
    this.render();
  },

  /* 计算当前周 */
  syncWeek() {
    const settings = store.getSettings();
    const current = this.clampWeek(D.weekOf(settings.semesterStart, D.today()), settings.totalWeeks);
    this.setData({ currentWeek: current, week: current });
  },

  clampWeek(w, total) {
    const max = Math.max(1, total || 20);
    if (!w || w < 1) return 1;
    if (w > max) return max;
    return w;
  },

  goToday() {
    this.syncWeek();
    this.render();
  },

  /* ---------------- 渲染 ---------------- */

  render() {
    const settings = store.getSettings();
    const week = this.data.week;
    const sections = settings.sections;
    const days = settings.showWeekend ? [1, 2, 3, 4, 5, 6, 7] : [1, 2, 3, 4, 5];

    const monday = D.addDays(settings.semesterStart, (week - 1) * 7);
    const today = D.today();

    const heads = days.map(function (day, i) {
      const dateStr = D.addDays(monday, i);
      return {
        day: day,
        dow: C.WEEKDAY_NAMES[day - 1],
        dom: D.shortDate(dateStr),
        today: dateStr === today
      };
    });

    const rows = sections.map(function (s, i) {
      return { idx: i + 1, start: s.start, end: s.end };
    });

    const courses = store.getCourses();
    const sectionCount = sections.length;

    const cols = heads.map(function (h) {
      const list = courses.filter(function (c) {
        return Number(c.day) === h.day;
      });

      const blocks = [];
      list.forEach(function (c) {
        if (!store.courseInWeek(c, week)) return;
        let start = Number(c.startSection) || 1;
        let end = Number(c.endSection) || start;
        if (start < 1) start = 1;
        if (end > sectionCount) end = sectionCount;
        if (end < start) end = start;

        const color = C.COURSE_COLORS[(c.colorIndex || 0) % C.COURSE_COLORS.length];
        blocks.push({
          id: c.id,
          name: c.name || '未命名课程',
          location: c.location || '',
          top: (start - 1) * CELL_H,
          height: (end - start + 1) * CELL_H,
          bg: color.bg,
          fg: color.fg,
          _start: start
        });
      });

      blocks.sort(function (a, b) {
        return a._start - b._start;
      });

      return { day: h.day, today: h.today, courses: blocks };
    });

    let range = '';
    if (sections.length) {
      range = D.shortDate(monday) + ' - ' + D.shortDate(D.addDays(monday, 6));
    }

    const weekOptions = [];
    for (let i = 1; i <= settings.totalWeeks; i++) {
      weekOptions.push('第 ' + i + ' 周');
    }

    this.setData({
      totalWeeks: settings.totalWeeks,
      showWeekend: settings.showWeekend,
      weekRange: range,
      weekOptions: weekOptions,
      heads: heads,
      rows: rows,
      cols: cols,
      courseCount: courses.length
    });
  },

  /* ---------------- 周切换 ---------------- */

  onPrevWeek() {
    if (this.data.week <= 1) {
      wx.showToast({ title: '已经是第 1 周了', icon: 'none' });
      return;
    }
    this.setData({ week: this.data.week - 1 });
    this.render();
  },

  onNextWeek() {
    if (this.data.week >= this.data.totalWeeks) {
      wx.showToast({ title: '已经是最后一周了', icon: 'none' });
      return;
    }
    this.setData({ week: this.data.week + 1 });
    this.render();
  },

  onPickWeek(e) {
    const w = Number(e.detail.value) + 1;
    this.setData({ week: w });
    this.render();
  },

  /* ---------------- 点击格子 ---------------- */

  onCellTap(e) {
    const day = e.currentTarget.dataset.day;
    const sec = e.currentTarget.dataset.sec;
    wx.navigateTo({
      url: '/pages/course-edit/course-edit?day=' + day + '&section=' + sec
    });
  },

  onCourseTap(e) {
    wx.navigateTo({
      url: '/pages/course-edit/course-edit?id=' + e.currentTarget.dataset.id
    });
  }
});