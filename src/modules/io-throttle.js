// src/modules/io-throttle.js
// [Strategic Phase E - 3] 防抖增量存储引擎 (独立右下角悬浮提示版)
// 职责：拦截原生高频同步写入，并在正文右下角生成高定果冻质感的智能保存状态提示。

const dataManager = require('./data-manager');
const perfMatrix = require('./performance-matrix'); // 🌟 引入全域算力统战中枢

class IOThrottle {
    constructor() {
        this.saveTimer = null;
        this.pendingData = null;
        this.originalSave = null;
        this.originalSwitch = null;
        
        // UI 控制节点
        this.statusEl = null;
        this.hideTimer = null;
    }

    init() {
        if (!dataManager || typeof dataManager.saveCurrentChapter !== 'function') {
            setTimeout(() => this.init(), 500); 
            return;
        }

        this.injectStatusUI();
        this.hijackSave();
        this.bindSafetyNets();
        console.log("IOThrottle: 💾 防抖增量存储引擎已挂载 (独立悬浮状态版)");
    }

    // 1. [核心重构] 将提示舱嵌入底部工具栏最左侧，并赋予极客蓝晶材质
    injectStatusUI() {
        if (document.getElementById('anson-save-status')) return;
        
        const style = document.createElement('style');
        style.innerHTML = `
            #anson-save-status {
                background: rgba(10, 12, 15, 0.85);
                border: 1px solid rgba(0, 198, 255, 0.3);
                border-left: 3px solid #00C6FF; /* 极客蓝边 */
                color: #E0F7FA;
                padding: 4px 12px;
                border-radius: 6px;
                font-size: 11px;
                font-weight: bold;
                font-family: monospace; /* 强制采用等宽极客字体 */
                box-shadow: 0 2px 8px rgba(0, 198, 255, 0.2);
                opacity: 0;
                transform: translateX(-10px);
                transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
                pointer-events: none;
                display: flex;
                align-items: center;
                gap: 6px;
            }
            #anson-save-status.show {
                opacity: 1;
                transform: translateX(0);
            }
        `;
        document.head.appendChild(style);

        const statusEl = document.createElement('div');
        statusEl.id = 'anson-save-status';
        
        // 🌟 核心：将其精准投放到左下角的 bottom-bar-left 容器中
        const leftBar = document.querySelector('.bottom-bar-left');
        if (leftBar) {
            // 物理隐藏原生的占位符文本
            const oldStatus = document.getElementById('save-status');
            if (oldStatus) oldStatus.style.display = 'none';
            leftBar.prepend(statusEl); 
        } else {
            document.body.appendChild(statusEl); 
        }
        
        this.statusEl = statusEl;
    }

    // 2. 状态舱智能调度中心
    showStatus(msg, autoHide = false) {
        if (!this.statusEl) return;
        
        this.statusEl.innerHTML = msg;
        this.statusEl.classList.add('show');
        
        // 如果有旧的隐藏倒计时，立刻打断
        if (this.hideTimer) clearTimeout(this.hideTimer);
        
        // 只有落盘成功时，才会触发自动渐隐
        if (autoHide) {
            this.hideTimer = setTimeout(() => {
                this.statusEl.classList.remove('show');
            }, 3000); // 3秒后优雅消失
        }
    }

    // 3. 拦截协议：重写底层保存逻辑
    hijackSave() {
        this.originalSave = dataManager.saveCurrentChapter.bind(dataManager);
        this.originalSwitch = dataManager.switchChapter.bind(dataManager);

        dataManager.saveCurrentChapter = (title, content, force = false) => {
            if (force) {
                this.flush();
                return this.originalSave(title, content);
            }

            this.pendingData = { title, content };
            
            // 触发【正在输入】UI (不自动隐藏，直到写入硬盘)
            this.showStatus('<span style="color:var(--accent, #00C6FF);">✍️ 正在输入...</span>', false);

            if (this.saveTimer) clearTimeout(this.saveTimer);

            // 🌟 算力中枢接管：动态获取防抖落盘延迟
            const throttleMs = perfMatrix.getIoThrottleMs();
            this.saveTimer = setTimeout(() => {
                this.flush();
            }, throttleMs); 

            return false; 
        };

        dataManager.switchChapter = (id) => {
            this.flush(); 
            this.originalSwitch(id);
        };
    }

    // 4. 执行写入
    flush() {
        if (this.pendingData) {
            this.originalSave(this.pendingData.title, this.pendingData.content);
            
            // 触发【安全落盘】UI，并设置 3 秒后自动渐隐消失
            const time = new Date().toLocaleTimeString('zh-CN', { hour12: false });
            this.showStatus(`<span style="color:#10B981;">✅ 已安全落盘 ${time}</span>`, true);
            
            this.pendingData = null;
        }
        if (this.saveTimer) {
            clearTimeout(this.saveTimer);
            this.saveTimer = null;
        }
    }

    // 5. 终极安全网
    bindSafetyNets() {
        window.addEventListener('beforeunload', () => {
            this.flush();
        });
        
        document.addEventListener('keydown', (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
                e.preventDefault();
                this.flush();
                
                // 拦截系统原生弹窗，改为悬浮舱提示
                const time = new Date().toLocaleTimeString('zh-CN', { hour12: false });
                this.showStatus(`<span style="color:#10B981;">💾 手动保存成功 ${time}</span>`, true);
            }
        });
    }
}

module.exports = new IOThrottle();