// src/modules/ui-manager.js
// [Phase 71 Stable Enhanced] 界面管理器
// 修复：废弃原生下拉框，升级为【果冻级高亮三色块】主题选择器！彻底解决一切显示与同步问题。

class UIManager {
    constructor() {
        this.elements = {
            chapterList: null,
            roleList: null,
            editor: null,
            titleInput: null,
            dynamicIsland: null
        };
    }

    init() {
        this.elements = {
            chapterList: document.getElementById('chapter-list') || document.getElementById('new-chapter-list'),
            roleList: document.getElementById('role-list') || document.getElementById('new-role-list'),
            editor: document.getElementById('editor'),
            titleInput: document.getElementById('chapter-title'),
            dynamicIsland: document.getElementById('dynamic-island')
        };
        console.log("UIManager: DOM 元素已绑定 (Stable - Jelly UI Version)");
        
        this.initTooltipSystem();
        this.injectJellyCSS();

        this.injectCustomConfirm(); // [新增] 挂载全局高定确认弹窗

        // [Feature/全息字体记忆引擎] 初始化并读取本地字体缓存
        this.initFontEngine();

        // 🌟 [果冻 UI 替换引擎] 
        // 每隔 400 毫秒扫描一次设置面板。只要看到旧的下拉框，瞬间将其变异为三个果冻色块！
        setInterval(() => {
            this.upgradeThemeSelector();
        }, 400);
    }

    // 核心内容更新
    updateEditor(chapter) {
        const { editor, titleInput } = this.elements;
        if (!editor || !titleInput) return;

        if (chapter) {
            editor.innerHTML = chapter.content || '';
            titleInput.value = chapter.title || '';
            editor.contentEditable = "true";
            titleInput.disabled = false;
        } else {
            editor.innerHTML = '<div style="color:var(--text-sec); padding:20px; text-align:center;">请在左侧选择或新建章节</div>';
            titleInput.value = '';
            editor.contentEditable = "false";
            titleInput.disabled = true;
        }
    }

    // 核心主题设置
    setTheme(themeName) {
        document.documentElement.setAttribute('data-theme', themeName);
        localStorage.setItem('app_theme', themeName);
        
        // 清除 VisualLayer 在启动时加的内联背景，防止挡住浅色模式
        document.body.style.background = '';

        this.forceInjectTheme(themeName === 'green');

        // 主题切换后，更新果冻按钮的激活状态
        this.updateJellyState(themeName);
    }

    // 🎨 [新增核心] 注入果冻按钮的 CSS 样式
    injectJellyCSS() {
        if (document.getElementById('jelly-theme-css')) return;
        const style = document.createElement('style');
        style.id = 'jelly-theme-css';
        style.innerHTML = `
            .jelly-theme-group {
                display: flex !important;
                gap: 8px !important;
                align-items: center !important;
            }
            .jelly-theme-btn {
                display: flex !important;
                align-items: center !important;
                gap: 4px !important;
                padding: 6px 14px !important;
                border-radius: 12px !important;
                cursor: pointer !important;
                font-size: 13px !important;
                font-weight: 800 !important;
                transition: all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1) !important;
                /* 没选定好的浅色系动态高亮 */
                background: rgba(150, 150, 150, 0.1) !important;
                color: var(--text-sec, #888) !important;
                border: 1px solid rgba(150, 150, 150, 0.15) !important;
            }
            .jelly-theme-btn:hover {
                background: rgba(150, 150, 150, 0.2) !important;
                transform: translateY(-2px) scale(1.05) !important;
                color: var(--text-main, #fff) !important;
            }
            .jelly-theme-btn:active {
                transform: translateY(1px) scale(0.95) !important;
            }
            /* 选定好的深色系动态高亮 */
            .jelly-theme-btn.active {
                background: linear-gradient(135deg, var(--accent, #00C6FF) 0%, #0072FF 100%) !important;
                color: #ffffff !important;
                box-shadow: 0 4px 15px rgba(0, 198, 255, 0.4) !important;
                border-color: transparent !important;
                transform: scale(1.05) !important;
            }
            .jelly-theme-btn .ico {
                font-size: 15px !important;
                pointer-events: none !important;
            }
            .jelly-theme-btn .txt {
                pointer-events: none !important;
            }
        `;
        document.head.appendChild(style);
    }

    // 🎨 [新增核心] 动态将原生下拉框变异为三个果冻色块
    upgradeThemeSelector() {
        // 如果已经生成过，则直接退出，防止重复生成
        if (document.getElementById('jelly-theme-container')) {
            // 确保状态始终正确
            const currentTheme = localStorage.getItem('app_theme') || 'light';
            this.updateJellyState(currentTheme);
            return;
        }

        // 1. 在整个页面中精准寻找“界面主题”这四个字
        let themeLabelNode = Array.from(document.querySelectorAll('*')).find(el => {
            return el.children.length === 0 && el.textContent.trim() === '界面主题';
        });

        if (!themeLabelNode) return; // 还没打开设置面板，就继续潜伏等待

        // 2. 找到包含“界面主题”的父级容器 (那一行)
        const parentRow = themeLabelNode.parentElement;

        // 3. 隐藏掉这一行里所有原有的按钮、下拉框 (彻底超度它们)
        const oldControls = parentRow.querySelectorAll('button, select, .macos-btn');
        oldControls.forEach(ctrl => {
            ctrl.style.display = 'none';
        });

        // 4. 创建我们高大上的果冻容器
        const container = document.createElement('div');
        container.id = 'jelly-theme-container';
        container.className = 'jelly-theme-group';

        const themes = [
            { id: 'light', icon: '☀️', name: '浅色' },
            { id: 'dark', icon: '🌙', name: '深色' },
            { id: 'green', icon: '🌿', name: '护眼' }
        ];

        const currentTheme = localStorage.getItem('app_theme') || 'light';

        // 5. 组装三个果冻块
        themes.forEach(t => {
            const btn = document.createElement('div');
            btn.className = `jelly-theme-btn ${currentTheme === t.id ? 'active' : ''}`;
            btn.dataset.theme = t.id;
            btn.innerHTML = `<span class="ico">${t.icon}</span><span class="txt">${t.name}</span>`;
            
            // 点击色块时触发切换
            btn.onclick = () => {
                this.setTheme(t.id);
            };

            container.appendChild(btn);
        });

        // 6. 注入到界面中
        parentRow.appendChild(container);
    }

    // 更新果冻块的点亮状态
    updateJellyState(themeName) {
        const btns = document.querySelectorAll('.jelly-theme-btn');
        btns.forEach(btn => {
            if (btn.dataset.theme === themeName) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });
    }

    forceInjectTheme(isGreen) {
        const glassPanels = document.querySelectorAll('.glass-panel');
        const body = document.body;

        if (isGreen) {
            const greenBg = '#C7EDCC'; 
            body.style.background = greenBg; 
            
            glassPanels.forEach(p => {
                p.style.background = 'rgba(255, 255, 255, 0.4)'; 
                p.style.backdropFilter = 'none';
                p.style.border = '1px solid rgba(0,0,0,0.05)';
            });
        } else {
            // 清除可能残留的绿色背景
            if (document.body.style.background === 'rgb(199, 237, 204)' || document.body.style.background === '#C7EDCC') {
                document.body.style.background = '';
            }
            
            glassPanels.forEach(p => {
                p.style.background = '';
                p.style.backdropFilter = '';
                p.style.border = '';
            });
        }
    }

    // 列表渲染备用接口
    renderChapterList(chapters, activeId, onSwitch) {
        const list = this.elements.chapterList;
        if (!list) return;
        list.innerHTML = '';
        
        chapters.forEach(ch => {
            const div = document.createElement('div');
            div.className = `chapter-item ${ch.id === activeId ? 'active' : ''}`;
            div.innerText = ch.title;
            div.onclick = () => onSwitch(ch.id);
            list.appendChild(div);
        });
    }

    renderTrashList(trash, onRecover) {
        const list = document.getElementById('trash-list');
        if (!list) return;
        list.innerHTML = '';
        
        if (!trash || trash.length === 0) {
            list.innerHTML = '<div style="text-align:center; color:#999; padding:20px;">空空如也</div>';
            return;
        }

        trash.forEach(item => {
            const div = document.createElement('div');
            div.className = 'trash-item';
            div.style.display = 'flex';
            div.style.justifyContent = 'space-between';
            div.style.padding = '10px';
            div.style.borderBottom = '1px solid var(--border)';
            
            const span = document.createElement('span');
            span.innerText = item.title;
            
            const recBtn = document.createElement('button');
            recBtn.className = 'capsule-btn'; 
            recBtn.innerText = '恢复'; 
            recBtn.onclick = () => onRecover(item.id);
            
            div.appendChild(span);
            div.appendChild(recBtn);
            list.appendChild(div);
        });
    }

    // 🌟 [新增核心] 全局高定果冻确认弹窗 (统一 OBLITERATION PROTOCOL 风格)
    injectCustomConfirm() {
        if (document.getElementById('anson-custom-confirm')) return;
        const style = document.createElement('style');
        style.id = 'anson-custom-confirm-css';
        style.innerHTML = `
            #anson-custom-confirm {
                position: fixed; top: 0; left: 0; width: 100vw; height: 100vh;
                background: rgba(15, 0, 0, 0.85); backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);
                z-index: 999999999; display: none; align-items: center; justify-content: center;
                opacity: 0; transition: opacity 0.3s; font-family: 'Courier New', Courier, monospace; user-select: none;
            }
            #anson-custom-confirm.show { display: flex; opacity: 1; }
            
            .acc-card {
                width: 420px; background: #080000; border: 1px solid #FF3B30;
                box-shadow: 0 0 50px rgba(255, 59, 48, 0.3), inset 0 0 20px rgba(255, 0, 0, 0.2);
                border-radius: 12px; overflow: hidden; transform: scale(0.9); transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
                display: flex; flex-direction: column;
            }
            #anson-custom-confirm.show .acc-card { transform: scale(1); }
            
            .acc-header {
                background: linear-gradient(90deg, #FF3B30, #8B0000); color: white; padding: 12px 20px;
                font-weight: 900; font-size: 14px; letter-spacing: 2px; display: flex; align-items: center; gap: 10px;
            }
            
            .acc-message {
                padding: 30px 25px; color: #FF8888; font-size: 13px; line-height: 1.8; text-align: center;
                font-family: var(--font-ui, system-ui, sans-serif); text-shadow: 0 2px 4px rgba(0,0,0,0.5);
            }
            
            .acc-actions { display: flex; border-top: 1px solid rgba(255,59,48,0.3); }
            
            .acc-btn {
                flex: 1; padding: 14px; border: none; font-weight: 900; cursor: pointer;
                transition: all 0.3s; font-size: 13px; letter-spacing: 2px; font-family: 'Courier New', Courier, monospace;
                display: flex; justify-content: center; align-items: center; outline: none; position: relative; overflow: hidden;
            }
            .acc-btn::after {
                content: ''; position: absolute; top: 0; left: -150%; width: 150%; height: 100%;
                background: linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent);
                transform: skewX(-20deg); transition: 0s; pointer-events: none;
            }
            .acc-btn:hover::after { left: 150%; transition: left 0.6s ease-in-out; }
            
            /* 取消按钮：高级暗灰 -> 幽蓝渐变反馈 */
            .acc-btn-cancel {
                background: transparent; color: #888; border-right: 1px solid rgba(255,59,48,0.3);
            }
            .acc-btn-cancel:hover { 
                background: linear-gradient(135deg, rgba(0,198,255,0.15), rgba(0,114,255,0.3)); 
                color: #00C6FF; text-shadow: 0 0 10px rgba(0,198,255,0.8); box-shadow: inset 0 0 15px rgba(0,198,255,0.2); 
            }
            .acc-btn-cancel:active { transform: translateY(1px) scale(0.96); }
            
            /* 确认按钮：暗红 -> 警戒红渐变反馈 */
            .acc-btn-confirm {
                background: rgba(255,59,48,0.1); color: #FF3B30;
            }
            .acc-btn-confirm:hover { 
                background: linear-gradient(135deg, #FF3B30, #8B0000); 
                color: #FFF; box-shadow: inset 0 0 20px rgba(255,255,255,0.3); text-shadow: 0 0 10px rgba(255,255,255,0.9); filter: brightness(1.1); 
            }
            .acc-btn-confirm:active { transform: translateY(1px) scale(0.96); background: #8B0000; }
        `;
        document.head.appendChild(style);

        const modal = document.createElement('div');
        modal.id = 'anson-custom-confirm';
        modal.innerHTML = `
            <div class="acc-card">
                <div class="acc-header">⚠️ ANSON AI · OBLITERATION PROTOCOL</div>
                <div class="acc-message" id="acc-msg-text">确定要执行此操作吗？</div>
                <div class="acc-actions">
                    <button class="acc-btn acc-btn-cancel" id="acc-btn-no">ABORT (取消)</button>
                    <button class="acc-btn acc-btn-confirm" id="acc-btn-yes">DELETE (删除)</button>
                </div>
            </div>
        `;
        document.body.appendChild(modal);

        window.ansonConfirm = function(msg) {
            return new Promise((resolve) => {
                const confirmModal = document.getElementById('anson-custom-confirm');
                const msgEl = document.getElementById('acc-msg-text');
                const btnYes = document.getElementById('acc-btn-yes');
                const btnNo = document.getElementById('acc-btn-no');

                msgEl.innerHTML = msg;
                confirmModal.style.display = 'flex';
                
                requestAnimationFrame(() => { confirmModal.classList.add('show'); });

                const handleEsc = (e) => {
                    if (e.key === 'Escape') {
                        e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
                        cleanup(); resolve(false);
                    }
                };
                
                document.addEventListener('keydown', handleEsc, { capture: true });

                const cleanup = () => {
                    confirmModal.classList.remove('show');
                    setTimeout(() => confirmModal.style.display = 'none', 300);
                    btnYes.onclick = null; btnNo.onclick = null;
                    document.removeEventListener('keydown', handleEsc, { capture: true });
                };

                btnYes.onclick = () => { cleanup(); resolve(true); };
                btnNo.onclick = () => { cleanup(); resolve(false); };
            });
        };
    }

    // 🌟 [重构核心] 全息字体记忆引擎 (字库对接+所见即所得版)
    initFontEngine() {
        const selectorContainer = document.getElementById('cyber-font-selector');
        if (!selectorContainer) return;

        const btn = selectorContainer.querySelector('.neon-dropdown-btn');
        const currentTextEl = document.getElementById('cyber-font-current-text');

        // 🚨 1. 引入外置全息字体矩阵库 (ZiTiKu)
        let fontLibrary = [];
        try {
            fontLibrary = require('./font-library-ZiTiKu.js');
        } catch(e) {
            console.error("字体矩阵库加载失败，启动降维备用阵列", e);
            fontLibrary = [ { name: '黑体 (默认)', value: "'Microsoft YaHei', sans-serif" } ];
        }

        // 🚨 2. 动态创造脱壳全局菜单
        let globalDropdown = document.getElementById('global-font-dropdown-panel');
        if (!globalDropdown) {
            globalDropdown = document.createElement('div');
            globalDropdown.id = 'global-font-dropdown-panel';
            globalDropdown.className = 'global-font-dropdown';
            
            // 循环遍历字典，动态生成弹药 (注入 style 实现所见即所得)
            let optionsHTML = '';
            fontLibrary.forEach(font => {
                optionsHTML += `<div class="font-opt" data-font="${font.value}" style="font-family: ${font.value};">${font.name}</div>`;
            });
            globalDropdown.innerHTML = optionsHTML;
            document.body.appendChild(globalDropdown);
        }

        const fontOptions = globalDropdown.querySelectorAll('.font-opt');

        // 3. 深度绑定与物理重绘逻辑
        const applyFont = (fontValue, fontName, saveToLocal = true) => {
            document.documentElement.style.setProperty('--font-editor', fontValue);
            if (currentTextEl) currentTextEl.innerText = fontName;
            
            fontOptions.forEach(opt => {
                if(opt.getAttribute('data-font') === fontValue) opt.classList.add('active');
                else opt.classList.remove('active');
            });

            if (saveToLocal) {
                localStorage.setItem('anson_editor_font', fontValue);
                localStorage.setItem('anson_editor_font_name', fontName);
            }
            
            // 🚨 极其关键的 DOM 重绘震荡：强迫浏览器更新正文字体
            const editor = document.getElementById('editor');
            if (editor) {
                editor.style.transform = 'scale(0.999)'; // 瞬间缩放制造重绘
                setTimeout(() => {
                    editor.style.transform = 'none'; // 50ms后恢复
                }, 50);
            }
        };

        // 读取存档
        const savedFont = localStorage.getItem('anson_editor_font');
        if (savedFont) {
            const savedName = localStorage.getItem('anson_editor_font_name') || '黑体 (现代)';
            applyFont(savedFont, savedName, false);
        }

        // 3. 悬浮雷达定位系统
        let hideTimer = null;
        
        const showDropdown = () => {
            clearTimeout(hideTimer);
            const rect = btn.getBoundingClientRect();
            // 严丝合缝贴在按钮正下方，不留任何空隙 (配合Uiverse圆角设计)
            globalDropdown.style.top = (rect.bottom - 2) + 'px'; 
            globalDropdown.style.left = rect.left + 'px';
            globalDropdown.classList.add('show');
            selectorContainer.classList.add('active');
        };

        const hideDropdown = () => {
            hideTimer = setTimeout(() => {
                globalDropdown.classList.remove('show');
                selectorContainer.classList.remove('active');
            }, 150); // 留出 150ms 缓冲，让鼠标能滑进去
        };

        selectorContainer.addEventListener('mouseenter', showDropdown);
        selectorContainer.addEventListener('mouseleave', hideDropdown);
        globalDropdown.addEventListener('mouseenter', () => clearTimeout(hideTimer));
        globalDropdown.addEventListener('mouseleave', hideDropdown);

        // 4. 监听选项点击并写入因果律
        fontOptions.forEach(opt => {
            opt.addEventListener('click', (e) => {
                e.stopPropagation(); 
                const newFont = opt.getAttribute('data-font');
                const newName = opt.innerText;
                applyFont(newFont, newName, true);
                
                globalDropdown.classList.remove('show');
                selectorContainer.classList.remove('active');
                
                if (window.showIOSNotify) window.showIOSNotify(`✨ 字体已切换至 [${newName}]`);
            });
        });
    }

    initTooltipSystem() {
        const tooltip = document.getElementById('global-tooltip');
        if (!tooltip) return;

        document.body.addEventListener('mousemove', (e) => {
            const target = e.target.closest('[data-tooltip]');
            if (target) {
                const text = target.getAttribute('data-tooltip');
                tooltip.innerText = text;
                tooltip.classList.add('visible');
                
                let top = e.clientY + 15;
                let left = e.clientX + 10;
                
                if (left + tooltip.offsetWidth > window.innerWidth) left = e.clientX - tooltip.offsetWidth - 10;
                if (top + tooltip.offsetHeight > window.innerHeight) top = e.clientY - tooltip.offsetHeight - 10;

                tooltip.style.top = top + 'px';
                tooltip.style.left = left + 'px';
            } else {
                tooltip.classList.remove('visible');
            }
        });
    }
}

module.exports = new UIManager();