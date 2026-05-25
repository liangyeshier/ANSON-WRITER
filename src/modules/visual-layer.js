// src/modules/visual-layer.js
// [Phase 999 Ultimate Absolute] 视觉指挥官 - 终极强制显影协议
// 核心：Z轴核打击、延迟自启防塌陷、赛博全息蓝高反差光斑

class VisualLayer {
    constructor() {
        this.particles = [];
        this.clouds = [];
        this.shootingStars = [];
        this.notifyTimer = null;
        this.canvas = null;
        this.ctx = null;
        this.animationFrameId = null;
        this.isBooted = false;
    }

    init() {
        this.boot();
    }

    boot() {
        if (this.isBooted) return;
        this.isBooted = true;
        console.log('VisualLayer: 终极物理强制显影协议启动...');
        
        // 🌟 1. 灵动岛通知是全域必需品，无论在哪都优先强行挂载
        this.ensureIsland();       

        // 🚨 2. 视觉穿透防御：延迟点火并探测环境
        setTimeout(() => {
            // 物理侦测：当前页面是否存在主编辑器区域？
            const isWritingEditor = document.getElementById('editor') !== null;
            
            if (!isWritingEditor) {
                // 不在主编辑器（如进入页、大厅），火力全开渲染星空！
                this.initParticles();
            } else {
                // 🛡️ 在主编辑器中，绝对冻结粒子引擎，保持打字区纯洁无暇！
                console.log('VisualLayer: 🛡️ 侦测到主编辑器环境，已强制冻结粒子引擎');
            }
        }, 100);
    }

    initParticles() {
        // 1. 暴力摧毁所有旧画板，绝不留情
        document.querySelectorAll('canvas#particle-canvas').forEach(el => el.remove());

        // 2. 强行在 body 顶层创建新画板
        this.canvas = document.createElement('canvas');
        this.canvas.id = 'particle-canvas';
        document.body.appendChild(this.canvas);

        // 3. 🚨 核心突变 2：绝对霸道的 CSS，z-index: 9999 压在整个应用的最上层！
        this.canvas.style.cssText = `
            position: fixed !important;
            top: 0 !important;
            left: 0 !important;
            width: 100vw !important;
            height: 100vh !important;
            z-index: 9999 !important; 
            pointer-events: none !important;
            display: block !important;
            opacity: 1 !important;
            background: transparent !important;
        `;

        this.ctx = this.canvas.getContext('2d');

        const resize = () => {
            this.canvas.width = window.innerWidth;
            this.canvas.height = window.innerHeight;
        };
        window.addEventListener('resize', resize);
        resize(); 
        
        // 4. 生成极高能微尘 (超大尺寸，确保肉眼可见)
        this.particles = [];
        for(let i=0; i<150; i++) {
            this.particles.push({
                x: Math.random() * this.canvas.width, 
                y: Math.random() * this.canvas.height,
                r: Math.random() * 3 + 1.5, // 🚨 核心突变 3：粒子巨型化！
                vx: (Math.random() - 0.5) * 0.6, 
                vy: (Math.random() - 0.5) * 0.6,
                baseAlpha: Math.random() * 0.5 + 0.4, 
                blinkSpeed: Math.random() * 0.05 + 0.02,
                angle: Math.random() * Math.PI * 2
            });
        }

        // 5. 动态云雾层
        this.clouds = [];
        for(let i=0; i<6; i++) {
            this.clouds.push({
                x: Math.random() * this.canvas.width, 
                y: Math.random() * this.canvas.height * 0.8,
                r: Math.random() * 250 + 200,
                vx: Math.random() * 0.3 + 0.1,
                alpha: Math.random() * 0.04 + 0.02
            });
        }

        this.shootingStars = [];
        this.animateParticles();
    }

    animateParticles() {
        if (!this.ctx || !this.canvas) return;
        const w = this.canvas.width;
        const h = this.canvas.height;
        const ctx = this.ctx;
        
        ctx.clearRect(0, 0, w, h);
        
        // 🌟 24小时高精度环境光同步雷达 (与 login.js 天空渐变完全同频)
        const now = new Date();
        const timeValue = now.getHours() + now.getMinutes() / 60;
        
        let particleRgb = '255, 255, 255';
        let cloudRgb = '255, 255, 255';
        let isDaytime = false;
        
        if (timeValue >= 0 && timeValue < 5) {
            // 午夜 (深邃宇宙) -> 冰蓝星辰
            particleRgb = '200, 230, 255'; cloudRgb = '100, 120, 150';
        } else if (timeValue >= 5 && timeValue < 7.5) {
            // 破晓 (紫粉与橙光) -> 晨曦金光
            particleRgb = '255, 200, 100'; cloudRgb = '255, 180, 180';
        } else if (timeValue >= 7.5 && timeValue < 11) {
            // 早晨 (清新天蓝) -> 纯白微尘
            particleRgb = '255, 255, 255'; cloudRgb = '255, 255, 255'; isDaytime = true;
        } else if (timeValue >= 11 && timeValue < 15) {
            // 正午 (蔚蓝苍穹) -> 耀眼阳光金
            particleRgb = '255, 240, 200'; cloudRgb = '255, 255, 255'; isDaytime = true;
        } else if (timeValue >= 15 && timeValue < 17.5) {
            // 🌅 慵懒午后 (暖调蜜桃色) -> 浓郁焦糖橘金 (极高对比度，防隐形且极致松弛)
            particleRgb = '230, 110, 40'; cloudRgb = '255, 255, 255'; isDaytime = true;
        } else if (timeValue >= 17.5 && timeValue < 19) {
            // 黄昏 (火烧云) -> 余晖火光
            particleRgb = '255, 220, 100'; cloudRgb = '255, 150, 100';
        } else if (timeValue >= 19 && timeValue < 21) {
            // 傍晚入夜 (深紫红) -> 赛博全息蓝点缀
            particleRgb = '0, 198, 255'; cloudRgb = '150, 100, 200';
        } else {
            // 深夜 (银河黑) -> 纯白星光
            particleRgb = '255, 255, 255'; cloudRgb = '100, 120, 150';
        }
        
        // 1. 渲染云雾
        this.clouds.forEach(c => {
            c.x += c.vx;
            if (c.x - c.r > w) { c.x = -c.r; c.y = Math.random() * h * 0.8; }
            
            const grad = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, c.r);
            grad.addColorStop(0, `rgba(${cloudRgb}, ${c.alpha * (isDaytime ? 1.5 : 1)})`);
            grad.addColorStop(1, `rgba(${cloudRgb}, 0)`);
            ctx.beginPath();
            ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
            ctx.fillStyle = grad;
            ctx.fill();
        });

        // 2. 渲染流星 (智能避开白天)
        if (!isDaytime) {
            if (Math.random() < 0.015) { 
                this.shootingStars.push({
                    x: Math.random() * w * 1.5, y: -50,
                    length: Math.random() * 150 + 50,
                    vx: -(Math.random() * 5 + 3), vy: Math.random() * 5 + 3,
                    alpha: Math.random() * 0.6 + 0.4
                });
            }
            for (let i = this.shootingStars.length - 1; i >= 0; i--) {
                let s = this.shootingStars[i];
                s.x += s.vx; s.y += s.vy; s.alpha -= 0.008; 
                
                ctx.beginPath();
                ctx.moveTo(s.x, s.y);
                ctx.lineTo(s.x - s.vx * 8, s.y - s.vy * 8); 
                // 流星保持划破天际的纯白
                ctx.strokeStyle = `rgba(255, 255, 255, ${s.alpha})`; 
                ctx.lineWidth = 2;
                ctx.lineCap = 'round';
                ctx.stroke();
                
                ctx.shadowBlur = 10;
                ctx.shadowColor = `rgba(255, 255, 255, ${s.alpha})`;
                ctx.stroke();
                ctx.shadowBlur = 0;

                if (s.alpha <= 0 || s.x < 0 || s.y > h) {
                    this.shootingStars.splice(i, 1);
                }
            }
        }
        
        // 3. 渲染核心高光粒子
        this.particles.forEach(p => {
            p.x += p.vx; p.y += p.vy;
            p.angle += p.blinkSpeed; 
            if(p.x < 0 || p.x > w) p.vx *= -1;
            if(p.y < 0 || p.y > h) p.vy *= -1;
            
            // 安全锁死 Alpha，杜绝崩溃
            let rawAlpha = p.baseAlpha + Math.sin(p.angle) * 0.4;
            let safeAlpha = Math.max(0.1, Math.min(1, rawAlpha)); 
            
            ctx.beginPath(); 
            // 白天开启巨型光斑模式，夜晚保持细腻星光
            const drawRadius = isDaytime ? p.r * 1.5 : p.r;
            ctx.arc(p.x, p.y, drawRadius, 0, Math.PI * 2); 
            ctx.fillStyle = `rgba(${particleRgb}, ${safeAlpha})`;
            
            // 同频光晕弥散
            ctx.shadowBlur = drawRadius * 4;
            ctx.shadowColor = `rgba(${particleRgb}, ${safeAlpha})`;
            
            ctx.fill();
            ctx.shadowBlur = 0;
        });
        
        this.animationFrameId = requestAnimationFrame(() => this.animateParticles());
    }

    clearStartupEffect() {
        console.log("VisualLayer: 进入成功，清理启动页");
        if (this.animationFrameId) cancelAnimationFrame(this.animationFrameId);
        
        const setupScreen = document.getElementById('setup-screen');
        if (setupScreen) setupScreen.style.display = 'none';
        
        if (this.canvas) {
            this.canvas.style.display = 'none';
            this.canvas.remove();
        }
        document.body.style.background = '';
    }

    ensureIsland() {
        let island = document.getElementById('anson-geek-notify');
        if (!island) {
            island = document.createElement('div');
            island.id = 'anson-geek-notify';
            document.body.appendChild(island);
            
            const style = document.createElement('style');
            style.innerHTML = `
                #anson-geek-notify {
                    position: fixed; top: 95px; right: -350px; z-index: 999999 !important; display: flex; align-items: center; gap: 12px; padding: 14px 20px; min-width: 260px;
                    background: linear-gradient(-45deg, #FF2E63, #AF52DE, #00C6FF, #34C759, #FFD700, #FF2E63); background-size: 500% 500%; animation: neon-notify-flow 4s linear infinite;
                    border: 1px solid rgba(255,255,255,0.5); border-radius: 12px; box-shadow: 0 15px 35px rgba(0,0,0,0.5), inset 0 2px 5px rgba(255,255,255,0.4);
                    transition: right 0.4s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.3s ease; opacity: 0; pointer-events: none;
                }
                @keyframes neon-notify-flow { 0% { background-position: 0% 50%; } 100% { background-position: 100% 50%; } }
                #anson-geek-notify.show { right: 20px; opacity: 1; }
                .geek-notify-icon { font-size: 18px; filter: drop-shadow(0 2px 4px rgba(0,0,0,0.5)); }
                .geek-notify-text { font-size: 13px; font-weight: 900; letter-spacing: 0.5px; color: #fff; text-shadow: 0 1px 4px rgba(0,0,0,0.8); font-family: var(--font-ui, system-ui, sans-serif); }
            `;
            document.head.appendChild(style);
        }
        return island;
    }

    showIOSNotify(msg, icon = "🔔") {
        const island = this.ensureIsland();
        island.innerHTML = `<span class="geek-notify-icon">${icon}</span><span class="geek-notify-text">${msg}</span>`;
        if (this.notifyTimer) clearTimeout(this.notifyTimer);
        island.classList.remove('show');
        void island.offsetWidth; 
        island.classList.add('show');
        this.notifyTimer = setTimeout(() => { island.classList.remove('show'); }, 3000);
    }
}

const visualLayer = new VisualLayer();
module.exports = visualLayer;

if (typeof window !== 'undefined') {
    if (document.readyState === 'complete' || document.readyState === 'interactive') {
        setTimeout(() => visualLayer.boot(), 50);
    } else {
        document.addEventListener('DOMContentLoaded', () => visualLayer.boot());
    }
}