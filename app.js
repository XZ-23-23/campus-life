const store = require('./utils/store');

App({
  globalData: {
    // 设置页修改学期信息后，通知课表页重新对齐到当前周
    needWeekSync: false
  },

  onLaunch() {
    // 首次启动时写入默认设置、空数据集合
    store.ensureInit();
  },

  onError(err) {
    console.error('[app error]', err);
  }
});