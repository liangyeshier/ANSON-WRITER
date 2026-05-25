// src/modules/naming-tool.js
// [Phase 118 Fix] 万物命名机 - 逻辑与 UI 外挂模块
// 修复：移除旧版冲突的 DOM 注入逻辑，全面转交 flow-spark.js 进行原生调用。

const namingData = require('./naming-data');
const { clipboard } = require('electron');

class NamingTool {
    constructor() {
        this.isVisible = false;
        this.currentTab = 'person'; // 'person', 'place', 'skill'
    }

    init() {
        this.injectStyles();
        this.injectUI();
        this.bindEvents();
        console.log("NamingTool: 🎲 万物命名机已挂载 (纯净版)");
    }

    // 🌟 [A.E.G.I.S V11 强改] 1. 注入万物命名机极光玻璃 CSS
    injectStyles() {
        if (document.getElementById('naming-tool-css')) return;
        const style = document.createElement('style');
        style.id = 'naming-tool-css';
        /* [Rule 19 防泄漏] 严格使用 CSS 标准注释 /* */
        style.innerHTML = `
            @keyframes naming-spin-overload { 0% { transform: translate(-50%, -50%) rotate(0deg); } 100% { transform: translate(-50%, -50%) rotate(360deg); } }
            @keyframes comet-holo-spin { 0% { transform: translate(-50%, -50%) rotate(0deg); } 100% { transform: translate(-50%, -50%) rotate(360deg); } }
            @keyframes move-up-alternate {
                0% { transform: translateY(0); } 50% { transform: translateY(80%); }
                51% { transform: translateY(-80%); } to { transform: translateY(0); }
            }

            #naming-panel {
                position: fixed; top: 90px; right: 240px; width: 340px;
                background: radial-gradient(circle at top left, rgba(40, 45, 55, 0.95) 0%, rgba(15, 18, 22, 0.98) 100%) !important;
                backdrop-filter: blur(20px) !important; -webkit-backdrop-filter: blur(20px) !important;
                border: 1px solid rgba(255, 255, 255, 0.4) !important;
                border-radius: 30px !important;
                clip-path: none !important;
                box-shadow: 0 40px 80px rgba(0,0,0,0.8), inset 0 0 30px rgba(175, 82, 222, 0.15);
                z-index: 5001; display: flex; flex-direction: column;
                opacity: 0; transform: scale(0.95) translateY(-10px); pointer-events: none;
                transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1); color: #fff;
            }
            #naming-panel.show { opacity: 1; transform: scale(1) translateY(0); pointer-events: auto; }
            
            .naming-header {
                padding: 20px 20px 15px 20px; border-bottom: 1px solid rgba(255,255,255,0.1);
                display: flex; justify-content: space-between; align-items: center; 
            }
            .naming-title { font-family: 'Courier New', monospace; font-size: 15px; font-weight: 900; color: #00C6FF; letter-spacing: 1px; text-transform: uppercase; text-shadow: 0 0 10px rgba(0,198,255,0.4); display: flex; align-items: center; gap: 8px;}
            
            /* ========================================================= */
            /* [A.E.G.I.S 隔离协议] 万物命名机专属关闭键 (独立命名空间版) */
            /* ========================================================= */
            #naming-panel .naming-close-btn {
                position: relative; display: inline-flex; align-items: center; justify-content: center;
                background-color: transparent; border: 0; box-sizing: border-box;
                font-family: 'Microsoft YaHei', sans-serif; font-weight: 900;
                
                /* 🚀 绝对尺寸死锁：强制 40x25，加入 min-height 和 flex-shrink: 0 防止被父容器 Flex 挤压 */
                width: 40px !important; min-width: 40px !important; max-width: 40px !important; 
                height: 25px !important; min-height: 25px !important; max-height: 25px !important;
                flex-shrink: 0 !important;
                
                padding: 2px; border-radius: 10px !important;
                overflow: hidden; cursor: pointer; transition: transform 0.2s, box-shadow 0.3s; 
                box-shadow: 0 2px 8px rgba(0,0,0,0.2); margin: 0; line-height: 1; outline: none;
            }
            #naming-panel .naming-close-btn:active, #naming-panel .naming-close-btn:focus { outline: 0; }

            #naming-panel .naming-close-btn::before {
                content: ''; position: absolute; top: 50%; left: 50%; width: 300%; aspect-ratio: 1/1;
                background: conic-gradient(from 0deg, transparent 0%, transparent 20%, #00C6FF 60%, #FF2D55 90%, #ffffff 100%);
                animation: comet-holo-spin 1.5s linear infinite; opacity: 0; transition: opacity 0.3s ease; z-index: 0;
            }

            #naming-panel .naming-close-btn .armor-core {
                position: relative; z-index: 1; 
                background: linear-gradient(90deg, #1a1c23 0%, #2c2f38 100%); 
                border-radius: 8px; width: 100%; height: 100%; 
                display: flex; align-items: center; justify-content: center; overflow: hidden;
            }

            #naming-panel .naming-close-btn:hover::before { opacity: 1; filter: brightness(2); }
            #naming-panel .naming-close-btn:hover { box-shadow: 0 0 15px rgba(255, 45, 85, 0.7), 0 0 8px rgba(0, 198, 255, 0.6); }
            #naming-panel .naming-close-btn:active { transform: scale(0.92); }

            /* 🚀 专属修复：彻底接管被 20px 高度压扁的内部文本容器，强制绝对物理居中 */
            #naming-panel .naming-close-btn .text-container { 
                position: absolute !important; 
                top: 0 !important; left: 0 !important; right: 0 !important; bottom: 0 !important;
                z-index: 2 !important;
                display: flex !important; align-items: center !important; justify-content: center !important; 
                padding: 0 !important; margin: 0 !important;
            }
            
            /* 🚀 专属修复：抹杀 block 带来的底部空隙，利用 flex 强制上下左右居中对齐 */
            #naming-panel .naming-close-btn .text { 
                display: flex !important; align-items: center !important; justify-content: center !important;
                position: relative !important; color: #ffffff !important; 
                font-size: 10px !important; letter-spacing: 0 !important; 
                line-height: normal !important; /* 废除 line-height: 1 带来的字形下沉 */
                white-space: nowrap !important; font-family: sans-serif !important;
                height: 100% !important; /* 强制填满外层 20px 容器，由 flex 自动分配上下间距 */
                margin-top: -1px !important; /* 汉字字重重心微调，完美居中 */
                transition: color 0.3s ease !important; 
            }
            #naming-panel .naming-close-btn:hover .text { color: #ffffff !important; animation: move-up-alternate 0.3s forwards !important; }

            #naming-panel .naming-close-btn .armor-core:after, #naming-panel .naming-close-btn .armor-core:before {
                --skew: 0.2; background: #FF2D55; content: ""; display: block; height: 102%;
                left: calc(-50% - 50% * var(--skew)); pointer-events: none; position: absolute; top: -104%; z-index: 1;
                transform: skew(calc(150deg * var(--skew))) translateY(var(--progress, 0)); transition: transform 0.2s ease; width: 100%;
            }
            #naming-panel .naming-close-btn .armor-core:after { --progress: 0%; left: calc(50% + 50% * var(--skew)); top: 102%; z-index: 1; }
            #naming-panel .naming-close-btn:hover .armor-core:before { --progress: 100%; }
            #naming-panel .naming-close-btn:hover .armor-core:after { --progress: -102%; }
            
            .naming-tabs { display: flex; padding: 15px 20px 0 20px; gap: 10px; border-bottom: 1px solid rgba(255,255,255,0.05); }
            .naming-tab {
                flex: 1; text-align: center; font-size: 12px; font-weight: 900; font-family: 'Courier New', monospace;
                padding: 8px 0; cursor: pointer; color: rgba(255,255,255,0.5); transition: all 0.2s;
                border-radius: 10px;
                background: rgba(255,255,255,0.03); border: 1px solid transparent;
            }
            .naming-tab:hover { background: rgba(255,255,255,0.1); color: #fff; }
            .naming-tab.active { background: rgba(0,198,255,0.15); color: #00C6FF; border-color: rgba(0,198,255,0.3); box-shadow: inset 0 0 10px rgba(0,198,255,0.2); }

            .naming-body { padding: 20px; display: flex; flex-direction: column; gap: 15px; }

            /* 剔除原有丑陋 radio 的包裹逻辑，兼容 Neon-Checkbox 的流式布局 */
            .gender-radio { display: flex; gap: 20px; justify-content: center; }
            .gender-label { display: flex; align-items: center; gap: 8px; cursor: pointer; transition: 0.2s; }
            .gender-text { font-size: 13px; color: rgba(255,255,255,0.8); font-family: 'Courier New', monospace; font-weight: bold; transition: 0.3s; }
            .gender-label:hover .gender-text { color: #00ffaa; text-shadow: 0 0 5px rgba(0,255,170,0.5); }

            /* ========================================================= */
            /* 🌟 [Uiverse 强改] Neon Checkbox (物理剥离扩散光圈纯净版) */
            /* ========================================================= */
            .neon-checkbox {
                --primary: #00ffaa; --primary-dark: #00cc88; --primary-light: #88ffdd; --size: 20px;
                position: relative; width: var(--size); height: var(--size); cursor: pointer; -webkit-tap-highlight-color: transparent;
            }
            .neon-checkbox input { display: none; }
            .neon-checkbox__frame { position: relative; width: 100%; height: 100%; }
            .neon-checkbox__box { position: absolute; inset: 0; background: rgba(0, 0, 0, 0.8); border-radius: 4px; border: 2px solid var(--primary-dark); transition: all 0.4s ease; }
            .neon-checkbox__check-container { position: absolute; inset: 2px; display: flex; align-items: center; justify-content: center; }
            .neon-checkbox__check { width: 80%; height: 80%; fill: none; stroke: var(--primary); stroke-width: 3; stroke-linecap: round; stroke-linejoin: round; stroke-dasharray: 40; stroke-dashoffset: 40; transform-origin: center; transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1); }
            .neon-checkbox__glow { position: absolute; inset: -2px; border-radius: 6px; background: var(--primary); opacity: 0; filter: blur(8px); transform: scale(1.2); transition: all 0.4s ease; }
            .neon-checkbox__borders { position: absolute; inset: 0; border-radius: 4px; overflow: hidden; }
            .neon-checkbox__borders span { position: absolute; width: 40px; height: 1px; background: var(--primary); opacity: 0; transition: opacity 0.4s ease; }
            .neon-checkbox__borders span:nth-child(1) { top: 0; left: -100%; animation: borderFlow1 2s linear infinite; }
            .neon-checkbox__borders span:nth-child(2) { top: -100%; right: 0; width: 1px; height: 40px; animation: borderFlow2 2s linear infinite; }
            .neon-checkbox__borders span:nth-child(3) { bottom: 0; right: -100%; animation: borderFlow3 2s linear infinite; }
            .neon-checkbox__borders span:nth-child(4) { bottom: -100%; left: 0; width: 1px; height: 40px; animation: borderFlow4 2s linear infinite; }
            .neon-checkbox__particles span { position: absolute; width: 4px; height: 4px; background: var(--primary); border-radius: 50%; opacity: 0; pointer-events: none; top: 50%; left: 50%; box-shadow: 0 0 6px var(--primary); }
            .neon-checkbox__sparks span { position: absolute; width: 20px; height: 1px; background: linear-gradient(90deg, var(--primary), transparent); opacity: 0; }
            
            /* Neon Hover & Checked */
            .gender-label:hover .neon-checkbox__box { border-color: var(--primary); transform: scale(1.05); }
            .neon-checkbox input:checked ~ .neon-checkbox__frame .neon-checkbox__box { border-color: var(--primary); background: rgba(0, 255, 170, 0.1); }
            .neon-checkbox input:checked ~ .neon-checkbox__frame .neon-checkbox__check { stroke-dashoffset: 0; transform: scale(1.1); }
            .neon-checkbox input:checked ~ .neon-checkbox__frame .neon-checkbox__glow { opacity: 0.2; }
            .neon-checkbox input:checked ~ .neon-checkbox__frame .neon-checkbox__borders span { opacity: 1; }
            .neon-checkbox input:checked ~ .neon-checkbox__frame .neon-checkbox__particles span { animation: particleExplosion 0.6s ease-out forwards; }
            .neon-checkbox input:checked ~ .neon-checkbox__frame .neon-checkbox__sparks span { animation: sparkFlash 0.6s ease-out forwards; }
            
            /* Neon Animations */
            @keyframes borderFlow1 { 0% { transform: translateX(0); } 100% { transform: translateX(200%); } }
            @keyframes borderFlow2 { 0% { transform: translateY(0); } 100% { transform: translateY(200%); } }
            @keyframes borderFlow3 { 0% { transform: translateX(0); } 100% { transform: translateX(-200%); } }
            @keyframes borderFlow4 { 0% { transform: translateY(0); } 100% { transform: translateY(-200%); } }
            @keyframes particleExplosion { 0% { transform: translate(-50%, -50%) scale(1); opacity: 0; } 20% { opacity: 1; } 100% { transform: translate( calc(-50% + var(--x, 20px)), calc(-50% + var(--y, 20px)) ) scale(0); opacity: 0; } }
            @keyframes sparkFlash { 0% { transform: rotate(var(--r, 0deg)) translateX(0) scale(1); opacity: 1; } 100% { transform: rotate(var(--r, 0deg)) translateX(30px) scale(0); opacity: 0; } }
            
            /* 🚀 物理切除: @keyframes ringPulse 及相关 CSS */

            .neon-checkbox__particles span:nth-child(1) { --x: 25px; --y: -25px; } .neon-checkbox__particles span:nth-child(2) { --x: -25px; --y: -25px; } .neon-checkbox__particles span:nth-child(3) { --x: 25px; --y: 25px; } .neon-checkbox__particles span:nth-child(4) { --x: -25px; --y: 25px; } .neon-checkbox__particles span:nth-child(5) { --x: 35px; --y: 0px; } .neon-checkbox__particles span:nth-child(6) { --x: -35px; --y: 0px; } .neon-checkbox__particles span:nth-child(7) { --x: 0px; --y: 35px; } .neon-checkbox__particles span:nth-child(8) { --x: 0px; --y: -35px; } .neon-checkbox__particles span:nth-child(9) { --x: 20px; --y: -30px; } .neon-checkbox__particles span:nth-child(10) { --x: -20px; --y: 30px; } .neon-checkbox__particles span:nth-child(11) { --x: 30px; --y: 20px; } .neon-checkbox__particles span:nth-child(12) { --x: -30px; --y: -20px; }
            .neon-checkbox__sparks span:nth-child(1) { --r: 0deg; top: 50%; left: 50%; } .neon-checkbox__sparks span:nth-child(2) { --r: 90deg; top: 50%; left: 50%; } .neon-checkbox__sparks span:nth-child(3) { --r: 180deg; top: 50%; left: 50%; } .neon-checkbox__sparks span:nth-child(4) { --r: 270deg; top: 50%; left: 50%; }

            /* ========================================================= */
            /* 🌟 [A.E.G.I.S V11.2 强改] Holo-Tracing Border Glow (常态蓝边恢复版) */
            /* ========================================================= */
            @keyframes holo-trace-spin { 0% { transform: translate(-50%, -50%) rotate(0deg); } 100% { transform: translate(-50%, -50%) rotate(360deg); } }

            .naming-aegis-btn { 
                --flow-color: #00f2fe;
                --flow-shadow: rgba(0, 198, 255, 0.4);
                position: relative; display: inline-flex; align-items: center; justify-content: center;
                background-color: rgba(255, 255, 255, 0.05); 
                /* 🚀 物理恢复：强制注入科技蓝紫渐变，托底形成 2px 的常驻边框 */
                background-image: linear-gradient(144deg, #00C6FF, #0072FF 50%, #00f2fe);
                border: 0; box-sizing: border-box; color: #ffffff;
                font-family: 'Courier New', Consolas, monospace; font-weight: 900;
                /* 🚀 物理尺寸锁死，绝不波及外部排版 */
                width: 140px !important; height: 36px !important; min-width: 140px; margin: 0 auto;
                border-radius: 12px; padding: 2px; overflow: hidden;
                cursor: pointer; transition: transform 0.2s, box-shadow 0.3s;
                text-decoration: none; line-height: 1em; outline: none;
            }
            .naming-aegis-btn:active, .naming-aegis-btn:hover { outline: 0; }
            
            /* 流光引擎：悬浮时星轨旋转 (将叠加在蓝色底盘之上) */
            .naming-aegis-btn::before {
                content: ''; position: absolute; top: 50%; left: 50%; width: 300%; aspect-ratio: 1/1;
                background: conic-gradient(from 0deg, transparent 0%, transparent 60%, var(--flow-color) 80%, #ffffff 100%);
                animation: holo-trace-spin 2s linear infinite; opacity: 0; transition: opacity 0.3s ease; z-index: 0;
            }
            
            /* 黑灰内胆：常态静默 (压住中心，仅露出周围 2px 蓝边) */
            .naming-aegis-btn .btn-inner {
                position: relative; z-index: 1; background-color: rgb(8, 12, 22);
                border-radius: 10px; width: 100%; height: 100%;
                display: flex; align-items: center; justify-content: center; transition: background-color 0.3s, box-shadow 0.3s;
                letter-spacing: 2px;
            }
            
            /* 🚀 悬浮交互 (Holo-Tracing 核心重构) */
            .naming-aegis-btn:hover::before { opacity: 1; }
            .naming-aegis-btn:hover { box-shadow: 0 0 25px var(--flow-shadow); }
            .naming-aegis-btn:active { transform: scale(0.95); }
            /* 内胆不再透明漏底，而是转变为深蓝灰并产生内发光 */
            .naming-aegis-btn:hover .btn-inner { background-color: rgb(15, 22, 38); box-shadow: inset 0 0 15px var(--flow-shadow); }

            .naming-results { display: flex; flex-wrap: wrap; gap: 10px; justify-content: center; max-height: 220px; overflow-y: auto; padding-top: 5px; }
            .naming-results::-webkit-scrollbar { width: 4px; }
            .naming-results::-webkit-scrollbar-thumb { background: rgba(0, 198, 255, 0.4); border-radius: 2px; }

            .name-capsule {
                background: rgba(255, 255, 255, 0.05); border: 1px solid rgba(255, 255, 255, 0.1);
                padding: 6px 14px; font-size: 13px; font-weight: bold; cursor: pointer; transition: all 0.2s;
                color: #fff; border-radius: 12px; font-family: 'Microsoft YaHei', sans-serif;
                clip-path: none; 
            }
            .name-capsule:hover { 
                background: rgba(0, 198, 255, 0.2); color: #00C6FF; border-color: rgba(0,198,255,0.4); 
                transform: translateY(-2px); box-shadow: 0 5px 15px rgba(0,0,0,0.3); 
            }
            .name-capsule:active { transform: translateY(0); }
        `;
        document.head.appendChild(style);
    }

    // 🌟 [A.E.G.I.S V11 强改] 2. 注入极光玻璃悬浮窗 DOM
    injectUI() {
        if (document.getElementById('naming-panel')) return;
        const panel = document.createElement('div');
        panel.id = 'naming-panel';
        panel.innerHTML = `
            <div class="naming-header">
                <span class="naming-title">> 万物命名机</span>
                <button class="naming-close-btn" id="btn-close-naming" title="强制脱离">
                    <span class="armor-core">
                        <span class="text-container">
                            <span class="text">关闭</span>
                        </span>
                    </span>
                </button>
            </div>
            
            <div class="naming-tabs">
                <div class="naming-tab active" data-target="person">人物</div>
                <div class="naming-tab" data-target="place">地名/势力</div>
                <div class="naming-tab" data-target="skill">功法/神兵</div>
            </div>

            <div class="naming-body">
                <div class="gender-radio" id="gender-options">
                    <label class="gender-label">
                        <div class="neon-checkbox">
                            <input type="radio" name="gender" value="male" checked>
                            <div class="neon-checkbox__frame">
                                <div class="neon-checkbox__box"><div class="neon-checkbox__borders"><span></span><span></span><span></span><span></span></div></div>
                                <div class="neon-checkbox__glow"></div>
                                <div class="neon-checkbox__sparks"><span></span><span></span><span></span><span></span></div>
                                <div class="neon-checkbox__particles"><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span></div>
                                <div class="neon-checkbox__check-container"><svg viewBox="0 0 24 24" class="neon-checkbox__check"><path d="M4 12 l5 5 l11 -11"></path></svg></div>
                            </div>
                        </div>
                        <span class="gender-text">男性</span>
                    </label>

                    <label class="gender-label">
                        <div class="neon-checkbox">
                            <input type="radio" name="gender" value="female">
                            <div class="neon-checkbox__frame">
                                <div class="neon-checkbox__box"><div class="neon-checkbox__borders"><span></span><span></span><span></span><span></span></div></div>
                                <div class="neon-checkbox__glow"></div>
                                <div class="neon-checkbox__sparks"><span></span><span></span><span></span><span></span></div>
                                <div class="neon-checkbox__particles"><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span></div>
                                <div class="neon-checkbox__check-container"><svg viewBox="0 0 24 24" class="neon-checkbox__check"><path d="M4 12 l5 5 l11 -11"></path></svg></div>
                            </div>
                        </div>
                        <span class="gender-text">女性</span>
                    </label>
                </div>
                
                <div style="display: flex; justify-content: center;">
                    <button id="btn-generate-name" class="naming-aegis-btn">
                        <span class="btn-inner">生成</span>
                    </button>
                </div>
 
                <div style="font-size: 11px; color: rgba(255,255,255,0.3); text-align: center; margin-top: -5px; font-family: 'Courier New', monospace;">
                    [ 点击结果即可自动提取至剪贴板 ]
                </div>
                
                <div class="naming-results" id="naming-results-box"></div>
            </div>
        `;
        document.body.appendChild(panel);
    }

    // 3. 绑定事件
    bindEvents() {
        const btnClose = document.getElementById('btn-close-naming');
        if (btnClose) btnClose.onclick = () => this.togglePanel(false);

        // 🌟 硬件级防线：绑定 ESC 键关闭万物命名机
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.isVisible) {
                this.togglePanel(false);
            }
        });

        const tabs = document.querySelectorAll('.naming-tab');
        const genderBox = document.getElementById('gender-options');
        
        tabs.forEach(tab => {
            tab.onclick = () => {
                tabs.forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                this.currentTab = tab.getAttribute('data-target');
                
                if (genderBox) {
                    genderBox.style.display = this.currentTab === 'person' ? 'flex' : 'none';
                }
                this.generateNames();
            };
        });

        const btnGen = document.getElementById('btn-generate-name');
        if (btnGen) btnGen.onclick = () => this.generateNames();
    }

    // 🌟 API 入口：供 flow-spark 统一调用
    togglePanel(show) {
        const panel = document.getElementById('naming-panel');
        if (!panel) return;
        this.isVisible = show;
        if (show) {
            panel.classList.add('show');
            this.generateNames(); 
        } else {
            panel.classList.remove('show');
        }
    }

    // 4. 生成逻辑
    generateNames() {
        const box = document.getElementById('naming-results-box');
        if (!box) return;
        box.innerHTML = '';

        const results = new Set();
        let attempts = 0;

        while (results.size < 10 && attempts < 50) {
            attempts++;
            let name = "";
            if (this.currentTab === 'person') {
                const isMale = document.querySelector('input[name="gender"]:checked').value === 'male';
                const surname = this._getRandom(namingData.surnames);
                const wordPool = isMale ? namingData.maleNames : namingData.femaleNames;
                
                const isDouble = Math.random() > 0.3;
                if (isDouble) {
                    let char1 = this._getRandom(wordPool);
                    let char2 = this._getRandom(wordPool);
                    if (char1 === char2 && Math.random() > 0.1) char2 = this._getRandom(wordPool);
                    name = surname + char1 + char2;
                } else {
                    name = surname + this._getRandom(wordPool);
                }

            } else if (this.currentTab === 'place') {
                name = this._getRandom(namingData.placePrefixes) + this._getRandom(namingData.placeSuffixes);
            } else if (this.currentTab === 'skill') {
                name = this._getRandom(namingData.skillAttrs) + this._getRandom(namingData.skillNouns);
            }
            results.add(name);
        }

        results.forEach(name => {
            const cap = document.createElement('div');
            cap.className = 'name-capsule';
            cap.innerText = name;
            cap.onclick = () => {
                clipboard.writeText(name);
                if (window.showIOSNotify) window.showIOSNotify(`已复制：${name}`);
                
                cap.style.background = '#34C759';
                cap.style.borderColor = '#34C759';
                cap.style.color = 'white';
                setTimeout(() => {
                    cap.style.background = '';
                    cap.style.borderColor = '';
                    cap.style.color = '';
                }, 800);
            };
            box.appendChild(cap);
        });
    }

    _getRandom(arr) {
        return arr[Math.floor(Math.random() * arr.length)];
    }
}

module.exports = new NamingTool();