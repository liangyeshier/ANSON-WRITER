// src/modules/esc-manager.js
// 🌟 宇宙级 ESC 统战中枢 (Global Modal Stack Manager)
// 职责：统一接管所有面板和弹窗的 ESC 关闭权限，实现严格的“剥洋葱”退层。

class EscManager {
    constructor() {
        this.registry = [];
        this.isBound = false;
        // 延迟初始化，确保 DOM 加载完成
        setTimeout(() => this.init(), 100);
    }

    init() {
        if (this.isBound) return;
        
        // 🚨 独占全域最高级别的键盘监听权
        window.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' || e.keyCode === 27) {
                if (e.repeat) return; // 阻止长按连发

                // 🌟 从栈顶（数组末尾）向下遍历，寻找第一个开启的窗口
                for (let i = this.registry.length - 1; i >= 0; i--) {
                    const modal = this.registry[i];
                    if (modal.checkVisible()) {
                        // 发现目标！立刻封锁事件传播！
                        e.preventDefault();
                        e.stopPropagation();
                        e.stopImmediatePropagation();
                        
                        // 执行该窗口的专属关闭动作
                        modal.closeAction();
                        
                        // 🚨 极其关键：只杀一个，绝不株连！立刻结束本次 ESC 事件处理。
                        return; 
                    }
                }
            }
        }, true); // 使用 true (捕获阶段) 以保证它是宇宙中第一个响应的
        
        this.isBound = true;
        console.log("EscManager: 🌟 宇宙 ESC 统战中枢已上线");
    }

    /**
     * 创建防线 (按层级调用，越后创建的优先级越高)
     * @param {string} id - 窗口唯一标识
     * @param {function} checkVisible - 返回该窗口当前是否可见的 boolean 函数
     * @param {function} closeAction - 执行关闭的函数
     */
    register(id, checkVisible, closeAction) {
        // 先移除旧的同名创建，防止热重载堆叠
        this.registry = this.registry.filter(item => item.id !== id);
        this.registry.push({ id, checkVisible, closeAction });
    }
}

module.exports = new EscManager();