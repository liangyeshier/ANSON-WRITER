// src/modules/inline-diff.js
// [Strategic Phase D - 3] 幽灵对比审核引擎 (Inline Diff Review) - 高定美学版
// 职责：在正文中原生渲染行内对比差异，提供就地采纳/拒绝功能。

class InlineDiff {
    init() {
        this.injectStyles();
        window.inlineDiffAction = (action, id) => {
            if (action === 'accept') this.accept(id);
            if (action === 'reject') this.reject(id);
        };
        console.log("InlineDiff: ⚖️ 幽灵对比引擎已挂载 (高定美学版)");
    }

    injectStyles() {
        if (document.getElementById('inline-diff-css')) return;
        const style = document.createElement('style');
        style.id = 'inline-diff-css';
        style.innerHTML = `
            /* 幽灵容器：移除底部虚线，让对比自然融入文本流 */
            .ghost-container {
                position: relative;
                display: inline;
                line-height: 1.8;
                user-select: none;
                margin: 0 2px; /* 微妙的左右间距 */
            }

            /* 🔴 原文（旧）：优雅的消逝感 */
            .ghost-old {
                color: var(--text-tertiary, #999); /* 使用更淡的文字颜色 */
                text-decoration: none; /* 移除默认删除线 */
                background-image: linear-gradient(to right, #ff4d4f 0%, #ff4d4f 100%);
                background-position: 0 50%;
                background-size: 100% 1.5px; /* 极细的红色删除线 */
                background-repeat: no-repeat;
                opacity: 0.7;
                margin-right: 6px;
                font-size: 0.95em;
                transition:all 0.3s;
            }

            /* 🟢 新文（新）：充满活力的生长感 */
            .ghost-new {
                color: #34C759; /* 鲜明的绿色文字 */
                font-weight: 600;
                /* 移除大背景色块，改为底部发光波浪线 */
                background: none;
                border-bottom: 2px solid rgba(52, 199, 89, 0.6);
                padding-bottom: 1px;
                /* 添加微妙的呼吸发光效果 */
                text-shadow: 0 0 8px rgba(52, 199, 89, 0.4);
                animation: ghost-pulse 2s infinite ease-in-out;
            }

            @keyframes ghost-pulse {
                0% { border-bottom-color: rgba(52, 199, 89, 0.4); text-shadow: 0 0 5px rgba(52, 199, 89, 0.2); }
                50% { border-bottom-color: rgba(52, 199, 89, 0.8); text-shadow: 0 0 12px rgba(52, 199, 89, 0.6); }
                100% { border-bottom-color: rgba(52, 199, 89, 0.4); text-shadow: 0 0 5px rgba(52, 199, 89, 0.2); }
            }

            /* 🎮 悬浮操作台：重构为精致的胶囊工具条 */
            .ghost-actions {
                position: absolute;
                /* 智能定位：显示在文字上方，避免遮挡下方内容 */
                bottom: 100%; 
                left: 50%;
                transform: translateX(-50%) translateY(-8px);
                display: flex;
                gap: 1px; /* 按钮紧密排列 */
                background: rgba(30, 30, 30, 0.9); /* 深色毛玻璃基底 */
                backdrop-filter: blur(10px);
                border: 1px solid rgba(255, 255, 255, 0.1);
                padding: 3px;
                border-radius: 20px; /* 胶囊形状 */
                box-shadow: 0 4px 15px rgba(0,0,0,0.3);
                z-index: 999999;
                opacity: 0; /* 初始隐藏，通过JS显示 */
                pointer-events: none; /* 初始不响应鼠标 */
                transition: all 0.2s cubic-bezier(0.34, 1.56, 0.64, 1);
            }

            /* 当操作台显示时 */
            .ghost-container:hover .ghost-actions,
            .ghost-actions.show {
                opacity: 1;
                transform: translateX(-50%) translateY(-12px); /* 上浮动画 */
                pointer-events: auto;
            }

            .ghost-btn {
                border: none;
                padding: 6px 14px;
                border-radius: 16px;
                cursor: pointer;
                font-size: 12px;
                font-weight: 700;
                display: flex;
                align-items: center;
                gap: 4px;
                transition: all 0.2s;
                background: transparent; /* 默认透明 */
            }
            
            /* 采纳按钮 */
            .ghost-btn.accept { color: #34C759; }
            .ghost-btn.accept:hover { background: rgba(52, 199, 89, 0.15); }
            
            /* 放弃按钮 */
            .ghost-btn.reject { color: #ff4d4f; }
            .ghost-btn.reject:hover { background: rgba(255, 77, 79, 0.15); }

            /* 中间分割线 */
            .ghost-divider {
                width: 1px;
                background: rgba(255, 255, 255, 0.1);
                margin: 4px 0;
            }
        `;
        document.head.appendChild(style);
    }

    create(originalText) {
        const id = 'ghost-' + Date.now();
        // 更新 HTML 结构，加入分割线和图标
        const html = `<span class="ghost-container" id="${id}" contenteditable="false"><span class="ghost-old">${originalText}</span><span class="ghost-new" id="${id}-new">正在神经链接...</span><span class="ghost-actions" id="${id}-actions"><button class="ghost-btn accept" onclick="window.inlineDiffAction('accept', '${id}')"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg> 采纳</button><div class="ghost-divider"></div><button class="ghost-btn reject" onclick="window.inlineDiffAction('reject', '${id}')"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg> 放弃</button></span></span>\u200B`;
        document.execCommand('insertHTML', false, html);
        return id;
    }

    appendChunk(id, text) {
        const newEl = document.getElementById(`${id}-new`);
        if (newEl) newEl.innerText = text;
    }

    showActions(id) {
        const act = document.getElementById(`${id}-actions`);
        if (act) {
            act.style.display = 'flex';
            // 强制重绘以触发 transition
            act.offsetHeight; 
            act.classList.add('show');
        }
    }

    accept(id) {
        const container = document.getElementById(id);
        if (!container) return;
        const newText = document.getElementById(`${id}-new`).innerText;
        const temp = document.createElement('span');
        temp.innerHTML = newText.replace(/\n/g, '<br>');
        while(temp.firstChild) container.parentNode.insertBefore(temp.firstChild, container);
        container.remove();
        this.triggerAutoSave();
        if (window.showIOSNotify) window.showIOSNotify("✨ 已完美融合");
    }

    reject(id) {
        const container = document.getElementById(id);
        if (!container) return;
        const oldText = container.querySelector('.ghost-old').innerText;
        const temp = document.createElement('span');
        temp.innerHTML = oldText.replace(/\n/g, '<br>');
        while(temp.firstChild) container.parentNode.insertBefore(temp.firstChild, container);
        container.remove();
        this.triggerAutoSave();
        if (window.showIOSNotify) window.showIOSNotify("🗑️ 已回溯原文");
    }

    triggerAutoSave() {
        const editor = document.getElementById('editor');
        if (editor) editor.dispatchEvent(new Event('input', { bubbles: true }));
    }
}

module.exports = new InlineDiff();