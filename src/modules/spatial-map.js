// src/modules/spatial-map.js
// [Phase 309 Final] 四维时空罗盘引擎 (附带说明书与极客抹杀弹窗)
// 职责：绝对独立的地理层级树管理、UI渲染、坐标锚定、RAG 提示生成。

const dataManager = require('./data-manager');

const escManager = require('./esc-manager'); // 🌟 引入宇宙 ESC 统战中枢

class SpatialMapEngine {
    constructor() {
        this.isVisible = false;
        this.selectedNodeId = null;
        this.uiInjected = false;
    }

    init() {
        this.injectStyles();

        // 🌟 向 ESC 统战中枢报到：按从小到大的优先级创建
        const checkVis = (el) => el && el.style.display !== 'none' && el.style.opacity !== '0' && el.style.visibility !== 'hidden';
        
        // 登记防线 1：沙盘主窗口
        escManager.register('spatial-map-modal',
            () => checkVis(document.getElementById('spatial-modal-overlay')),
            () => this.closeModal()
        );

        // 登记防线 2：沙盘说明书 (浮在最上层)
        escManager.register('spatial-manual-modal',
            () => { const m = document.getElementById('sp-manual-overlay'); return m && m.classList.contains('show'); },
            () => { 
                const m = document.getElementById('sp-manual-overlay'); 
                if (m) { m.classList.remove('show'); setTimeout(() => m.style.display = 'none', 300); } 
            }
        );
        
        console.log("SpatialMap: 🗺️ 四维时空沙盘引擎已挂载 (已接入 V9.1 视觉与 ESC 统战中枢)！");
    }

    getPromptInjection() {
        const mapData = dataManager.worldMap || [];
        const anchorId = dataManager.currentAnchorId;
        if (!anchorId || mapData.length === 0) return "";

        let path = [];
        let envRules = [];
        let curr = mapData.find(n => n.id === anchorId);
        
        while (curr) {
            path.unshift(curr.name);
            if (curr.desc) envRules.unshift(`[${curr.name}]: ${curr.desc}`);
            curr = mapData.find(n => n.id === curr.parentId);
        }

        if (path.length === 0) return "";

        let injection = `\n\n### 【绝对时空坐标锁定】\n`;
        injection += `主角当前正处于以下地理层级：【${path.join(" -> ")}】。\n`;
        if (envRules.length > 0) {
            injection += `此地的空间环境与物理法则如下：\n${envRules.join("\n")}\n`;
        }
        injection += `(最高警告：接下来的续写必须严格符合当前所处的地理环境与法则！绝不可写出与此地相悖的风景或人物！若要离开，必须写出明确的跨空间移动动作！)\n`;
        
        return injection;
    }

    injectStyles() {
        if (document.getElementById('spatial-map-css')) return;
        const style = document.createElement('style');
        style.id = 'spatial-map-css';
        style.innerHTML = `
            /* 🌟 全域模态背景 (遵照指令：10px 高斯模糊白膜，透视底层编辑器) */
            #spatial-modal-overlay {
                position: fixed; top: 0; left: 0; width: 100vw; height: 100vh;
                background: rgba(255, 255, 255, 0.08) !important; 
                backdrop-filter: blur(10px) !important; -webkit-backdrop-filter: blur(10px) !important; 
                z-index: 100000; display: none; align-items: center; justify-content: center;
                opacity: 0; visibility: hidden; transition: opacity 0.5s cubic-bezier(0.16, 1, 0.3, 1);
            }
            #spatial-modal-overlay.show { opacity: 1; visibility: visible; }
            
            /* 🌟 [A.E.G.I.S V11] 专属空间隔离面板：沿用原生暗绿基底，升级极光玻璃骨架 */
            .spatial-map-aurora-panel {
                width: 820px; height: 560px; 
                background: linear-gradient(135deg, rgb(22, 26, 34) 0%, rgb(10, 12, 16) 100%) !important; /* 纯净实色防撕裂 */
                backdrop-filter: blur(20px) !important; -webkit-backdrop-filter: blur(20px) !important;
                border: 1px solid rgba(52, 199, 89, 0.4) !important; 
                border-radius: 30px !important; 
                clip-path: none !important; 
                box-shadow: 0 40px 80px rgba(0,0,0,0.8), inset 0 0 30px rgba(52, 199, 89, 0.15) !important;
                display: flex; flex-direction: column; overflow: hidden; 
                transform: translateY(40px) scale(0.95); transition: all 0.6s cubic-bezier(0.16, 1, 0.3, 1);
            }
            #spatial-modal-overlay.show .spatial-map-aurora-panel { transform: translateY(0) scale(1); }
            
            /* 🌟 顶部光脉冲控制台 */
            .spatial-header { 
                height: 60px; padding: 0 30px; display: flex; justify-content: space-between; align-items: center; 
                border-bottom: 1px solid rgba(52,199,89,0.3); 
                background: linear-gradient(90deg, rgba(52,199,89,0.1) 0%, transparent 100%);
            }
            .spatial-title-wrapper { display: flex; align-items: center; gap: 15px; }
            .spatial-title { 
                font-family: 'Courier New', Consolas, monospace; font-size: 18px; font-weight: 900; 
                color: #fff; letter-spacing: 2px; text-shadow: 0 0 10px #34C759, 0 0 20px #34C759; 
                display: flex; align-items: center; gap: 10px;
            }
            /* 🚨 光标已彻底拔除，保留标题纯净形态 */
            
            /* =========================================================
               🌟 [A.E.G.I.S V11.3] Comet-Strike Tactical Close Key (绝对隔离)
               ========================================================= */
            @keyframes sm-comet-holo-spin { 0% { transform: translate(-50%, -50%) rotate(0deg); } 100% { transform: translate(-50%, -50%) rotate(360deg); } }
            @keyframes sm-move-up-alternate {
                0% { transform: translateY(0); } 50% { transform: translateY(80%); }
                51% { transform: translateY(-80%); } to { transform: translateY(0); }
            }

            .spatial-map-comet-close-btn {
                position: relative; display: inline-flex; align-items: center; justify-content: center;
                background-color: transparent; border: 0; box-sizing: border-box;
                font-family: 'Microsoft YaHei', sans-serif; font-weight: 900;
                min-width: auto; padding: 3px; border-radius: 30px !important;
                overflow: hidden; cursor: pointer; transition: transform 0.2s, box-shadow 0.3s; box-shadow: 0 4px 15px rgba(0,0,0,0.1);
                transform: scale(0.85); margin-left: 15px;
            }
            .spatial-map-comet-close-btn:active, .spatial-map-comet-close-btn:focus { outline: 0; }

            .spatial-map-comet-close-btn::before {
                content: ''; position: absolute; top: 50%; left: 50%; width: 300%; aspect-ratio: 1/1;
                /* 🚨 调整流光比例：放大绿色占比，形成清晰的绿-白-绿拖尾 */
                background: conic-gradient(from 0deg, transparent 0%, transparent 40%, #34C759 70%, #ffffff 95%, #34C759 100%);
                animation: sm-comet-holo-spin 1.5s linear infinite; opacity: 0; transition: opacity 0.3s ease; z-index: 0;
            }

            .spatial-map-comet-close-btn .armor-core {
                position: relative; z-index: 1; background: #0B0E14; /* 深邃黑核 */
                border-radius: 27px; width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; overflow: hidden;
            }

            /* 🚨 核心修复：删除 filter: brightness(2)，防止绿色被 200% 亮度强制漂白！ */
            .spatial-map-comet-close-btn:hover::before { opacity: 1; }
            /* 🚨 核心修改：彻底删除红色/绿色外发光 (光晕)，仅保留基础阴影以防塌陷 */
            .spatial-map-comet-close-btn:hover { box-shadow: 0 4px 15px rgba(0,0,0,0.1); }
            .spatial-map-comet-close-btn:active { transform: scale(0.78); }

            .spatial-map-comet-close-btn .text-container { display: block; padding: 6px 20px; z-index: 2; position: relative; }
            .spatial-map-comet-close-btn .text { display: block; position: relative; color: #FF2D55; transition: color 0.3s ease; font-size: 14px; }
            .spatial-map-comet-close-btn:hover .text { color: #ffffff; animation: sm-move-up-alternate 0.3s forwards; }

            .spatial-map-comet-close-btn .armor-core:after, .spatial-map-comet-close-btn .armor-core:before {
                --skew: 0.2; background: #FF2D55; content: ""; display: block; height: 102%;
                left: calc(-50% - 50% * var(--skew)); pointer-events: none; position: absolute; top: -104%; z-index: 1;
                transform: skew(calc(150deg * var(--skew))) translateY(var(--progress, 0)); transition: transform 0.2s ease; width: 100%;
            }
            .spatial-map-comet-close-btn .armor-core:after { --progress: 0%; left: calc(50% + 50% * var(--skew)); top: 102%; z-index: 1; }
            .spatial-map-comet-close-btn:hover .armor-core:before { --progress: 100%; }
            .spatial-map-comet-close-btn:hover .armor-core:after { --progress: -102%; }

            /* =========================================================================
               🌟 [Feature] A.E.G.I.S V11.4 - Pill-Expand Tactical Help Key (绝对隔离)
               ========================================================================= */
            .spatial-map-help-expand-btn { 
                display: inline-flex; align-items: center; justify-content: flex-start; 
                width: 28px; height: 28px; border: none; border-radius: 50%; cursor: pointer; 
                position: relative; overflow: hidden; transition-duration: 0.3s; 
                box-shadow: 2px 2px 10px rgba(0, 0, 0, 0.5); 
                /* 采用与图谱一致的深邃绿光渐变 */
                background: linear-gradient(250deg, rgba(52, 199, 89, 0.8) 15%, rgba(0, 198, 255, 0.8) 65%); 
                margin-left: 15px; vertical-align: middle;
            } 
            .spatial-map-help-expand-btn .sm-help-sign { 
                width: 100%; transition-duration: 0.3s; display: flex; align-items: center; justify-content: center; 
                color: white; font-size: 14px; font-family: monospace; font-weight: 900; text-shadow: 0 0 5px rgba(255,255,255,0.5); 
            } 
            .spatial-map-help-expand-btn .sm-help-text { 
                position: absolute; right: 0%; width: 0%; opacity: 0; color: white; font-size: 12px; 
                font-family: 'Microsoft YaHei', sans-serif; font-weight: 900; transition-duration: 0.3s; white-space: nowrap; 
            } 
            .spatial-map-help-expand-btn:hover { 
                width: 85px; border-radius: 28px; transition-duration: 0.3s; box-shadow: 0 0 15px rgba(52, 199, 89, 0.6); 
            } 
            .spatial-map-help-expand-btn:hover .sm-help-sign { width: 30%; transition-duration: 0.3s; padding-left: 8px; } 
            .spatial-map-help-expand-btn:hover .sm-help-text { opacity: 1; width: 70%; transition-duration: 0.3s; padding-right: 8px; } 
            .spatial-map-help-expand-btn:active { transform: translate(1px, 1px); }

            .spatial-body { flex: 1; display: flex; overflow: hidden; position: relative;}
            
            .spatial-tree-pane { width: 320px; border-right: 1px dashed rgba(255,255,255,0.1); display: flex; flex-direction: column; background: rgba(255,255,255,0.01); }
            .spatial-toolbar { padding: 15px; border-bottom: 1px solid rgba(255,255,255,0.05); display: flex; gap: 10px; }
            
            /* =========================================================
               🌟 [A.E.G.I.S V11.5] Fusion-Edge Tracing Button 边缘追踪引擎 (绝对隔离)
               ========================================================= */
            @keyframes spatial-map-fusion-trace-spin {
                0% { transform: translate(-50%, -50%) rotate(0deg); }
                100% { transform: translate(-50%, -50%) rotate(360deg); }
            }

            /* 主题色彩弹药匣 */
            .theme-green  { --edge-static: #34C759; --flow-head: #a3ffb6; }
            .theme-red    { --edge-static: #FF3B30; --flow-head: #ff5e55; }
            .theme-blue   { --edge-static: #00C6FF; --flow-head: #00f2fe; }

            /* 核心外层装甲：绝对禁止外发光污染，保持克制锐利 */
            button.spatial-map-fusion-btn {
                position: relative; display: inline-flex; align-items: center; justify-content: center;
                background-color: var(--edge-static); 
                border: 0 !important; box-sizing: border-box; color: #ffffff;
                font-family: 'Courier New', Consolas, monospace; font-weight: 900;
                min-width: 130px; border-radius: 12px !important; 
                padding: 2px !important; 
                overflow: hidden !important; 
                cursor: pointer; transition: transform 0.2s;
                box-shadow: none !important; /* 🚨 强制拦截指令生效：无阴影 */
                clip-path: none !important;
            }
            button.spatial-map-fusion-btn:active, button.spatial-map-fusion-btn:hover { outline: 0; }

            /* 流光追踪引擎 */
            button.spatial-map-fusion-btn::before {
                content: ''; position: absolute; top: 50%; left: 50%; width: 300%; aspect-ratio: 1/1;
                background: conic-gradient(from 0deg, transparent 0%, transparent 70%, var(--flow-head) 90%, #ffffff 100%);
                animation: spatial-map-fusion-trace-spin 1.5s linear infinite; 
                opacity: 0; transition: opacity 0.3s ease; z-index: 0;
            }
            button.spatial-map-fusion-btn:hover::before { opacity: 1; }

            /* 遮罩内芯 (暗物质核心) */
            button.spatial-map-fusion-btn span.btn-inner {
                position: relative; z-index: 1; 
                background-color: rgb(8, 12, 22) !important; 
                border-radius: 10px !important; 
                padding: 10px 20px !important; width: 100%; height: 100%;
                display: flex; align-items: center; justify-content: center; 
                transition: background-color 0.3s;
                letter-spacing: 1px; font-size: 13px;
            }

            /* 交互与封印态 */
            button.spatial-map-fusion-btn:hover span.btn-inner { background-color: rgb(15, 22, 38) !important; }
            button.spatial-map-fusion-btn:active { transform: scale(0.95); }
            button.spatial-map-fusion-btn:disabled { cursor: not-allowed; opacity: 0.5; filter: grayscale(1); }
            button.spatial-map-fusion-btn:disabled::before { display: none; }

            /* 列表与树结构 */
            .spatial-tree-list { flex: 1; overflow-y: auto; padding: 15px; }
            .spatial-tree-list::-webkit-scrollbar { width: 4px; } .spatial-tree-list::-webkit-scrollbar-thumb { background: rgba(52,199,89,0.3); }
            
            /* 🌟 树形节点 V9.1 机甲化 */
            .spatial-node { 
                padding: 10px 12px; margin-bottom: 6px; cursor: pointer; display: flex; align-items: center; gap: 8px; 
                font-family: 'Microsoft YaHei', sans-serif; font-size: 13px; color: #ddd; transition: all 0.3s; 
                border: 1px solid transparent; border-left: 3px solid transparent; border-radius: 0; background: rgba(0,0,0,0.4);
                clip-path: polygon(8px 0, 100% 0, 100% calc(100% - 8px), calc(100% - 8px) 100%, 0 100%, 0 8px);
            }
            .spatial-node:hover { background: rgba(52,199,89,0.1); border-left-color: rgba(52,199,89,0.5); transform: translateX(4px); }
            .spatial-node.selected { background: rgba(52,199,89,0.15); border-color: rgba(52,199,89,0.3); border-left: 4px solid #34C759; color: white; font-weight: bold; }
            .spatial-node.anchored { background: rgba(52, 199, 89, 0.1); border-color: rgba(52,199,89,0.3); border-left: 4px solid #34C759; box-shadow: none; }
            
            .node-icon { font-size: 14px; opacity: 0.8; color: #34C759; }
            .node-anchor-badge { margin-left: auto; font-size: 10px; background: #34C759; color: black; padding: 4px 8px; font-weight: 900; font-family: 'Courier New', monospace; box-shadow: 0 0 10px rgba(52,199,89,0.5); clip-path: polygon(4px 0, 100% 0, 100% calc(100% - 4px), calc(100% - 4px) 100%, 0 100%, 0 4px); }
            
            .spatial-detail-pane { flex: 1; padding: 25px; display: flex; flex-direction: column; gap: 20px; }
            
            /* 🌟 输入框 V9.2 - 全域能量绿防线 */
            .sp-input { 
                background: rgba(0,0,0,0.6); color: white; border: 1px solid rgba(255,255,255,0.15); 
                /* 🚨 核心：常态保持左侧粗壮的能量绿线 */
                border-left: 3px solid #34C759; 
                padding: 14px; font-size: 13px; outline: none; transition: all 0.3s; 
                width: 100%; box-sizing: border-box; font-family: 'Microsoft YaHei', sans-serif; border-radius: 0;
            }
            /* 🚨 核心：获取焦点时，四面边框全部变绿，并加上内部发光 */
            .sp-input:focus { border-color: #34C759; box-shadow: inset 0 0 15px rgba(52,199,89,0.15), 0 0 8px rgba(52,199,89,0.2); }
            /* 🚨 核心：所有标题文本全部锁定为能量绿 */
            .sp-label { font-size: 12px; font-family: 'Courier New', monospace; color: #34C759; font-weight: 900; letter-spacing: 1px; display: block; margin-bottom: 8px; }

            /* 🌟 底盘控制区：左侧控制、右侧执行的机甲美学 */
            .sp-action-bar { 
                display: flex; justify-content: space-between; align-items: flex-end; 
                margin-top: auto; padding-top: 15px; border-top: 1px dashed rgba(255,255,255,0.05); 
            }
            .sp-action-left { display: flex; gap: 15px; }

            /* 专属说明书弹窗 V9.1 (悬浮透视重构版) */
            #sp-manual-overlay {
                position: fixed; top: 0; left: 0; width: 100vw; height: 100vh;
                /* 同步全局白膜视界 */
                background: rgba(255, 255, 255, 0.08) !important; 
                backdrop-filter: blur(10px) !important; -webkit-backdrop-filter: blur(10px) !important; 
                z-index: 10000000;
                display: none; align-items: center; justify-content: center; opacity: 0; transition: opacity 0.3s;
            }
            #sp-manual-overlay.show { display: flex; opacity: 1; }
            
            .sp-manual-card { 
                width: 480px; 
                background: linear-gradient(135deg, rgb(22, 26, 34) 0%, rgb(10, 12, 16) 100%) !important; /* 纯净实色防撕裂 */
                border: 1px solid rgba(52, 199, 89, 0.4) !important; border-left: 4px solid #34C759 !important; 
                border-radius: 30px !important; /* 彻底统御极光圆角 */
                box-shadow: 0 40px 80px rgba(0,0,0,0.8), inset 0 0 30px rgba(52, 199, 89, 0.15) !important; 
                display: flex; flex-direction: column; overflow: hidden; transform: scale(0.95); transition: all 0.3s; 
                clip-path: none !important; /* 剥除切角 */
            }
            #sp-manual-overlay.show .sp-manual-card { transform: scale(1); }
            
            .sp-manual-header { padding: 20px 30px; display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid rgba(52,199,89,0.2); background: rgba(0,0,0,0.4); }
            .sp-manual-title { font-family: 'Courier New', monospace; font-size: 16px; font-weight: 900; letter-spacing: 2px; color: #34C759; text-shadow: 0 0 10px rgba(52,199,89,0.5); }
            .sp-manual-body { padding: 25px; color: rgba(255,255,255,0.8); font-size: 13px; line-height: 1.6; }
            
            .sp-manual-section { 
                margin-bottom: 20px; background: rgba(0,0,0,0.4); padding: 15px; 
                border-radius: 12px; /* 圆角化 */
                border: 1px solid rgba(255,255,255,0.05); 
                clip-path: none; 
            }
            .sp-manual-section h4 { font-family: 'Courier New', monospace; margin: 0 0 8px 0; font-size: 14px; font-weight: 900; letter-spacing: 1px; color: #34C759; }
            .sp-manual-section p { margin: 0; font-family: 'Microsoft YaHei', sans-serif; }
        `;
        document.head.appendChild(style);
    }

    injectUI() {
        if (this.uiInjected || document.getElementById('spatial-modal-overlay')) return;
        const html = `
            <div id="spatial-modal-overlay">
                <div class="spatial-map-aurora-panel">
                    <div class="spatial-header">
                        <div class="spatial-title-wrapper">
                            <span class="spatial-title">四维时空罗盘</span>
                            <button id="btn-sp-manual" class="spatial-map-help-expand-btn" title="查阅全息说明书">
                                <span class="sm-help-sign">?</span>
                                <span class="sm-help-text">说明书</span>
                            </button>
                        </div>
                        <button id="btn-spatial-close" class="spatial-map-comet-close-btn" title="退出沙盘">
                            <span class="armor-core"><span class="text-container"><span class="text">关闭</span></span></span>
                        </button>
                    </div>
                    <div class="spatial-body">
                        <div class="spatial-tree-pane">
                            <div class="spatial-toolbar">
                                <button id="btn-sp-add-root" class="spatial-map-fusion-btn theme-green"><span class="btn-inner">新建大洲</span></button>
                                <button id="btn-sp-add-child" class="spatial-map-fusion-btn theme-green"><span class="btn-inner">建立下级</span></button>
                            </div>
                            <div class="spatial-tree-list" id="spatial-tree-container"></div>
                        </div>
                        <div class="spatial-detail-pane" id="spatial-detail-container" style="opacity: 0.3; pointer-events: none;">
                            <div>
                                <span class="sp-label">地理节点名称</span>
                                <input type="text" id="sp-name" class="sp-input" placeholder="例如：灵剑宗后山" style="font-weight:bold; color:#34C759;">
                            </div>
                            <div>
                                <span class="sp-label">外观描述 (城池 / 建筑 / 地貌形制)</span>
                                <textarea id="sp-appearance" class="sp-input" style="height: 65px; resize: none;" placeholder="例如：由青铜与黑曜石铸造的浮空城池，四周环绕着终年不散的雷霆..."></textarea>
                            </div>
                            <div>
                                <span class="sp-label">环境与物理法则</span>
                                <textarea id="sp-desc" class="sp-input" style="height: 75px; resize: none;" placeholder="例如：此地灵气极为狂暴，常年冰雪覆盖。禁飞，踏空者会被阵法抹杀。"></textarea>
                            </div>
                            
                            <div class="sp-action-bar" style="margin-bottom: 5px;">
                                <div class="sp-action-left">
                                    <button id="btn-sp-save" class="spatial-map-fusion-btn theme-green"><span class="btn-inner">保存变更</span></button>
                                    <button id="btn-sp-del" class="spatial-map-fusion-btn theme-red"><span class="btn-inner">摧毁节点</span></button>
                                </div>
                                <button id="btn-sp-anchor" class="spatial-map-fusion-btn theme-blue"><span class="btn-inner">锚定此处</span></button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div id="sp-manual-overlay">
                <div class="sp-manual-card">
                    <div class="sp-manual-header">
                        <span class="sp-manual-title">四维时空罗盘说明书</span>
                        <button id="btn-close-sp-manual" class="spatial-map-comet-close-btn" title="关闭说明书">
                            <span class="armor-core"><span class="text-container"><span class="text">关闭</span></span></span>
                        </button>
                    </div>
                    <div class="sp-manual-body">
                        <div class="sp-manual-section">
                            <h4>第一步：构筑世界沙盘</h4>
                            <p>点击左侧【新建大洲】或【建立下级】，搭建出您的地理层级树。例如：<br><span style="color:#aaa;">修真界 -> 东荒 -> 灵剑宗 -> 藏经阁</span></p>
                        </div>
                        <div class="sp-manual-section">
                            <h4>第二步：制定空间法则</h4>
                            <p>在右侧面板中，您可以为该地点写入物理法则与环境描写。这是专门写给系统看的基础防线。</p>
                        </div>
                        <div class="sp-manual-section">
                            <h4>第三步：锚定主角坐标</h4>
                            <p>当主角移动到某地时，选中该节点并点击底部的【将主角锚定于此】。接下来的所有续写，都会被强行注入该地的空间法则，彻底终结瞬移现象！</p>
                        </div>
                    </div>
                </div>
            </div>
        `;
        document.body.insertAdjacentHTML('beforeend', html);
        this.bindEvents(); 
        this.uiInjected = true;
    }

    bindEvents() {
        document.getElementById('btn-spatial-close').onclick = () => this.closeModal();
        document.getElementById('btn-sp-add-root').onclick = () => this.addNode(null);
        document.getElementById('btn-sp-add-child').onclick = () => this.addNode(this.selectedNodeId);
        
        document.getElementById('btn-sp-save').onclick = () => this.saveNodeDetails();
        document.getElementById('btn-sp-del').onclick = () => this.deleteNode();
        document.getElementById('btn-sp-anchor').onclick = () => this.setAnchor();

        // 绑定说明书事件
        const btnManual = document.getElementById('btn-sp-manual');
        const manualOverlay = document.getElementById('sp-manual-overlay');
        const btnCloseManual = document.getElementById('btn-close-sp-manual');

        if (btnManual && manualOverlay) {
            btnManual.onclick = (e) => {
                e.stopPropagation();
                manualOverlay.style.display = 'flex';
                requestAnimationFrame(() => manualOverlay.classList.add('show'));
            };
        }
        if (btnCloseManual && manualOverlay) {
            btnCloseManual.onclick = () => {
                manualOverlay.classList.remove('show');
                setTimeout(() => manualOverlay.style.display = 'none', 300);
            };
        }

        document.getElementById('spatial-modal-overlay').addEventListener('mousedown', (e) => {
            if (e.target.id === 'spatial-modal-overlay') this.closeModal();
        });
    }

    openModal() {
        try {
            this.injectUI(); 
            this.renderTree();
            const overlay = document.getElementById('spatial-modal-overlay');
            if (overlay) {
                overlay.style.display = 'flex';
                requestAnimationFrame(() => overlay.classList.add('show'));
                this.isVisible = true;
            }
        } catch (err) {
            console.error("SpatialMap 开启失败:", err);
            alert("罗盘唤醒受阻: " + err.message);
        }
    }

    closeModal() {
        const overlay = document.getElementById('spatial-modal-overlay');
        if(overlay) {
            overlay.classList.remove('show');
            setTimeout(() => overlay.style.display = 'none', 300);
            this.isVisible = false;
        }
    }

    renderTree() {
        const container = document.getElementById('spatial-tree-container');
        if (!container) return;
        container.innerHTML = '';
        
        // 🚨 核心修复：兼容新旧两种数据结构，精准提取 nodes 数组
        let mapData = [];
        if (Array.isArray(dataManager.worldMap)) {
            mapData = dataManager.worldMap;
        } else if (dataManager.worldMap && Array.isArray(dataManager.worldMap.nodes)) {
            mapData = dataManager.worldMap.nodes;
        }
        
        const anchorId = dataManager.currentAnchorId;

        const renderNodes = (parentId, depth) => {
            const children = mapData.filter(n => n.parentId === parentId);
            children.forEach(node => {
                // --- [INSERT START] ---
                const el = document.createElement('div');
                const isAnchored = node.id === anchorId;
                el.className = `spatial-node ${this.selectedNodeId === node.id ? 'selected' : ''} ${isAnchored ? 'anchored' : ''}`;
                el.style.paddingLeft = `${10 + depth * 15}px`;
                
                // 替换为极简极客符号
                let icon = depth === 0 ? '■' : (depth === 1 ? '▶' : '-');
                el.innerHTML = `
                    <span class="node-icon">${icon}</span>
                    <span style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${node.name}</span>
                    ${isAnchored ? '<span class="node-anchor-badge">当前坐标</span>' : ''}
                `;
                
                el.onclick = () => {
                    this.selectedNodeId = node.id;
                    this.renderTree();
                    this.loadNodeDetails(node);
                };
                container.appendChild(el);
                
                renderNodes(node.id, depth + 1); 
            });
        };

        renderNodes(null, 0);

        if (mapData.length === 0) {
            container.innerHTML = '<div style="color:#666; text-align:center; padding: 20px; font-size:12px;">系统尚未建立任何时空坐标</div>';
            const detailPane = document.getElementById('spatial-detail-container');
            if (detailPane) {
                detailPane.style.opacity = '0.3';
                detailPane.style.pointerEvents = 'none';
            }
        }
    }

    // 🚨 核心辅助方法：安全获取 nodes 数组
    _getSafeNodes() {
        if (Array.isArray(dataManager.worldMap)) return dataManager.worldMap;
        if (dataManager.worldMap && Array.isArray(dataManager.worldMap.nodes)) return dataManager.worldMap.nodes;
        return [];
    }

    // 🚨 核心辅助方法：安全保存数据，保留可能存在的 links
    _safeSaveMap(newNodes) {
        if (dataManager.worldMap && !Array.isArray(dataManager.worldMap)) {
            dataManager.saveWorldMap({ ...dataManager.worldMap, nodes: newNodes });
        } else {
            dataManager.saveWorldMap(newNodes);
        }
    }

    addNode(parentId) {
        const nodes = this._getSafeNodes();
        const newNode = {
            id: 'loc_' + Date.now(),
            parentId: parentId,
            name: parentId ? '未命名区域' : '未命名大洲',
            appearance: '', 
            desc: ''
        };
        nodes.push(newNode);
        this._safeSaveMap(nodes);
        this.selectedNodeId = newNode.id;
        this.renderTree();
        this.loadNodeDetails(newNode);
    }

    loadNodeDetails(node) {
        const pane = document.getElementById('spatial-detail-container');
        if(!pane) return;
        pane.style.opacity = '1';
        pane.style.pointerEvents = 'auto';
        
        document.getElementById('sp-name').value = node.name || '';
        if (document.getElementById('sp-appearance')) document.getElementById('sp-appearance').value = node.appearance || '';
        document.getElementById('sp-desc').value = node.desc || '';
        
        const btnAnchor = document.getElementById('btn-sp-anchor');
        if (dataManager.currentAnchorId === node.id) {
            btnAnchor.innerHTML = '<span class="btn-inner">已锁定此坐标</span>';
            btnAnchor.disabled = true;
            btnAnchor.style.background = '';
            btnAnchor.style.color = '';
        } else {
            btnAnchor.innerHTML = '<span class="btn-inner">锚定此处</span>';
            btnAnchor.disabled = false;
            btnAnchor.style.background = '';
            btnAnchor.style.color = '';
        }
    }

    saveNodeDetails() {
        if (!this.selectedNodeId) return;
        const nodes = this._getSafeNodes();
        const node = nodes.find(n => n.id === this.selectedNodeId);
        if (node) {
            node.name = document.getElementById('sp-name').value.trim() || '未知区域';
            if (document.getElementById('sp-appearance')) node.appearance = document.getElementById('sp-appearance').value.trim();
            node.desc = document.getElementById('sp-desc').value.trim();
            this._safeSaveMap(nodes);
            this.renderTree();
            if(window.showIOSNotify) window.showIOSNotify("时空节点已刻录");
        }
    }

    async deleteNode() {
        if (!this.selectedNodeId) return;
        
        let nodes = this._getSafeNodes();
        const node = nodes.find(n => n.id === this.selectedNodeId);
        const nodeName = node ? node.name : '未知区域';

        // 🌟 核心接入：呼叫全局 OBLITERATION PROTOCOL 引擎！
        const isConfirmed = await window.ansonConfirm(`
            系统侦测到您正在尝试摧毁 <span style="color:#FFF; font-weight:bold; font-size:15px; text-shadow:0 0 8px #FF3B30;">【${nodeName}】</span>。<br><br>
            此指令将触发级联崩溃，该节点及其下属的<span style="color:#fff;font-weight:bold;">所有空间维度</span>将永久被数据黑洞吞噬。<br>
            您确定要执行降维打击吗？
        `);
        
        if (!isConfirmed) return;
        
        const idsToDelete = new Set([this.selectedNodeId]);
        let changed = true;
        while(changed) {
            changed = false;
            nodes.forEach(n => {
                if (idsToDelete.has(n.parentId) && !idsToDelete.has(n.id)) {
                    idsToDelete.add(n.id);
                    changed = true;
                }
            });
        }

        nodes = nodes.filter(n => !idsToDelete.has(n.id));
        if (idsToDelete.has(dataManager.currentAnchorId)) {
            dataManager.setSpatialAnchor(null);
        }

        this._safeSaveMap(nodes);
        this.selectedNodeId = null;
        const detailPane = document.getElementById('spatial-detail-container');
        if (detailPane) {
            detailPane.style.opacity = '0.3';
            detailPane.style.pointerEvents = 'none';
        }
        this.renderTree();
    }

    setAnchor() {
        if (!this.selectedNodeId) return;
        dataManager.setSpatialAnchor(this.selectedNodeId);
        this.loadNodeDetails({id: this.selectedNodeId}); 
        this.renderTree();
        
        const mapData = dataManager.worldMap || [];
        const node = mapData.find(n => n.id === this.selectedNodeId);
        if(window.showIOSNotify) window.showIOSNotify(`空间雷达已锁定：${node.name}，系统将强行带入此地法则。`);
    }
}

module.exports = new SpatialMapEngine();