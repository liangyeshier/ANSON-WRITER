// src/modules/blur-manager.js
// [A.E.G.I.S] 全局底层静态模糊控制器
// 作用：剥离弹窗高耗能的毛玻璃，转为对主编辑器施加静态 filter 滤镜，彻底释放 GPU 显存。

class GlobalBlurManager {
    constructor() {
        this.activeModalsCount = 0;
    }

    lock() {
        this.activeModalsCount++;
        // 只有第一个弹窗打开时，触发底层模糊
        if (this.activeModalsCount === 1) {
            // 锁定主编辑器容器
            const editor = document.getElementById('editor');
            if (editor) {
                editor.classList.add('editor-global-blurred');
            }
        }
    }

    unlock() {
        this.activeModalsCount = Math.max(0, this.activeModalsCount - 1);
        // 只有所有弹窗关闭时，解除模糊
        if (this.activeModalsCount === 0) {
            const editor = document.getElementById('editor');
            if (editor) {
                editor.classList.remove('editor-global-blurred');
            }
        }
    }

    forceUnlock() {
        this.activeModalsCount = 0;
        const editor = document.getElementById('editor');
        if (editor) {
            editor.classList.remove('editor-global-blurred');
        }
    }
}

window.aegisBlurManager = new GlobalBlurManager();
module.exports = window.aegisBlurManager;