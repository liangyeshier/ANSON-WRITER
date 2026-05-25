// src/modules/context-menu.js
// [Strategic Phase B - 2] 高定右键菜单外挂模块 (Custom Context Menu) - 极简专业版
// 独立运作，屏蔽丑陋的原生菜单，注入高颜值果冻菜单与上下文智能操作。

const editorKit = require('./editor-kit');
const loreManager = require('./lore-manager');

class ContextMenu {
    constructor() {
        this.menuEl = null;
        this.editor = null;
    }

    init() {
        this.injectStyles();
        this.injectHTML();
        this.bindEvents();
        console.log("ContextMenu: 🖱️ 高定右键菜单引擎已挂载 (极简专业版)");
    }

    // 1. 动态注入专属样式 (深空果冻毛玻璃 + 极简圆点列表)
    injectStyles() {
        if (document.getElementById('context-menu-css')) return;
        const style = document.createElement('style');
        style.id = 'context-menu-css';
        style.innerHTML = `
            #anson-context-menu {
                position: fixed;
                background: rgba(25, 28, 33, 0.85);
                backdrop-filter: blur(30px) saturate(150%);
                -webkit-backdrop-filter: blur(30px) saturate(150%);
                border: 1px solid rgba(255, 255, 255, 0.15);
                border-radius: 12px;
                box-shadow: 0 15px 40px rgba(0, 0, 0, 0.4), inset 0 1px 1px rgba(255,255,255,0.1);
                padding: 6px;
                min-width: 180px;
                z-index: 999999;
                display: none;
                flex-direction: column;
                gap: 2px;
                color: #e0e0e0;
                font-family: var(--font-ui);
                transform-origin: top left;
                transform: scale(0.95);
                opacity: 0;
                transition: opacity 0.15s ease, transform 0.15s cubic-bezier(0.34, 1.56, 0.64, 1);
                user-select: none;
            }
            
            #anson-context-menu.show {
                display: flex;
                transform: scale(1);
                opacity: 1;
            }

            .ctx-item {
                padding: 8px 12px;
                border-radius: 8px;
                font-size: 13px;
                font-weight: 500; /* 稍微降低字重，更显精致 */
                cursor: pointer;
                display: flex;
                align-items: center;
                gap: 12px; /* 增加图标与文字间距 */
                transition: all 0.2s;
                border: 1px solid transparent;
                color: rgba(255, 255, 255, 0.8); /* 默认文字颜色稍淡 */
            }

            /* [核心改动] 将 Emoji 替换为 CSS 生成的极简圆点 */
            .ctx-item .icon { 
                width: 6px;
                height: 6px;
                border-radius: 50%;
                background: currentColor; /* 跟随文字颜色 */
                opacity: 0.5; /* 默认半透明，不抢眼 */
                flex-shrink: 0;
                transition: all 0.2s;
            }

            /* 基础悬停：亮色微光 */
            .ctx-item:hover {
                background: rgba(255, 255, 255, 0.1);
                color: #ffffff;
            }
            .ctx-item:hover .icon {
                opacity: 0.9; /* 悬停时圆点变亮 */
            }

            /* 神级选项专属悬停特效 */
            .ctx-item.magic:hover {
                background: linear-gradient(135deg, #AF52DE 0%, #FF2E63 100%);
                color: white;
                box-shadow: 0 4px 10px rgba(175, 82, 222, 0.4);
            }
            /* 悬停特殊选项时，圆点高光发亮 */
            .ctx-item.magic:hover .icon {
                background: #fff;
                opacity: 1;
                box-shadow: 0 0 6px rgba(255,255,255,0.8);
            }
            
            .ctx-item.lore:hover {
                background: linear-gradient(135deg, #34C759 0%, #30D158 100%);
                color: white;
                box-shadow: 0 4px 10px rgba(52, 199, 89, 0.4);
            }
            .ctx-item.lore:hover .icon {
                background: #fff;
                opacity: 1;
                box-shadow: 0 0 6px rgba(255,255,255,0.8);
            }

            .ctx-divider {
                height: 1px;
                background: rgba(255, 255, 255, 0.08);
                margin: 4px 8px;
            }
        `;
        document.head.appendChild(style);
    }

    // 2. 构建菜单 DOM 结构 (移除所有 Emoji)
    injectHTML() {
        if (document.getElementById('anson-context-menu')) return;
        
        const menu = document.createElement('div');
        menu.id = 'anson-context-menu';
        
        // icon span 内部留空，交给 CSS 生成圆点
        menu.innerHTML = `
            <div class="ctx-item magic" id="ctx-polish" style="display:none;">
                <span class="icon"></span> AI 润色此段
            </div>
            <div class="ctx-item lore" id="ctx-lore" style="display:none;">
                <span class="icon"></span> 设为世界大纲
            </div>
            <div class="ctx-divider" id="ctx-div-1" style="display:none;"></div>

            <div class="ctx-item" id="ctx-copy"><span class="icon"></span> 复制</div>
            <div class="ctx-item" id="ctx-cut"><span class="icon"></span> 剪切</div>
            <div class="ctx-item" id="ctx-paste"><span class="icon"></span> 粘贴 (纯文本)</div>
            
            <div class="ctx-divider"></div>
            
            <div class="ctx-item" id="ctx-find"><span class="icon"></span> 在全文中查找</div>
        `;
        
        document.body.appendChild(menu);
        this.menuEl = menu;
        this.bindActionEvents();
    }

    // 3. 拦截原生右键，呼出高定菜单
    bindEvents() {
        this.editor = document.getElementById('editor');
        if (!this.editor || !this.menuEl) {
            setTimeout(() => this.bindEvents(), 1000);
            return;
        }

        // 监听编辑器的右键点击
        this.editor.addEventListener('contextmenu', (e) => {
            e.preventDefault(); // 彻底干掉丑陋的原生菜单

            const selectedText = window.getSelection().toString().trim();
            const polishBtn = document.getElementById('ctx-polish');
            const loreBtn = document.getElementById('ctx-lore');
            const div1 = document.getElementById('ctx-div-1');

            // 智能判断：如果选中了文字，就激活“神级选项”
            if (selectedText.length > 0) {
                polishBtn.style.display = 'flex';
                loreBtn.style.display = 'flex';
                div1.style.display = 'block';
            } else {
                polishBtn.style.display = 'none';
                loreBtn.style.display = 'none';
                div1.style.display = 'none';
            }

            // 计算菜单出现的位置，防止超出屏幕边缘
            let x = e.clientX;
            let y = e.clientY;
            
            // 临时显示以获取高宽
            this.menuEl.style.display = 'flex';
            this.menuEl.style.opacity = '0';
            
            const rect = this.menuEl.getBoundingClientRect();
            if (x + rect.width > window.innerWidth) x -= rect.width;
            if (y + rect.height > window.innerHeight) y -= rect.height;

            this.menuEl.style.left = `${x}px`;
            this.menuEl.style.top = `${y}px`;
            
            // 触发动画
            requestAnimationFrame(() => {
                this.menuEl.classList.add('show');
                this.menuEl.style.opacity = ''; // 交给 CSS 控制
            });
        });

        // 点击空白处关闭菜单
        document.addEventListener('click', (e) => {
            if (this.menuEl.classList.contains('show')) {
                this.menuEl.classList.remove('show');
                // 等待动画结束再隐藏
                setTimeout(() => {
                    if (!this.menuEl.classList.contains('show')) {
                        this.menuEl.style.display = 'none';
                    }
                }, 150);
            }
        });
    }

    // 4. 绑定各个菜单项的功能逻辑
    bindActionEvents() {
        // [复制]
        document.getElementById('ctx-copy').onclick = () => {
            document.execCommand('copy');
            if (window.showIOSNotify) window.showIOSNotify("已复制");
        };

        // [剪切]
        document.getElementById('ctx-cut').onclick = () => {
            document.execCommand('cut');
            if (window.showIOSNotify) window.showIOSNotify("已剪切");
        };

        // [粘贴 (纯文本)]
        document.getElementById('ctx-paste').onclick = async () => {
            try {
                const text = await navigator.clipboard.readText();
                document.execCommand('insertText', false, text);
            } catch (err) {
                if (window.showIOSNotify) window.showIOSNotify("剪贴板读取失败，请使用 Ctrl+V");
            }
        };

        // [全文查找]
        document.getElementById('ctx-find').onclick = () => {
            const selectedText = window.getSelection().toString().trim();
            editorKit.toggleFindBar(true);
            const findInput = document.getElementById('find-input');
            if (findInput && selectedText) {
                findInput.value = selectedText;
                editorKit.executeFind(selectedText);
            }
        };

        // 🌟 [AI 润色此段]
        document.getElementById('ctx-polish').onclick = () => {
            const text = window.getSelection().toString().trim();
            if (text) {
                navigator.clipboard.writeText(text);
                const polishBtn = document.getElementById('btn-ai-polish');
                if (polishBtn) polishBtn.click();
                if (window.showIOSNotify) window.showIOSNotify("✨ 已锁定选中段落，请选择润色方向");
            }
        };

        // 🌟 [设为世界大纲]
        document.getElementById('ctx-lore').onclick = () => {
            const text = window.getSelection().toString().trim();
            if (text) {
                loreManager.toggle(true);
                setTimeout(() => {
                    const descInput = document.getElementById('lore-desc');
                    if (descInput) {
                        descInput.value = text;
                        descInput.focus();
                    }
                }, 300);
                if (window.showIOSNotify) window.showIOSNotify("📚 已提取文字，请在右侧完善设定名称");
            }
        };
    }
}

module.exports = new ContextMenu();