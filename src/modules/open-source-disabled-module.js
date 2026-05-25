function notify(name) {
  if (typeof window !== 'undefined' && window.showIOSNotify) {
    window.showIOSNotify(`${name} has been removed from the open-source build.`);
  }
}

module.exports = function createDisabledModule(name) {
  const base = {
    init() {},
    open() { notify(name); },
    openModal() { notify(name); },
    showDashboard() { notify(name); },
    check() { return true; },
    routeTask(featureKey, executeCallback) {
      if (typeof executeCallback === 'function') executeCallback();
    }
  };

  return new Proxy(base, {
    get(target, prop) {
      if (prop in target) return target[prop];
      return function disabledMethod() {
        notify(name);
        return null;
      };
    }
  });
};
