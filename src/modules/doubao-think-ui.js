// src/modules/doubao-think-ui.js
// [ANSON AI] 专属视觉模块：Doubao 逻辑引擎读条舱

class DoubaoThinkUI {
    init() {
        if (document.getElementById('db-think-ui')) return;
        
        // 🌟 注入高定流光 CSS (蓝/红/暗金 三色混合)
        const style = document.createElement('style');
        style.innerHTML = `
            #db-think-ui {
                position: fixed !important; bottom: 120px !important; right: -400px !important; width: 340px !important;
                background: rgba(15, 18, 25, 0.95) !important; backdrop-filter: blur(25px) !important; -webkit-backdrop-filter: blur(25px) !important;
                border: 1px solid rgba(255,255,255,0.1) !important; 
                border-left: 4px solid transparent !important;
                border-image: linear-gradient(180deg, #00C6FF, #FF2E63, #FFD700) 1 100%;
                border-radius: 16px 0 0 16px; box-shadow: -10px 15px 40px rgba(0,0,0,0.8), inset 0 1px 1px rgba(255,255,255,0.1);
                padding: 20px; z-index: 100000; transition: right 0.5s cubic-bezier(0.34, 1.56, 0.64, 1);
                display: flex; flex-direction: column; gap: 12px; color: #fff; font-family: var(--font-ui, system-ui, sans-serif);
            }
            #db-think-ui.show { right: 20px !important; z-index: 2147483647 !important; }
            .db-think-title { font-size: 14px; font-weight: 900; letter-spacing: 1px; display: flex; align-items: center; gap: 8px; text-shadow: 0 0 8px rgba(255,255,255,0.3); }
            .db-spin-ring { 
                width: 16px; height: 16px; border-radius: 50%; 
                /* 🌟 高定星轨拖尾：从完全透明平滑起笔，无缝过渡到蓝、红，最后在头部爆发出耀眼的暗金 */
                background: conic-gradient(from 0deg, transparent 10%, #00C6FF 40%, #FF2E63 70%, #FFD700 100%);
                /* 🌟 物理级矢量雕刻：完美挖空中心，仅保留 1.5px 的极细发光轨，展现极致精密度 */
                -webkit-mask: radial-gradient(farthest-side, transparent calc(100% - 1.5px), #fff calc(100% - 1px));
                mask: radial-gradient(farthest-side, transparent calc(100% - 1.5px), #fff calc(100% - 1px));
                /* 🌟 稍微加快转速，配合拖尾产生视错觉 */
                animation: db-spin-smooth 0.8s linear infinite; 
                display: inline-block; 
                /* 🌟 弥散光晕，呼应进度条的霓虹质感 */
                filter: drop-shadow(0 0 4px rgba(255,46,99,0.6));
            }
            @keyframes db-spin-smooth { 
                0% { transform: rotate(0deg); } 
                100% { transform: rotate(360deg); } 
            }
            .db-think-msg { font-size: 12px; color: #aaa; margin-top: 4px; font-weight: bold; letter-spacing: 1px;}
            .db-bar-bg { width: 100%; height: 6px; background: rgba(255,255,255,0.1); border-radius: 3px; overflow: hidden; margin-top: 5px; box-shadow: inset 0 1px 3px rgba(0,0,0,0.5); }
            .db-bar-fill { height: 100%; width: 0%; background: linear-gradient(90deg, #00C6FF, #FF2E63, #FFD700); transition: width 0.15s linear; box-shadow: 0 0 10px rgba(255,46,99,0.8); }
            .db-pct { font-family: 'Arial Black', monospace; font-size: 24px; font-weight: 900; text-align: right; margin-top: -10px; background: linear-gradient(90deg, #00C6FF, #FF2E63, #FFD700); -webkit-background-clip: text; color: transparent; }
        `;
        document.head.appendChild(style);

        // 🌟 注入 DOM
        const ui = document.createElement('div');
        ui.id = 'db-think-ui';
        ui.innerHTML = `
            <div class="db-think-title"><div class="db-spin-ring"></div> DOUBAO · 深度逻辑推演中</div>
            <div class="db-think-msg" id="db-think-msg">正在加载思想钢印...</div>
            <div class="db-bar-bg"><div class="db-bar-fill" id="db-think-fill"></div></div>
            <div class="db-pct" id="db-think-pct">0.00%</div>
        `;
        document.body.appendChild(ui);

        this.bindEvents();
    }

    bindEvents() {
        window.addEventListener('doubao-think-start', (e) => this.start(e.detail?.cluster));
        window.addEventListener('doubao-think-end', () => this.stop());
    }

    start(cluster) {
        const ui = document.getElementById('db-think-ui');
        if(!ui) return;
        ui.classList.add('show');
        this.progress = 0.00;
        const pText = document.getElementById('db-think-pct');
        const pBar = document.getElementById('db-think-fill');
        const msg = document.getElementById('db-think-msg');
        
        clearInterval(this.timer);
        // 极客感文案切换阵列
        const msgs = ["正在构建微观动作死锁...", "正在校准战力逻辑闭环...", "正在推演命运因果律...", "即将生成纯净时空法则..."];
        
        this.timer = setInterval(() => {
            // 阻尼逼近算法：极速飙升，然后无限逼近 99.85%
            let inc = (99.99 - this.progress) * 0.035 + Math.random() * 0.5;
            this.progress += inc;
            if(this.progress >= 99.85) this.progress = 99.85;
            pText.innerText = this.progress.toFixed(2) + '%';
            pBar.style.width = this.progress + '%';
            
            if(this.progress > 80) msg.innerText = msgs[3];
            else if(this.progress > 50) msg.innerText = msgs[2];
            else if(this.progress > 25) msg.innerText = msgs[1];
            else msg.innerText = msgs[0];
        }, 120);
    }

    stop() {
        const ui = document.getElementById('db-think-ui');
        if(!ui) return;
        const pText = document.getElementById('db-think-pct');
        const pBar = document.getElementById('db-think-fill');
        const msg = document.getElementById('db-think-msg');

        clearInterval(this.timer);
        
        // 瞬间突破壁垒
        pText.innerText = '100.00%';
        pBar.style.width = '100%';
        msg.innerText = "逻辑推演完成，突破思想壁垒！";
        msg.style.color = "#34C759";

        setTimeout(() => {
            ui.classList.remove('show');
            setTimeout(() => { msg.style.color = "#aaa"; }, 500); // 恢复初始颜色
        }, 600);
    }
}

module.exports = new DoubaoThinkUI();