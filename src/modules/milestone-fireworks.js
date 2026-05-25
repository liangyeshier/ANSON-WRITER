// src/modules/milestone-fireworks.js
// [Strategic Phase B - 4] 字数里程碑与物理烟花引擎 (Milestone Celebration)
// 独立运作。修复了 Electron 原生 prompt 拦截问题，升级为高定版 MacOS 风格毛玻璃弹窗。

class MilestoneFireworks {
    constructor() {
        this.targetWords = 0;
        this.hasCelebrated = false;
        this.observer = null;
    }

    init() {
        this.injectStyles();
        this.injectModal(); // 注入高定弹窗
        this.injectUI();
        this.bindObserver();
        console.log("MilestoneFireworks: 🎉 里程碑烟花引擎已挂载 (高定 UI 修复版)");
    }

    // 1. 动态注入按钮样式
    injectStyles() {
        if (document.getElementById('milestone-css')) return;
        const style = document.createElement('style');
        style.id = 'milestone-css';
        style.innerHTML = `
            .milestone-btn {
                display: flex;
                align-items: center;
                gap: 5px;
                padding: 4px 10px;
                border-radius: 12px;
                background: rgba(255, 46, 99, 0.1);
                border: 1px solid rgba(255, 46, 99, 0.3);
                color: #FF2E63;
                font-size: 11px;
                font-weight: bold;
                cursor: pointer;
                transition: all 0.2s ease;
                margin-left: auto; 
                margin-right: 10px;
            }
            .milestone-btn:hover {
                background: rgba(255, 46, 99, 0.2);
                transform: translateY(-1px);
                box-shadow: 0 4px 10px rgba(255, 46, 99, 0.2);
            }
            .milestone-btn.completed {
                background: rgba(52, 199, 89, 0.15);
                border-color: rgba(52, 199, 89, 0.4);
                color: #34C759;
            }
        `;
        document.head.appendChild(style);
    }

    // 2. 注入高定版毛玻璃弹窗 (复用 export 窗口的顶级 CSS)
    injectModal() {
        if (document.getElementById('milestone-modal')) return;
        
        const modalHTML = `
            <div id="milestone-modal" class="modal-overlay" style="display: none; z-index: 100000;">
                <div class="macos-modal" style="max-width: 380px;">
                    <div class="macos-modal-header">
                        <span class="header-icon">🎯</span>
                        <span>设定爆更目标</span>
                    </div>
                    
                    <div class="macos-input-group">
                        <span class="macos-label">Target Words (今日字数目标)</span>
                        <input type="number" id="milestone-input-val" class="macos-input" placeholder="例如: 6000" style="font-family: monospace; font-size: 16px; font-weight: bold; color: var(--accent);">
                    </div>

                    <div class="macos-modal-footer" style="margin-top: 25px;">
                        <button class="macos-btn secondary" id="btn-cancel-milestone">取消 (ESC)</button>
                        <button class="macos-btn primary" id="btn-confirm-milestone">
                            <span>锁定目标</span>
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" style="margin-left:4px;"><polyline points="9 18 15 12 9 6"/></svg>
                        </button>
                    </div>
                </div>
            </div>
        `;
        document.body.insertAdjacentHTML('beforeend', modalHTML);

        // 绑定弹窗事件
        document.getElementById('btn-cancel-milestone').onclick = () => this.closeModal();
        document.getElementById('btn-confirm-milestone').onclick = () => this.confirmMilestone();

        // 支持回车和 ESC 快捷键
        document.getElementById('milestone-input-val').addEventListener('keydown', (e) => {
            if (e.key === 'Enter') this.confirmMilestone();
            if (e.key === 'Escape') this.closeModal();
        });
    }

    openModal() {
        const modal = document.getElementById('milestone-modal');
        const input = document.getElementById('milestone-input-val');
        if (modal && input) {
            input.value = this.targetWords || 3000;
            modal.style.display = 'flex';
            setTimeout(() => input.focus(), 100); // 延迟聚焦以确保动画顺滑
        }
    }

    closeModal() {
        const modal = document.getElementById('milestone-modal');
        if (modal) modal.style.display = 'none';
    }

    confirmMilestone() {
        const input = document.getElementById('milestone-input-val');
        if (input) {
            const val = parseInt(input.value);
            if (!isNaN(val) && val > 0) {
                this.targetWords = val;
                this.hasCelebrated = false;
                
                // 更新 UI
                const valDisplay = document.getElementById('milestone-val');
                if (valDisplay) valDisplay.innerText = val;
                
                const btn = document.getElementById('btn-milestone');
                if (btn) btn.classList.remove('completed');
                
                if (window.showIOSNotify) window.showIOSNotify(`🎯 目标已锁定：${val} 字。祝您武运昌隆！`);
                this.closeModal();
            } else {
                if (window.showIOSNotify) window.showIOSNotify("⚠️ 请输入有效的字数");
            }
        }
    }

    // 3. 动态向编辑器工具栏注入触发按钮
    injectUI() {
        const timer = setInterval(() => {
            const metricWords = document.getElementById('metric-words');
            if (metricWords) {
                clearInterval(timer);
                if (document.getElementById('btn-milestone')) return;

                const btn = document.createElement('div');
                btn.id = 'btn-milestone';
                btn.className = 'milestone-btn';
                btn.title = '点击设定今日码字目标';
                btn.innerHTML = `🎯 目标: <span id="milestone-val">未设</span>`;

                // 点击时呼出高定弹窗
                btn.onclick = () => this.openModal();

                metricWords.parentNode.insertBefore(btn, metricWords);
                metricWords.style.marginLeft = '0'; 
            }
        }, 500);
    }

    // 4. 监听字数变化的核心哨兵
    bindObserver() {
        const timer = setInterval(() => {
            const metricWords = document.getElementById('metric-words');
            if (metricWords) {
                clearInterval(timer);
                this.observer = new MutationObserver(() => {
                    if (this.targetWords <= 0 || this.hasCelebrated) return;
                    const text = metricWords.innerText;
                    const currentWords = parseInt(text.replace(/[^0-9]/g, ''));
                    if (!isNaN(currentWords) && currentWords >= this.targetWords) {
                        this.triggerCelebration();
                    }
                });
                this.observer.observe(metricWords, { childList: true, characterData: true, subtree: true });
            }
        }, 500);
    }

    // 5. [物理引擎] 生成绚丽的赛博纸屑烟花
    triggerCelebration() {
        this.hasCelebrated = true;
        const btn = document.getElementById('btn-milestone');
        if (btn) btn.classList.add('completed');
        
        if (window.showIOSNotify) window.showIOSNotify("🎉 目标达成！恭喜您完成今日的宏大叙事！");

        const canvas = document.createElement('canvas');
        Object.assign(canvas.style, {
            position: 'fixed', top: '0', left: '0',
            width: '100vw', height: '100vh',
            pointerEvents: 'none', zIndex: '9999999'
        });
        document.body.appendChild(canvas);

        const ctx = canvas.getContext('2d');
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;

        const particles = [];
        const colors = ['#FF2E63', '#08D9D6', '#FFD700', '#AF52DE', '#34C759', '#007AFF', '#ffffff'];
        
        for (let i = 0; i < 150; i++) {
            particles.push({
                x: canvas.width / 2, 
                y: canvas.height + 20,
                vx: (Math.random() - 0.5) * 35, 
                vy: (Math.random() * -25) - 15, 
                size: Math.random() * 8 + 6,    
                color: colors[Math.floor(Math.random() * colors.length)],
                rot: Math.random() * 360,       
                rotSpeed: (Math.random() - 0.5) * 15 
            });
        }

        let animationFrame;
        const animate = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            let active = false;

            particles.forEach(p => {
                p.x += p.vx; p.y += p.vy;
                p.vy += 0.6; p.vx *= 0.98; p.rot += p.rotSpeed;
                if (p.y < canvas.height + 50) active = true; 

                ctx.save();
                ctx.translate(p.x, p.y);
                ctx.rotate(p.rot * Math.PI / 180);
                ctx.fillStyle = p.color;
                ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
                ctx.restore();
            });

            if (active) {
                animationFrame = requestAnimationFrame(animate);
            } else {
                canvas.remove();
            }
        };

        animate();
    }
}

module.exports = new MilestoneFireworks();