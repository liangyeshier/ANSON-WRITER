// src/modules/typewriter-mode.js
// [Strategic Phase B - 1] 打字机模式外挂模块 (Typewriter Mode)
// 独立运作，不污染主文件。负责锁定光标至屏幕黄金分割点。

class TypewriterMode {
    constructor() {
        this.isActive = false;
        this.editor = null;
        this.debounceTimer = null;
    }

    init() {
        this.injectStyles();
        this.injectButton();
        this.bindEvents();
        console.log("TypewriterMode: 打字机引擎已挂载 (独立外挂版)");
    }

    // 1. 动态注入专属样式 (适配底部工具栏UI)
    injectStyles() {
        if (document.getElementById('typewriter-css')) return;
        const style = document.createElement('style');
        style.id = 'typewriter-css';
        style.innerHTML = `
            .editor-content.typewriter-active {
                padding-top: 40vh !important;
                padding-bottom: 45vh !important;
                scroll-behavior: smooth;
                /* 🌟 强制内减边距计算，完美配合绝对定位的底部栏 */
                box-sizing: border-box !important;
            }
            /* 激活时的专属光晕 (琥珀橙) */
            .bottom-tool-btn.typewriter.active {
                background: rgba(243, 156, 18, 0.15) !important;
                border-color: rgba(243, 156, 18, 0.4) !important;
                color: #F39C12 !important;
                box-shadow: inset 0 0 8px rgba(243, 156, 18, 0.2) !important;
            }
            /* 浅色模式反色 */
            html[data-theme="light"] .bottom-tool-btn.typewriter.active,
            html[data-theme="green"] .bottom-tool-btn.typewriter.active {
                background: rgba(0, 0, 0, 0.8) !important;
                color: #ffffff !important;
            }
        `;
        document.head.appendChild(style);
    }

    // 2. 动态注入到底部容器
    injectButton() {
        const timer = setInterval(() => {
            const container = document.getElementById('bottom-tools-container');
            if (container) {
                clearInterval(timer);
                if (document.getElementById('btn-typewriter')) return;

                const btn = document.createElement('button');
                btn.id = 'btn-typewriter';
                // 使用底部栏的专属 class
                btn.className = 'bottom-tool-btn typewriter';
                btn.innerHTML = '打字机';
                btn.title = "锁定当前输入行在屏幕正中央";
                btn.onclick = () => this.toggle();

                // 强制插入为第一个按钮
                container.prepend(btn);
            }
        }, 500);
    }

    // 3. 绑定核心事件
    bindEvents() {
        this.editor = document.getElementById('editor');
        if (!this.editor) {
            setTimeout(() => this.bindEvents(), 1000);
            return;
        }

        // 监听一切可能改变光标位置的操作：按键、点击、全选
        const triggerCenter = () => {
            if (!this.isActive) return;
            // 使用极短的防抖，防止高频输入时画面剧烈抖动
            if (this.debounceTimer) clearTimeout(this.debounceTimer);
            this.debounceTimer = setTimeout(() => this.centerCaret(), 50);
        };

        this.editor.addEventListener('keyup', triggerCenter);
        this.editor.addEventListener('click', triggerCenter);
        document.addEventListener('selectionchange', () => {
            if (this.isActive && document.activeElement === this.editor) {
                triggerCenter();
            }
        });
    }

    // 4. 开启/关闭逻辑
    toggle() {
        this.isActive = !this.isActive;
        const btn = document.getElementById('btn-typewriter');
        
        if (this.isActive) {
            this.editor.classList.add('typewriter-active');
            if (btn) btn.classList.add('active');
            if (window.showIOSNotify) window.showIOSNotify("打字机模式：开启 (光标已锁定)");
            this.centerCaret(); // 开启时立刻对齐一次
        } else {
            this.editor.classList.remove('typewriter-active');
            if (btn) btn.classList.remove('active');
            if (window.showIOSNotify) window.showIOSNotify("打字机模式：关闭");
        }
    }

    // 5. [核心算法] 捕捉光标并强制居中
    centerCaret() {
        if (!this.isActive || !this.editor) return;

        const selection = window.getSelection();
        if (!selection.rangeCount) return;

        const range = selection.getRangeAt(0);
        let rect = range.getBoundingClientRect();

        // 容错处理：有时光标所在的节点拿不到 rect
        if (rect.width === 0 && rect.height === 0 && rect.top === 0) {
            const rects = range.getClientRects();
            if (rects.length > 0) rect = rects[0];
        }

        // 如果依然拿不到坐标（比如编辑器失去焦点或不可见），则跳过
        if (rect.top === 0 && rect.bottom === 0) return;

        // 计算容器的几何中心
        const editorRect = this.editor.getBoundingClientRect();
        
        // 计算光标的垂直绝对中心点
        const caretY = rect.top + (rect.height / 2);
        const editorCenterY = editorRect.top + (editorRect.height / 2);
        
        // 计算需要滚动的偏差值
        const diff = caretY - editorCenterY;

        // 设置死区阈值（大于 5px 才滚动），防止微小抖动
        if (Math.abs(diff) > 5) {
            // 使用原生 JS 的平滑滚动 API
            this.editor.scrollBy({
                top: diff,
                behavior: 'smooth'
            });
        }
    }
}

module.exports = new TypewriterMode();