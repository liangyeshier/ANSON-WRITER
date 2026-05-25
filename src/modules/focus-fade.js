// src/modules/focus-fade.js
// [Strategic Phase B - 3] 专注淡出外挂模块 (Focus Fade Mode)
// 独立运作。监听输入流，动态虚化周边 UI 元素，打造极致心流环境。

class FocusFade {
    constructor() {
        this.isActive = false;
        this.fadeTimer = null;
        this.editor = null;
    }

    init() {
        this.injectStyles();
        this.injectButton();
        this.bindEvents();
        console.log("FocusFade: 专注淡出引擎已挂载 (独立外挂版)");
    }

    // 1. 动态注入专属渐隐样式 (适配底部工具栏UI)
    injectStyles() {
        if (document.getElementById('focus-fade-css')) return;
        const style = document.createElement('style');
        style.id = 'focus-fade-css';
        style.innerHTML = `
            body.focus-ready .title-bar,
            body.focus-ready .layout-panel,
            body.focus-ready .editor-header-bar,
            body.focus-ready .editor-bottom-bar {
                transition: opacity 0.8s cubic-bezier(0.4, 0, 0.2, 1) !important;
            }

            body.focus-typing .title-bar,
            body.focus-typing .layout-panel,
            body.focus-typing .editor-header-bar,
            body.focus-typing .editor-bottom-bar {
                opacity: 0.15 !important; 
            }

            body.focus-typing .title-bar:hover,
            body.focus-typing .layout-panel:hover,
            body.focus-typing .editor-header-bar:hover,
            body.focus-typing .editor-bottom-bar:hover {
                opacity: 1 !important;
                transition: opacity 0.2s ease !important;
            }

            /* 激活时的专属光晕 (静谧青) */
            .bottom-tool-btn.focus-btn.active {
                background: rgba(26, 188, 156, 0.15) !important;
                border-color: rgba(26, 188, 156, 0.4) !important;
                color: #1ABC9C !important;
                box-shadow: inset 0 0 8px rgba(26, 188, 156, 0.2) !important;
            }
            html[data-theme="light"] .bottom-tool-btn.focus-btn.active,
            html[data-theme="green"] .bottom-tool-btn.focus-btn.active {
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
                if (document.getElementById('btn-focus-fade')) return;

                const btn = document.createElement('button');
                btn.id = 'btn-focus-fade';
                btn.className = 'bottom-tool-btn focus-btn';
                btn.innerHTML = '专注';
                btn.title = "沉浸模式：打字时自动隐藏周围干扰面板";
                btn.onclick = () => this.toggle();

                // 尝试插入在打字机按钮后面，找不到就直接追加
                const typeBtn = document.getElementById('btn-typewriter');
                if (typeBtn && typeBtn.nextSibling) {
                    container.insertBefore(btn, typeBtn.nextSibling);
                } else {
                    container.appendChild(btn);
                }
            }
        }, 500);
    }

    // 3. 拦截输入事件，推演心流状态
    bindEvents() {
        this.editor = document.getElementById('editor');
        if (!this.editor) {
            setTimeout(() => this.bindEvents(), 1000);
            return;
        }

        // 监听所有键盘敲击
        this.editor.addEventListener('keydown', (e) => {
            if (!this.isActive) return;

            // 忽略方向键等非输入键，只针对真实输入触发心流
            const ignoredKeys = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Shift', 'Control', 'Alt', 'Meta', 'CapsLock'];
            if (ignoredKeys.includes(e.key)) return;

            this.triggerFade();
        });
    }

    // 4. 核心调度：触发虚化，设定延迟恢复
    triggerFade() {
        // 进入打字虚化状态
        document.body.classList.add('focus-typing');

        // 清除上一次的倒计时
        if (this.fadeTimer) clearTimeout(this.fadeTimer);

        // 如果 2000ms (2秒) 内没有新的敲击，认为用户停下思考，恢复面板
        this.fadeTimer = setTimeout(() => {
            document.body.classList.remove('focus-typing');
        }, 2000);
    }

    // 5. 开关状态控制
    toggle() {
        this.isActive = !this.isActive;
        const btn = document.getElementById('btn-focus-fade');
        
        if (this.isActive) {
            document.body.classList.add('focus-ready');
            if (btn) btn.classList.add('active');
            if (window.showIOSNotify) window.showIOSNotify("专注模式：开启 (开始打字以体验)");
        } else {
            document.body.classList.remove('focus-ready');
            document.body.classList.remove('focus-typing');
            if (this.fadeTimer) clearTimeout(this.fadeTimer);
            if (btn) btn.classList.remove('active');
            if (window.showIOSNotify) window.showIOSNotify("专注模式：关闭");
        }
    }
}

module.exports = new FocusFade();