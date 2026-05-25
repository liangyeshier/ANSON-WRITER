/**
 * A.E.G.I.S V15.1 - 全息宇宙地图 (Trace Map Engine - 弹窗全域统一版)
 * 核心驱动：动态注入 + D3.js + 高定羊皮纸色调 + 霓虹黑系配色反转 + 物理抹平断层
 * 战略级视觉：[A.E.G.I.S V11.4 - Pill-Expand Tactical Help Key] & 统一圆角闭环
 */
const { ipcRenderer } = require('electron');
const path = require('path');
const dataManager = require(path.join(__dirname, 'data-manager.js')); 
const Store = require('electron-store');
const store = new Store();
// 🌟 接入宇宙级 ESC 统战中枢
const escManager = require(path.join(__dirname, 'esc-manager.js')); 

// ==========================================
// 🛡️ A.E.G.I.S 专属 V11 机甲弹窗与组件系统 (圆角与按钮全量闭环)
// ==========================================
class AegisDialog {
    static injectStyles() {
        if (document.getElementById('aegis-dialog-styles')) return;
        const style = document.createElement('style');
        style.id = 'aegis-dialog-styles';
        style.innerHTML = `
            @keyframes aegisFusionSpin { 0% { transform: translate(-50%, -50%) rotate(0deg); } 100% { transform: translate(-50%, -50%) rotate(360deg); } }
            /* 🚨 按钮全面升级为 Fusion-Edge 流光设计 */
            .aegis-btn {
                position: relative; display: inline-flex; align-items: center; justify-content: center; 
                background-color: var(--theme-color); border: 0; box-sizing: border-box; color: #ffffff;
                font-family: 'Microsoft YaHei', sans-serif; font-weight: 900; min-width: 100px; border-radius: 12px; padding: 2px; overflow: hidden; cursor: pointer; transition: transform 0.2s;
            }
            .aegis-btn::before {
                content: ''; position: absolute; top: 50%; left: 50%; width: 300%; aspect-ratio: 1/1;
                background: conic-gradient(from 0deg, transparent 0%, transparent 70%, #FFF 90%, #ffffff 100%);
                animation: aegisFusionSpin 1.5s linear infinite; opacity: 0; transition: opacity 0.3s ease; z-index: 0;
            }
            .aegis-btn:hover::before { opacity: 1; }
            .aegis-btn span.btn-inner {
                position: relative; z-index: 1; background-color: rgb(15, 10, 5); border-radius: 10px; padding: 8px 20px; width: 100%; height: 100%;
                display: flex; align-items: center; justify-content: center; transition: background-color 0.3s, color 0.3s; letter-spacing: 1px; font-size: 13px; color: var(--theme-color);
            }
            .aegis-btn:hover span.btn-inner { background-color: var(--theme-color); color: #000; text-shadow: none; }
            .aegis-btn:active { transform: scale(0.95); }

            .aegis-dropdown-item { padding: 10px 15px; cursor: pointer; color: #00C6FF; font-size: 13px; font-weight: bold; border-bottom: 1px solid rgba(0,198,255,0.1); transition: all 0.2s; }
            .aegis-dropdown-item:hover { background: rgba(0,198,255,0.15); padding-left: 20px; color: #FFF; }
            #aegis-autocomplete-list::-webkit-scrollbar { width: 4px; }
            #aegis-autocomplete-list::-webkit-scrollbar-thumb { background: #00C6FF; }
        `;
        document.head.appendChild(style);
    }

    static createOverlay() {
        this.injectStyles();
        let overlay = document.getElementById('aegis-dialog-overlay');
        if (!overlay) {
            overlay = document.createElement('div');
            overlay.id = 'aegis-dialog-overlay';
            overlay.style.cssText = `position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; background: rgba(0,0,0,0.85); backdrop-filter: blur(10px); display: flex; align-items: center; justify-content: center; z-index: 100005;`;
            document.body.appendChild(overlay);
        }
        return overlay;
    }

    static async prompt(message, suggestions = []) {
        return new Promise(resolve => {
            const overlay = this.createOverlay();
            // 🚨 彻底斩杀 clip-path，全面拥抱 border-radius: 30px
            overlay.innerHTML = `
                <div style="background: rgba(12, 16, 24, 0.95); border: 2px solid #FF9500; padding: 30px; width: 420px; border-radius: 30px; box-shadow: 0 20px 60px rgba(0,0,0,0.8), 0 0 40px rgba(255,149,0,0.15); overflow: visible;">
                    <div style="color: #FF9500; font-weight: 900; margin-bottom: 20px; font-size: 14px; letter-spacing: 2px;">[沙盘录入] ${message}</div>
                    <div style="position: relative; width: 100%; margin-bottom: 25px;">
                        <input type="text" id="aegis-prompt-input" autocomplete="off" placeholder="键入名称..." style="width: 100%; background: #000; border: 1px solid rgba(255,149,0,0.4); color: #FFF; padding: 12px 15px; outline: none; font-weight: bold; font-family: 'Microsoft YaHei'; font-size: 14px; box-sizing: border-box; border-radius: 12px;">
                        <div id="aegis-autocomplete-list" style="position: absolute; top: calc(100% + 2px); left: 0; width: 100%; max-height: 180px; overflow-y: auto; background: rgba(8,10,15,0.98); border: 1px solid #FF9500; z-index: 2147483647; display: none; box-shadow: 0 10px 30px rgba(0,0,0,0.8); border-radius: 8px;"></div>
                    </div>
                    <div style="display: flex; justify-content: flex-end; gap: 15px;">
                        <button id="aegis-prompt-cancel" class="aegis-btn" style="--theme-color: #888;"><span class="btn-inner">撤 销</span></button>
                        <button id="aegis-prompt-ok" class="aegis-btn" style="--theme-color: #FF9500;"><span class="btn-inner">确 认 注 入</span></button>
                    </div>
                </div>
            `;
            const input = document.getElementById('aegis-prompt-input');
            const list = document.getElementById('aegis-autocomplete-list');

            if (suggestions && suggestions.length > 0) {
                const renderList = (filterStr = '') => {
                    list.innerHTML = '';
                    const matches = filterStr ? suggestions.filter(s => s.toLowerCase().includes(filterStr.toLowerCase())) : suggestions;
                    if (matches.length > 0) {
                        matches.forEach(match => {
                            const div = document.createElement('div');
                            div.className = 'aegis-dropdown-item'; div.style.color = '#FF9500'; div.innerText = match;
                            div.onclick = (e) => { 
                                e.stopPropagation(); 
                                const cleanName = match.includes(']') ? match.split(']').pop().trim() : match;
                                input.value = cleanName; list.style.display = 'none'; input.focus(); 
                            };
                            list.appendChild(div);
                        });
                        list.style.display = 'block';
                    } else list.style.display = 'none'; 
                };
                input.addEventListener('input', () => renderList(input.value.trim()));
                input.addEventListener('focus', () => renderList(input.value.trim()));
                // 🚨 性能护城河：直接将关闭下拉框的监听挂载到专有的 overlay 上，避免 document 污染
                overlay.addEventListener('click', (e) => { if (e.target !== input && !list.contains(e.target)) list.style.display = 'none'; });
            }
            input.focus();
            document.getElementById('aegis-prompt-ok').onclick = () => { resolve(input.value); overlay.remove(); };
            document.getElementById('aegis-prompt-cancel').onclick = () => { resolve(null); overlay.remove(); };
            input.onkeydown = (e) => { if(e.key === 'Enter') { resolve(input.value); overlay.remove(); } };
        });
    }

    static async confirm(message) {
        return new Promise(resolve => {
            const overlay = this.createOverlay();
            overlay.innerHTML = `
                <div style="background: rgba(12, 16, 24, 0.95); border: 2px solid #FF3B30; padding: 30px; width: 420px; border-radius: 30px; box-shadow: 0 20px 60px rgba(0,0,0,0.8), 0 0 40px rgba(255,59,48,0.15); overflow: visible;">
                    <div style="color: #FF3B30; font-weight: 900; margin-bottom: 25px; font-size: 14px; line-height: 1.6; letter-spacing: 2px;">[警告指令] ${message}</div>
                    <div style="display: flex; justify-content: flex-end; gap: 15px;">
                        <button id="aegis-confirm-cancel" class="aegis-btn" style="--theme-color: #888;"><span class="btn-inner">终 止</span></button>
                        <button id="aegis-confirm-ok" class="aegis-btn" style="--theme-color: #FF3B30;"><span class="btn-inner">强 制 执 行</span></button>
                    </div>
                </div>
            `;
            document.getElementById('aegis-confirm-ok').onclick = () => { resolve(true); overlay.remove(); };
            document.getElementById('aegis-confirm-cancel').onclick = () => { resolve(false); overlay.remove(); };
        });
    }

    static alert(message) {
        const overlay = this.createOverlay();
        overlay.innerHTML = `
            <div style="background: rgba(12, 16, 24, 0.95); border: 2px solid #FF9500; padding: 30px; width: 420px; border-radius: 30px; box-shadow: 0 20px 60px rgba(0,0,0,0.8), 0 0 40px rgba(255,149,0,0.15); overflow: visible;">
                <div style="color: #FF9500; font-weight: 900; margin-bottom: 25px; font-size: 14px; line-height: 1.6; letter-spacing: 2px;">[状态播报] ${message}</div>
                <div style="display: flex; justify-content: center;">
                    <button id="aegis-alert-ok" class="aegis-btn" style="--theme-color: #FF9500;"><span class="btn-inner">知 晓</span></button>
                </div>
            </div>
        `;
        document.getElementById('aegis-alert-ok').onclick = () => overlay.remove();
    }
}

// ==========================================
// ⚙️ 全息宇宙地图 (主控引擎)
// ==========================================
class TraceMapEngine {
    constructor() {
        this.isVisible = false;
        this.d3Initialized = false;

        // D3 及沙盘数据状态
        this.currentBookId = "aegis_book_v13_scroll"; 
        this.allNodes = [];
        this.allLinks = [];
        this.allCharacters = []; 
        this.renderNodes = [];
        this.renderLinks = [];

        this.activeTool = null; 
        this.linkSourceNode = null; 
        this.currentChapter = 1; 
        this.activeCharacter = "ALL"; 
        this.spatialPath = []; 
    }

    init() {
        this.injectStyles();
        this.injectUI();

        console.log("TraceMapEngine: 🌌 全息宇宙地图引擎已完美挂载至主干！");
    }

    injectStyles() {
        if (document.getElementById('trace-map-css')) return;
        const style = document.createElement('style');
        style.id = 'trace-map-css';
        style.innerHTML = `
            /* 🌟 全域动态白膜遮罩 */
            #trace-map-modal-overlay, #trace-map-help-overlay {
                position: fixed; top: 0; left: 0; width: 100vw; height: 100vh;
                background: rgba(255, 255, 255, 0.08) !important;
                backdrop-filter: blur(10px) !important; -webkit-backdrop-filter: blur(10px) !important;
                z-index: 100000; display: none; align-items: center; justify-content: center;
                opacity: 0; transition: opacity 0.4s cubic-bezier(0.16, 1, 0.3, 1);
            }
            #trace-map-modal-overlay.show, #trace-map-help-overlay.show { opacity: 1; }
            #trace-map-help-overlay { z-index: 100010; }

            /* 🌟 [A.E.G.I.S V11] 专属沙盘主控面板 (抹平折痕，高定羊皮纸色调) */
            .trace-map-aurora-panel {
                width: 90vw; height: 85vh; min-width: 1000px; min-height: 700px;
                background: 
                    url('data:image/svg+xml,%3Csvg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg"%3E%3Cfilter id="noiseFilter"%3E%3CfeTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3" stitchTiles="stitch"/%3E%3C/filter%3E%3Crect width="100%25" height="100%25" filter="url(%23noiseFilter)" opacity="0.04"/%3E%3C/svg%3E'),
                    linear-gradient(135deg, #F1E9D2 0%, #E8DFB8 100%) !important;
                backdrop-filter: none !important; -webkit-backdrop-filter: none !important;
                border: 1px solid rgba(139, 69, 19, 0.3) !important; border-radius: 30px !important; clip-path: none !important;
                box-shadow: 0 40px 80px rgba(0,0,0,0.8), inset 0 0 40px rgba(139, 69, 19, 0.1);
                display: flex; flex-direction: column; position: relative; overflow: hidden;
                transform: translateY(30px) scale(0.98); transition: all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
            }
            #trace-map-modal-overlay.show .trace-map-aurora-panel, #trace-map-help-overlay.show .trace-map-aurora-panel { transform: translateY(0) scale(1); }

            /* 🚨 顶部控制台：更替单独背景色，确保文字和按钮不被割裂 */
            .trace-map-header {
                height: 65px; display: flex; justify-content: space-between; align-items: center; padding: 0 35px;
                border-bottom: 1px solid rgba(139, 69, 19, 0.2); 
                background: linear-gradient(135deg, rgba(92, 64, 51, 1) 0%, rgba(139, 69, 19, 1) 100%) !important;
            }
            .trace-map-title {
                font-family: 'Microsoft YaHei', sans-serif; font-size: 18px; font-weight: 900; color: #FFF; letter-spacing: 2px;
                text-shadow: 0 1px 2px rgba(0, 0, 0, 0.3); display: flex; align-items: center;
            }

            /* 🌟 独立定制的 520x520 说明书窗口面板 */
            .trace-map-help-panel {
                width: 520px; height: 520px; min-width: 520px; min-height: 520px;
                background: url('data:image/svg+xml,%3Csvg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg"%3E%3Cfilter id="noiseFilter"%3E%3CfeTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3" stitchTiles="stitch"/%3E%3C/filter%3E%3Crect width="100%25" height="100%25" filter="url(%23noiseFilter)" opacity="0.04"/%3E%3C/svg%3E'), linear-gradient(135deg, #F1E9D2 0%, #E8DFB8 100%) !important;
                border: 1px solid rgba(139, 69, 19, 0.3) !important; border-radius: 30px !important;
                box-shadow: 0 20px 60px rgba(0,0,0,0.8), inset 0 0 20px rgba(139, 69, 19, 0.1);
                display: flex; flex-direction: column; position: relative; overflow: hidden;
                transform: translateY(30px) scale(0.98); transition: all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
            }
            #trace-map-help-overlay.show .trace-map-help-panel { transform: translateY(0) scale(1); }

            /* =========================================================
               🌟 [A.E.G.I.S V11.4] Pill-Expand Tactical Help Key
               ========================================================= */
            .trace-map-engine-help-expand-btn {
                display: inline-flex; align-items: center; justify-content: flex-start;
                width: 28px; height: 28px; border: none; border-radius: 50%; cursor: pointer;
                position: relative; overflow: hidden; transition-duration: 0.3s;
                box-shadow: 2px 2px 10px rgba(0, 0, 0, 0.5);
                background: linear-gradient(250deg, rgba(255, 149, 0, 1) 15%, rgba(255, 45, 85, 1) 65%);
            }
            .trace-map-engine-help-expand-btn .sign {
                width: 100%; transition-duration: 0.3s; display: flex; align-items: center; justify-content: center;
                color: white; font-size: 14px; font-family: monospace; font-weight: 900; text-shadow: 0 0 5px rgba(255,255,255,0.5);
            }
            .trace-map-engine-help-expand-btn .text {
                position: absolute; right: 0%; width: 0%; opacity: 0; color: white; font-size: 12px;
                font-family: 'Microsoft YaHei', sans-serif; font-weight: 900; transition-duration: 0.3s; white-space: nowrap;
            }
            .trace-map-engine-help-expand-btn:hover {
                width: 85px; border-radius: 28px; transition-duration: 0.3s; box-shadow: 0 0 15px rgba(255, 45, 85, 0.6);
            }
            .trace-map-engine-help-expand-btn:hover .sign { width: 30%; transition-duration: 0.3s; padding-left: 8px; }
            .trace-map-engine-help-expand-btn:hover .text { opacity: 1; width: 70%; transition-duration: 0.3s; padding-right: 8px; }
            .trace-map-engine-help-expand-btn:active { transform: translate(1px, 1px); }
            /* 🌟 独立定制的 520x520 说明书窗口面板 */
            .trace-map-engine-help-panel {
                width: 520px; height: 520px; min-width: 520px; min-height: 520px;
                background: url('data:image/svg+xml,%3Csvg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg"%3E%3Cfilter id="noiseFilter"%3E%3CfeTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3" stitchTiles="stitch"/%3E%3C/filter%3E%3Crect width="100%25" height="100%25" filter="url(%23noiseFilter)" opacity="0.04"/%3E%3C/svg%3E'), linear-gradient(135deg, #F1E9D2 0%, #E8DFB8 100%) !important;
                border: 1px solid rgba(139, 69, 19, 0.3) !important; border-radius: 30px !important;
                box-shadow: 0 20px 60px rgba(0,0,0,0.8), inset 0 0 20px rgba(139, 69, 19, 0.1);
                display: flex; flex-direction: column; position: relative; overflow: hidden;
                transform: translateY(30px) scale(0.98); transition: all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
            }
            #trace-map-help-overlay.show .trace-map-engine-help-panel { transform: translateY(0) scale(1); }

            /* =========================================================
               🌟 [A.E.G.I.S V11.3] Comet-Strike Tactical Close Key (浅棕白流光高定版)
               ========================================================= */
            @keyframes trace-map-engine-comet-holo-spin { 0% { transform: translate(-50%, -50%) rotate(0deg); } 100% { transform: translate(-50%, -50%) rotate(360deg); } }
            @keyframes trace-map-engine-move-up-alternate {
              0% { transform: translateY(0); } 50% { transform: translateY(80%); }
              51% { transform: translateY(-80%); } to { transform: translateY(0); }
            }

            .trace-map-engine-comet-close-btn {
              position: relative; display: inline-flex; align-items: center; justify-content: center;
              background-color: transparent; border: 0; box-sizing: border-box;
              font-family: 'Microsoft YaHei', sans-serif; font-weight: 900;
              min-width: auto; padding: 3px; border-radius: 30px !important;
              overflow: hidden; cursor: pointer; transition: transform 0.2s, box-shadow 0.3s; box-shadow: 0 4px 15px rgba(0,0,0,0.1);
            }
            .trace-map-engine-comet-close-btn:active, .trace-map-engine-comet-close-btn:focus { outline: 0; }

            .trace-map-engine-comet-close-btn::before {
              content: ''; position: absolute; top: 50%; left: 50%; width: 300%; aspect-ratio: 1/1;
              /* 🚨 流光特效：浅棕色与白色渐变环绕 */
              background: conic-gradient(from 0deg, transparent 0%, transparent 20%, #D2B48C 60%, #ffffff 90%, #ffffff 100%);
              animation: trace-map-engine-comet-holo-spin 1.5s linear infinite; opacity: 0; transition: opacity 0.3s ease; z-index: 0;
            }

            .trace-map-engine-comet-close-btn .armor-core {
              position: relative; z-index: 1; 
              /* 🚨 待机背景色：浅棕色渐变 */
              background: linear-gradient(90deg, #F5DEB3 0%, #E6C280 100%);
              border-radius: 27px; width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; overflow: hidden;
            }

            .trace-map-engine-comet-close-btn:hover::before { opacity: 1; filter: brightness(1.2); }
            .trace-map-engine-comet-close-btn:hover { box-shadow: 0 0 20px rgba(210, 180, 140, 0.8), 0 0 10px rgba(255, 255, 255, 0.5); }
            .trace-map-engine-comet-close-btn:active { transform: scale(0.92); }

            .trace-map-engine-comet-close-btn .text-container { display: block; padding: 6px 20px; z-index: 2; position: relative; }
            /* 🚨 按钮文字颜色：配合浅棕背景改为深棕色 */
            .trace-map-engine-comet-close-btn .text { display: block; position: relative; color: #5C4033; transition: color 0.3s ease; font-size: 14px; }
            .trace-map-engine-comet-close-btn:hover .text { color: #ffffff; -webkit-animation: trace-map-engine-move-up-alternate 0.3s forwards; animation: trace-map-engine-move-up-alternate 0.3s forwards; }

            .trace-map-engine-comet-close-btn .armor-core:after, .trace-map-engine-comet-close-btn .armor-core:before {
              --skew: 0.2; 
              /* 🚨 悬停刷屏颜色：匹配的深棕色 */
              background: #8B4513; content: ""; display: block; height: 102%;
              left: calc(-50% - 50% * var(--skew)); pointer-events: none; position: absolute; top: -104%; z-index: 1;
              transform: skew(calc(150deg * var(--skew))) translateY(var(--progress, 0)); transition: transform 0.2s ease; width: 100%;
            }
            .trace-map-engine-comet-close-btn .armor-core:after { --progress: 0%; left: calc(50% + 50% * var(--skew)); top: 102%; z-index: 1; }
            .trace-map-engine-comet-close-btn:hover .armor-core:before { --progress: 100%; }
            .trace-map-engine-comet-close-btn:hover .armor-core:after { --progress: -102%; }

            /* 主容器与画布 */
            .trace-map-body { flex: 1; position: relative; display: flex; overflow: hidden; }
            #trace-map-canvas { flex: 1; background: transparent; cursor: grab; width: 100%; height: 100%; }
            #trace-map-canvas:active { cursor: grabbing; }

            /* 右侧工具坞 */
            .trace-map-dock { position: absolute; right: 30px; top: 30px; display: flex; flex-direction: column; gap: 12px; z-index: 10; }

            /* =========================================================
               🌟 [A.E.G.I.S V11.5] Fusion-Edge Tracing Button
               ========================================================= */
            @keyframes trace-map-fusion-spin { 0% { transform: translate(-50%, -50%) rotate(0deg); } 100% { transform: translate(-50%, -50%) rotate(360deg); } }
            .theme-gold { --edge-static: #FF9500; --flow-head: #FFD700; }
            .theme-red  { --edge-static: #D90000; --flow-head: #ff5e55; }
            button.trace-map-fusion-btn {
                position: relative; display: inline-flex; align-items: center; justify-content: center; background-color: var(--edge-static); border: 0; box-sizing: border-box; color: #ffffff;
                font-family: 'Microsoft YaHei', sans-serif; font-weight: 900; min-width: 120px; border-radius: 12px; padding: 2px; overflow: hidden; cursor: pointer; transition: transform 0.2s; box-shadow: none !important;
            }
            button.trace-map-fusion-btn:active, button.trace-map-fusion-btn:focus { outline: 0; }
            button.trace-map-fusion-btn::before {
                content: ''; position: absolute; top: 50%; left: 50%; width: 300%; aspect-ratio: 1/1;
                background: conic-gradient(from 0deg, transparent 0%, transparent 70%, var(--flow-head) 90%, #ffffff 100%);
                animation: trace-map-fusion-spin 1.5s linear infinite; opacity: 0; transition: opacity 0.3s ease; z-index: 0;
            }
            button.trace-map-fusion-btn:hover::before { opacity: 1; }
            button.trace-map-fusion-btn span.btn-inner {
                position: relative; z-index: 1; background-color: rgb(15, 10, 5); border-radius: 10px; padding: 10px 20px; width: 100%; height: 100%;
                display: flex; align-items: center; justify-content: center; transition: background-color 0.3s; letter-spacing: 1px; font-size: 13px;
            }
            button.trace-map-fusion-btn:hover span.btn-inner { background-color: rgb(25, 18, 5); }
            button.trace-map-fusion-btn:active { transform: scale(0.95); }
            button.trace-map-fusion-btn.active span.btn-inner { background-color: var(--edge-static); color: #000; }

            /* 底部时间轴坞 */
            .trace-timeline-dock {
                position: absolute; bottom: 30px; left: 50%; transform: translateX(-50%); display: flex; align-items: center; gap: 20px; padding: 15px 30px;
                border-radius: 30px; border-top: 1px solid rgba(255, 149, 0, 0.3); background: rgba(0, 0, 0, 0.6); backdrop-filter: blur(10px); z-index: 10; box-shadow: 0 10px 30px rgba(0, 0, 0, 0.8);
            }
            .trace-timeline-label { font-family: 'Microsoft YaHei', sans-serif; font-weight: 900; color: #FF9500; letter-spacing: 2px; text-shadow: 0 0 10px rgba(255, 149, 0, 0.5); }
            .trace-timeline-slider { width: 300px; cursor: pointer; accent-color: #FF9500; }
            .trace-timeline-value { font-family: 'Microsoft YaHei', sans-serif; font-weight: bold; color: #FF9500; min-width: 70px; text-align: right; }

            /* 🚨 说明书内容绝对排版锁：彻底粉碎任何外部 column 或 flex 污染！ */
            .trace-map-engine-help-content { 
                display: block !important; width: 100% !important; box-sizing: border-box !important;
                column-count: 1 !important; /* 强制单列，抹杀报纸排版 */
                text-align: left !important; color: #5C4033; font-family: 'Microsoft YaHei', sans-serif; 
            }
            .trace-map-engine-help-content p { 
                display: block !important; width: 100% !important; white-space: normal !important; word-wrap: break-word !important;
                color: #5C4033; font-size: 13px; line-height: 1.8; margin: 0 0 20px 0 !important; font-weight: bold; 
            }
            .trace-map-engine-help-content h3 { 
                display: block !important; width: 100% !important; white-space: normal !important;
                color: #FF9500; font-weight: 900; margin: 0 0 10px 0 !important; font-size: 15px; text-shadow: none; letter-spacing: 1px; 
            }
            .trace-map-engine-help-content h3::before { content: '◈ '; color: #8B4513; }

            /* D3 连线动画 */
            @keyframes traceFlowTrack { from { stroke-dashoffset: 24; } to { stroke-dashoffset: 0; } }
            .trace-path-active { stroke-dasharray: 6 6; animation: traceFlowTrack 0.8s linear infinite; }
            
            /* 滚动条 */
            #trace-map-modal-overlay *::-webkit-scrollbar, #trace-map-help-overlay *::-webkit-scrollbar { width: 4px; }
            #trace-map-modal-overlay *::-webkit-scrollbar-thumb, #trace-map-help-overlay *::-webkit-scrollbar-thumb { background: #8B4513; border-radius: 4px; }
        `;
        document.head.appendChild(style);
    }

    injectUI() {
        if (document.getElementById('trace-map-modal-overlay')) return;
        const html = `
            <div id="trace-map-modal-overlay">
                <div class="trace-map-aurora-panel" id="trace-map-core-window">
                    <div class="trace-map-header">
                        <div style="display: flex; align-items: center; gap: 15px;">
                            <div class="trace-map-title">全息宇宙地图</div>
                            <button class="trace-map-engine-help-expand-btn" id="trace-map-btn-help" title="查阅全息说明书">
                              <span class="sign">?</span>
                              <span class="text">说明书</span>
                            </button>
                        </div>
                        
                        <button id="btn-close-trace-map" class="trace-map-engine-comet-close-btn" title="退出沙盘">
                            <span class="armor-core"><span class="text-container"><span class="text">关闭</span></span></span>
                        </button>
                    </div>

                    <div class="trace-map-body">
                        <div id="trace-map-canvas"></div>

                        <div class="trace-map-dock">
                            <button id="trace-tool-layer" class="trace-map-fusion-btn theme-gold"><span class="btn-inner">新建图层</span></button>
                            <button id="trace-tool-city" class="trace-map-fusion-btn theme-gold"><span class="btn-inner">建立据点</span></button>
                            <button id="trace-tool-dungeon" class="trace-map-fusion-btn theme-gold"><span class="btn-inner">附加内景</span></button>
                            <button id="trace-tool-link" class="trace-map-fusion-btn theme-gold"><span class="btn-inner">缔造因果</span></button>
                            <div style="height: 1px; background: rgba(139, 69, 19, 0.3); margin: 4px 0"></div>
                            <button id="trace-tool-delete" class="trace-map-fusion-btn theme-red"><span class="btn-inner">物理抹杀</span></button>
                        </div>

                        <div class="trace-timeline-dock">
                            <div class="trace-timeline-label">时空演化</div>
                            <input type="range" min="1" max="100" value="1" class="trace-timeline-slider" id="trace-chronicle-slider" />
                            <div class="trace-timeline-value" id="trace-chronicle-val">第 001 章</div>
                        </div>
                    </div>
                </div>
            </div>
        `;
        document.body.insertAdjacentHTML('beforeend', html);

        // 绑定关闭事件
        const btnClose = document.getElementById('btn-close-trace-map');
        const overlay = document.getElementById('trace-map-modal-overlay');
        if (btnClose) btnClose.onclick = () => this.closeModal();
        if (overlay) overlay.addEventListener('mousedown', (e) => { if (e.target === overlay) this.closeModal(); });

        // 🌟 绑定战略级说明书按钮点击事件
        const btnHelp = document.getElementById('trace-map-btn-help');
        if (btnHelp) btnHelp.onclick = () => this.openHelpModal();

        this.bindCreationTools();
        this.bindEscManager();
    }

    // ==========================================
    // 📖 使用说明书模块 (大白话形式)
    // ==========================================
    openHelpModal() {
        this.injectHelpUI(); 
        const overlay = document.getElementById('trace-map-help-overlay');
        const win = document.getElementById('trace-map-core-window-help');
        if (!overlay) return;

        overlay.style.display = 'flex';
        requestAnimationFrame(() => {
            overlay.style.opacity = '1';
            win.style.transform = 'translateY(0) scale(1)';
        });
    }

    closeHelpModal() {
        const overlay = document.getElementById('trace-map-help-overlay');
        const win = document.getElementById('trace-map-core-window-help');
        if (!overlay) return;

        overlay.style.opacity = '0';
        win.style.transform = 'translateY(20px) scale(0.98)';
        setTimeout(() => { overlay.style.display = 'none'; }, 400);
    }

    injectHelpUI() {
        if (document.getElementById('trace-map-help-overlay')) return;
        const html = `
            <div id="trace-map-help-overlay">
                <div class="trace-map-engine-help-panel" id="trace-map-core-window-help">
                    <div class="trace-map-header">
                        <div class="trace-map-title">全息宇宙说明书</div>
                        <button id="btn-close-help-map" class="trace-map-engine-comet-close-btn" title="关闭说明书">
                            <span class="armor-core"><span class="text-container"><span class="text">关闭</span></span></span>
                        </button>
                    </div>

                    <div class="trace-map-engine-help-content" style="flex: 1; padding: 25px 35px; overflow-y: auto;">
                        
                        <h3>开机第一步</h3>
                        <p>你看，地图中间那个耀眼的大圆圈就是“世界中心锚点”。一切空间的拓展，都将以此为原点开始构建。</p>
                        
                        <h3>建造一方天地</h3>
                        <p>点击右边工具坞的【建立据点】。然后在画布空白处点一下，输入你想叫的名字（比如“龙门客栈”）。这样，你就在宇宙中成功锚定了一个新地标。</p>

                        <h3>给地点加点料</h3>
                        <p>点击任何一个据点，右侧就会滑出【详情面板】。在这里，你可以【引渡降临】角色（比如把“李逍遥”安排住在这里）；也可以【录入剧情锚点】，写下在这个地方具体发生了什么故事。</p>

                        <h3>绘制人物轨迹</h3>
                        <p>想画出主角跑图的路线？点击右侧【缔造因果】。<br>先点一下“苏州”锁定起点，再点一下“扬州”完成连线。<br>此时系统会问你谁走了这条路，输入“李逍遥”即可绑定专属轨迹。</p>

                        <h3>操纵时空流转</h3>
                        <p>拖动正下方的【时间轴】，地图将产生时空回溯，只显示当时章节及以前存在的据点和光轨！</p>
                        
                        <h3>终极毁灭指令</h3>
                        <p>如果你想把某个地点从历史上彻底抹掉，请点击【物理抹杀】，然后再点击目标。<br>⚠️ 注意：如果点击【新建图层】，当前小说世界的所有空间和连线都会被瞬间清空，请谨慎操作！</p>

                    </div>
                </div>
            </div>
        `;
        document.body.insertAdjacentHTML('beforeend', html);

        const btnCloseHelp = document.getElementById('btn-close-help-map');
        const overlayHelp = document.getElementById('trace-map-help-overlay');
        if (btnCloseHelp) btnCloseHelp.onclick = () => this.closeHelpModal();
        if (overlayHelp) overlayHelp.addEventListener('mousedown', (e) => { if (e.target === overlayHelp) this.closeHelpModal(); });
    }

    openModal() {
        const overlay = document.getElementById('trace-map-modal-overlay');
        const win = document.getElementById('trace-map-core-window');
        if (!overlay) return;

        overlay.style.display = 'flex';
        requestAnimationFrame(() => {
            overlay.style.opacity = '1';
            win.style.transform = 'translateY(0) scale(1)';
            
            if (!this.d3Initialized) {
                if (typeof d3 === 'undefined') {
                    console.error("D3.js 尚未加载，全息宇宙地图启动失败！");
                    return;
                }
                this.initD3();
                this.createBreadcrumbUI();
                this.createDetailPanel();
                this.bindControls();
                this.loadUniverseData();
                this.d3Initialized = true;
            } else {
                this.syncTimeline();
            }
            this.isVisible = true;
        });
    }

    closeModal() {
        const overlay = document.getElementById('trace-map-modal-overlay');
        const win = document.getElementById('trace-map-core-window');
        if (!overlay) return;

        overlay.style.opacity = '0';
        win.style.transform = 'translateY(20px) scale(0.98)';
        setTimeout(() => { 
            overlay.style.display = 'none'; 
            this.isVisible = false;
        }, 400);
    }

    // ==========================================
    // D3.js 原有核心逻辑
    // ==========================================
    get currentDepth() { return this.spatialPath.length; }
    get currentParentId() { return this.spatialPath.length > 0 ? this.spatialPath[this.spatialPath.length - 1] : null; }

    getDepthColor(depth) {
        // 🚨 深度颜色复原：回归耀眼恒星金/能量色，而非黑棕色
        const colors = ["#FFD700", "#00C6FF", "#34C759", "#FF9500", "#AF52DE", "#FF2D55"];
        return colors[Math.min(depth, colors.length - 1)];
    }

    initD3() {
        this.container = document.getElementById('trace-map-canvas');
        if (!this.container) return;
        this.width = this.container.clientWidth || 1000;
        this.height = this.container.clientHeight || 800;

        this.svg = d3.select("#trace-map-canvas").append("svg").attr("width", "100%").attr("height", "100%").attr("viewBox", [0, 0, this.width, this.height]);
        this.bgRect = this.svg.append("rect").attr("width", this.width * 10).attr("height", this.height * 10).attr("x", -this.width * 5).attr("y", -this.height * 5).attr("fill", "rgba(0,0,0,0)").on("click", (event) => this.handleCanvasClick(event));

        const defs = this.svg.append("defs");
        defs.append("marker").attr("id", "trace-arrow-path").attr("viewBox", "-0 -5 10 10").attr("refX", 22).attr("refY", 0).attr("orient", "auto").attr("markerWidth", 6).attr("markerHeight", 6).append("svg:path").attr("d", "M 0,-5 L 10 ,0 L 0,5").attr("fill", "#5C4033");
        defs.append("marker").attr("id", "trace-arrow-trace").attr("viewBox", "0 -5 12 10").attr("refX", 26).attr("refY", 0).attr("orient", "auto").attr("markerWidth", 7).attr("markerHeight", 7)
            .append("svg:path").attr("d", "M 0,-4 L 4,0 L 0,4 M 5,-4 L 9,0 L 5,4").attr("fill", "none").attr("stroke", "#D32F2F").attr("stroke-width", 2.5);

        this.g = this.svg.append("g");
        this.zoomBehavior = d3.zoom().scaleExtent([0.1, 4]).on("zoom", (event) => this.g.attr("transform", event.transform));
        this.svg.call(this.zoomBehavior).on("dblclick.zoom", null); 

        this.simulation = d3.forceSimulation()
            .force("link", d3.forceLink().id(d => d.id).distance(() => 200 - (this.currentDepth * 20)))
            .force("charge", d3.forceManyBody().strength(-1500)) 
            .force("center", d3.forceCenter(this.width / 2, this.height / 2)) 
            .force("collide", d3.forceCollide().radius(45));          
            
        this.linkGroup = this.g.append("g").attr("class", "links");
        this.nodeGroup = this.g.append("g").attr("class", "nodes");
    }

    createBreadcrumbUI() {
        this.breadcrumbContainer = d3.select("#trace-map-canvas").append("div")
            .style("position", "absolute").style("top", "20px").style("left", "30px").style("display", "flex").style("align-items", "center").style("gap", "10px")
            .style("background", "rgba(12,16,24,0.85)").style("backdrop-filter", "blur(10px)").style("padding", "10px 20px").style("border", "1px solid rgba(139, 69, 19, 0.3)")
            .style("border-radius", "12px").style("box-shadow", "0 10px 30px rgba(0,0,0,0.5)");
    }

    updateBreadcrumbs() {
        this.breadcrumbContainer.html(""); 
        const pathData = [{ id: null, name: "宏观大世界" }];
        this.spatialPath.forEach(nodeId => pathData.push({ id: nodeId, name: nodeId }));

        const self = this;
        pathData.forEach((crumb, index) => {
            const isLast = index === pathData.length - 1;
            const crumbEl = this.breadcrumbContainer.append("div")
                .style("color", isLast ? "#FFF" : "#888").style("font-weight", isLast ? "900" : "bold").style("font-size", "14px").style("cursor", isLast ? "default" : "pointer")
                .style("transition", "0.2s").text(crumb.name);
            if (!isLast) {
                crumbEl.on("mouseover", function() { d3.select(this).style("color", "#FFF"); }).on("mouseout", function() { d3.select(this).style("color", "#888"); })
                       .on("click", () => { self.spatialPath = self.spatialPath.slice(0, index); self.syncTimeline(); self.svg.transition().duration(750).call(self.zoomBehavior.transform, d3.zoomIdentity); });
                this.breadcrumbContainer.append("div").style("color", "rgba(255,255,255,0.2)").style("font-size", "14px").style("margin", "0 5px").style("font-weight", "bold").text("/");
            }
        });
    }

    createDetailPanel() {
        this.detailPanel = document.createElement('div');
        this.detailPanel.id = 'trace-aegis-detail-panel';
        this.detailPanel.style.cssText = `
            position: absolute; top: 0; right: -420px; width: 360px; height: 100%;
            background: rgba(12, 16, 24, 0.95); border-left: 2px solid #FF9500;
            box-shadow: -10px 0 30px rgba(0,0,0,0.8); z-index: 9000;
            transition: right 0.3s cubic-bezier(0.25, 0.8, 0.25, 1);
            display: flex; flex-direction: column; padding: 20px; box-sizing: border-box; backdrop-filter: blur(10px);
        `;
        
        this.detailPanel.innerHTML = `
            <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid rgba(255,149,0,0.3); padding-bottom: 10px; margin-bottom: 20px;">
                <div>
                    <div id="trace-dp-title" style="color: #FF9500; font-size: 18px; font-weight: 900; letter-spacing: 2px;">节点名称</div>
                    <div id="trace-dp-subtitle" style="color: #888; font-size: 12px; font-weight: bold; margin-top: 4px;">空间维度</div>
                </div>
                <button id="trace-dp-close" class="aegis-btn-small" style="--theme-color: #FF3B30; color: #FF3B30; width: 26px; height: 26px; font-weight: 900; cursor: pointer; display:flex; align-items:center; justify-content:center;">X</button>
            </div>
            
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
                <div style="color: #FF9500; font-size: 12px; font-weight: bold; letter-spacing: 1px;">[ 驻留实体名单 ]</div>
                <button id="trace-dp-add-entity" class="aegis-btn-small" style="--theme-color: #FF9500; color: #FF9500; padding: 2px 8px; font-size: 10px; font-weight: bold; cursor: pointer;">+ 引渡降临</button>
            </div>
            <div id="trace-dp-entities-list" style="display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 20px; min-height: 24px;"></div>

            <div style="color: #FF9500; font-size: 12px; font-weight: bold; letter-spacing: 1px; margin-bottom: 10px;">[ 因果编年史 ]</div>
            <div id="trace-dp-events-list" style="flex: 1; overflow-y: auto; display: flex; flex-direction: column; gap: 15px; padding-right: 5px;"></div>

            <button id="trace-dp-add-event" class="aegis-btn" style="--theme-color: #FF9500; color: #FF9500; padding: 12px; font-weight: 900; cursor: pointer; margin-top: 20px; text-align: center; letter-spacing: 2px; flex-shrink: 0;">[+] 录入剧情锚点</button>
        `;
        this.container.appendChild(this.detailPanel);

        document.getElementById('trace-dp-close').onclick = () => this.closeDetailPanel();
        
        document.getElementById('trace-dp-add-entity').onclick = async () => {
            if (!this.currentDetailNodeId) return;
            const entityName = await AegisDialog.prompt(`将实体引渡至 [${this.currentDetailNodeId}]：`, this.allCharacters);
            if (entityName && entityName.trim()) {
                const targetNode = this.allNodes.find(n => n.id === this.currentDetailNodeId);
                if (targetNode) {
                    if (!targetNode.entities) targetNode.entities = [];
                    if (!targetNode.entities.includes(entityName.trim())) {
                        targetNode.entities.push(entityName.trim());
                        if (!this.allCharacters.includes(entityName.trim())) {
                            this.allCharacters.push(entityName.trim());
                            this.initRoleSelect();
                        }
                        this.saveUniverseData();
                        this.openDetailPanel(targetNode); 
                    } else AegisDialog.alert("该实体已驻留于此空间！");
                }
            }
        };

        document.getElementById('trace-dp-add-event').onclick = async () => {
            if (!this.currentDetailNodeId) return;
            const desc = await AegisDialog.prompt(`为 [${this.currentDetailNodeId}] 录入第 ${this.currentChapter} 章剧情：`);
            if (desc && desc.trim()) {
                const targetNode = this.allNodes.find(n => n.id === this.currentDetailNodeId);
                if (targetNode) {
                    if (!targetNode.events) targetNode.events = [];
                    targetNode.events.push({ chapter: this.currentChapter, desc: desc.trim() });
                    targetNode.events.sort((a, b) => a.chapter - b.chapter); 
                    this.saveUniverseData();
                    this.openDetailPanel(targetNode); 
                }
            }
        };
    }

    openDetailPanel(nodeData) {
        this.currentDetailNodeId = nodeData.id;
        document.getElementById('trace-dp-title').innerText = nodeData.id;
        
        let depthLabel = "宏观大世界据点";
        if (nodeData.parentId) {
            let parentDepth = 1;
            let curr = this.allNodes.find(n => n.id === nodeData.parentId);
            while(curr && curr.parentId) { parentDepth++; curr = this.allNodes.find(n => n.id === curr.parentId); }
            depthLabel = `深渊维度: Layer ${parentDepth}`;
        }
        document.getElementById('trace-dp-subtitle').innerText = depthLabel;

        const entitiesContainer = document.getElementById('trace-dp-entities-list');
        if (!nodeData.entities || nodeData.entities.length === 0) {
            entitiesContainer.innerHTML = `<div style="color: rgba(255,255,255,0.3); font-size: 11px; font-style: italic; width:100%; text-align:center;">[ 无实体驻留 ]</div>`;
        } else {
            entitiesContainer.innerHTML = nodeData.entities.map((ent, idx) => `
                <div style="background: rgba(255,149,0,0.1); border: 1px solid rgba(255,149,0,0.3); padding: 4px 8px; border-radius: 4px; font-size: 11px; color: #FFF; display: flex; align-items: center; gap: 6px;">
                    <span>${ent}</span>
                    <button class="btn-remove-entity" data-idx="${idx}" style="background:transparent; border:none; color:#FF3B30; cursor:pointer; font-weight:900; font-size:12px; outline:none;">×</button>
                </div>
            `).join('');

            this.detailPanel.querySelectorAll('.btn-remove-entity').forEach(btn => {
                btn.onclick = async (e) => {
                    const idx = e.target.getAttribute('data-idx');
                    if (await AegisDialog.confirm("确定驱逐该实体吗？")) {
                        nodeData.entities.splice(idx, 1);
                        this.saveUniverseData(); this.openDetailPanel(nodeData); 
                    }
                };
            });
        }

        const listContainer = document.getElementById('trace-dp-events-list');
        if (!nodeData.events || nodeData.events.length === 0) {
            listContainer.innerHTML = `<div style="color: rgba(255,255,255,0.3); font-size: 12px; text-align: center; margin-top: 30px; font-weight: bold;">[ 暂无记录 ]</div>`;
        } else {
            listContainer.innerHTML = nodeData.events.map((ev, idx) => `
                <div style="background: rgba(0,0,0,0.5); border-left: 2px solid #FF9500; padding: 10px; position: relative;">
                    <div style="display: flex; justify-content: space-between; margin-bottom: 8px; align-items: center;">
                        <div style="color: #FF9500; font-size: 11px; font-weight: 900;">第 ${ev.chapter.toString().padStart(3, '0')} 章</div>
                        <button class="aegis-btn-small btn-delete-event" data-idx="${idx}" style="--theme-color: #FF3B30; color: #FF3B30; padding: 2px 8px; font-size: 10px; cursor: pointer;">删除</button>
                    </div>
                    <div style="color: #FFF; font-size: 13px; line-height: 1.5; font-family: 'Microsoft YaHei';">${ev.desc}</div>
                </div>
            `).join('');

            this.detailPanel.querySelectorAll('.btn-delete-event').forEach(btn => {
                btn.onclick = async (e) => {
                    const idx = e.target.getAttribute('data-idx');
                    if (await AegisDialog.confirm("确定抹除此记录吗？")) {
                        nodeData.events.splice(idx, 1);
                        this.saveUniverseData(); this.openDetailPanel(nodeData); 
                    }
                };
            });
        }

        this.detailPanel.style.right = '0'; 
    }

    closeDetailPanel() {
        this.currentDetailNodeId = null;
        if(this.detailPanel) this.detailPanel.style.right = '-420px';
    }

    initRoleSelect() {
        let wrapper = document.getElementById('trace-custom-role-select');
        if (!wrapper) {
            wrapper = document.createElement('div');
            wrapper.id = 'trace-custom-role-select';
            wrapper.style.cssText = 'position: absolute; bottom: 100px; left: 30px; width: 220px; cursor: pointer; user-select: none; z-index: 50;';
            if (this.container) this.container.appendChild(wrapper);
        }

        const options = ['ALL', ...this.allCharacters];
        const optionLabels = ['-- 全域上帝视野 --', ...this.allCharacters];
        const activeLabel = this.activeCharacter === 'ALL' ? '-- 全域上帝视野 --' : this.activeCharacter;
        
        wrapper.innerHTML = `
            <div id="trace-crs-header" style="background: rgba(0,0,0,0.8); color: #FF9500; border: 1px solid rgba(255,149,0,0.4); border-radius:8px; padding: 10px 12px; font-weight: 900; font-size: 13px; display: flex; justify-content: space-between; align-items: center; transition: 0.2s;">
                <span id="trace-crs-display-label">${activeLabel}</span><span style="font-size: 10px; color: rgba(255,149,0,0.5);">▲</span>
            </div>
            <div id="trace-crs-list" style="position: absolute; bottom: calc(100% + 5px); left: 0; width: 100%; background: rgba(8,10,15,0.98); border: 1px solid #FF9500; border-radius:8px; max-height: 250px; display: none; z-index: 9999; box-shadow: 0 10px 30px rgba(0,0,0,0.8); flex-direction: column; overflow: hidden;">
                <div style="padding: 8px; border-bottom: 1px solid rgba(255,149,0,0.2);">
                    <input type="text" id="trace-crs-search" autocomplete="off" placeholder="检索实体..." style="width: 100%; background: rgba(0,0,0,0.5); border: 1px solid rgba(255,149,0,0.4); color: #FFF; padding: 6px 10px; outline: none; font-size: 12px; font-weight: bold; border-radius:4px; box-sizing: border-box;">
                </div>
                <div id="trace-crs-items-container" style="overflow-y: auto; flex: 1;">
                    ${options.map((opt, i) => `
                        <div class="trace-crs-item" data-val="${opt}" data-label="${optionLabels[i]}" style="padding: 10px 12px; color: ${opt === 'ALL' ? '#FFF' : '#FF9500'}; font-size: 13px; font-weight: bold; border-bottom: 1px solid rgba(255,149,0,0.1); transition: 0.2s;">
                            ${optionLabels[i]}
                        </div>
                    `).join('')}
                </div>
            </div>
        `;

        const header = document.getElementById('trace-crs-header');
        const list = document.getElementById('trace-crs-list');
        const searchInput = document.getElementById('trace-crs-search');
        const items = wrapper.querySelectorAll('.trace-crs-item');

        header.onclick = (e) => { 
            e.stopPropagation(); 
            const isVisible = list.style.display === 'flex';
            list.style.display = isVisible ? 'none' : 'flex'; 
            if (!isVisible) {
                searchInput.value = '';
                items.forEach(item => item.style.display = 'block');
                setTimeout(() => searchInput.focus(), 50);
            }
        };

        searchInput.addEventListener('input', (e) => {
            const val = e.target.value.toLowerCase();
            items.forEach(item => {
                const label = item.getAttribute('data-label').toLowerCase();
                if (item.getAttribute('data-val') === 'ALL') { item.style.display = 'block'; return; }
                item.style.display = label.includes(val) ? 'block' : 'none';
            });
        });

        items.forEach(item => {
            item.onmouseover = () => { item.style.background = 'rgba(255,149,0,0.15)'; item.style.paddingLeft = '18px'; item.style.color = '#FFF'; };
            item.onmouseout = () => { item.style.background = 'transparent'; item.style.paddingLeft = '12px'; item.style.color = item.dataset.val === 'ALL' ? '#FFF' : '#FF9500'; };
            item.onclick = (e) => {
                e.stopPropagation();
                const rawVal = item.dataset.val;
                this.activeCharacter = rawVal.includes(']') ? rawVal.split(']').pop().trim() : rawVal;
                list.style.display = 'none';
                document.getElementById('trace-crs-display-label').innerText = item.getAttribute('data-label');
                this.syncTimeline();
            };
        });
        document.addEventListener('click', (e) => { if (wrapper && !wrapper.contains(e.target) && list) list.style.display = 'none'; });
    }

    bindEscManager() {
        // 1. 创建主面板
        escManager.register('trace-map-modal', 
            () => this.isVisible, 
            () => this.closeModal()
        );
        // 2. 创建 D3 层级回退
        escManager.register('trace-map-depth',
            () => this.isVisible && this.currentDepth > 0 && !document.getElementById('aegis-dialog-overlay') && document.getElementById('trace-map-help-overlay')?.style.display !== 'flex',
            () => {
                this.spatialPath.pop();
                this.syncTimeline();
                this.svg.transition().duration(750).call(this.zoomBehavior.transform, d3.zoomIdentity); 
            }
        );
        // 3. 创建说明书面板
        escManager.register('trace-map-help-modal', 
            () => document.getElementById('trace-map-help-overlay')?.style.display === 'flex', 
            () => this.closeHelpModal()
        );
        // 4. 创建 Aegis 录入/警告弹窗
        escManager.register('trace-aegis-dialog',
            () => document.getElementById('aegis-dialog-overlay') !== null,
            () => {
                const cancelBtn = document.querySelector('#aegis-prompt-cancel, #aegis-confirm-cancel, #aegis-alert-ok');
                if (cancelBtn) cancelBtn.click();
            }
        );
    }

    bindControls() {
        const slider = document.getElementById('trace-chronicle-slider');
        const valDisplay = document.getElementById('trace-chronicle-val');
        if (slider && valDisplay) {
            slider.addEventListener('input', (e) => {
                const newChapter = parseInt(e.target.value);
                const timePulse = new CustomEvent('aegis-time-pulse', { detail: { chapter: newChapter } });
                window.dispatchEvent(timePulse);
            });
        }
        
        window.addEventListener('aegis-time-pulse', (e) => {
            if (e.detail && typeof e.detail.chapter === 'number') {
                this.currentChapter = e.detail.chapter;
                if (valDisplay) valDisplay.innerText = `第 ${this.currentChapter.toString().padStart(3, '0')} 章`;
                if (slider) slider.value = this.currentChapter;
                this.clearToolState();
                if (this.isVisible && this.d3Initialized) this.syncTimeline();
            }
        });
    }

    bindCreationTools() {
        const tools = ['layer', 'city', 'dungeon', 'link', 'delete'];
        tools.forEach(tool => {
            const btn = document.getElementById(`trace-tool-${tool}`);
            if(!btn) return;
            btn.addEventListener('click', async () => {
                if(tool === 'layer') {
                    if(await AegisDialog.confirm("⚠️ 这将强行覆盖本小说的真实地图！<br>新建图层将抹除当前所有的空间与路线记录，是否执行？")) {
                        this.allNodes = []; this.allLinks = []; 
                        this.spatialPath = []; this.closeDetailPanel();
                        this.saveUniverseData(); this.syncTimeline();
                    }
                    return;
                }
                if (this.activeTool === tool) {
                    this.clearToolState(); 
                } else {
                    this.clearToolState();
                    this.activeTool = tool;
                    btn.classList.add('active');
                    if (this.svg) this.svg.style("cursor", tool === 'delete' ? 'not-allowed' : 'crosshair');
                }
            });
        });
    }

    clearToolState() {
        this.activeTool = null;
        this.linkSourceNode = null;
        if (this.svg) this.svg.style("cursor", "grab");
        document.querySelectorAll('.trace-map-fusion-btn').forEach(b => b.classList.remove('active'));
    }

    async handleCanvasClick(event) {
        this.closeDetailPanel(); 
        if (this.activeTool !== 'city' && this.activeTool !== 'dungeon') return;
        const [x, y] = d3.pointer(event, this.g.node());
        const depthName = this.currentDepth === 0 ? "大世界地标" : `内部区域节点`;
        const name = await AegisDialog.prompt(`构建${depthName}名讳：`);
        
        if (name && name.trim()) {
            if (this.allNodes.some(n => n.id === name.trim())) { AegisDialog.alert("法则冲突：时空中已存在同名锚点！"); return; }
            this.allNodes.push({ id: name.trim(), parentId: this.currentParentId, x, y, bornChap: this.currentChapter, deadChap: 9999, events: [] });
            this.saveUniverseData(); this.syncTimeline();
        }
    }

    deleteNodeRecursive(nodeId) {
        const children = this.allNodes.filter(n => n.parentId === nodeId);
        children.forEach(c => this.deleteNodeRecursive(c.id));
        this.allNodes = this.allNodes.filter(n => n.id !== nodeId);
        this.allLinks = this.allLinks.filter(l => (l.source.id !== nodeId && l.target.id !== nodeId) && (l.source !== nodeId && l.target !== nodeId));
    }

    async handleNodeClick(event, d) {
        event.stopPropagation();
        if (!this.activeTool) { this.openDetailPanel(d); return; }

        if (this.activeTool === 'link') {
            if (!this.linkSourceNode) {
                this.linkSourceNode = d;
                AegisDialog.alert(`起点锁定：[${d.id}]<br>请点击目标地标完成光轨缔结！`);
            } else {
                if (this.linkSourceNode.id !== d.id) {
                    const traceName = await AegisDialog.prompt(`为这条路线分配行走的【角色名】<br><span style="font-size:12px; color:#888;">(支持模糊快搜，留空则为普通路)</span>`, this.allCharacters);
                    const traces = (traceName && traceName.trim()) ? [traceName.trim()] : [];
                    if (traces.length > 0 && !this.allCharacters.includes(traces[0])) {
                        this.allCharacters.push(traces[0]);
                        this.initRoleSelect();
                    }
                    this.allLinks.push({ source: this.linkSourceNode.id, target: d.id, type: 'normal', bornChap: this.currentChapter, deadChap: 9999, traces: traces });
                    this.saveUniverseData(); this.syncTimeline();
                }
                this.linkSourceNode = null; 
            }
        }
        else if (this.activeTool === 'delete') {
            if (await AegisDialog.confirm(`确定将【${d.id}】及其内部所有空间彻底抹杀吗？`)) {
                this.deleteNodeRecursive(d.id); 
                if (this.currentDetailNodeId === d.id) this.closeDetailPanel();
                this.saveUniverseData(); this.syncTimeline();
            }
        }
    }

    syncTimeline() {
        const cur = this.currentChapter;
        this.renderNodes = this.allNodes.filter(n => (n.bornChap <= cur && n.deadChap >= cur) && (n.parentId === this.currentParentId));
        this.updateBreadcrumbs();
        const aliveNodeIds = new Set(this.renderNodes.map(n => n.id));
        this.renderLinks = this.allLinks.filter(l => {
                const sId = typeof l.source === 'object' ? l.source.id : l.source;
                const tId = typeof l.target === 'object' ? l.target.id : l.target;
                return cur >= l.bornChap && cur <= l.deadChap && aliveNodeIds.has(sId) && aliveNodeIds.has(tId);
            }).map(l => ({ ...l, source: typeof l.source === 'object' ? l.source.id : l.source, target: typeof l.target === 'object' ? l.target.id : l.target }));
        this.render(false); 
    }

    render(explode = false) {
        if (!this.svg) return;
        if (explode) this.renderNodes.forEach(n => { n.x = this.width / 2 + (Math.random() - 0.5) * 600; n.y = this.height / 2 + (Math.random() - 0.5) * 600; });

        const currentColor = this.getDepthColor(this.currentDepth);
        const isFocusMode = this.activeCharacter !== "ALL"; 
        let activeNodeIds = new Set();
        
        if (isFocusMode) {
            this.renderLinks.forEach(l => {
                if (l.traces && l.traces.includes(this.activeCharacter)) {
                    activeNodeIds.add(typeof l.source === 'object' ? l.source.id : l.source);
                    activeNodeIds.add(typeof l.target === 'object' ? l.target.id : l.target);
                }
            });
            this.renderNodes.forEach(n => { if (n.entities && n.entities.includes(this.activeCharacter)) activeNodeIds.add(n.id); });
        }

        this.linkElements = this.linkGroup.selectAll("line").data(this.renderLinks, d => {
            const s = typeof d.source === 'object' ? d.source.id : d.source;
            const t = typeof d.target === 'object' ? d.target.id : d.target;
            return `${s}-${t}`;
        }).join(
            enter => enter.append("line")
                .attr("class", d => (isFocusMode && d.traces && d.traces.includes(this.activeCharacter)) ? "trace-path-active" : "")
                .attr("stroke", d => (isFocusMode && d.traces && d.traces.includes(this.activeCharacter)) ? "#D32F2F" : "#4A3B32") 
                .attr("stroke-width", d => (isFocusMode && d.traces && d.traces.includes(this.activeCharacter)) ? 3 : 2) 
                .attr("stroke-opacity", d => { if (isFocusMode) return (d.traces && d.traces.includes(this.activeCharacter)) ? 1 : 0.05; return 0.5; })
                .attr("marker-end", d => (isFocusMode && d.traces && d.traces.includes(this.activeCharacter)) ? "url(#trace-arrow-trace)" : "url(#trace-arrow-path)")
                .style("filter", d => (isFocusMode && d.traces && d.traces.includes(this.activeCharacter)) ? "drop-shadow(0 0 5px rgba(211, 47, 47, 0.5))" : "none"),
            update => {
                update.attr("class", d => (isFocusMode && d.traces && d.traces.includes(this.activeCharacter)) ? "trace-path-active" : "")
                      .attr("marker-end", d => (isFocusMode && d.traces && d.traces.includes(this.activeCharacter)) ? "url(#trace-arrow-trace)" : "url(#trace-arrow-path)");
                update.transition().duration(200)
                      .attr("stroke", d => (isFocusMode && d.traces && d.traces.includes(this.activeCharacter)) ? "#D32F2F" : "#4A3B32")
                      .attr("stroke-width", d => (isFocusMode && d.traces && d.traces.includes(this.activeCharacter)) ? 3 : 2)
                      .attr("stroke-opacity", d => { if (isFocusMode) return (d.traces && d.traces.includes(this.activeCharacter)) ? 1 : 0.05; return 0.5; })
                      .style("filter", d => (isFocusMode && d.traces && d.traces.includes(this.activeCharacter)) ? "drop-shadow(0 0 5px rgba(211, 47, 47, 0.5))" : "none");
                return update;
            },
            exit => exit.transition().duration(200).style("opacity", 0).remove()
        );

        this.nodeElements = this.nodeGroup.selectAll("g.node").data(this.renderNodes, d => d.id).join(
            enter => {
                const g = enter.append("g").attr("class", "node")
                    .style("cursor", "pointer")
                    .attr("opacity", d => { if (!isFocusMode) return 1; return activeNodeIds.has(d.id) ? 1 : 0.15; })
                    .on("click", (event, d) => this.handleNodeClick(event, d))
                    .on("dblclick", (event, d) => {
                        event.stopPropagation();
                        if (!this.activeTool) {
                            this.closeDetailPanel(); 
                            d3.select(event.currentTarget).select("circle").transition().duration(200).attr("r", 40).attr("opacity", 0)
                                .on("end", () => { this.spatialPath.push(d.id); this.syncTimeline(); this.svg.call(this.zoomBehavior.transform, d3.zoomIdentity); });
                        }
                    })
                    .call(d3.drag() 
                        .on("start", (event, d) => { if (this.activeTool) return; if (!event.active) this.simulation.alphaTarget(0.3).restart(); d.fx = d.x; d.fy = d.y; })
                        .on("drag", (event, d) => { if (this.activeTool) return; d.fx = event.x; d.fy = event.y; })
                        .on("end", (event, d) => { if (this.activeTool) return; if (!event.active) this.simulation.alphaTarget(0); d.fx = null; d.fy = null; })
                    );

                /* 🚨 节点彻底恢复星芒金，剔除深色描边 */
                g.append("circle").attr("r", 0).attr("fill", currentColor).attr("stroke", "#FF9500").attr("stroke-width", 2).transition().duration(500).attr("r", 22); 
                g.append("text").text(d => d.id).attr("x", 0).attr("y", 38).attr("text-anchor", "middle").attr("font-family", "'Microsoft YaHei', sans-serif").attr("font-size", "14px").attr("font-weight", "900")
                    .attr("fill", "#5C4033").attr("stroke", "#F1E9D2").attr("stroke-width", 3).attr("paint-order", "stroke fill").style("pointer-events", "none")
                    .attr("opacity", 0).transition().duration(500).attr("opacity", 1);
                
                g.append("circle").attr("class", "child-indicator").attr("cx", 15).attr("cy", -15).attr("r", 5).attr("fill", "#D32F2F").attr("stroke", "#F1E9D2").attr("stroke-width", 2)
                    .style("pointer-events", "none").attr("display", d => this.allNodes.some(n => n.parentId === d.id) ? "block" : "none");
                return g;
            },
            update => {
                update.transition().duration(200).attr("opacity", d => { if (!isFocusMode) return 1; return activeNodeIds.has(d.id) ? 1 : 0.15; });
                update.select(".child-indicator").attr("display", d => this.allNodes.some(n => n.parentId === d.id) ? "block" : "none");
                return update;
            },
            exit => exit.transition().duration(200).attr("transform", "scale(0)").style("opacity", 0).remove() 
        );

        this.simulation.nodes(this.renderNodes).on("tick", () => {
            this.linkElements.attr("x1", d => d.source.x).attr("y1", d => d.source.y).attr("x2", d => d.target.x).attr("y2", d => d.target.y);
            this.nodeElements.attr("transform", d => `translate(${d.x},${d.y})`);
        });
        this.simulation.force("link").links(this.renderLinks);
        this.simulation.alpha(1).restart(); 
    }

    saveUniverseData() {
        const cleanLinks = this.allLinks.map(l => ({ ...l, source: typeof l.source === 'object' ? l.source.id : l.source, target: typeof l.target === 'object' ? l.target.id : l.target }));
        const mapData = { nodes: this.allNodes, links: cleanLinks };
        try { dataManager.saveWorldMap(mapData); } catch (e) { console.warn("⚠️ 写入失败", e); }
        localStorage.setItem(`aegis_map_${this.currentBookId}`, JSON.stringify(mapData));
    }

    loadUniverseData() {
        try {
            this.currentBookId = dataManager.currentBookId || "unknown_book";
            let entityMap = new Map(); 
            const realRoles = dataManager.data ? (dataManager.data.roles || []) : [];
            realRoles.forEach(r => { const rawName = r.name || r.id; entityMap.set(rawName, `👤 [角色] ${rawName}`); });

            try {
                const loreData = store.get(`anson_lore_data_${this.currentBookId}`) || [];
                loreData.forEach(item => {
                    const rawName = item.name;
                    if (!entityMap.has(rawName)) {
                        let icon = '💎'; 
                        if (item.category === '宗门' || item.category === '势力') icon = '⛩️';
                        else if (item.category === '地点' || item.category === '建筑') icon = '🏛️';
                        entityMap.set(rawName, `${icon} [${item.category || '设定'}] ${rawName}`);
                    }
                });
            } catch (e) {}

            this.allCharacters = Array.from(entityMap.values()); 
            const storedMap = dataManager.worldMap; 
            
            if (storedMap && storedMap.nodes && storedMap.nodes.length > 0) {
                this.allNodes = storedMap.nodes; 
                this.allLinks = (storedMap.links || []).map(l => ({ ...l, source: typeof l.source === 'object' ? l.source.id : l.source, target: typeof l.target === 'object' ? l.target.id : l.target }));
            } else {
                const cx = this.width / 2; const cy = this.height / 2;
                this.allNodes = [{ id: "世界中心锚点", parentId: null, x: cx, y: cy, bornChap: 1, deadChap: 9999, events: [] }];
                this.allLinks = [];
                this.saveUniverseData(); 
            }
        } catch (e) {
            console.error("读取失败", e);
            const fallback = localStorage.getItem(`aegis_map_${this.currentBookId}`);
            if (fallback) {
                const fbData = JSON.parse(fallback);
                this.allNodes = fbData.nodes || []; this.allLinks = fbData.links || []; this.allCharacters = []; 
            }
        }
        
        this.initRoleSelect();
        this.syncTimeline();
    }
}

module.exports = new TraceMapEngine();