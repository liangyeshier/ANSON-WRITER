// src/modules/window-control.js
// [Phase 60 New] 内务部 - 窗口与界面控制模块
// 职责：管理窗口最小化/关闭、侧边栏切换、设置弹窗、快捷键等界面交互。

const { ipcRenderer } = require('electron');
const uiManager = require('./ui-manager');
const loreManager = require('./lore-manager');
const editorKit = require('./editor-kit');

class WindowControl {
    constructor() {
        console.log("WindowControl: 内务部已就绪");
    }

    init() {
        this.bindWindowButtons();
        this.bindSidebarTabs();
        this.bindSettings();
        this.bindShortcuts();
        /* === [AI-Beacon: Bind_Panel_Collapse] === */
        /* [Feature]: 创建左右侧边栏的折叠/展开事件监听 */
        /* =========================================== */
        this.bindThemeSelect();
        this.bindPanelCollapsers(); // 🌟 挂载新增的折叠神经中枢
    }

    // 1. 窗口控制 (最小化/最大化/关闭)
    bindWindowButtons() {
        const winMin = document.getElementById('win-min');
        if (winMin) winMin.onclick = () => ipcRenderer.send('app-minimize');
        
        // 🌟 新增：最大化与视口还原信号发送
        const winMax = document.getElementById('win-max');
        if (winMax) winMax.onclick = () => ipcRenderer.send('app-maximize');
        
        const winClose = document.getElementById('win-close');
        if (winClose) winClose.onclick = () => ipcRenderer.send('app-quit');
    }

    /* === [AI-Beacon: Panel_Collapse_Logic] === */
    /* [Feature]: 左右面板折叠与贪婪吸盘触发器 */
    /* [Context]: 绑定磁吸按钮与顶部工具栏按钮，通过 Toggle .collapsed 类名触发 core.css 中的 Flex 动画。 */
    /* =========================================== */
    // 🌟 [新增] 1.5 左右侧边栏推拉门 (果冻滑行触发器)
    bindPanelCollapsers() {
        const leftDrawer = document.getElementById('left-drawer');
        const rightDrawer = document.getElementById('right-drawer');

        // 左侧控制组
        const btnSnapLeft = document.getElementById('btn-snap-left');
        const btnToggleOutline = document.getElementById('btn-toggle-outline'); // 兼容你提到的推演按钮
        
        const toggleLeft = () => {
            if (leftDrawer) {
                leftDrawer.classList.toggle('collapsed');
                if (btnSnapLeft) btnSnapLeft.classList.toggle('snapped');
                if (btnToggleOutline) btnToggleOutline.classList.toggle('active');
            }
        };

        if (btnSnapLeft) btnSnapLeft.onclick = toggleLeft;
        if (btnToggleOutline) btnToggleOutline.onclick = toggleLeft;

        // 右侧控制组
        const btnSnapRight = document.getElementById('btn-snap-right');
        const btnToggleRightDrawer = document.getElementById('btn-toggle-right-drawer');

        const toggleRight = () => {
            if (rightDrawer) {
                rightDrawer.classList.toggle('collapsed');
                if (btnSnapRight) btnSnapRight.classList.toggle('snapped');
                if (btnToggleRightDrawer) {
                    // 按钮的高光反馈
                    btnToggleRightDrawer.style.boxShadow = rightDrawer.classList.contains('collapsed') ? 'none' : '0 4px 8px rgba(0,0,0,0.2), inset 0 1px 2px rgba(255,255,255,0.4)';
                }
            }
        };

        if (btnSnapRight) btnSnapRight.onclick = toggleRight;
        if (btnToggleRightDrawer) btnToggleRightDrawer.onclick = toggleRight;
    }

    // 2. 侧边栏 Tab 切换 (章节/角色)
    // 2. 侧边栏 Tab 切换 (章节/角色) 与 智能折叠展开
    bindSidebarTabs() {
        const toggleMode = (mode) => {
            const paneChapters = document.getElementById('pane-chapters');
            const paneRoles = document.getElementById('pane-roles');
            const tabChapters = document.getElementById('tab-chapters');
            const tabRoles = document.getElementById('tab-roles');
            const footerCh = document.getElementById('footer-mode-chapter');
            const footerRole = document.getElementById('footer-mode-role');
            const title = document.getElementById('left-drawer-title'); // 🌟 获取标题节点

            // === [恢复原有装甲：Spine_Smart_Toggle 智能折叠] ===
            const leftDrawer = document.getElementById('left-drawer');
            const btnSnapLeft = document.getElementById('btn-snap-left');
            const btnToggleOutline = document.getElementById('btn-toggle-outline');

            // 判断当前点击的按钮，是否已经是高亮激活状态
            const isClickingActive = (mode === 'chapter' && tabChapters.classList.contains('active')) || 
                                     (mode === 'role' && tabRoles.classList.contains('active'));
            
            if (leftDrawer) {
                const isCollapsed = leftDrawer.classList.contains('collapsed');
                
                if (isClickingActive) {
                    // 场景A：点击的是当前高亮的按钮 -> 负责收放面板
                    if (!isCollapsed) {
                        leftDrawer.classList.add('collapsed');
                        if (btnSnapLeft) btnSnapLeft.classList.add('snapped');
                        if (btnToggleOutline) btnToggleOutline.classList.remove('active');
                    } else {
                        leftDrawer.classList.remove('collapsed');
                        if (btnSnapLeft) btnSnapLeft.classList.remove('snapped');
                        if (btnToggleOutline) btnToggleOutline.classList.add('active');
                    }
                    return; // 阻断下方内容切换逻辑
                } else {
                    // 场景B：点击的是另一个未激活的按钮 -> 如果面板关着，强制展开
                    if (isCollapsed) {
                        leftDrawer.classList.remove('collapsed');
                        if (btnSnapLeft) btnSnapLeft.classList.remove('snapped');
                        if (btnToggleOutline) btnToggleOutline.classList.add('active');
                    }
                }
            }

            // === [核心业务：面板与标题切换] ===
            if (mode === 'chapter') {
                if(paneChapters) paneChapters.style.display = 'block';
                if(paneRoles) paneRoles.style.display = 'none';
                if(footerCh) footerCh.style.display = 'flex';
                if(footerRole) footerRole.style.display = 'none';
                if(tabChapters) tabChapters.classList.add('active');
                if(tabRoles) tabRoles.classList.remove('active');
                if(title) title.innerText = '章节档案库'; // 🌟 动态切回章节标题
            } else {
                if(paneChapters) paneChapters.style.display = 'none';
                if(paneRoles) paneRoles.style.display = 'block';
                if(footerCh) footerCh.style.display = 'none';
                if(footerRole) footerRole.style.display = 'flex';
                if(tabRoles) tabRoles.classList.add('active');
                if(tabChapters) tabChapters.classList.remove('active');
                if(title) title.innerText = '角色档案库'; // 🌟 动态切换角色标题
            }
        };

        const tabChapters = document.getElementById('tab-chapters');
        if (tabChapters) tabChapters.onclick = () => toggleMode('chapter');
        
        const tabRoles = document.getElementById('tab-roles');
        if (tabRoles) tabRoles.onclick = () => toggleMode('role');
    }

    // 3. 设置弹窗与大纲弹窗
    bindSettings() {
        // 设置
        const btnOpen = document.getElementById('btn-open-settings');
        const btnClose = document.getElementById('btn-close-settings');
        const modal = document.getElementById('settings-modal');
        
        if (btnOpen) btnOpen.onclick = () => modal.style.display = 'flex';
        if (btnClose) btnClose.onclick = () => modal.style.display = 'none';

        // 大纲 (Lore)
        const btnLoreOpen = document.getElementById('btn-open-lore');
        const btnLoreClose = document.getElementById('btn-close-lore');
        const loreModal = document.getElementById('lore-modal');
        
        if (btnLoreOpen) {
            btnLoreOpen.onclick = () => {
                loreModal.style.display = 'flex';
                // 更新大纲字数状态
                const dataManager = require('./data-manager'); // 动态引入避免循环依赖
                const len = dataManager.getLore().length;
                const statusText = document.getElementById('lore-status-text');
                if(statusText) statusText.innerText = len > 0 ? `当前已加载设定：${len} 字` : "暂无设定";
            };
        }
        if (btnLoreClose) btnLoreClose.onclick = () => loreModal.style.display = 'none';

        // 大纲侧边栏
        const btnDrawer = document.getElementById('btn-toggle-lore-drawer');
        if(btnDrawer) btnDrawer.onclick = () => loreManager.toggle();
    }

    // 4. 主题切换
    bindThemeSelect() {
        const themeSelect = document.getElementById('theme-select');
        if (themeSelect) {
            themeSelect.onchange = (e) => { 
                uiManager.setTheme(e.target.value); 
                if(window.showIOSNotify) window.showIOSNotify("主题已切换"); 
            };
        }
        
        // 重置数据按钮
        const btnReset = document.getElementById('btn-reset-data');
        const store = require('electron-store');
        const myStore = new store();
        if (btnReset) {
            btnReset.onclick = async () => { 
                // 组装带有血色高亮警示的高定提示语
                const msg = `⚠️ 确定要 <span style="color:#FF3B30; text-shadow:0 0 8px rgba(255,59,48,0.5);">重置所有数据</span> 吗？<br><span style="font-size:12px; color:#888; margin-top:8px; display:block; font-weight:normal;">此操作将清空本地所有记忆，且绝对无法恢复。</span>`;
                
                if (await window.ansonConfirm(msg)) { 
                    localStorage.clear(); myStore.clear(); location.reload(); 
                } 
            };
        }
    }

    // 5. 快捷键与物理操作法则
    bindShortcuts() {
        window.addEventListener('keydown', (e) => {
            // 🌟 【特权拦截雷达】S级专属魔法舱 (Ctrl+K)
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
                // 判断当前身份是否具备 S 级特权 (或者本地管理员)
                if (document.body.classList.contains('tier-not-s') && !document.body.classList.contains('tier-creator')) {
                    e.preventDefault(); 
                    e.stopPropagation(); 
                    // 召唤幽蓝权限锁
                    if (typeof showPowerLockAlert === 'function') {
                        showPowerLockAlert("⚠️ 算力枷锁未解除：\n【悬浮魔法舱】为 S 级专属高阶引擎。\n请联系 Local User 本地开启【S级】以解除封印。");
                    } else if (window.showIOSNotify) {
                        window.showIOSNotify("⚠️ 本地开源版已移除此功能：此为 S 级专属核心功能");
                    }
                    return; // 强行斩断事件，阻止魔法舱弹出
                }
                // 如果权限足够，直接放行，让深层脚本接管弹窗
            }

            // 🌟 【原生物理法则归还系统】放行快捷键，彻底根除双重粘贴与失效死锁
            if (e.ctrlKey || e.metaKey) {
                const key = e.key.toLowerCase();
                if (['c', 'v', 'x', 'z', 'a'].includes(key)) {
                    const activeEl = document.activeElement;
                    const isNativeInput = activeEl && (activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA');
                    
                    if (isNativeInput) return; // 纯原生输入框，不干预
                    
                    // 🌟 核心破局：绝对不使用 e.preventDefault()！
                    // 对复制(c)和粘贴(v)，我们直接放行，让浏览器原生的 Clipboard API 去触发！
                    // 这将完美激活你在 editor-kit 中写的无格式纯净粘贴过滤算法！
                    if (key === 'c' || key === 'v') return; 
                    
                    // 对于剪切、撤销、全选，保留安全兜底
                    if (key === 'x') document.execCommand('cut');
                    if (key === 'z') document.execCommand('undo');
                    if (key === 'a') document.execCommand('selectAll');
                }
            }

            // Ctrl+S 保存
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { 
                e.preventDefault(); 
                document.dispatchEvent(new Event('trigger-save-now'));
                return;
            }
            
            // Ctrl+F 查找
            if((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'f') { 
                e.preventDefault(); 
                editorKit.toggleFindBar(true); 
                return;
            }

            // ESC 关闭所有
            if (e.key === 'Escape') {
                document.querySelectorAll('.modal-overlay').forEach(el => el.style.display = 'none');
                editorKit.toggleFindBar(false);
                if(loreManager.isVisible) loreManager.toggle();
                const matrixPopover = document.getElementById('world-matrix-popover');
                if(matrixPopover) matrixPopover.style.display = 'none';
            }
        }, true); // 🌟 核心防御：设置为捕获阶段 (true)，确保最先执行，绝对压制所有下层组件的干扰！
    }
}

module.exports = new WindowControl();