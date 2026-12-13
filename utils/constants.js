/**
 * 全局常量：默认分类、默认节次时间、课程配色
 */

// 默认 12 节课的时间，可在「我的 - 节次时间」里修改
const DEFAULT_SECTIONS = [
  { start: '08:00', end: '08:45' },
  { start: '08:55', end: '09:40' },
  { start: '10:00', end: '10:45' },
  { start: '10:55', end: '11:40' },
  { start: '14:00', end: '14:45' },
  { start: '14:55', end: '15:40' },
  { start: '16:00', end: '16:45' },
  { start: '16:55', end: '17:40' },
  { start: '19:00', end: '19:45' },
  { start: '19:55', end: '20:40' },
  { start: '20:50', end: '21:35' },
  { start: '21:45', end: '22:30' }
];

// 支出分类
const EXPENSE_CATEGORIES = [
  { id: 'food', name: '餐饮', icon: '🍚', color: '#FF8A65', bg: '#FFEEE8' },
  { id: 'transport', name: '交通', icon: '🚌', color: '#4FC3F7', bg: '#E8F7FE' },
  { id: 'shopping', name: '购物', icon: '🛍', color: '#BA68C8', bg: '#F7ECFA' },
  { id: 'study', name: '学习', icon: '📚', color: '#7986CB', bg: '#EEF0FB' },
  { id: 'fun', name: '娱乐', icon: '🎮', color: '#4DB6AC', bg: '#E7F6F4' },
  { id: 'daily', name: '日用', icon: '🧴', color: '#FFB74D', bg: '#FFF5E6' },
  { id: 'medical', name: '医疗', icon: '💊', color: '#E57373', bg: '#FDEDED' },
  { id: 'home', name: '住宿', icon: '🏠', color: '#A1887F', bg: '#F5F0EE' },
  { id: 'phone', name: '通讯', icon: '📱', color: '#90A4AE', bg: '#EFF3F5' },
  { id: 'other', name: '其他', icon: '📦', color: '#B0BEC5', bg: '#F1F4F6' }
];

// 收入分类
const INCOME_CATEGORIES = [
  { id: 'allowance', name: '生活费', icon: '💰', color: '#66BB6A', bg: '#EBF7EC' },
  { id: 'parttime', name: '兼职', icon: '💼', color: '#26A69A', bg: '#E6F5F3' },
  { id: 'scholarship', name: '奖学金', icon: '🏆', color: '#FFA726', bg: '#FFF3E0' },
  { id: 'gift', name: '红包', icon: '🧧', color: '#EF5350', bg: '#FDECEA' },
  { id: 'other_in', name: '其他', icon: '✨', color: '#9575CD', bg: '#F2EEFA' }
];

// 课程块配色（浅底 + 深字，保证格子里也看得清）
const COURSE_COLORS = [
  { bg: '#E7EEFF', fg: '#3B5BDB' },
  { bg: '#E3F7EE', fg: '#1E8E63' },
  { bg: '#FDEEF3', fg: '#C0396B' },
  { bg: '#FFF2E3', fg: '#C4700B' },
  { bg: '#F0EAFB', fg: '#6C43C7' },
  { bg: '#E2F6F8', fg: '#0E8391' },
  { bg: '#FBF7DE', fg: '#8A7B12' },
  { bg: '#EEF1F4', fg: '#4A5764' }
];

const WEEKDAY_NAMES = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];

module.exports = {
  DEFAULT_SECTIONS,
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  COURSE_COLORS,
  WEEKDAY_NAMES
};