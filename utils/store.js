/**
 * 数据层：基于 wx.storage 的本地存储
 * - 记录 records / 课程 courses / 设置 settings 三份数据
 * - 所有金额单位：分
 */

const D = require('./date');
const C = require('./constants');

const K_RECORDS = 'cl_records';
const K_COURSES = 'cl_courses';
const K_SETTINGS = 'cl_settings';

/* ------------------------------ 基础读写 ------------------------------ */

function read(key, def) {
  try {
    const v = wx.getStorageSync(key);
    if (v === '' || v === null || v === undefined) return def;
    return v;
  } catch (e) {
    return def;
  }
}

function write(key, value) {
  try {
    wx.setStorageSync(key, value);
    return true;
  } catch (e) {
    wx.showToast({ title: '保存失败，请重试', icon: 'none' });
    return false;
  }
}

function genId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

/* ------------------------------ 设置 ------------------------------ */

function defaultSettings() {
  return {
    budget: 0,                                   // 月预算（分），0 表示未设置
    semesterStart: D.mondayOf(D.today()),         // 学期第 1 周周一
    totalWeeks: 20,                               // 学期总周数
    showWeekend: true,                            // 课表是否显示周六周日
    sections: C.DEFAULT_SECTIONS.map(function (s) {
      return { start: s.start, end: s.end };
    })
  };
}

function getSettings() {
  const base = defaultSettings();
  const saved = read(K_SETTINGS, null);
  if (!saved || typeof saved !== 'object') return base;

  const out = Object.assign({}, base, saved);
  if (!Array.isArray(out.sections) || out.sections.length < 1) {
    out.sections = base.sections;
  }
  // 兜底：节次数值
  if (!out.totalWeeks || out.totalWeeks < 1) out.totalWeeks = 20;
  return out;
}

function saveSettings(patch) {
  const next = Object.assign(getSettings(), patch || {});
  write(K_SETTINGS, next);
  return next;
}

/* ------------------------------ 记录 ------------------------------ */

function getRecords() {
  const list = read(K_RECORDS, []);
  return Array.isArray(list) ? list : [];
}

function saveRecords(list) {
  write(K_RECORDS, list);
}

function getRecord(id) {
  const list = getRecords();
  for (let i = 0; i < list.length; i++) {
    if (list[i].id === id) return list[i];
  }
  return null;
}

function addRecord(data) {
  const list = getRecords();
  const rec = {
    id: genId(),
    type: data.type === 'income' ? 'income' : 'expense',
    amount: Math.abs(Math.round(Number(data.amount) || 0)),
    categoryId: data.categoryId,
    date: data.date,
    note: data.note || '',
    createdAt: Date.now()
  };
  list.push(rec);
  saveRecords(list);
  return rec;
}

function updateRecord(id, patch) {
  const list = getRecords();
  for (let i = 0; i < list.length; i++) {
    if (list[i].id === id) {
      list[i] = Object.assign({}, list[i], patch, { id: id });
      saveRecords(list);
      return list[i];
    }
  }
  return null;
}

function deleteRecord(id) {
  saveRecords(getRecords().filter(function (r) {
    return r.id !== id;
  }));
}

/* ------------------------------ 课程 ------------------------------ */

function getCourses() {
  const list = read(K_COURSES, []);
  return Array.isArray(list) ? list : [];
}

function saveCourses(list) {
  write(K_COURSES, list);
}

function getCourse(id) {
  const list = getCourses();
  for (let i = 0; i < list.length; i++) {
    if (list[i].id === id) return list[i];
  }
  return null;
}

function addCourse(data) {
  const list = getCourses();
  const course = {
    id: genId(),
    name: data.name || '',
    location: data.location || '',
    teacher: data.teacher || '',
    day: Number(data.day) || 1,               // 1=周一 ... 7=周日
    startSection: Number(data.startSection) || 1,
    endSection: Number(data.endSection) || 1,
    weeksMode: data.weeksMode || 'all',        // all | odd | even | custom
    weeks: Array.isArray(data.weeks) ? data.weeks : [],
    colorIndex: Number(data.colorIndex) || 0,
    createdAt: Date.now()
  };
  list.push(course);
  saveCourses(list);
  return course;
}

function updateCourse(id, patch) {
  const list = getCourses();
  for (let i = 0; i < list.length; i++) {
    if (list[i].id === id) {
      list[i] = Object.assign({}, list[i], patch, { id: id });
      saveCourses(list);
      return list[i];
    }
  }
  return null;
}

function deleteCourse(id) {
  saveCourses(getCourses().filter(function (c) {
    return c.id !== id;
  }));
}

/** 某门课在第 week 周是否要上 */
function courseInWeek(course, week) {
  const mode = course.weeksMode || 'all';
  if (mode === 'all') return true;
  if (mode === 'odd') return week % 2 === 1;
  if (mode === 'even') return week % 2 === 0;
  const weeks = course.weeks || [];
  return weeks.indexOf(week) > -1;
}

/* ------------------------------ 分类 ------------------------------ */

function categoriesOf(type) {
  return type === 'income' ? C.INCOME_CATEGORIES : C.EXPENSE_CATEGORIES;
}

function categoryById(type, id) {
  const list = categoriesOf(type);
  for (let i = 0; i < list.length; i++) {
    if (list[i].id === id) return list[i];
  }
  return { id: 'unknown', name: '未分类', icon: '❓', color: '#B0BEC5', bg: '#F1F4F6' };
}

/* ------------------------------ 初始化 ------------------------------ */

function ensureInit() {
  if (!read(K_SETTINGS, null)) write(K_SETTINGS, defaultSettings());
  if (!Array.isArray(read(K_RECORDS, null))) write(K_RECORDS, []);
  if (!Array.isArray(read(K_COURSES, null))) write(K_COURSES, []);
}

/* ------------------------------ 导入导出 ------------------------------ */

function exportData() {
  return JSON.stringify({
    app: 'campus-life',
    version: 1,
    exportedAt: new Date().toISOString(),
    records: getRecords(),
    courses: getCourses(),
    settings: getSettings()
  });
}

function importData(text) {
  let obj;
  try {
    obj = JSON.parse(text);
  } catch (e) {
    throw new Error('内容不是合法的备份格式');
  }
  if (!obj || !Array.isArray(obj.records)) {
    throw new Error('备份里没有找到记账数据');
  }
  saveRecords(obj.records);
  if (Array.isArray(obj.courses)) saveCourses(obj.courses);
  if (obj.settings && typeof obj.settings === 'object') {
    write(K_SETTINGS, Object.assign(defaultSettings(), obj.settings));
  }
  return {
    records: obj.records.length,
    courses: Array.isArray(obj.courses) ? obj.courses.length : 0
  };
}

function clearAll() {
  saveRecords([]);
  saveCourses([]);
  write(K_SETTINGS, defaultSettings());
}

module.exports = {
  ensureInit,
  getSettings,
  saveSettings,
  defaultSettings,
  getRecords,
  getRecord,
  addRecord,
  updateRecord,
  deleteRecord,
  getCourses,
  getCourse,
  addCourse,
  updateCourse,
  deleteCourse,
  courseInWeek,
  categoriesOf,
  categoryById,
  exportData,
  importData,
  clearAll,
  genId
};