const store = require('../../utils/store');
const C = require('../../utils/constants');

const WEEK_MODES = [
  { k: 'all', t: '每周' },
  { k: 'odd', t: '单周' },
  { k: 'even', t: '双周' },
  { k: 'custom', t: '自定义' }
];

Page({
  data: {
    id: '',
    name: '',
    location: '',
    teacher: '',
    day: 1,
    dayIndex: 0,
    days: C.WEEKDAY_NAMES,
    startIndex: 0,
    endIndex: 0,
    sectionOptions: [],
    weeksMode: 'all',
    weekModes: WEEK_MODES,
    weekChips: [],
    colorIndex: 0,
    colors: C.COURSE_COLORS,
    totalWeeks: 20
  },

  onLoad(options) {
    const settings = store.getSettings();
    const sections = settings.sections;
    const sectionOptions = sections.map(function (s, i) {
      return '第 ' + (i + 1) + ' 节　' + s.start + ' - ' + s.end;
    });

    const base = {
      sectionOptions: sectionOptions,
      totalWeeks: settings.totalWeeks
    };

    if (options && options.id) {
      const course = store.getCourse(options.id);
      if (course) {
        const modeValid = WEEK_MODES.some(function (m) {
          return m.k === course.weeksMode;
        });
        const maxIdx = sectionOptions.length - 1;
        let sIdx = (Number(course.startSection) || 1) - 1;
        let eIdx = (Number(course.endSection) || 1) - 1;
        if (sIdx < 0) sIdx = 0;
        if (sIdx > maxIdx) sIdx = maxIdx;
        if (eIdx < sIdx) eIdx = sIdx;
        if (eIdx > maxIdx) eIdx = maxIdx;

        this.setData(Object.assign({}, base, {
          id: course.id,
          name: course.name || '',
          location: course.location || '',
          teacher: course.teacher || '',
          day: Number(course.day) || 1,
          dayIndex: (Number(course.day) || 1) - 1,
          startIndex: sIdx,
          endIndex: eIdx,
          weeksMode: modeValid ? course.weeksMode : 'all',
          colorIndex: Number(course.colorIndex) || 0
        }));
        this.buildWeekChips(course.weeks || []);
        wx.setNavigationBarTitle({ title: '编辑课程' });
        return;
      }
    }

    // 新建：默认颜色按已有课程数轮换
    const courses = store.getCourses();
    const day = options && options.day ? Number(options.day) : 1;
    const sec = options && options.section ? Number(options.section) : 1;

    this.setData(Object.assign({}, base, {
      day: day,
      dayIndex: day - 1,
      startIndex: sec - 1,
      endIndex: sec - 1,
      colorIndex: courses.length % C.COURSE_COLORS.length
    }));
    this.buildWeekChips([]);
  },

  buildWeekChips(selected) {
    const total = this.data.totalWeeks;
    const chips = [];
    for (let i = 1; i <= total; i++) {
      chips.push({ n: i, on: selected.indexOf(i) > -1 });
    }
    this.setData({ weekChips: chips });
  },

  /* ---------------- 表单 ---------------- */

  onField(e) {
    const field = e.currentTarget.dataset.field;
    const patch = {};
    patch[field] = e.detail.value;
    this.setData(patch);
  },

  onDay(e) {
    const idx = Number(e.detail.value);
    this.setData({ dayIndex: idx, day: idx + 1 });
  },

  onStart(e) {
    const idx = Number(e.detail.value);
    const patch = { startIndex: idx };
    if (this.data.endIndex < idx) patch.endIndex = idx;
    this.setData(patch);
  },

  onEnd(e) {
    const idx = Number(e.detail.value);
    if (idx < this.data.startIndex) {
      wx.showToast({ title: '结束节次不能早于开始', icon: 'none' });
      return;
    }
    this.setData({ endIndex: idx });
  },

  onWeekMode(e) {
    this.setData({ weeksMode: e.currentTarget.dataset.k });
  },

  onToggleWeek(e) {
    const n = Number(e.currentTarget.dataset.n);
    const chips = this.data.weekChips.map(function (c) {
      if (c.n === n) return { n: c.n, on: !c.on };
      return c;
    });
    this.setData({ weekChips: chips });
  },

  onColor(e) {
    this.setData({ colorIndex: Number(e.currentTarget.dataset.i) });
  },

  /* ---------------- 保存 / 删除 ---------------- */

  onSave() {
    const name = (this.data.name || '').trim();
    if (!name) {
      wx.showToast({ title: '给课程起个名字', icon: 'none' });
      return;
    }

    let weeks = [];
    if (this.data.weeksMode === 'custom') {
      weeks = this.data.weekChips.filter(function (c) {
        return c.on;
      }).map(function (c) {
        return c.n;
      });
      if (!weeks.length) {
        wx.showToast({ title: '至少选一个上课周', icon: 'none' });
        return;
      }
    }

    const payload = {
      name: name,
      location: (this.data.location || '').trim(),
      teacher: (this.data.teacher || '').trim(),
      day: this.data.day,
      startSection: this.data.startIndex + 1,
      endSection: this.data.endIndex + 1,
      weeksMode: this.data.weeksMode,
      weeks: weeks,
      colorIndex: this.data.colorIndex
    };

    if (this.data.id) {
      store.updateCourse(this.data.id, payload);
    } else {
      store.addCourse(payload);
    }

    wx.navigateBack();
    wx.showToast({ title: '已保存', icon: 'success' });
  },

  onDelete() {
    const that = this;
    wx.showModal({
      title: '删除这门课？',
      content: '删除后无法恢复',
      confirmText: '删除',
      confirmColor: '#E8524A',
      success(res) {
        if (!res.confirm) return;
        store.deleteCourse(that.data.id);
        wx.navigateBack();
        wx.showToast({ title: '已删除', icon: 'none' });
      }
    });
  }
});