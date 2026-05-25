// src/modules/compliance-checker.js
// [Phase 119] 词法净化器 - 扫描与预警引擎 (外挂模块)

const dictionary = require('./sensitive-words');

class ComplianceChecker {
    constructor() {
        this.isScanning = false;
    }

    init() {
        this.injectStyles();
        this.injectButton();
        this.injectModal();
        console.log("ComplianceChecker: 🛡️ 词法净化器已挂载");
    }

  // 1. 注入专属样式 (适配底部工具栏UI)
    injectStyles() {
        if (document.getElementById('compliance-css')) return;
        const style = document.createElement('style');
        style.id = 'compliance-css';
        style.innerHTML = `
            /* 底部工具栏【合规】按钮的悬停质感 (警示红) */
            .bottom-tool-btn.btn-compliance:hover {
                background: rgba(255, 59, 48, 0.15) !important;
                border-color: rgba(255, 59, 48, 0.4) !important;
                color: #FF3B30 !important;
                box-shadow: inset 0 0 8px rgba(255, 59, 48, 0.2) !important;
            }

            /* ... (保留原本弹窗的样式) ... */
            #compliance-modal .modal-card { width: 500px; border: 1px solid #FF3B30; box-shadow: 0 20px 60px rgba(255, 59, 48, 0.2); }
            #compliance-modal .modal-header { background: linear-gradient(135deg, #FF3B30 0%, #C02C23 100%); color: white; }
            #compliance-modal .win-btn { color: white; }
            .violation-item { background: var(--bg-app); border-left: 4px solid #FF3B30; padding: 12px 15px; border-radius: 6px; margin-bottom: 12px; font-size: 13px; box-shadow: 0 2px 5px rgba(0,0,0,0.05); }
            .violation-meta { display: flex; justify-content: space-between; margin-bottom: 6px; }
            .violation-word { font-weight: 800; color: #FF3B30; font-size: 14px; }
            .violation-cat { font-size: 11px; color: var(--text-sec); background: var(--hover-bg); padding: 2px 6px; border-radius: 4px; }
            .violation-context { color: var(--text-primary); line-height: 1.6; }
            .violation-context mark { background: rgba(255, 59, 48, 0.2); color: #FF3B30; font-weight: bold; border-radius: 2px; padding: 0 2px; }
        `;
        document.head.appendChild(style);
    }

    // 2. 将按钮注入到编辑器底部容器
    injectButton() {
        setTimeout(() => {
            const container = document.getElementById('bottom-tools-container'); 
            if (!container) return;
            if (document.getElementById('btn-compliance')) return;

            const btn = document.createElement('button');
            btn.id = 'btn-compliance';
            // 🌟 统一使用 bottom-tool-btn 类名
            btn.className = 'bottom-tool-btn btn-compliance';
            btn.innerHTML = '合规'; // 🗑️ 移除 Emoji
            btn.title = "扫描敏感词与违规内容";
            
            btn.onclick = () => this.runScan();

            container.appendChild(btn);
        }, 1000);
    }

    // 3. 注入结果弹窗
    injectModal() {
        if (document.getElementById('compliance-modal')) return;

        const modal = document.createElement('div');
        modal.id = 'compliance-modal';
        modal.className = 'modal-overlay';
        modal.innerHTML = `
            <div class="modal-card">
                <div class="modal-header">
                    <span style="font-weight:800; font-size:16px;">🚨 词法净化报告</span>
                    <span id="btn-close-compliance" class="win-btn" style="width:24px; height:24px;">×</span>
                </div>
                <div class="modal-body" id="compliance-results">
                    </div>
                <div class="modal-footer" style="justify-content: space-between; align-items: center;">
                    <span style="font-size:12px; color:var(--text-sec);">请根据上述上下文在左侧正文中手动修改。</span>
                    <button class="jelly-btn" id="btn-compliance-ok" style="width:100px; background:#FF3B30;">我知道了</button>
                </div>
            </div>
        `;
        document.body.appendChild(modal);

        document.getElementById('btn-close-compliance').onclick = () => modal.style.display = 'none';
        document.getElementById('btn-compliance-ok').onclick = () => modal.style.display = 'none';
    }

    // 4. 核心扫描算法
    runScan() {
        if (this.isScanning) return;
        
        const editor = document.getElementById('editor');
        if (!editor) return;

        // 获取纯文本进行比对，不破坏 HTML 格式
        const text = editor.innerText || "";
        if (text.trim().length === 0) {
            if (window.showIOSNotify) window.showIOSNotify("正文为空，无需扫描");
            return;
        }

        this.isScanning = true;
        if (window.showIOSNotify) window.showIOSNotify("🛡️ 正在进行合规穿透扫描...");

        let results = [];

        // 遍历字典
        dictionary.forEach(group => {
            group.words.forEach(word => {
                // 如果正文中包含该敏感词
                if (text.includes(word)) {
                    // 找出所有出现的位置，并提取上下文
                    let startIndex = 0;
                    let index;
                    while ((index = text.indexOf(word, startIndex)) > -1) {
                        // 提取前后各 25 个字符作为上下文
                        const preContext = text.substring(Math.max(0, index - 25), index);
                        const postContext = text.substring(index + word.length, Math.min(text.length, index + word.length + 25));
                        
                        results.push({
                            category: group.category,
                            word: word,
                            context: `...${preContext}<mark>${word}</mark>${postContext}...`
                        });
                        
                        startIndex = index + word.length;
                    }
                }
            });
        });

        this.isScanning = false;
        this.renderReport(results);
    }

    // 5. 渲染报告
    renderReport(results) {
        const modal = document.getElementById('compliance-modal');
        const box = document.getElementById('compliance-results');
        if (!modal || !box) return;

        if (results.length === 0) {
            if (window.showIOSNotify) window.showIOSNotify("✅ 扫描通过！未发现违禁词汇。");
            return;
        }

        // 发现违禁词，打开弹窗
        box.innerHTML = `<div style="margin-bottom: 15px; font-weight: bold; color: var(--text-primary);">共发现 <span style="color:#FF3B30;">${results.length}</span> 处潜在违规风险：</div>`;
        
        results.forEach(res => {
            const div = document.createElement('div');
            div.className = 'violation-item';
            div.innerHTML = `
                <div class="violation-meta">
                    <span class="violation-word">"${res.word}"</span>
                    <span class="violation-cat">${res.category}</span>
                </div>
                <div class="violation-context">${res.context}</div>
            `;
            box.appendChild(div);
        });

        modal.style.display = 'flex';
    }
}

module.exports = new ComplianceChecker();