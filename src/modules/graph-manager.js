// src/modules/graph-manager.js
// [Phase 142 Final] 全息图谱引擎 - 第四维时间轴 & 万物实体创建面板
// 修复：全面解决括号错位崩溃、双击黑块残留、以及聚光灯下连线变白的问题。

const dataManager = require('./data-manager');
const roleUI = require('./role-ui');
const blurManager = require('./blur-manager'); // 🌟 引入刚建好的模糊管理器
const perfMatrix = require('./performance-matrix'); // 🌟 引入全域算力统战中枢

let vis;
try { vis = require('vis-network/standalone'); } catch (e) { console.error("Vis-Network missing"); }

// =========================================================================
// 🏛️ [第一层：原版图谱引擎]
// =========================================================================
class GraphManager {
    constructor() {
        this.network = null;
        this.mode = 'VIEW';
        this.currentStage = 1;
        this.tempLinkSource = null;
        this.tempLinkTarget = null;
        this.nodesLocked = false;
        this.escBound = false;
        this.gradientEdges = [];

        this.visualConfig = {
            "天命主角": { color: '#FFD700', size: 150, shadow: '#FFA500' },
            "主角阵营": { color: '#FFD700', size: 45, shadow: '#FFA500' },
            "中立阵营": { color: '#8D6E63', size: 30, shadow: '#5D4037' },
            "路人阵营": { color: '#5AC8FA', size: 20, shadow: '#007AFF' },
            "金手指/特殊": { color: '#2E2E2E', size: 35, shadow: '#FFD700', border: '#FFD700' },
            "default": { color: '#ffffff', size: 25, shadow: '#007AFF' }
        };
    }

    init() {
        this.injectBaseHTML();        // 🌟 [新增] 第0步：全权接管物理 DOM 的动态生成！
        this.injectMainGraphStyles(); // 🌟 [A.E.G.I.S] 强行接管图谱主装甲
        this.injectEntityUI();
        this.bindEvents();
        this.injectGodModeButton();
        window.holographicGraph = this;
    }

    // 🌟 [绝对接管] 动态构建整个全息图谱的 HTML 底座，让 index.html 保持纯净
    injectBaseHTML() {
        if (document.getElementById('graph-modal')) return;

        const html = `
        <div id="graph-modal" class="modal-overlay" style="display: none; z-index: 10000; background: rgba(5, 5, 8, 0.5) !important;">
            <div class="macos-graph-window graph-manager-aurora-panel" style="position: relative; display: flex; flex-direction: column; width: 90vw; height: 85vh; margin: auto; transform: translateZ(0) !important;">
                
                <div class="macos-window-header">
                    <div class="window-title" style="font-family: 'Microsoft YaHei', sans-serif !important; font-size: 18px !important; font-weight: 900 !important; color: #AF52DE !important; letter-spacing: 2px !important; text-shadow: 0 0 15px rgba(175, 82, 222, 0.5) !important; display: flex; align-items: center;">宇宙全息图谱</div>
                    </div>

                <div class="graph-toolbar-horizontal unified-dashboard">
                    <button id="btn-graph-add" class="graph-tool-pill graph-manager-fusion-btn theme-blue"><span class="btn-inner">新建角色</span></button>
                    <button id="btn-graph-link" class="graph-tool-pill graph-manager-fusion-btn theme-yellow"><span class="btn-inner">新建连线</span></button>
                    <button id="btn-graph-del" class="graph-tool-pill graph-manager-fusion-btn theme-red"><span class="btn-inner">删除选中</span></button>
                    <div class="stage-switcher" id="graph-stage-switcher"></div>
                </div>

                <div id="3d-graph-container" style="flex: 1; background: transparent; position: relative; overflow: hidden; border-radius: 0 0 24px 24px;"></div>

                <div class="graph-view-controls" style="position: absolute; bottom: 25px; right: 25px; display: flex; flex-direction: column; gap: 10px; z-index: 100;">
                    <button class="view-control-btn" id="btn-graph-reset" title="重置视角 (归位)" style="width: 36px; height: 36px; border-radius: 10px; background: rgba(12,16,26,0.85); border: 1px solid rgba(0,198,255,0.4); color: #00C6FF; font-weight: 900; font-size: 13px; cursor: pointer; transition: 0.2s; box-shadow: 0 4px 10px rgba(0,0,0,0.5); font-family: 'Microsoft YaHei', sans-serif;">归</button>
                    <button class="view-control-btn" id="btn-graph-zoom-in" title="放大图谱 (+)" style="width: 36px; height: 36px; border-radius: 10px; background: rgba(12,16,26,0.85); border: 1px solid rgba(0,198,255,0.4); color: #00C6FF; font-weight: 900; font-size: 18px; cursor: pointer; transition: 0.2s; box-shadow: 0 4px 10px rgba(0,0,0,0.5); font-family: 'Courier New', monospace;">+</button>
                    <button class="view-control-btn" id="btn-graph-zoom-out" title="缩小图谱 (-)" style="width: 36px; height: 36px; border-radius: 10px; background: rgba(12,16,26,0.85); border: 1px solid rgba(0,198,255,0.4); color: #00C6FF; font-weight: 900; font-size: 18px; cursor: pointer; transition: 0.2s; box-shadow: 0 4px 10px rgba(0,0,0,0.5); font-family: 'Courier New', monospace;">-</button>
                    <button class="view-control-btn" id="btn-graph-lock" title="锁定 / 解锁当前位置" style="width: 36px; height: 36px; border-radius: 10px; background: rgba(12,16,26,0.85); border: 1px solid rgba(0,198,255,0.4); color: #00C6FF; font-weight: 900; font-size: 13px; cursor: pointer; transition: 0.2s; box-shadow: 0 4px 10px rgba(0,0,0,0.5); font-family: 'Microsoft YaHei', sans-serif;">锁</button>
                </div>
            </div>
        </div>

        <div id="link-name-modal" class="modal-overlay" style="display: none; z-index: 10001; background: rgba(0,0,0,0.6); transform: translateZ(0); align-items: center; justify-content: center;">
            <style>
            .link-input-pro { background: rgba(0,0,0,0.3) !important; color: white !important; border: 1px solid rgba(255,255,255,0.15) !important; padding: 12px 16px !important; border-radius: 10px !important; font-size: 14px !important; outline: none !important; transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1) !important; width: 100%; box-sizing: border-box; }
            .link-input-pro:focus { border-color: #00C6FF !important; box-shadow: 0 0 12px rgba(0,198,255,0.3) !important; }
            .link-opt-pro { padding: 12px 16px; cursor: pointer; color: rgba(255,255,255,0.8); font-size: 13px; transition: background-color 0.2s, color 0.2s; border-bottom: 1px solid rgba(255,255,255,0.05); display: flex; align-items: center; gap: 8px; white-space: nowrap; }
            .link-opt-pro:last-child { border-bottom: none; }
            .link-opt-pro:hover { background: rgba(0, 198, 255, 0.15); color: #00C6FF; }
            </style>

            <div style="width: 720px; background: rgba(15, 15, 18, 0.95); border: 1px solid #00C6FF; border-top: 4px solid #00C6FF; border-radius: 16px; box-shadow: 0 20px 60px rgba(0,0,0,0.8), 0 0 30px rgba(0,198,255,0.2); display: flex; flex-direction: column; overflow: hidden; position: relative;">

                <div style="padding: 25px 30px 15px 30px; display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid rgba(255,255,255,0.08);">
                    <span style="font-weight:900; font-size:18px; color:#00C6FF; letter-spacing: 2px; text-shadow: 0 0 10px rgba(0,198,255,0.5);">🔗 建立时空羁绊</span>
                    <button onclick="document.getElementById('link-name-modal').style.display='none'" class="graph-pro-close-btn" style="width: 28px !important; height: 28px !important; font-size: 20px !important; border:none; background:transparent; color:#fff; cursor:pointer;">×</button>
                </div>

                <div style="padding: 25px 30px; display:flex; flex-direction:column; gap:16px;">
                    <div style="display:flex; flex-direction:column; gap:8px; margin-bottom: 5px;">
                        <label style="font-size:12px; color:rgba(255,255,255,0.5); font-weight:bold; letter-spacing: 1px;">DISPLAY NAME (图谱连线简称)</label>
                        <input type="text" id="link-display-name" class="link-input-pro" placeholder="如: 盟友 / 宗主 / 父子 / 下属" style="font-weight: bold; color: #fff;">
                    </div>
                    <div style="display:flex; flex-direction:column; gap:8px;">
                        <label style="font-size:12px; color:#00C6FF; font-weight:bold; letter-spacing: 1px;">AI SEMANTIC (底层逻辑因果造句 - 决定AI推演防OOC)</label>
                        <div style="background: rgba(0,198,255,0.05); border: 1px dashed rgba(0,198,255,0.3); border-radius: 8px; padding: 15px 10px; display: flex; align-items: center; justify-content: center; gap: 8px; flex-wrap: nowrap; box-shadow: inset 0 0 10px rgba(0,0,0,0.5);">
                            <input type="text" id="link-semantic-source" class="link-input-pro" placeholder="主体" style="text-align: center; padding: 8px !important; font-weight: bold; color: #fff; flex: 1; min-width: 0;">
                            <div style="position:relative; flex: 1; min-width: 0;">
                                <input type="hidden" id="link-semantic-conn1" value="与">
                                <div id="conn1-display" class="link-input-pro" style="cursor:pointer; text-align:center; padding: 8px !important; color:#00C6FF; font-weight:900; box-shadow: 0 0 8px rgba(0,198,255,0.2);">与</div>
                                <div id="conn1-dropdown" style="display:none; position:absolute; top:100%; left:50%; transform:translateX(-50%); min-width:100%; width:max-content; margin-top:4px; background:rgba(20, 22, 25, 0.98); border:1px solid rgba(0,198,255,0.4); border-radius:8px; z-index:100; text-align:center; overflow-y:auto; max-height:400px; transform: translateZ(0);"></div>
                            </div>
                            <input type="text" id="link-semantic-target" class="link-input-pro" placeholder="客体" style="text-align: center; padding: 8px !important; font-weight: bold; color: #fff; flex: 1; min-width: 0;">
                            <div style="position:relative; flex: 1; min-width: 0;">
                                <input type="hidden" id="link-semantic-conn2" value="">
                                <div id="conn2-display" class="link-input-pro" style="cursor:pointer; text-align:center; padding: 8px !important; color:#00C6FF; font-weight:900; box-shadow: 0 0 8px rgba(0,198,255,0.2);">(无)</div>
                                <div id="conn2-dropdown" style="display:none; position:absolute; top:100%; left:50%; transform:translateX(-50%); min-width:100%; width:max-content; margin-top:4px; background:rgba(20, 22, 25, 0.98); border:1px solid rgba(0,198,255,0.4); border-radius:8px; z-index:100; text-align:center; overflow-y:auto; max-height:400px; transform: translateZ(0);"></div>
                            </div>
                            <input type="text" id="link-semantic-identity" class="link-input-pro" placeholder="身份/定语" style="text-align: center; padding: 8px !important; font-weight: 900; color: #FFD700; flex: 1; min-width: 0;">
                        </div>
                        <div style="font-size: 11px; color: rgba(255,255,255,0.4); text-align: right; margin-top: -4px;">
                            AI 认知预览: <span id="semantic-preview" style="color:#FFD700; font-weight: bold;">等待构建...</span>
                        </div>
                    </div>

                    <div style="display:flex; flex-direction:column; gap:8px; position:relative;">
                        <label style="font-size:12px; color:rgba(255,255,255,0.5); font-weight:bold; letter-spacing: 1px;">RELATION COLOR (连线视觉颜色)</label>
                        <input type="hidden" id="link-type-input" value="neutral">
                        <div id="link-type-display" class="link-input-pro" style="cursor:pointer; display:flex; justify-content:space-between; align-items:center;">
                            <span id="link-type-text">😐 普通 / 中立 / 关联</span>
                            <span style="font-size:10px; color:#00C6FF;">▼</span>
                        </div>
                        <div id="link-type-dropdown" style="display:none; position:absolute; top:100%; left:0; width:100%; margin-top:8px; background:rgba(20, 22, 25, 0.98); border:1px solid rgba(0,198,255,0.4); border-radius:10px; box-shadow:0 15px 40px rgba(0,0,0,0.7); z-index:100; overflow-y:auto; max-height:220px; transform: translateZ(0);">
                            <div class="link-opt-pro" data-val="neutral" data-txt="😐 普通 / 中立 / 关联 (白色)">😐 普通 / 中立 / 关联 (白色)</div>
                            <div class="link-opt-pro" data-val="friendly" data-txt="🤝 友情 / 合作 / 同盟 (绿色)">🤝 友情 / 合作 / 同盟 (绿色)</div>
                            <div class="link-opt-pro" data-val="loyalty" data-txt="👑 效忠 / 隶属 / 主仆 (绿色)">👑 效忠 / 隶属 / 主仆 (绿色)</div>
                            <div class="link-opt-pro" data-val="hostile" data-txt="⚔️ 宿敌 / 仇恨 / 抹杀 (红色)">⚔️ 宿敌 / 仇恨 / 抹杀 (红色)</div>
                            <div class="link-opt-pro" data-val="betrayal" data-txt="💀 背叛 / 算计 / 利用 (红色)">💀 背叛 / 算计 / 利用 (红色)</div>
                            <div class="link-opt-pro" data-val="kinship" data-txt="🩸 亲情 / 血缘 / 家族 (橙色)">🩸 亲情 / 血缘 / 家族 (橙色)</div>
                            <div class="link-opt-pro" data-val="master" data-txt="🙏 师徒 / 传承 / 指导 (橙色)">🙏 师徒 / 传承 / 指导 (橙色)</div>
                            <div class="link-opt-pro" data-val="love" data-txt="❤️ 爱情 / 道侣 / 鼎炉 (粉红)">❤️ 爱情 / 道侣 / 鼎炉 (粉红)</div>
                            <div class="link-opt-pro" data-val="interest" data-txt="💰 利益 / 雇佣 / 交易 (冰蓝)">💰 利益 / 雇佣 / 交易 (冰蓝)</div>
                            <div class="link-opt-pro" data-val="own" data-txt="🔷 拥有 / 持有 / 镇压 (冰蓝)">🔷 拥有 / 持有 / 镇压 (冰蓝)</div>
                        </div>
                    </div>

                    <div style="display:flex; flex-direction:column; gap:8px;">
                        <div style="display:flex; justify-content:space-between;">
                            <label style="font-size:12px; color:rgba(255,255,255,0.5); font-weight:bold; letter-spacing: 1px;">STRENGTH (强度)</label>
                            <label style="font-size:12px; color:rgba(255,255,255,0.5); font-weight:bold; letter-spacing: 1px;">TIMELINE (生效区间)</label>
                        </div>
                        <div style="display:flex; justify-content:space-between; align-items:center;">
                            <div style="display:flex; align-items:center; gap:10px; background:rgba(0,0,0,0.3); padding:8px 12px; border-radius:8px; border:1px solid rgba(255,255,255,0.1);">
                                <input type="range" id="link-strength-input" min="1" max="10" value="3" style="width: 80px; accent-color: #00C6FF;">
                                <span id="link-strength-val" style="color:#00C6FF; font-weight:bold; font-size:14px; width:15px; text-align:right;">3</span>
                            </div>
                            <div style="display:flex; align-items:center; gap:8px;">
                                <input type="number" id="link-start-chapter" class="link-input-pro" style="width:60px; text-align:center; padding:8px !important;" placeholder="1">
                                <span style="color:rgba(255,255,255,0.4); font-size:12px;">至</span>
                                <input type="number" id="link-end-chapter" class="link-input-pro" style="width:70px; text-align:center; padding:8px !important;" placeholder="末">
                            </div>
                        </div>
                    </div>

                    <div style="display:flex; flex-direction:column; gap:8px;">
                        <label style="font-size:12px; color:rgba(255,255,255,0.5); font-weight:bold; letter-spacing: 1px;">NOTE (剧情简记)</label>
                        <textarea id="link-note-input" class="link-input-pro" placeholder="例如：第15章因争夺造化钟结仇..." style="height:60px; resize:none; font-family:inherit;"></textarea>
                    </div>
                </div>

                <div style="padding: 10px 30px 30px 30px; display:flex; justify-content:center; gap:20px;">
                    <button id="btn-confirm-link" style="padding:12px 40px; background:linear-gradient(135deg, #00C6FF, #0072FF); color:white; border:1px solid rgba(255,255,255,0.2); border-radius:12px; font-weight:900; font-size:14px; letter-spacing:2px; cursor:pointer; box-shadow: 0 8px 25px rgba(0,198,255,0.4); transition:all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1); white-space:nowrap;">确立时空因果</button>
                    <button id="btn-delete-link-real" style="padding:12px 40px; background:linear-gradient(135deg, #FF3B30, #FF2D55); color:white; border:1px solid rgba(255,255,255,0.2); border-radius:12px; font-weight:900; font-size:14px; letter-spacing:1px; cursor:pointer; box-shadow: 0 8px 25px rgba(255,59,48,0.4); transition:all 0.3s; display:none; align-items:center; justify-content:center; white-space:nowrap;">彻底斩断因果</button>
                </div>
            </div>
        </div>
        `;
        document.body.insertAdjacentHTML('beforeend', html);
    }

// [Feature/功能] 全局极光玻璃态大一统 [Context/对应关联] A.E.G.I.S V11 & V11.5 基因锁重铸 [AI-Beacon] Aurora_Void_CSS_Core
    injectMainGraphStyles() {
        if (document.getElementById('v91-graph-css')) return;
        const style = document.createElement('style');
        style.id = 'v91-graph-css';
        style.innerHTML = `
            /* =========================================================
               1. [A.E.G.I.S V11] Void-Aurora Glassmorphism 极光面板基底
               ========================================================= */

               /* 🌟 全局底层冻结力场：附加在主编辑器上，产生 15px 的极致白膜模糊 */
                .editor-global-blurred {
                    filter: blur(15px) brightness(0.85) saturate(120%) !important;
                    pointer-events: none !important;
                    user-select: none !important;
                    transform: translateZ(0) !important;
                    will-change: filter !important;
                    transition: filter 0.4s ease, brightness 0.4s ease !important;
                }

                /* [底层遮罩]：只留暗色保护，彻底剥离耗能的 backdrop-filter */
                #graph-modal { 
                    background: rgba(5, 5, 8, 0.5) !important; 
                }
                
                /* [主装甲面板]：修复透明度导致的对角线折痕 (WebGL撕裂)，采用纯实色灰黑渐变 */
                .macos-graph-window, .graph-manager-aurora-panel { 
                    background: linear-gradient(135deg, rgb(22, 26, 34) 0%, rgb(10, 12, 16) 100%) !important; 
                    border: 1px solid rgba(175, 82, 222, 0.2) !important; 
                    border-radius: 24px !important; 
                    clip-path: none !important; 
                    box-shadow: 0 25px 60px rgba(0,0,0,0.8), inset 0 0 20px rgba(175, 82, 222, 0.1) !important; 
                    transform: translateZ(0) !important; 
                }
                    
                    /* 头部导航栏：深邃紫黑基因 (同步去透明度) */
                    .macos-window-header { 
                        background: linear-gradient(135deg, rgb(25, 18, 38) 0%, rgb(10, 8, 18) 100%) !important; 
                        border-bottom: 1px solid rgba(142, 45, 226, 0.25) !important; 
                        height: 65px !important; padding: 0 35px !important; display: flex !important; align-items: center !important; justify-content: space-between !important; border-radius: 24px 24px 0 0 !important; 
                        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.4) !important; 
                    }
                    /* 🌟 核心打击：剥夺外部原生左侧交通灯与右侧关闭按钮的物理存在 */
                    .traffic-lights, 
                    .macos-window-header button.close-btn, 
                    .macos-window-header .window-close, 
                    .macos-window-header button[title*="关闭"] { 
                        display: none !important; 
                        pointer-events: none !important; 
                        visibility: hidden !important; 
                    }
            .macos-window-header .window-title, .macos-window-header h2, .macos-window-header span { font-family: 'Microsoft YaHei', sans-serif !important; font-size: 18px !important; font-weight: 900 !important; color: #AF52DE !important; letter-spacing: 2px !important; text-shadow: 0 0 15px rgba(175, 82, 222, 0.5) !important; display: flex; align-items: center; }


                    /* 工具栏适配暗膜：强制单行锁定，所有按钮随容器等比缩小 */
                    .graph-toolbar-horizontal { 
                        background: rgba(0, 0, 0, 0.2) !important; 
                        border-top: 1px solid rgba(175, 82, 222, 0.1) !important; 
                        border-bottom: 1px solid rgba(175, 82, 222, 0.1) !important; 
                        padding: 10px 15px !important; 
                        display: flex !important; align-items: center !important; justify-content: center !important; 
                        flex-wrap: nowrap !important; /* 🌟 绝对禁止换行，强制保持单行 */
                        gap: 6px !important; /* 减小间隙，提升极小窗口下的容错率 */
                        height: 56px !important; /* 物理锁死高度，杜绝挤占图谱空间 */
                        border-radius: 0 0 24px 24px !important;
                        position: relative !important; z-index: 10 !important;
                        overflow: hidden !important; 
                    }
                    /* 彻底净化所有弹窗可能留下的物理残影和无用的空节点 */
                    .modal-overlay[style*="display: none"] {
                        pointer-events: none !important;
                        visibility: hidden !important;
                        opacity: 0 !important;
                        transition: none !important; /* 隐藏时绝对剥夺所有动画，防止撕裂 */
                    }

            /* =========================================================
               2. [A.E.G.I.S V11.5] Fusion-Edge Tracing Button 边缘追踪引擎 (物理隔离)
               ========================================================= */
            @keyframes gm-fusion-trace-spin { 0% { transform: translate(-50%, -50%) rotate(0deg); } 100% { transform: translate(-50%, -50%) rotate(360deg); } }

            /* 兼容历史遗留的 theme 色彩 */
            .theme-purple { --edge-static: rgba(175, 82, 222, 0.3); --flow-head: #af40ff; }
            .theme-red    { --edge-static: rgba(255, 59, 48, 0.3); --flow-head: #ff5e55; }
            .theme-blue   { --edge-static: rgba(0, 198, 255, 0.3); --flow-head: #00f2fe; }
            .theme-green  { --edge-static: rgba(52, 199, 89, 0.3); --flow-head: #34C759; }
            .theme-orange { --edge-static: rgba(255, 149, 0, 0.3); --flow-head: #FF9500; }
            .theme-yellow { --edge-static: rgba(255, 215, 0, 0.3); --flow-head: #FFD700; }

            /* 核心外层装甲：彻底解锁下限尺寸，随单行容器智能等比缩放 */
            button.graph-manager-fusion-btn, .graph-tool-pill, #btn-graph-add, #btn-graph-link, #btn-graph-del, #btn-god-mode, .graph-help-btn {
                position: relative !important; display: inline-flex !important; align-items: center !important; justify-content: center !important;
                background-color: var(--edge-static, rgba(175, 82, 222, 0.3)) !important; 
                border: 0 !important; box-sizing: border-box !important; color: #ffffff !important;
                font-family: 'Microsoft YaHei', sans-serif !important; font-weight: 900 !important;
                
                /* 🌟 核心：flex-basis 设置为 0%，min-width 归 0，允许它们无底线均分缩小！ */
                flex: 1 1 0% !important; 
                min-width: 0 !important; 
                max-width: 130px !important; 
                
                border-radius: 12px !important; clip-path: none !important;
                padding: 2px !important; 
                height: 36px !important;
                overflow: hidden !important; cursor: pointer !important; transition: transform 0.2s !important;
                box-shadow: none !important; margin: 0 !important;
            }
            button.graph-manager-fusion-btn:active, .graph-tool-pill:active { transform: scale(0.95) !important; outline: 0 !important; }

            /* 独立色彩硬编码绑定 */
            #btn-graph-del { --edge-static: rgba(255, 59, 48, 0.3); --flow-head: #ff5e55; --text-color: #FF3B30; }
            #btn-graph-add { --edge-static: rgba(0, 198, 255, 0.3); --flow-head: #00f2fe; --text-color: #00C6FF; }
            #btn-graph-add-entity { --edge-static: rgba(52, 199, 89, 0.3); --flow-head: #34C759; --text-color: #34C759; }
            #btn-graph-radar { --edge-static: rgba(255, 149, 0, 0.3); --flow-head: #FF9500; --text-color: #FF9500; }
            #btn-graph-link { --edge-static: rgba(255, 215, 0, 0.3); --flow-head: #FFD700; --text-color: #FFD700; }
            #btn-god-mode { --edge-static: rgba(255, 215, 0, 0.3); --flow-head: #FFD700; --text-color: #FFD700; margin-left: 0 !important; }
            
            /* 流光追踪引擎 (悬停触发) */
            button.graph-manager-fusion-btn::before, .graph-tool-pill::before, #btn-graph-add::before, #btn-graph-link::before, #btn-graph-del::before, #btn-god-mode::before, #btn-graph-help::before, .graph-help-btn::before {
                content: ''; position: absolute; top: 50%; left: 50%; width: 300%; aspect-ratio: 1/1;
                background: conic-gradient(from 0deg, transparent 0%, transparent 70%, var(--flow-head, #af40ff) 90%, #ffffff 100%);
                animation: gm-fusion-trace-spin 1.5s linear infinite; 
                opacity: 0; transition: opacity 0.3s ease; z-index: 0;
            }
            button.graph-manager-fusion-btn:hover::before, .graph-tool-pill:hover::before, #btn-graph-add:hover::before, #btn-graph-link:hover::before, #btn-graph-del:hover::before, #btn-god-mode:hover::before, #btn-graph-help:hover::before, .graph-help-btn:hover::before { opacity: 1; }

            /* 旧版破坏性 after 清除 */
            .graph-tool-pill::after, #btn-graph-add::after, #btn-graph-link::after, #btn-graph-del::after, #btn-god-mode::after, #btn-graph-help::after, .graph-help-btn::after { display: none !important; }

            /* 核心暗物质内胆：确保极端缩小的情况下文字依然安全 */
            button.graph-manager-fusion-btn span.btn-inner, .graph-tool-pill span.btn-inner, .graph-help-btn span.btn-inner {
                position: relative !important; z-index: 1 !important; 
                background-color: rgba(8, 12, 22, 0.95) !important; 
                border-radius: 10px !important; 
                width: 100% !important; height: 100% !important;
                display: flex !important; align-items: center !important; justify-content: center !important; 
                transition: background-color 0.3s !important;
                color: var(--text-color, #AF52DE) !important;
                
                /* 🌟 终极防御：绝不换行，字号跟随屏幕微缩，空间极限时显示省略号 */
                white-space: nowrap !important;
                overflow: hidden !important;
                text-overflow: ellipsis !important;
                font-size: clamp(10px, 1.2vw, 13px) !important; 
                padding: 0 4px !important;
            }
            /* 交互反馈：悬停时内胆提亮 */
            button.graph-manager-fusion-btn:hover span.btn-inner, .graph-tool-pill:hover span.btn-inner, .graph-help-btn:hover span.btn-inner { background-color: rgb(15, 22, 38) !important; color: var(--flow-head, #af40ff) !important; }

            /* ====================================================
               2. 羁绊连线窗口 (Link Modal) 重铸为极光玻璃
               ==================================================== */
            #link-name-modal .modal-card { background: linear-gradient(135deg, rgba(16, 20, 26, 0.95) 0%, rgba(6, 8, 12, 0.98) 100%) !important; transform: translateZ(0); border: 1px solid rgba(175, 82, 222, 0.3) !important; border-radius: 30px !important; clip-path: none !important; box-shadow: 0 40px 80px rgba(0,0,0,0.8), inset 0 0 30px rgba(175, 82, 222, 0.15) !important; }
            #link-name-modal .modal-header { background: rgba(0,0,0,0.6) !important; border-bottom: 1px solid rgba(175, 82, 222, 0.15) !important; }
            #link-name-modal .modal-header h3 { color: #AF52DE !important; font-family: 'Microsoft YaHei', sans-serif !important; font-weight: 900 !important; letter-spacing: 2px !important; text-shadow: 0 0 10px rgba(175, 82, 222, 0.4) !important; }
            #link-name-modal .modal-body { background: transparent !important; }
            #link-name-modal .modal-footer { background: rgba(0,0,0,0.4) !important; border-top: 1px solid rgba(175, 82, 222, 0.15) !important; }
            #link-name-modal .role-field-label { color: #AF52DE !important; font-family: 'Microsoft YaHei', sans-serif !important; font-weight: bold !important; }
            #link-name-modal .modal-input, #link-name-modal input[type="text"], #link-name-modal input[type="number"], #link-name-modal select { background: rgba(0,0,0,0.5) !important; border: 1px solid rgba(175, 82, 222, 0.3) !important; color: #fff !important; border-radius: 0 !important; clip-path: polygon(8px 0, 100% 0, 100% calc(100% - 8px), calc(100% - 8px) 100%, 0 100%, 0 8px) !important; }
            #link-name-modal .modal-input:focus { border-color: #AF52DE !important; box-shadow: inset 0 0 10px rgba(175, 82, 222, 0.2) !important; }
            #btn-confirm-link { background: #AF52DE !important; color: #000 !important; border-radius: 0 !important; clip-path: polygon(6px 0, 100% 0, 100% calc(100% - 6px), calc(100% - 6px) 100%, 0 100%, 0 6px) !important; font-family: 'Microsoft YaHei', sans-serif !important; font-weight: 900 !important; letter-spacing: 1px !important; border: none !important; transition: 0.3s !important; padding: 10px 20px !important; }
            #btn-confirm-link:hover { box-shadow: 0 0 15px rgba(175, 82, 222, 0.6) !important; transform: scale(1.05) !important; }
            #btn-delete-link-real { background: rgba(255,45,85,0.1) !important; color: #FF2D55 !important; border: 1px solid rgba(255,45,85,0.4) !important; border-radius: 0 !important; clip-path: polygon(6px 0, 100% 0, 100% calc(100% - 6px), calc(100% - 6px) 100%, 0 100%, 0 6px) !important; font-family: 'Microsoft YaHei', sans-serif !important; font-weight: 900 !important; transition: 0.3s !important; padding: 10px 20px !important; }
            #btn-delete-link-real:hover { background: #FF2D55 !important; color: #000 !important; box-shadow: 0 0 15px rgba(255,45,85,0.5) !important; }

            /* 🌟 大白话弹窗底座 */
            #graph-help-modal { position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; background: rgba(0, 0, 0, 0.7); transform: translateZ(0); z-index: 100001; display: none; align-items: center; justify-content: center; opacity: 0; transition: opacity 0.3s; }
            .graph-help-card { width: 480px; background: linear-gradient(135deg, rgba(20, 20, 25, 0.98) 0%, rgba(10, 10, 15, 1) 100%); border: 1px solid rgba(175, 82, 222, 0.3); border-left: 4px solid #AF52DE; clip-path: polygon(16px 0, 100% 0, 100% calc(100% - 16px), calc(100% - 16px) 100%, 0 100%, 0 16px); display: flex; flex-direction: column; box-shadow: 0 20px 50px rgba(0,0,0,0.9); transform: translateY(20px); transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1); }
            #graph-help-modal.show .graph-help-card { transform: translateY(0); }
            .graph-help-header { padding: 15px 25px; border-bottom: 1px solid rgba(175, 82, 222, 0.15); display: flex; justify-content: space-between; align-items: center; background: rgba(0,0,0,0.6); }
            .graph-help-title { font-family: 'Microsoft YaHei', sans-serif; font-size: 16px; font-weight: 900; color: #AF52DE; letter-spacing: 1px;}
            .graph-help-body { padding: 25px; color: rgba(255,255,255,0.8); font-size: 14px; line-height: 1.8; font-family: 'Microsoft YaHei', sans-serif; text-align: justify; }
            .graph-help-body p { margin-bottom: 15px; }
            .graph-help-body p:last-child { margin-bottom: 0; }
            .graph-help-body strong { color: #AF52DE; font-weight: bold; }
        `;
        document.head.appendChild(style);
        // 🌟 注入纯中文标题、说明书按钮及 HTML 弹窗
        setTimeout(() => {
            const titleEl = document.querySelector('.macos-window-header span') || document.querySelector('.macos-window-header div:not(.traffic-lights)');
            if (titleEl && !document.getElementById('btn-graph-help')) {
                // 1. 恢复标题的纯净
                titleEl.innerHTML = "宇宙全息图谱";
                // 2. [Feature/功能] 宇宙全息图谱双轨基因锁注入 (V11.4 星宇紫圆形说明书 & V11.3 彗星关闭键)
                    // [Context/对应关联] 顶部标题栏动态渲染锚点 (遵循 Rule 19 反坍塌协议)
                    // [AI-Beacon] Graph_Topbar_Aegis_Injection_V11
                    // [Feature/功能] V11.4 Pill-Expand Tactical Help Key 胶囊按钮引擎重铸 (VSCode 纯净版)
                // [Context/对应关联] 覆盖旧版定宽高设计，植入平滑伸缩动画，并强制采用星宇紫涂装
                // [AI-Beacon] Graph_Topbar_Aegis_Injection_V11.4_Purple
                const aegisStyleAndBtn = `
                    <style id="aegis-v11-btn-styles">

                    /* [A.E.G.I.S 重构]：极简的并排弹性布局，绝不脱离文档流 */
                    .title-wrapper-aegis {
                        display: flex !important;
                        align-items: center !important;
                        gap: 15px !important; /* 标题和按钮之间的完美间距 */
                    }

                    #btn-graph-help.graph-manager-help-expand-btn {
                        /* 彻底封印所有乱七八糟的伪元素残留 */
                    }
                    #btn-graph-help.graph-manager-help-expand-btn::before,
                    #btn-graph-help.graph-manager-help-expand-btn::after {
                        display: none !important;
                    }

                    .graph-manager-help-expand-btn {
                        display: inline-flex !important;
                        align-items: center !important;
                        width: 28px !important; /* 默认就是个纯正的小圆圈 */
                        height: 28px !important;
                        border: none !important;
                        border-radius: 28px !important;
                        cursor: pointer !important;
                        overflow: hidden !important;
                        background: linear-gradient(135deg, rgba(142, 45, 226, 1) 0%, rgba(74, 0, 224, 1) 100%) !important;
                        box-shadow: 2px 2px 10px rgba(0, 0, 0, 0.5) !important;
                        padding: 0 !important;
                        margin: 0 !important;
                        outline: none !important;
                        transition: width 0.3s cubic-bezier(0.25, 0.8, 0.25, 1), box-shadow 0.3s ease !important;
                        /* 核心：告诉外部 Flexbox，老子绝对不允许被挤压缩小！ */
                        flex-shrink: 0 !important;
                    }

                    .graph-manager-help-expand-btn .sign {
                        display: flex !important;
                        align-items: center !important;
                        justify-content: center !important;
                        width: 28px !important;
                        height: 28px !important;
                        flex-shrink: 0 !important;
                        color: white !important;
                        font-size: 14px !important;
                        font-family: monospace !important;
                        font-weight: 900 !important;
                        text-shadow: 0 0 5px rgba(255,255,255,0.5) !important;
                    }

                    .graph-manager-help-expand-btn .text {
                        color: white !important;
                        font-size: 12px !important;
                        font-family: 'Microsoft YaHei', sans-serif !important;
                        font-weight: 900 !important;
                        white-space: nowrap !important;
                        padding-right: 12px !important;
                        opacity: 0 !important;
                        transition: opacity 0.2s ease !important;
                    }

                    /* 悬停展开时，只改变总宽度，让内部的文字露出来 */
                    .graph-manager-help-expand-btn:hover {
                        width: 90px !important;
                        box-shadow: 0 0 15px rgba(142, 45, 226, 0.8), inset 0 2px 5px rgba(255,255,255,0.4) !important;
                    }

                    .graph-manager-help-expand-btn:hover .text {
                        opacity: 1 !important;
                        transition-delay: 0.1s !important; /* 文字稍微晚一点浮现，效果更好 */
                    }

                    .graph-manager-help-expand-btn:active { transform: scale(0.95) !important; }

                    @keyframes gm-comet-holo-spin { 0% { transform: translate(-50%, -50%) rotate(0deg); } 100% { transform: translate(-50%, -50%) rotate(360deg); } }
                    @keyframes gm-move-up-alternate {
                      0% { transform: translateY(0); } 50% { transform: translateY(80%); }
                      51% { transform: translateY(-80%); } to { transform: translateY(0); }
                    }

                    /* 终极解法：强制绝对定位，与宿主布局彻底脱钩 */
                    #btn-graph-help.graph-manager-help-expand-btn {
                        position: absolute !important;
                        left: 195px !important; /* 🌟 向右推移，制造完美的呼吸间距 */
                        top: 18px !important;
                        z-index: 9999 !important;
                    }
                    /* 局部修复问号重心偏上的问题，暴力下压 1px 达成绝对居中 */
                    #btn-graph-help.graph-manager-help-expand-btn .sign {
                        transform: translateY(1px) !important;
                        line-height: 28px !important;
                    }

                    /* =========================================================
                       A.E.G.I.S V11.3 - Comet-Strike Tactical Close Key
                       ========================================================= */
                    .graph-manager-comet-close-btn {
                        position: absolute !important; right: 35px !important; top: 14px !important; /* 脱离隐藏容器的魔爪，强制绝对定位到右上角 */
                        display: inline-flex !important; align-items: center !important; justify-content: center !important;
                        background-color: transparent !important; border: 0 !important; box-sizing: border-box !important;
                        font-family: 'Microsoft YaHei', sans-serif !important; font-weight: 900 !important;
                        min-width: auto !important; padding: 3px !important; border-radius: 30px !important;
                        overflow: hidden !important; cursor: pointer !important; transition: transform 0.2s, box-shadow 0.3s !important; box-shadow: 0 4px 15px rgba(0,0,0,0.1) !important;
                        transform: scale(0.85) !important; z-index: 9999 !important;
                    }
                    .graph-manager-comet-close-btn:active, .graph-manager-comet-close-btn:focus { outline: 0 !important; }

                    .graph-manager-comet-close-btn::before {
                        content: '' !important; position: absolute !important; top: 50% !important; left: 50% !important; width: 300% !important; aspect-ratio: 1/1 !important;
                        background: conic-gradient(from 0deg, transparent 0%, transparent 20%, #00C6FF 60%, #FF2D55 90%, #ffffff 100%) !important;
                        animation: gm-comet-holo-spin 1.5s linear infinite !important; opacity: 0 !important; transition: opacity 0.3s ease !important; z-index: 0 !important;
                    }

                    .graph-manager-comet-close-btn .armor-core {
                        position: relative !important; z-index: 1 !important;
                        background: linear-gradient(90deg, rgba(25, 18, 38, 0.95) 0%, rgba(10, 8, 18, 0.98) 100%) !important; /* 色彩契合深邃紫黑顶部栏 */
                        border-radius: 27px !important; width: 100% !important; height: 100% !important; display: flex !important; align-items: center !important; justify-content: center !important; overflow: hidden !important;
                    }

                    .graph-manager-comet-close-btn:hover::before { opacity: 1 !important; filter: brightness(2) !important; }
                    .graph-manager-comet-close-btn:hover { box-shadow: 0 0 30px rgba(255, 45, 85, 0.9), 0 0 15px rgba(0, 198, 255, 0.8) !important; }
                    .graph-manager-comet-close-btn:active { transform: scale(0.78) !important; }

                    .graph-manager-comet-close-btn .text-container { display: block !important; padding: 6px 20px !important; z-index: 2 !important; position: relative !important; }
                    .graph-manager-comet-close-btn .text { display: block !important; position: relative !important; color: #AF52DE !important; transition: color 0.3s ease !important; font-size: 14px !important; }
                    .graph-manager-comet-close-btn:hover .text { color: #ffffff !important; animation: gm-move-up-alternate 0.3s forwards !important; }

                    .graph-manager-comet-close-btn .armor-core:after, .graph-manager-comet-close-btn .armor-core:before {
                        --skew: 0.2; background: #FF2D55 !important; content: "" !important; display: block !important; height: 102% !important;
                        left: calc(-50% - 50% * var(--skew)) !important; pointer-events: none !important; position: absolute !important; top: -104% !important; z-index: 1 !important;
                        transform: skew(calc(150deg * var(--skew))) translateY(var(--progress, 0)) !important; transition: transform 0.2s ease !important; width: 100% !important;
                    }
                    .graph-manager-comet-close-btn .armor-core:after { --progress: 0%; left: calc(50% + 50% * var(--skew)) !important; top: 102% !important; z-index: 1 !important; }
                    .graph-manager-comet-close-btn:hover .armor-core:before { --progress: 100% !important; }
                    .graph-manager-comet-close-btn:hover .armor-core:after { --progress: -102% !important; }
                    </style>
                    <button id="btn-graph-help" class="graph-manager-help-expand-btn" title="查阅全息说明书">
                        <span class="sign">?</span>
                        <span class="text">说明书</span>
                    </button>
                `;

                titleEl.insertAdjacentHTML('afterend', aegisStyleAndBtn);
            }

            // 🌟 彻底越过旧节点的包裹，直接在最顶层注入纯净的关闭按钮！
            const headerContainer = document.querySelector('.macos-window-header');
            if (headerContainer && !document.getElementById('btn-close-graph-pro')) {
                const pureCloseBtn = document.createElement('button');
                pureCloseBtn.id = 'btn-close-graph-pro';
                pureCloseBtn.className = 'graph-manager-comet-close-btn';
                pureCloseBtn.title = '强制脱离';
                pureCloseBtn.innerHTML = `
                  <span class="armor-core">
                    <span class="text-container">
                      <span class="text">关闭</span>
                    </span>
                  </span>
                `;
                // 💥 核心修复：在新按钮出生的瞬间，注入退出指令！
                pureCloseBtn.onclick = () => this.closeGraph();
                
                // 直接挂载到 header 根节点，无视被 display:none 隐藏的交通灯容器
                headerContainer.appendChild(pureCloseBtn);
            }


            // 挂载大白话弹窗
            if (!document.getElementById('graph-help-modal')) {
                const helpHtml = `
                    <div id="graph-help-modal">
                        <div class="graph-help-card">
                            <div class="graph-help-header">
                                <div class="graph-help-title">全息图谱 · 大白话指南</div>
                                <button id="btn-close-graph-help" class="graph-manager-comet-close-btn" title="强制脱离">
                                  <span class="armor-core"><span class="text-container"><span class="text">关闭</span></span></span>
                                </button>
                            </div>
                            <div class="graph-help-body">
                                <p><strong>🤔 这个大网是干嘛的？</strong><br>这就是你的“人物关系大盘”！你可以把小说里的角色、门派、神器都建在这里。谁跟谁有仇、谁暗恋谁，拉一根线连起来，清清楚楚！</p>
                                <p><strong>🖱️ 怎么拉连线？</strong><br>超简单！点一下左边下面菜单的“添加连线”，然后先点人物 A，再点人物 B，它就会弹出一个框让你填关系（比如填个“死敌”）。</p>
                                <p><strong>🛰️ 嗅探本章因果是啥？</strong><br>这可是神级外挂！只要你在编辑器里写了新内容，点一下这个按钮，AI 就会自动去读这段剧情，把新出现的人名和人物关系直接抓出来，全自动帮你在图谱上建好！完全不用你动手！</p>
                            </div>
                        </div>
                    </div>
                `;
                document.body.insertAdjacentHTML('beforeend', helpHtml);

                document.getElementById('btn-graph-help').onclick = () => {
                    const modal = document.getElementById('graph-help-modal');
                    modal.style.display = 'flex';
                    void modal.offsetWidth;
                    modal.classList.add('show');
                };
                document.getElementById('btn-close-graph-help').onclick = () => {
                    const modal = document.getElementById('graph-help-modal');
                    modal.classList.remove('show');
                    setTimeout(() => modal.style.display = 'none', 300);
                };
            }
        }, 300);
    }

    // 🌟 V3.0 核心黑科技：上帝聚焦按钮 UI (无 Emoji 极客版 - Toolbar 融合)
    injectGodModeButton() {
        // 🌟 核心改动：直接抓取顶部工具栏，将其追加到最后（即时空轴的右边）
        const toolbar = document.querySelector('.graph-toolbar-horizontal');
        if (!toolbar || document.getElementById('btn-god-mode')) return;

        const btn = document.createElement('button');
        btn.id = 'btn-god-mode';
        btn.className = 'graph-tool-pill graph-manager-fusion-btn theme-yellow'; // 复用工具栏原生样式基底并注入专属基因锁
        btn.innerHTML = '<span class="btn-inner">上帝聚焦</span>';

        // 🌟 V9.1 剥离生硬内联样式，全面交由双流光物理引擎接管
        btn.removeAttribute('style');
        btn.id = 'btn-god-mode'; // 确保在 CSS 中能精准识别它的金色涂装

        let isGodMode = false;
        btn.onclick = (e) => {
            e.preventDefault(); e.stopPropagation();
            isGodMode = !isGodMode;
            if (isGodMode) {
                btn.innerHTML = '<span class="btn-inner" style="color: #00C6FF;">退出视角</span>';
                // 激活状态：动态改变流光变量为青色
                btn.style.setProperty('--flow-head', '#00C6FF');
                this.activateGodMode();
            } else {
                btn.innerHTML = '<span class="btn-inner">上帝聚焦</span>';
                // 退出状态：撤销变量，回退到 CSS 中设定的金色
                btn.style.removeProperty('--flow-head');
                this.deactivateGodMode();
            }
        };
        toolbar.appendChild(btn);
    }

    // 🌟 V3.0 核心算法：提取正文实体，执行绝对净化级因果降维
    activateGodMode() {
        if (!this.network || !this.nodesDataSet || !this.edgesDataSet) return;

        // 1. 窃取编辑器正文情报
        const editor = document.getElementById('editor');
        const text = editor ? editor.innerText : "";

        // 2. 扫描数据中枢，匹配在场人员与实体 (新增对势力的扫描)
        const dm = require('./data-manager');
        const allEntities = [...(dm.data.roles || []), ...(dm.data.entities || [])];
        const activeIds = [];

        allEntities.forEach(e => {
            // 防误判：名字至少2个字且存在于当前正文中
            if (e.name && e.name.length >= 2 && text.includes(e.name)) {
                activeIds.push(e.id);
            }
        });

        if (activeIds.length === 0) {
            if (window.showIOSNotify) window.showIOSNotify("警告：当前正文未侦测到任何图谱实体，聚焦取消。");
            document.getElementById('btn-god-mode').click(); // 自动复位按钮
            return;
        }

        if (activeIds.length === 0) {
            if (window.showIOSNotify) window.showIOSNotify("警告：当前正文未侦测到任何图谱实体，聚焦取消。");
            document.getElementById('btn-god-mode').click(); // 自动复位按钮
            return;
        }

        this.godModeActive = true; // 🌟 物理刻录上帝状态，防止刷新后丢失

        // 3. 视觉降维净化：彻底隐藏非相关节点，当事人神明附体
        const nodesToUpdate = [];
        this.nodesDataSet.get().forEach(n => {
            if (activeIds.includes(n.id)) {
                nodesToUpdate.push({
                    id: n.id,
                    hidden: false, // 绝对可见
                    color: { background: '#FFD700', border: '#FFF' },
                    font: { color: '#FFF', size: 24, strokeWidth: 4, strokeColor: '#FFA500' },
                    shadow: { enabled: true, color: '#FFD700', size: 50 }
                });
            } else {
                nodesToUpdate.push({
                    id: n.id,
                    hidden: true // 🌟 物理级剔除：彻底消失在画布上
                });
            }
        });

        // 4. 连线净化：只有两端都在当事人中的连线，才配显示！
        const edgesToUpdate = [];
        this.edgesDataSet.get().forEach(e => {
            if (activeIds.includes(e.from) && activeIds.includes(e.to)) {
                edgesToUpdate.push({
                    id: e.id,
                    hidden: false,
                    color: { color: '#FFD700', highlight: '#FFD700', hover: '#FFD700', opacity: 1 },
                    width: 3, // 羁绊加粗，爆发金光
                    font: { color: '#FFD700', strokeWidth: 2, strokeColor: '#000' }
                });
            } else {
                edgesToUpdate.push({
                    id: e.id,
                    hidden: true // 🌟 物理级剔除：不相干的因果网全部消失
                });
            }
        });

        // 临时冻结物理碰撞引擎，防止镜头拉近时节点乱飞
        this.network.setOptions({ physics: { enabled: false } });
        this.nodesDataSet.update(nodesToUpdate);
        this.edgesDataSet.update(edgesToUpdate); // 🌟 连带线一起斩断

        // 5. 上帝镜头平滑追踪，完美框柱所有当事人
        this.network.fit({
            nodes: activeIds,
            animation: { duration: 1500, easingFunction: 'easeInOutCubic' }
        });

        if (window.showIOSNotify) window.showIOSNotify(`绝对上帝视角：已隔离 ${activeIds.length} 位在场实体与专属因果网！`);
    }

    // 🌟 退出上帝视角，恢复物理常态
    deactivateGodMode() {
        this.godModeActive = false; // 🌟 彻底解除上帝状态锚点
        if (!this.network) return;
        this.network.setOptions({ physics: { enabled: true, stabilization: false } });
        this.refresh(); // 重新向 DataManager 索要原版数据并洗牌
        setTimeout(() => {
            this.network.fit({ animation: { duration: 1000, easingFunction: 'easeInOutCubic' } });
        }, 150);
    }

    injectEntityUI() {
        if (!document.getElementById('entity-modal')) {
            const html = `
                <style id="entity-modal-css">
                    .entity-input-pro {
                        background: rgba(0,0,0,0.5) !important; color: white !important;
                        border: 1px solid rgba(175, 82, 222, 0.3) !important; padding: 12px 16px !important;
                        border-radius: 0 !important; font-size: 13px !important; outline: none !important;
                        transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1) !important; width: 100%; box-sizing: border-box;
                        clip-path: polygon(8px 0, 100% 0, 100% calc(100% - 8px), calc(100% - 8px) 100%, 0 100%, 0 8px);
                        font-family: 'Microsoft YaHei', sans-serif;
                    }
                    .entity-input-pro:focus { border-color: #AF52DE !important; box-shadow: inset 0 0 10px rgba(175, 82, 222, 0.2) !important; }
                    .entity-opt-pro { padding: 12px 16px; cursor: pointer; color: rgba(255,255,255,0.8); font-size: 13px; transition: all 0.2s; border-bottom: 1px solid rgba(255,255,255,0.05); font-family: 'Microsoft YaHei', sans-serif;}
                    .entity-opt-pro:last-child { border-bottom: none; }
                    .entity-opt-pro:hover { background: rgba(175, 82, 222, 0.15); color: #AF52DE; padding-left: 22px; }

                    /* 🌟 A.E.G.I.S 按钮 */
                    @keyframes entity-spin-overload { 0% { transform: translate(-50%, -50%) rotate(0deg); } 100% { transform: translate(-50%, -50%) rotate(360deg); } }
                    .entity-aegis-btn { --cut-outer: 12px; --cut-inner: calc(var(--cut-outer) - 2px); position: relative; border-radius: 0 !important; border: none !important; background-color: transparent !important; box-shadow: none !important; outline: none !important; overflow: hidden; z-index: 1; transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1); color: var(--star-color, #AF52DE) !important; clip-path: polygon(var(--cut-outer) 0, 100% 0, 100% calc(100% - var(--cut-outer)), calc(100% - var(--cut-outer)) 100%, 0 100%, 0 var(--cut-outer)) !important; background-image: linear-gradient(135deg, var(--star-color) 0%, rgba(255,255,255,0.1) 15%, rgba(255,255,255,0.1) 85%, var(--star-color) 100%) !important; padding: 14px 20px; font-size: 14px; font-weight: 900; cursor: pointer; display: flex; align-items: center; justify-content: center; font-family: 'Microsoft YaHei', sans-serif; letter-spacing: 2px; width: 100%; min-height: 46px;}
                    .entity-aegis-btn::before { content: ''; position: absolute; top: 50%; left: 50%; width: 300%; aspect-ratio: 1/1; background: conic-gradient(from 45deg, transparent 0%, transparent 35%, var(--star-color) 50%, transparent 50%, transparent 85%, var(--star-color) 100%); transform-origin: center; animation: entity-spin-overload 2.5s linear infinite; z-index: -2; opacity: 0; transition: opacity 0.3s ease; }
                    .entity-aegis-btn::after { content: ''; position: absolute; inset: 2px; z-index: -1; background: #05070A !important; clip-path: polygon(var(--cut-inner) 0, 100% 0, 100% calc(100% - var(--cut-inner)), calc(100% - var(--cut-inner)) 100%, 0 100%, 0 var(--cut-inner)) !important; transition: opacity 0.3s ease; }
                    .entity-aegis-btn:hover { background-color: var(--star-color) !important; background-image: none !important; color: #000000 !important; text-shadow: none !important; box-shadow: 0 0 25px rgba(175, 82, 222, 0.4) !important; transform: scale(1.02); }
                    .entity-aegis-btn:hover::before { opacity: 1; filter: brightness(1.5); }
                    .entity-aegis-btn:hover::after { opacity: 0; }
                </style>
                <div id="entity-modal" class="modal-overlay" style="z-index: 20005; display: none; background: rgba(0, 0, 0, 0.6); transform: translateZ(0);">
                    <div style="width: 460px; background: linear-gradient(135deg, rgba(16, 20, 26, 0.95) 0%, rgba(6, 8, 12, 0.98) 100%); border: 1px solid rgba(175, 82, 222, 0.3); border-left: 4px solid #AF52DE; border-radius: 0; box-shadow: 0 20px 60px rgba(0,0,0,0.9); display: flex; flex-direction: column; position: relative; clip-path: polygon(20px 0, 100% 0, 100% calc(100% - 20px), calc(100% - 20px) 100%, 0 100%, 0 20px);">
                        <div style="padding: 20px 30px 15px 30px; display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid rgba(175, 82, 222, 0.15); background: rgba(0,0,0,0.6);">
                            <span style="font-family:'Microsoft YaHei', sans-serif; font-weight:900; font-size:16px; color:#AF52DE; letter-spacing: 2px; text-shadow: 0 0 10px rgba(175, 82, 222, 0.5);">万物实体档案</span>
                            <button id="btn-close-entity" class="graph-manager-comet-close-btn" title="强制脱离">
                              <span class="armor-core"><span class="text-container"><span class="text">关闭</span></span></span>
                            </button>
                        </div>
                        <div style="padding: 25px 30px; display:flex; flex-direction:column; gap:20px;">
                            <input type="hidden" id="entity-id">
                            <div style="display:flex; flex-direction:column; gap:8px;">
                                <label style="font-family:'Microsoft YaHei', sans-serif; font-size:12px; color:#AF52DE; font-weight:900; letter-spacing: 1px;">实体名称</label>
                                <input type="text" id="entity-name" class="entity-input-pro" placeholder="如：北霜圣峰 / 造化钟">
                            </div>
                            <div style="display:flex; flex-direction:column; gap:8px; position:relative;">
                                <label style="font-family:'Microsoft YaHei', sans-serif; font-size:12px; color:#AF52DE; font-weight:900; letter-spacing: 1px;">物理投射形态</label>
                                <input type="hidden" id="entity-type" value="势力">
                                <div id="entity-type-display" class="entity-input-pro" style="cursor:pointer; display:flex; justify-content:space-between; align-items:center;">
                                    <span id="entity-type-text">势力 / 宗门 (坚固六边形)</span>
                                    <span style="font-size:10px; color:#AF52DE;">▼</span>
                                </div>
                                <div id="entity-type-dropdown" style="display:none; position:absolute; top:100%; left:0; width:100%; margin-top:8px; background:rgba(10, 12, 16, 0.98); border:1px solid rgba(175, 82, 222, 0.4); border-radius:0; box-shadow:0 15px 40px rgba(0,0,0,0.9); z-index:100; overflow-y:auto; max-height:220px; transform: translateZ(0); clip-path: polygon(10px 0, 100% 0, 100% calc(100% - 10px), calc(100% - 10px) 100%, 0 100%, 0 10px);">
                                    <div class="entity-opt-pro" data-val="势力" data-txt="势力 / 宗门 (坚固六边形)" style="color:#34C759;">势力 / 宗门 (坚固六边形)</div>
                                    <div class="entity-opt-pro" data-val="法宝" data-txt="法宝 / 神器 (发光菱形)" style="color:#FFD700;">法宝 / 神器 (发光菱形)</div>
                                    <div class="entity-opt-pro" data-val="事件" data-txt="重大事件 (倒三角形)" style="color:#FF3B30;">重大事件 (倒三角形)</div>
                                    <div class="entity-opt-pro" data-val="地点" data-txt="地点 / 秘境 (正方形)" style="color:#00C6FF;">地点 / 秘境 (正方形)</div>
                                    <div class="entity-opt-pro" data-val="功法" data-txt="功法 / 大道 (星空多边形)" style="color:#AF52DE;">功法 / 大道 (星空多边形)</div>
                                </div>
                            </div>
                            <div style="display:flex; flex-direction:column; gap:8px;">
                                <label style="font-family:'Microsoft YaHei', sans-serif; font-size:12px; color:#AF52DE; font-weight:900; letter-spacing: 1px;">设定残卷描述</label>
                                <textarea id="entity-desc" class="entity-input-pro" placeholder="简要描述该实体的特性与背景..." style="height:90px; resize:none;"></textarea>
                            </div>
                        </div>
                        <div style="padding: 10px 30px 30px 30px; display:flex; justify-content:center;">
                            <button id="btn-save-entity" class="entity-aegis-btn" style="--star-color: #AF52DE;">确认物理刻录</button>
                        </div>
                    </div>
                </div>
            `;
            document.body.insertAdjacentHTML('beforeend', html);

            const closeBtn = document.getElementById('btn-close-entity');
            if (closeBtn) closeBtn.onclick = () => document.getElementById('entity-modal').style.display = 'none';

            const saveBtn = document.getElementById('btn-save-entity');
            if (saveBtn) saveBtn.onclick = () => this.saveEntity();

            const typeDisplay = document.getElementById('entity-type-display');
            const typeDropdown = document.getElementById('entity-type-dropdown');
            const typeInput = document.getElementById('entity-type');
            const typeText = document.getElementById('entity-type-text');
            const typeOpts = document.querySelectorAll('.entity-opt-pro');

            if (typeDisplay) {
                typeDisplay.onclick = (e) => {
                    e.stopPropagation();
                    const isClosed = typeDropdown.style.display === 'none';
                    typeDropdown.style.display = isClosed ? 'block' : 'none';
                    typeDisplay.style.borderColor = isClosed ? '#00C6FF' : 'rgba(255,255,255,0.15)';
                    typeDisplay.style.boxShadow = isClosed ? '0 0 12px rgba(0,198,255,0.3)' : 'none';
                };
            }



            typeOpts.forEach(opt => {
                opt.onclick = (e) => {
                    e.stopPropagation();
                    typeInput.value = opt.getAttribute('data-val');
                    typeText.innerText = opt.getAttribute('data-txt');
                    typeText.style.color = opt.style.color;
                    typeDropdown.style.display = 'none';
                    typeDisplay.style.borderColor = 'rgba(255,255,255,0.15)';
                    typeDisplay.style.boxShadow = 'none';
                };
            });

            document.addEventListener('click', (e) => {
                if (typeDisplay && typeDropdown && !typeDisplay.contains(e.target) && !typeDropdown.contains(e.target)) {
                    typeDropdown.style.display = 'none';
                    typeDisplay.style.borderColor = 'rgba(255,255,255,0.15)';
                    typeDisplay.style.boxShadow = 'none';
                }
            });
        }

    const toolbar = document.querySelector('.graph-toolbar-horizontal');
        if (toolbar && !document.getElementById('btn-graph-add-entity')) {
            const btn = document.createElement('button');
            btn.id = 'btn-graph-add-entity';
            btn.className = 'graph-tool-pill graph-manager-fusion-btn theme-green';
            btn.innerHTML = '<span class="btn-inner">新建实体</span>';
            btn.onclick = (e) => { e.preventDefault(); e.stopPropagation(); this.openEntityModal(null); };

            // 🌟 新增：手动双生绑定检测按钮！
            const bindBtn = document.createElement('button');
            bindBtn.id = 'btn-graph-bind-lore';
            bindBtn.className = 'graph-tool-pill graph-manager-fusion-btn theme-purple';
            bindBtn.innerHTML = '<span class="btn-inner">设定检测</span>';
            bindBtn.style.setProperty('--flow-head', '#af40ff'); // 星宇紫涂装
            bindBtn.onclick = (e) => {
                e.preventDefault(); e.stopPropagation();
                this.forceDualBindingCheck(); // 呼叫强制合并引擎
            };

            const radarBtn = document.createElement('button');
            radarBtn.id = 'btn-graph-radar';
            radarBtn.className = 'graph-tool-pill btn-radar-manual graph-manager-fusion-btn theme-orange';
            radarBtn.innerHTML = '<span class="btn-inner">嗅探因果</span>';
            radarBtn.onclick = (e) => { e.preventDefault(); e.stopPropagation(); const radarEngine = require('./radar-engine'); if (radarEngine) radarEngine.manualTrigger(); };

            // 🚨 物理排列：新建实体 -> 设定绑定 -> 嗅探因果
            const addRoleBtn = document.getElementById('btn-graph-add');
            if (addRoleBtn) {
                addRoleBtn.insertAdjacentElement('afterend', btn);
                btn.insertAdjacentElement('afterend', bindBtn); // 插入新按钮
                bindBtn.insertAdjacentElement('afterend', radarBtn);
            } else {
                toolbar.appendChild(btn);
                toolbar.appendChild(bindBtn); // 插入新按钮
                toolbar.appendChild(radarBtn);
            }

            // 🚨 [A.E.G.I.S 动态基因注入]：自动捕获并升级外部 index.html 中可能存在的原生工具按键，挂载内胆！
            setTimeout(() => {
                document.querySelectorAll('.graph-tool-pill, #btn-graph-add, #btn-graph-link, #btn-graph-del').forEach(b => {
                    if (!b.classList.contains('graph-manager-fusion-btn')) {
                        b.classList.add('graph-manager-fusion-btn');
                        if (b.id === 'btn-graph-add') b.classList.add('theme-blue');
                        else if (b.id === 'btn-graph-link') b.classList.add('theme-yellow');
                        else if (b.id === 'btn-graph-del') b.classList.add('theme-red');
                        else b.classList.add('theme-purple');
                    }
                    if (!b.querySelector('.btn-inner')) {
                        b.innerHTML = `<span class="btn-inner">${b.innerText}</span>`;
                    }
                });
            }, 150);
        }    }

    // 🌟 [新增功能] 手动强制双生绑定检测引擎 (V10 专属机甲弹窗版 - 纯正流光引擎)
    async forceDualBindingCheck() {
        const rawData = dataManager.getGraphData(this.currentStage);
        let collisionCount = 0;
        const nameMap = new Set();
        const mergedNames = [];

        // 1. 深度清洗名字，寻找碰撞
        rawData.nodes.forEach(n => {
            let cleanName = (n.name || n.label || "").split('\n')[0].replace(/\(.*\)/g, '').trim();
            if (nameMap.has(cleanName)) {
                collisionCount++;
                if (!mergedNames.includes(cleanName)) mergedNames.push(cleanName);
            } else {
                nameMap.add(cleanName);
            }
        });

        if (collisionCount > 0) {
            const htmlNames = mergedNames.map(name => `<span style="color:#FFD700; font-weight:bold;">[${name}]</span>`).join("、");

            // 🌟 注入符合 A.E.G.I.S V10 规范的定制拦截弹窗
            const confirm = await new Promise(resolve => {
                const overlayId = 'v10-dual-bind-modal';
                let overlay = document.getElementById(overlayId);
                if (overlay) overlay.remove();

                overlay = document.createElement('div');
                overlay.id = overlayId;
                overlay.style.cssText = `
                    position: fixed; top: 0; left: 0; width: 100vw; height: 100vh;
                    background: rgba(0,0,0,0.85); transform: translateZ(0);
                    display: flex; align-items: center; justify-content: center; z-index: 999999;
                `;

                // 🌟 V10 终极流光引擎：嵌入内部 style，废弃 JS 缩放，采用伪元素旋转流光
                overlay.innerHTML = `
                    <style>
                        @keyframes v10-dual-spin { 0% { transform: translate(-50%, -50%) rotate(0deg); } 100% { transform: translate(-50%, -50%) rotate(360deg); } }

                        /* V10 流光战术按键基底 */
                        .v10-dual-btn {
                            position: relative; overflow: hidden; z-index: 1; outline: none;
                            background: rgba(0,0,0,0.4); border: 1px solid rgba(255,255,255,0.1);
                            color: var(--theme-color); font-family: 'Microsoft YaHei', monospace; font-weight: 900; font-size: 13px; letter-spacing: 1px;
                            padding: 10px 24px; cursor: pointer; transition: 0.3s;
                            clip-path: polygon(8px 0, 100% 0, 100% calc(100% - 8px), calc(100% - 8px) 100%, 0 100%, 0 8px);
                        }

                        /* 隐藏的能量漩涡 */
                        .v10-dual-btn::before {
                            content: ''; position: absolute; top: 50%; left: 50%; width: 250%; aspect-ratio: 1/1;
                            background: conic-gradient(from 0deg, transparent 0%, transparent 35%, var(--theme-color) 50%, transparent 50%, transparent 85%, var(--theme-color) 100%);
                            transform-origin: center; transform: translate(-50%, -50%) rotate(0deg);
                            z-index: -2; opacity: 0; transition: opacity 0.3s ease; pointer-events: none;
                        }

                        /* 黑曜石内壳 */
                        .v10-dual-btn::after {
                            content: ''; position: absolute; inset: 1px; background: #0B0E14; z-index: -1; pointer-events: none;
                            clip-path: polygon(7px 0, 100% 0, 100% calc(100% - 7px), calc(100% - 7px) 100%, 0 100%, 0 7px);
                            transition: opacity 0.3s ease;
                        }

                        /* 🌟 触发态：绝对禁止放大！点亮流光，文字发散辉光 */
                        .v10-dual-btn:hover {
                            background: transparent; border-color: transparent;
                            color: var(--theme-color); text-shadow: 0 0 8px var(--theme-color);
                            transform: none !important; /* 彻底剥离恶心的放大感 */
                        }

                        .v10-dual-btn.danger-btn:hover { text-shadow: 0 0 8px #FF3B30; }

                        /* 启动流光旋转马达 */
                        .v10-dual-btn:hover::before {
                            opacity: 1; animation: v10-dual-spin 1.5s linear infinite;
                        }
                    </style>

                    <div style="
                        background: rgba(12, 16, 24, 0.95);
                        border: none; border-left: 3px solid #00C6FF;
                        padding: 30px; width: 420px;
                        box-shadow: 10px 20px 50px rgba(0,0,0,0.8), inset 0 0 20px rgba(0,198,255,0.05);
                        clip-path: polygon(15px 0, 100% 0, 100% calc(100% - 15px), calc(100% - 15px) 100%, 0 100%, 0 15px);
                        font-family: 'Microsoft YaHei', sans-serif;
                    ">
                        <div style="color: #00C6FF; font-size: 18px; font-weight: 900; margin-bottom: 15px; letter-spacing: 2px;">
                            实体双生碰撞检测
                        </div>
                        <div style="color: #FFF; font-size: 14px; margin-bottom: 15px; line-height: 1.6;">
                            扫描到 <b style="color:#FF3B30; font-size:16px;">${collisionCount}</b> 处【角色】与【设定】重名！<br>
                            实体名单：${htmlNames}
                        </div>
                        <div style="
                            color: #AF52DE; font-size: 13px; font-weight: bold;
                            background: rgba(175,82,222,0.1); padding: 12px;
                            border-radius: 0; border: 1px solid rgba(175,82,222,0.3);
                            margin-bottom: 25px; line-height: 1.5;
                        ">
                            是否执行高维物理合并？<br>
                            合并后，它们将共享因果连线，并获取 <b>[双生/设]</b> 专属物理铭牌！
                        </div>
                        <div style="display: flex; justify-content: flex-end; gap: 15px;">
                            <button id="v10-db-cancel" class="v10-dual-btn danger-btn" style="--theme-color: #FF3B30;">取消融合</button>
                            <button id="v10-db-ok" class="v10-dual-btn" style="--theme-color: #00C6FF;">确认合并</button>
                        </div>
                    </div>
                `;

                document.body.appendChild(overlay);

                // 决断路由 (已移除 JS 悬停代码，全权交由 CSS 马达控制)
                document.getElementById('v10-db-ok').onclick = () => { overlay.remove(); resolve(true); };
                document.getElementById('v10-db-cancel').onclick = () => { overlay.remove(); resolve(false); };
            });

            if (confirm) {
                if (window.showIOSNotify) window.showIOSNotify(`🔮 成功缝合 ${collisionCount} 个双生实体！`);
                this.forceMergeFlag = true;
                this.render();
            }
        } else {
            if (window.showIOSNotify) window.showIOSNotify("✅ 扫描完毕，当前时空纯净，无实体碰撞。");
        }
    }

    openEntityModal(entity = null) {
        const modal = document.getElementById('entity-modal');
        if (!modal) return;
        const typeInput = document.getElementById('entity-type');
        const typeText = document.getElementById('entity-type-text');

        if (entity) {
            document.getElementById('entity-id').value = entity.id;
            document.getElementById('entity-name').value = entity.name || '';
            typeInput.value = entity.type || '势力';
            document.getElementById('entity-desc').value = entity.desc || '';
        } else {
            document.getElementById('entity-id').value = '';
            document.getElementById('entity-name').value = '';
            typeInput.value = '势力';
            document.getElementById('entity-desc').value = '';
        }

        if (typeInput.value === '势力') { typeText.innerText = '势力 / 宗门 (坚固六边形)'; typeText.style.color = '#34C759'; }
        else if (typeInput.value === '法宝') { typeText.innerText = '法宝 / 神器 (发光菱形)'; typeText.style.color = '#FFD700'; }
        else if (typeInput.value === '事件') { typeText.innerText = '重大事件 (倒三角形)'; typeText.style.color = '#FF3B30'; }
        else if (typeInput.value === '地点') { typeText.innerText = '地点 / 秘境 (正方形)'; typeText.style.color = '#00C6FF'; }
        else if (typeInput.value === '功法') { typeText.innerText = '功法 / 大道 (星空多边形)'; typeText.style.color = '#AF52DE'; }
        else { typeText.innerText = '未知实体'; typeText.style.color = '#ffffff'; }

        modal.style.display = 'flex';
        document.getElementById('entity-type-dropdown').style.display = 'none';
        document.getElementById('entity-type-display').style.borderColor = 'rgba(255,255,255,0.15)';
        document.getElementById('entity-type-display').style.boxShadow = 'none';
        setTimeout(() => document.getElementById('entity-name').focus(), 100);
    }

    saveEntity() {
        const id = document.getElementById('entity-id').value;
        const name = document.getElementById('entity-name').value.trim();
        const type = document.getElementById('entity-type').value;
        const desc = document.getElementById('entity-desc').value.trim();

        if (!name) return alert("实体名称不可为空");

        if (id) {
            // 🌟 全量接管：无论是不是跨界实体，都交由刚才改造好的底层 updateEntity 处理，它会自动实体化并双向同步！
            dataManager.updateEntity(id, { name, type, desc });
            if(window.showIOSNotify) window.showIOSNotify("⬢ 档案已更新并同步");
        } else {
            dataManager.addEntity({ name, type, desc });
            if(window.showIOSNotify) window.showIOSNotify("⬢ 新实体已收录至时空图谱");
        }
        document.getElementById('entity-modal').style.display = 'none';
        this.refresh();
    }

    render() {
        const container = document.getElementById('3d-graph-container');
        if (!container || !vis) return;

        this.focusedNodeId = null;
        const rawData = dataManager.getGraphData(this.currentStage);

        // 🌟 核心突破：实体双生绑定与去重引擎 (Entity Dual-Binding)
        const pureNodes = [];
        // 🌟 终极突破：实体双生绑定与去重引擎 (支持极高强度净化)
        const nameMap = new Map();

        rawData.nodes.forEach(n => {
            // 🚨 绝对清洗协议：只提取第一行真正的名字，无视 \n 后的描述，无视括号，无视空格！
            // 比如 "姜凡\n(主角)" 和 "姜凡"，都会被净化成干净的 "姜凡"！
            const cleanName = (n.name || n.label || "").split('\n')[0].replace(/\(.*\)/g, '').trim();
            const isVirtualLore = String(n.id).startsWith('lore_');

            if (nameMap.has(cleanName)) {
                const existingNode = nameMap.get(cleanName);
                const existingIsLore = String(existingNode.id).startsWith('lore_');

                // 如果按下了手动绑定按钮，或者默认就开启合并
                if (existingIsLore && !isVirtualLore) {
                    n.isDualBound = true;
                    nameMap.set(cleanName, n);

                    rawData.links.forEach(l => {
                        if (l.from === existingNode.id) l.from = n.id;
                        if (l.to === existingNode.id) l.to = n.id;
                    });
                } else if (!existingIsLore && isVirtualLore) {
                    existingNode.isDualBound = true;
                    rawData.links.forEach(l => {
                        if (l.from === n.id) l.from = existingNode.id;
                        if (l.to === n.id) l.to = existingNode.id;
                    });
                }
            } else {
                nameMap.set(cleanName, n);
            }
        });

        const dedupedNodes = Array.from(nameMap.values());

        // 渲染完后关闭手动标志
        this.forceMergeFlag = false;

        this.nodesDataSet = new vis.DataSet(dedupedNodes.map(n => {
            let style = this.visualConfig['default'];
            const tagStr = (n.title || "") + (n.label || "");
            let labelSize = 14;

            let nodeShape = 'circle';
            let isEntity = false;

            if (n.nodeType === '势力' || n.nodeType === '宗门' || tagStr.includes("势力") || tagStr.includes("宗门")) {
                nodeShape = 'hexagon'; style = { color: '#34C759', size: 45, shadow: '#005500' }; isEntity = true;
            } else if (n.nodeType === '法宝' || n.nodeType === '物品' || tagStr.includes("法宝") || tagStr.includes("神器")) {
                nodeShape = 'diamond'; style = { color: '#FFD700', size: 40, shadow: '#886600' }; isEntity = true;
            } else if (n.nodeType === '事件' || tagStr.includes("事件") || tagStr.includes("战役") || tagStr.includes("天灾")) {
                nodeShape = 'triangleDown'; style = { color: '#FF3B30', size: 45, shadow: '#880000' }; isEntity = true;
            } else if (n.nodeType === '地点' || tagStr.includes("地点") || tagStr.includes("秘境") || tagStr.includes("遗迹")) {
                nodeShape = 'square'; style = { color: '#00C6FF', size: 45, shadow: '#000088' }; isEntity = true;
            } else if (n.nodeType === '功法' || tagStr.includes("功法") || tagStr.includes("大道") || tagStr.includes("概念")) {
                nodeShape = 'star'; style = { color: '#AF52DE', size: 45, shadow: '#550088' }; isEntity = true;
            }

            if (!isEntity) {
                if (tagStr.includes("反派")) {
                    if (tagStr.includes("终极BOSS")) { style = { color: '#800000', size: 60, shadow: '#000' }; labelSize = 18; }
                    else if (tagStr.includes("反派幕后")) { style = { color: '#B22222', size: 50, shadow: '#500' }; labelSize = 16; }
                    else if (tagStr.includes("反派核心")) { style = { color: '#DC143C', size: 40, shadow: '#800' }; }
                    else if (tagStr.includes("反派中层")) { style = { color: '#FF4500', size: 35, shadow: '#A00' }; }
                    else if (tagStr.includes("反派基层")) { style = { color: '#FF6347', size: 30, shadow: '#C00' }; }
                    else if (tagStr.includes("反派摇摆")) { style = { color: '#E9967A', size: 30, shadow: '#E00' }; }
                    else { style = { color: '#FF3B30', size: 40, shadow: '#8B0000' }; }
                }
                else if (tagStr.includes("天命主角")) {
                    style = this.visualConfig["天命主角"]; labelSize = 24;
                } else {
                    for (const key in this.visualConfig) { if (tagStr.includes(key)) { style = this.visualConfig[key]; break; } }
                }
            }

            if (nodeShape !== 'circle') style.size = Math.max(35, style.size);

            // 🌟 核心破局 1：必须把 isDualBound 原封不动地喂进 vis.js 的底层数据库，否则它会被丢弃！
            return {
                id: n.id, label: n.label, title: n.title, shape: nodeShape, size: style.size, margin: 20,
                color: { background: style.color, border: 'rgba(255,255,255,0.8)', highlight: { background: '#fff', border: style.color } },
                font: { color: '#ffffff', size: labelSize, strokeWidth: 3, strokeColor: '#000000', vadjust: 0 },
                shadow: { enabled: true, color: style.shadow, size: 15 }, originalColor: style.color,
                isDualBound: n.isDualBound // 👈 护送量子标记偷渡过海！
            };
        }));

        this.edgesDataSet = new vis.DataSet(rawData.links.map(l => {
            const type = l.type || 'neutral';
            const width = Math.max(1, l.strength * 1.5);
            let colorVal = '#8E8E93'; let dashesVal = [5, 5];

            if (type === 'hostile' || type === 'betrayal' || type.indexOf('敌') > -1 || type.indexOf('仇') > -1 || type.indexOf('死') > -1 || type.indexOf('背叛') > -1 || type.indexOf('算计') > -1) { colorVal = '#FF3B30'; dashesVal = true; }
            else if (type === 'friendly' || type === 'loyalty' || type.indexOf('友') > -1 || type.indexOf('盟') > -1 || type.indexOf('主仆') > -1 || type.indexOf('隶属') > -1) { colorVal = '#34C759'; dashesVal = false; }
            else if (type === 'kinship' || type === 'master' || type.indexOf('亲') > -1 || type.indexOf('师') > -1 || type.indexOf('血') > -1 || type.indexOf('家族') > -1) { colorVal = '#FF9500'; dashesVal = false; }
            else if (type === 'love' || type.indexOf('爱') > -1 || type.indexOf('恋') > -1 || type.indexOf('鼎炉') > -1) { colorVal = '#FF2D55'; dashesVal = false; }
            else if (type === 'own' || type === 'interest' || type.indexOf('拥有') > -1 || type.indexOf('持') > -1 || type.indexOf('交易') > -1 || type.indexOf('利益') > -1) { colorVal = '#00C6FF'; dashesVal = false; }

            return {
                id: l.id, from: l.from, to: l.to, label: l.label, width: width,
                color: { color: colorVal, highlight: colorVal, hover: colorVal, opacity: 1.0 },
                dashes: dashesVal, font: { color: '#eee', size: 12, strokeWidth: 3, strokeColor: '#000', align: 'middle' },
                arrows: { to: { enabled: false } }, fullData: l, originalColor: colorVal
            };
        }));

        const options = {
            physics: { enabled: true, solver: 'forceAtlas2Based', forceAtlas2Based: { gravitationalConstant: -100, springLength: 250, springConstant: 0.05 }, stabilization: { iterations: 100 } },
            interaction: { hover: true, dragNodes: !this.nodesLocked, hoverConnectedEdges: false },
            nodes: { borderWidth: 2 },
manipulation: {
                enabled: false, // 关闭自带的粗糙控制栏
                deleteNode: async (data, callback) => {
                    // [Feature/功能] 框选抹杀跨界警报 [Context/对应关联] 键盘 Delete 键批量删除 [AI-Beacon] Batch_Delete_Virtual_Entity_V1
                    const hasVirtualEntities = data.nodes.some(id => String(id).startsWith('lore_'));
                    let confirmMsg = `⚠️ 确定要抹除选中的 <span style="color:#FF3B30;">核心节点</span> 及其所有因果羁绊吗？`;

                    if (hasVirtualEntities) {
                        confirmMsg += `<br><br><span style="color:#AF52DE; font-size:13px;">🚨 警告：选中的目标包含【设定控制台】的绑定实体，抹杀将连带清理世界设定库！</span>`;
                    }

                    if (await window.ansonConfirm(confirmMsg)) {
                        for (const id of data.nodes) {
                            if (String(id).startsWith('lore_')) {
                                if (typeof dataManager.deleteVirtualEntityFromLore === 'function') {
                                    await dataManager.deleteVirtualEntityFromLore(id);
                                }
                            } else if (dataManager.roles.find(r => r.id === id)) {
                                dataManager.deleteRole(id);
                            } else {
                                dataManager.deleteEntity(id);
                            }
                        }
                        callback(data);
                    } else { callback(null); }
                },                deleteEdge: async (data, callback) => {
                    if (await window.ansonConfirm(`⚠️ 确定要 <span style="color:#FF3B30;">斩断</span> 此羁绊因果吗？`)) {
                        data.edges.forEach(edgeId => {
                            const edge = this.network.body.data.edges.get(edgeId);
                            if(edge) dataManager.deleteRelationship(edge.from, edge.to);
                        });
                        callback(data);
                    } else { callback(null); }
                }
            }
        };

        if (this.network) {
            this.network.setData({ nodes: this.nodesDataSet, edges: this.edgesDataSet });
        } else {
            this.network = new vis.Network(container, { nodes: this.nodesDataSet, edges: this.edgesDataSet }, options);
            this.bindNetworkEvents();
            // 🌟 物理视觉修正：beforeDrawing 确保渐变连线压在节点下方！
            this.network.on("beforeDrawing", (ctx) => this.drawGradientEdges(ctx));

            // 🌟 [A.E.G.I.S 算力中枢接管] 图谱物理引擎冻结协议
            this.network.on("stabilizationIterationsDone", () => {
                const isPhysicsEnabled = perfMatrix.getGraphPhysics();
                if (!isPhysicsEnabled) {
                    // 如果是 Lv1 或 Lv2，在图谱初次散开（稳定）后，立刻关闭物理演算！
                    this.network.setOptions({ physics: { enabled: false } });
                    console.log("⚡ [PerfMatrix] 侦测到非 Lv3 算力限制，图谱物理演算已强制冻结。");
                }
            });

            // 🌟 [A.E.G.I.S 热切换监听] 随时响应总台的广播
            if (typeof window !== 'undefined' && !this._perfBound) {
                window.addEventListener('aegis-performance-switch', (e) => {
                    if (this.network) {
                        const needPhysics = perfMatrix.getGraphPhysics();
                        this.network.setOptions({ physics: { enabled: needPhysics } });
                    }
                });
                this._perfBound = true;
            }
        }

        this.setMode('VIEW');
        if(this.nodesLocked) { this.network.setOptions({ nodes: { fixed: true }, interaction: { dragNodes: false } }); }
    }

    // 🌟 [高阶视觉] A.E.G.I.S. V9.1 协议：绘制跨界绑定的物理切角铭牌
    drawLoreBadges(ctx) {
        if (!this.network) return;
        const positions = this.network.getPositions();

        const allNodes = this.nodesDataSet.get();

        for (let id in positions) {
            // 🚨 核心破局：JS底层属性名遍历会把 Number 转为 String，必须强行降维统一为 String 才能比对成功！
            const nodeData = allNodes.find(n => String(n.id) === String(id));
            if (!nodeData) continue;

            const isPureLore = String(id).startsWith('lore_');
            const isDualBound = nodeData.isDualBound === true;

            if (!isPureLore && !isDualBound) continue;

            const pos = positions[id];
            const w = isDualBound ? 46 : 36;
            const h = 16;
            const cut = 4;

            const bx = pos.x + 12;
            const by = pos.y - 28;

            ctx.save();

            const themeColor = isDualBound ? '#34C759' : '#D4A5F9';
            const shadowColor = isDualBound ? 'rgba(52, 199, 89, 0.9)' : 'rgba(175, 82, 222, 0.9)';
            const labelText = isDualBound ? "双生/设" : "设定";

            ctx.shadowColor = shadowColor;
            ctx.shadowBlur = 12;

            ctx.beginPath();
            ctx.moveTo(bx + cut, by);
            ctx.lineTo(bx + w, by);
            ctx.lineTo(bx + w, by + h - cut);
            ctx.lineTo(bx + w - cut, by + h);
            ctx.lineTo(bx, by + h);
            ctx.lineTo(bx, by + cut);
            ctx.closePath();

            ctx.fillStyle = "rgba(10, 14, 20, 0.95)";
            ctx.fill();

            ctx.shadowBlur = 0;
            ctx.lineWidth = 1;
            ctx.strokeStyle = themeColor;
            ctx.stroke();

            ctx.fillStyle = themeColor;
            ctx.font = "bold 9px 'Courier New', 'Microsoft YaHei', sans-serif";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(labelText, bx + w / 2, by + h / 2 + 1);

            ctx.restore();
        }
    }

    bindNetworkEvents() {
        // 🌟 核心破局 2：双保险钩子！防止节点聚焦或悬停导致的局部重绘吞噬角标！
        // 任何节点/画面的重绘，都会强制在最后叠加角标
        this.network.on("afterDrawing", (ctx) => this.drawLoreBadges(ctx));
        // 对于上帝聚焦或拖拽这种会触发层级跃迁的操作，单独在 node 渲染周期结尾强行补画
        this.network.on("hoverNode", () => setTimeout(() => this.network.redraw(), 50));

        this.network.on("click", (p) => this.handleClick(p));
        this.network.on("doubleClick", (p) => {
            const tooltip = document.getElementById('graph-tooltip');
            if(tooltip) tooltip.style.display = 'none';

            const nodeId = p.nodes[0], edgeId = p.edges[0];
            if (this.mode === 'VIEW') {
                if (nodeId) {
                    // 🌟 [新增拦截] 检测是否为【设定控制台】游离过来的未分类节点
                    if (String(nodeId).startsWith('lore_')) {
                        // 🚨 核心破局：必须排查它是否已经获得了肉身（被分类实体化了）？
                        const isMaterializedRole = dataManager.roles.find(r => r.id === nodeId);
                        const isMaterializedEntity = dataManager.entities.find(e => e.id === nodeId);

                        // 只有当它既不是角色，也不是实体时，才是真正的未分类游魂！
                        if (!isMaterializedRole && !isMaterializedEntity) {
                            if (typeof this.showLoreClassificationModal === 'function') {
                                this.showLoreClassificationModal(nodeId);
                            }
                            return; // 拦截成功，中止后续操作
                        }
                        // 如果它已经被实体化了，直接跳过这个 if，让下面的正常逻辑接管打开档案！
                    }

                    const role = dataManager.roles.find(r => r.id === nodeId);
                    const entity = dataManager.entities.find(e => e.id === nodeId);
                    if (role && typeof roleUI.openModal === 'function') { roleUI.openModal(role, () => this.refresh()); }
                    else if (entity) { this.openEntityModal(entity); }
                }
                else if (edgeId) {
                    const edge = this.network.body.data.edges.get(edgeId);
                    const rels = dataManager.data.relationships;
                    const linkData = rels.find(l => (l.source == edge.from && l.target == edge.to) || (l.source == edge.to && l.target == edge.from));
                    if (linkData) { this.tempLinkSource = { id: linkData.source }; this.tempLinkTarget = { id: linkData.target }; this.openLinkModal(linkData); }
                }
            }
        });
        this.network.on("hoverEdge", (p) => { const edge = this.network.body.data.edges.get(p.edge); if (edge && edge.fullData) this.showTooltip(p.event, edge.fullData); });
        this.network.on("blurEdge", () => { const tooltip = document.getElementById('graph-tooltip'); if(tooltip) tooltip.style.display = 'none'; });
    }

    showTooltip(event, linkData) {
        const tooltip = document.getElementById('graph-tooltip'); if (!tooltip) return;

        let html = '';
        if (linkData.semanticSentence) {
            html += `<div style="color:#FFD700; font-weight:bold; font-size:13px; margin-bottom:8px; padding-bottom:6px; border-bottom:1px solid rgba(255,215,0,0.2);">
                        🧠 逻辑锚点: <br>
                        <span style="color:#fff; font-weight:normal; font-size:12px; display:inline-block; margin-top:4px;">${linkData.semanticSentence}</span>
                     </div>`;
        }
        if (linkData.startChapter || linkData.endChapter) {
            html += `<div style="color:#00C6FF; font-weight:bold; margin-bottom:5px; font-size:11px;">⏱️ 生效区间: 第 ${linkData.startChapter || 1} 章 ~ 第 ${linkData.endChapter || '末'} 章</div>`;
        }
        if (linkData.note) {
            html += `<div class="tooltip-note" style="color:rgba(255,255,255,0.7); font-size:11px; margin-top:5px; line-height:1.4;">📝 ${linkData.note}</div>`;
        }
        if (!html) html = "<div style='color:#888'>暂无详细剧情纪要</div>";

        tooltip.innerHTML = `<div style="font-size:14px; font-weight:900; color:#AF52DE; margin-bottom:8px; display:flex; align-items:center; gap:6px;">🔗 羁绊明细</div>${html}`;

        let leftPos = event.clientX + 20; let topPos = event.clientY - 20;
        if (leftPos + 220 > window.innerWidth) leftPos = event.clientX - 240;

        tooltip.style.left = leftPos + 'px'; tooltip.style.top = topPos + 'px';
        tooltip.style.display = 'block';
    }

async handleClick(params) {
        const nodeId = params.nodes[0];
        if (this.mode === 'DELETE') {
            if (nodeId) {
                // 找出被点击的节点
                const targetNode = dataManager.roles.find(r => r.id === nodeId) ||
                    dataManager.entities.find(e => e.id === nodeId) ||
                    dataManager.getVirtualEntitiesFromLore().find(v => v.id === nodeId); // 🌟 新增对设定投影实体的捕获

                if (targetNode) {
                    let msg = "";
                    const isVirtualLore = String(nodeId).startsWith('lore_');

                    if (isVirtualLore) {
                        // [Feature/功能] 跨界抹杀警报 [Context/对应关联] lore-manager 的物理沙箱 [AI-Beacon] Lore_Delete_Warning_UI
                        msg = `
                            <div style="color:#FF3B30; font-size:16px; font-weight:900; margin-bottom:10px; letter-spacing:1px;">[ ⚠️ 跨界抹杀警告 ]</div>
                            <div style="font-size:14px; margin-bottom:10px;">确定要抹杀实体 <span style="color:#FFD700;">【${targetNode.name}】</span> 吗？</div>
                            <div style="color:#AF52DE; font-size:13px; font-weight:bold; background:rgba(175,82,222,0.1); padding:8px; border-radius:6px; border:1px solid rgba(175,82,222,0.3); margin-top:8px;">
                                🚨 注意：此信息与右侧【设定控制台】深度绑定！<br>在此删除将连带将其从世界背景设定库中彻底物理销毁！
                            </div>
                        `;
                    } else {
                        msg = `
                            <div style="color:#FF3B30; font-size:16px; font-weight:900; margin-bottom:10px; letter-spacing:1px;">[ OBLITERATION PROTOCOL ]</div>
                            <div style="font-size:14px; margin-bottom:10px;">确定要将实体 <span style="color:#FFD700;">【${targetNode.name}】</span> 彻底抹杀吗？</div>
                            <div style="color:#aaa; font-size:12px;">此操作将切断该实体所有的因果连线，且物理不可逆。</div>
                        `;
                    }

                    if (await window.ansonConfirm(msg)) {
                        // 💥 分流处理：是原生角色、原生实体，还是跨界设定？
                        if (isVirtualLore) {
                            if (typeof dataManager.deleteVirtualEntityFromLore === 'function') {
                                await dataManager.deleteVirtualEntityFromLore(nodeId);
                            }
                        } else {
                            const isRole = dataManager.roles.some(r => r.id === nodeId);
                            if (isRole) {
                                dataManager.deleteRole(nodeId);
                            } else {
                                if (dataManager.deleteEntity) dataManager.deleteEntity(nodeId);
                            }
                        }
                        // 🌟 2. 强制 Vis.js 引擎瞬间物理剥离节点与相连的线 (避免等待 this.refresh() 的微秒级残影)
                        if (this.network && this.network.body && this.network.body.data) {
                            if (this.network.body.data.nodes) this.network.body.data.nodes.remove(nodeId);
                            const edgesToRemove = this.network.body.data.edges.get({
                                filter: function (item) { return item.from === nodeId || item.to === nodeId; }
                            });
                            this.network.body.data.edges.remove(edgesToRemove);
                        }

                        if(window.showIOSNotify) window.showIOSNotify("已完成抹杀");
                    } else {
                        if(window.showIOSNotify) window.showIOSNotify("已退出抹杀模式");
                    }
                }
            }
            this.setMode('VIEW');
            // 🌟 4. 延迟 100 毫秒刷新，给数据库落盘的时间，彻底根除残影
            setTimeout(() => this.refresh(), 100);
            return;
        }
        else if (this.mode === 'LINK_WAIT_A' && nodeId) {
            this.tempLinkSource = dataManager.roles.find(r => r.id === nodeId) || dataManager.entities.find(e => e.id === nodeId);
            if(this.tempLinkSource) { this.setMode('LINK_WAIT_B'); if(window.showIOSNotify) window.showIOSNotify(`起点: ${this.tempLinkSource.name}，请选择终点`); }
        }
        else if (this.mode === 'LINK_WAIT_B' && nodeId) {
            this.tempLinkTarget = dataManager.roles.find(r => r.id === nodeId) || dataManager.entities.find(e => e.id === nodeId);
            if(this.tempLinkTarget) {
                if(this.tempLinkTarget.id === this.tempLinkSource.id) { if(window.showIOSNotify) window.showIOSNotify("不能连接自己"); return; }
                this.openLinkModal(null);
            }
        }
        else if (this.mode === 'VIEW') {
            if (nodeId) {
                this.focusNode(nodeId);
            } else if (params.edges.length === 0) {
                // 🌟 核心防误触：只有在点击真正的空白处（既没有节点也没有连线）时，才重置聚光灯。
                // 这样当你双击一条连线时，它就不会愚蠢地强制取消姜凡的高亮状态了！
                this.resetFocus();
            }
        }
    }

    focusNode(nodeId) {
        if (!this.network) return;
        if (this.focusedNodeId === nodeId) { this.resetFocus(); return; }

        this.focusedNodeId = nodeId;
        this.gradientEdges = [];

        const connectedNodes = this.network.getConnectedNodes(nodeId);
        connectedNodes.push(nodeId);
        const connectedEdgesId = this.network.getConnectedEdges(nodeId);

        const allNodes = this.network.body.data.nodes.get();
        const allEdges = this.network.body.data.edges.get();

        const nodeUpdates = allNodes.map(n => {
            const isConnected = connectedNodes.includes(n.id);
            if (isConnected) return { id: n.id, color: { background: n.originalColor, border: 'rgba(255,255,255,0.8)' }, font: { color: '#ffffff', strokeColor: '#000000' } };
            else return { id: n.id, color: { background: 'rgba(30, 35, 45, 0.4)', border: 'rgba(60, 70, 80, 0.2)' }, font: { color: 'rgba(255,255,255,0.1)', strokeColor: 'transparent' } };
        });

        const edgeUpdates = allEdges.map(e => {
            const isConnected = connectedEdgesId.includes(e.id);
            if (isConnected) {
                const edgeData = this.network.body.data.edges.get(e.id);
                if (edgeData) this.gradientEdges.push({ from: edgeData.from, to: edgeData.to });

                // 🚨 核心阻断器防穿透：绝不能用 opacity: 0，必须用极低透明度的 rgba(0,0,0,0.01) 保留物理碰撞体积！
                // 这样既能实现视觉隐身，又不会导致双击失效！字体颜色改为星宇紫呼应顶栏！
                return {
                    id: e.id,
                    color: { color: 'rgba(0,0,0,0.01)', highlight: 'rgba(0,0,0,0.01)', hover: 'rgba(0,0,0,0.01)', opacity: 1 },
                    font: { color: '#AF52DE', strokeColor: '#000000', strokeWidth: 4 }
                };
            } else {
                return { id: e.id, color: { color: '#333333', opacity: 0.1, highlight: '#333333' }, font: { color: 'transparent', strokeColor: 'transparent' } };
            }
        });

        this.network.body.data.nodes.update(nodeUpdates);
        this.network.body.data.edges.update(edgeUpdates);
        this.network.redraw();
    }

    // 🌟 V3.0 跃迁雷达接收端：处理来自编年史的降维打击与聚光灯效果
    focusOnNode(jumpData) {
        if (!this.network) return;

        let keyword = jumpData;
        let chapter = null;

        // 解析传过来的缝合包裹
        if (typeof jumpData === 'string' && jumpData.includes("|||")) {
            const parts = jumpData.split("|||");
            keyword = parts[0];
            if (parts[1]) chapter = parseInt(parts[1]);
        }

        // 1. 如果有时空坐标(章节)，系统自动接管滑动条，强行拨动时间轴！
        if (chapter !== null && !isNaN(chapter)) {
            this.currentStage = chapter;
            const slider = document.getElementById('graph-timeline-slider');
            const display = document.getElementById('graph-timeline-display');
            if (slider) slider.value = chapter;
            if (display) display.innerText = `第 ${chapter} 章`;
            this.refresh(); // 刷新图谱物理状态
        }

        // 2. 延迟 200ms 等待图谱物理碰撞稳定后，执行雷达锁定与镜头拉近
        setTimeout(() => {
            const nodes = this.nodesDataSet.get();
            // 雷达模糊匹配逻辑：事件名是否包含节点名，或者节点名包含事件名
            let targetNode = nodes.find(n => keyword.includes(n.label) || n.label.includes(keyword) || keyword.includes(n.name));

            if (targetNode) {
                this.focusNode(targetNode.id); // 触发金色高光，黯淡全场
                this.network.focus(targetNode.id, {
                    scale: 1.8,
                    animation: { duration: 1200, easingFunction: 'easeInOutCubic' }
                });
                if (window.showIOSNotify) window.showIOSNotify(`🎯 因果雷达已锁定：[${targetNode.label}]`);
            } else {
                // 如果事件中没有关联势力，镜头依然会拉近中心，并报错
                if (window.showIOSNotify) window.showIOSNotify(`🌌 时空已跃迁至第 ${chapter || '?'} 章，但未解析出强关联实体`);
            }
        }, 200);
    }

    // 🌟 V3.0 跃迁雷达接收端：处理来自编年史的降维打击与聚光灯效果 (去Emoji极客版)
    focusOnNode(jumpData) {
        if (!this.network) return;

        let keyword = jumpData;
        let chapter = null;

        // 解析传过来的缝合包裹
        if (typeof jumpData === 'string' && jumpData.includes("|||")) {
            const parts = jumpData.split("|||");
            keyword = parts[0];
            if (parts[1]) chapter = parseInt(parts[1]);
        }

        // 1. 如果有时空坐标(章节)，系统自动接管滑动条，强行拨动时间轴！
        if (chapter !== null && !isNaN(chapter)) {
            this.currentStage = chapter;
            const slider = document.getElementById('graph-timeline-slider');
            const display = document.getElementById('graph-timeline-display');
            if (slider) slider.value = chapter;
            if (display) display.innerText = `第 ${chapter} 章`;
            this.refresh(); // 刷新图谱物理状态
        }

        // 2. 延迟 200ms 等待图谱物理碰撞稳定后，执行雷达锁定与镜头拉近
        setTimeout(() => {
            const nodes = this.nodesDataSet.get();
            // 雷达模糊匹配逻辑：事件名是否包含节点名，或者节点名包含事件名
            let targetNode = nodes.find(n => keyword.includes(n.label) || n.label.includes(keyword) || keyword.includes(n.name));

            if (targetNode) {
                this.focusNode(targetNode.id); // 触发金色高光，黯淡全场
                this.network.focus(targetNode.id, {
                    scale: 1.8,
                    animation: { duration: 1200, easingFunction: 'easeInOutCubic' }
                });
                if (window.showIOSNotify) window.showIOSNotify(`因果雷达已锁定：[${targetNode.label}]`);
            } else {
                // 如果事件中没有关联势力，镜头依然会拉近中心，并报错
                if (window.showIOSNotify) window.showIOSNotify(`时空跃迁至第 ${chapter || '?'} 章，但未解析出强关联实体`);
            }
        }, 200);
    }

    resetFocus() {
        if (!this.network || !this.focusedNodeId) return;
        this.focusedNodeId = null;
        this.gradientEdges = [];

        const allNodes = this.network.body.data.nodes.get();
        const allEdges = this.network.body.data.edges.get();

        const nodeUpdates = allNodes.map(n => ({
            id: n.id, color: { background: n.originalColor, border: 'rgba(255,255,255,0.8)' }, font: { color: '#ffffff', strokeColor: '#000000' }
        }));

        const edgeUpdates = allEdges.map(e => ({
            id: e.id, color: { color: e.originalColor, opacity: 1.0, highlight: e.originalColor }, font: { color: '#eee', strokeColor: '#000' }
        }));

        this.network.body.data.nodes.update(nodeUpdates);
        this.network.body.data.edges.update(edgeUpdates);
        this.network.redraw();
    }

    drawGradientEdges(ctx) {
        if (!this.network || !this.focusedNodeId || this.gradientEdges.length === 0) return;
        ctx.lineCap = 'round'; ctx.shadowBlur = 15; ctx.shadowColor = 'rgba(0,198,255,0.7)';

        for (let edge of this.gradientEdges) {
            const nodePositions = this.network.getPositions([edge.from, edge.to]);
            const p1 = nodePositions[edge.from]; const p2 = nodePositions[edge.to];
            if (!p1 || !p2) continue;

            const x1 = p1.x; const y1 = p1.y;
            const x2 = p2.x; const y2 = p2.y;

            ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
            const gradient = ctx.createLinearGradient(x1, y1, x2, y2);
            gradient.addColorStop(0, '#FFD700');
            gradient.addColorStop(0.5, '#00C6FF');
            gradient.addColorStop(1, '#AF52DE');
            ctx.lineWidth = 3.0; ctx.strokeStyle = gradient; ctx.stroke();
        }
        ctx.shadowBlur = 0; ctx.shadowColor = 'transparent';
    }

    // 🌟 [新增] 动态组装给 AI 的因果造句
    updateSemanticPreview() {
        const src = document.getElementById('link-semantic-source') ? document.getElementById('link-semantic-source').value.trim() : "";
        const tgt = document.getElementById('link-semantic-target') ? document.getElementById('link-semantic-target').value.trim() : "";
        const conn1 = document.getElementById('link-semantic-conn1') ? document.getElementById('link-semantic-conn1').value : "与";
        const conn2 = document.getElementById('link-semantic-conn2') ? document.getElementById('link-semantic-conn2').value : "";
        const ident = document.getElementById('link-semantic-identity') ? document.getElementById('link-semantic-identity').value.trim() : "";

        const previewEl = document.getElementById('semantic-preview');
        if (previewEl) {
            let sentence = `【${src||'主体'}】${conn1}【${tgt||'客体'}】${conn2 ? conn2 : ''}【${ident||'身份/定语'}】`;
            previewEl.innerText = sentence;
        }
    }

    openLinkModal(existingData = null) {
        const tooltip = document.getElementById('graph-tooltip');
        if (tooltip) tooltip.style.display = 'none';

        const modal = document.getElementById('link-name-modal'); if (!modal) return;

        let currentData = existingData || {};
        if (existingData && existingData.stages && existingData.stages['early']) currentData = existingData.stages['early'];

        let sourceName = ""; let targetName = "";
        if (this.tempLinkSource && this.tempLinkTarget) {
            sourceName = this.tempLinkSource.name || this.tempLinkSource.label || "";
            targetName = this.tempLinkTarget.name || this.tempLinkTarget.label || "";
        } else if (existingData) {
            const sNode = dataManager.roles.find(r=>r.id===existingData.source) || dataManager.entities.find(e=>e.id===existingData.source);
            const tNode = dataManager.roles.find(r=>r.id===existingData.target) || dataManager.entities.find(e=>e.id===existingData.target);
            if (sNode) sourceName = sNode.name; if (tNode) targetName = tNode.name;
        }

        if (!existingData) {
            // 🌟 新建连线：默认使用 "与" 和 "(无)"
            this.setFormValues('', 3, '', 'neutral', this.currentStage, '', sourceName, targetName, '与', '', '');
            document.getElementById('btn-delete-link-real').style.display = 'none';
            this.editingLinkData = null;
        } else {
            // 🌟 编辑连线：读取历史下拉框记忆，兼容旧数据
            this.setFormValues(
                currentData.name || existingData.label || existingData.name,
                currentData.strength || existingData.strength,
                currentData.note || existingData.note,
                currentData.type || existingData.type,
                existingData.startChapter, existingData.endChapter,
                existingData.semanticSource || sourceName,
                existingData.semanticTarget || targetName,
                existingData.semanticConn1 || '与',
                existingData.semanticConn2 !== undefined ? existingData.semanticConn2 : '',
                existingData.semanticIdentity || existingData.name || ''
            );
            document.getElementById('btn-delete-link-real').style.display = 'flex';
            this.editingLinkData = existingData;
        }

        this.updateSemanticPreview();
        modal.style.display = 'flex';
    }

    setFormValues(name, strength, note, type, startChap, endChap, semanticSrc = "", semanticTgt = "", conn1 = "与", conn2 = "", semanticIdent = "") {
        // 🌟 连线展示名
        const displayInput = document.getElementById('link-display-name');
        if (displayInput) displayInput.value = name || '';
        document.getElementById('link-strength-input').value = strength || 3;
        document.getElementById('link-strength-val').innerText = strength || 3;
        document.getElementById('link-note-input').value = note || '';

        // 🌟 语义造句框赋能
        const srcInput = document.getElementById('link-semantic-source');
        const tgtInput = document.getElementById('link-semantic-target');
        const identInput = document.getElementById('link-semantic-identity');
        const conn1Input = document.getElementById('link-semantic-conn1');
        const conn2Input = document.getElementById('link-semantic-conn2');
        const conn1Display = document.getElementById('conn1-display');
        const conn2Display = document.getElementById('conn2-display');

        if (srcInput) srcInput.value = semanticSrc;
        if (tgtInput) tgtInput.value = semanticTgt;
        if (identInput) identInput.value = semanticIdent;

        if (conn1Input) conn1Input.value = conn1;
        if (conn1Display) conn1Display.innerText = conn1;

        if (conn2Input) conn2Input.value = conn2;
        if (conn2Display) conn2Display.innerText = conn2 || '(无)';

        const mappedType = type || 'neutral';
        const typeInput = document.getElementById('link-type-input');
        if (typeInput) typeInput.value = mappedType;

        const typeMap = {
            'neutral': '😐 普通 / 中立 / 关联 (白色)', 'friendly': '🤝 友情 / 合作 / 同盟 (绿色)', 'loyalty': '👑 效忠 / 隶属 / 主仆 (绿色)',
            'hostile': '⚔️ 宿敌 / 仇恨 / 抹杀 (红色)', 'betrayal': '💀 背叛 / 算计 / 利用 (红色)', 'kinship': '🩸 亲情 / 血缘 / 家族 (橙色)',
            'master': '🙏 师徒 / 传承 / 指导 (橙色)', 'love': '❤️ 爱情 / 道侣 / 鼎炉 (粉红)', 'interest': '💰 利益 / 雇佣 / 交易 (冰蓝)', 'own': '🔷 拥有 / 持有 / 镇压 (冰蓝)'
        };
        const textEl = document.getElementById('link-type-text');
        if (textEl) textEl.innerText = typeMap[mappedType] || typeMap['neutral'];

        const startInput = document.getElementById('link-start-chapter');
        const endInput = document.getElementById('link-end-chapter');
        if (startInput) startInput.value = (startChap !== undefined && startChap !== null) ? startChap : this.currentStage;
        if (endInput) endInput.value = (endChap !== undefined && endChap !== null) ? endChap : '';
    }

    confirmLink() {
        // 解耦：展示名 vs AI底库逻辑
        const name = document.getElementById('link-display-name') ? document.getElementById('link-display-name').value.trim() : "";
        const src = document.getElementById('link-semantic-source') ? document.getElementById('link-semantic-source').value.trim() : "";
        const tgt = document.getElementById('link-semantic-target') ? document.getElementById('link-semantic-target').value.trim() : "";
        const ident = document.getElementById('link-semantic-identity') ? document.getElementById('link-semantic-identity').value.trim() : "";
        const conn1 = document.getElementById('link-semantic-conn1') ? document.getElementById('link-semantic-conn1').value : "与";
        const conn2 = document.getElementById('link-semantic-conn2') ? document.getElementById('link-semantic-conn2').value : "";

        const typeInput = document.getElementById('link-type-input');
        const type = typeInput ? typeInput.value : 'neutral';
        const strength = parseInt(document.getElementById('link-strength-input').value) || 3;
        const note = document.getElementById('link-note-input').value;

        const startRaw = document.getElementById('link-start-chapter').value;
        const endRaw = document.getElementById('link-end-chapter').value;
        const startChapter = startRaw ? parseInt(startRaw) : 1;
        const endChapter = endRaw ? parseInt(endRaw) : null;

        if (!name) return alert("请输入【图谱连线简称】(如: 父子/盟友)，这将在星空画布上显示！");
        if (!src || !tgt || !ident) return alert("为了大模型能精确推演防崩坏，请确立【主体】、【客体】以及【身份/定语】！");
        if (endChapter !== null && startChapter > endChapter) return alert("时空悖论：起始章节不能大于结束章节！");

        let sId, tId;
        if (this.editingLinkData) { sId = this.editingLinkData.source; tId = this.editingLinkData.target; }
        else if (this.tempLinkSource && this.tempLinkTarget) { sId = this.tempLinkSource.id; tId = this.tempLinkTarget.id; }
        else { return; }

        // 🌟 终极组装：完美支持无定语的句法，彻底确立数据锚点
        const semanticSentence = `【${src}】${conn1}【${tgt}】${conn2 ? conn2 : ''}【${ident}】`;

        dataManager.addRelationship(sId, tId, {
            name, strength, type, note, startChapter, endChapter,
            semanticSource: src, semanticTarget: tgt,
            semanticIdentity: ident, semanticConn1: conn1, semanticConn2: conn2,
            semanticSentence
        });

        const modal = document.getElementById('link-name-modal');
        if (modal) modal.style.display = 'none';
        this.editingLinkData = null; this.setMode('VIEW'); this.refresh();
        if(window.showIOSNotify) window.showIOSNotify("🔗 羁绊简称与高维因果造句已双向入库！");
    }

    async deleteCurrentLink() {
        if (this.editingLinkData) {
            if (await window.ansonConfirm(`⚠️ 确定要 <span style="color:#FF3B30;">彻底断开</span> 此羁绊关系吗？`)) {
                dataManager.deleteRelationship(this.editingLinkData.source, this.editingLinkData.target);
                const modal = document.getElementById('link-name-modal');
                if (modal) modal.style.display = 'none';
                this.refresh();
            }
        }
    }

    isGraphVisible() { const m = document.getElementById('graph-modal'); return m && window.getComputedStyle(m).display !== 'none'; }

    handleEscKey(e) {
        let intercepted = false;

        // 🚨 全域动态雷达：扫描屏幕上所有【除了图谱自身】的、且【物理可见】的悬浮弹窗
        const visibleChildModals = Array.from(document.querySelectorAll('.modal-overlay, .modal, [id*="modal"], [class*="modal"]')).filter(el => {
            // 排除全息图谱底座和星空引擎
            if (el.id === 'graph-modal' || el.id === 'anson-holo-modal') return false;

            // 物理防穿透探测：只要它是隐藏的、透明的，统统无视
            const style = window.getComputedStyle(el);
            if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') return false;

            // 确保它是真的浮在最上层的面板
            return (parseInt(style.zIndex) || 0) > 100;
        });

        // 如果雷达扫到了任何子弹窗，立即启动火力覆盖！
        if (visibleChildModals.length > 0) {
            intercepted = true;

            visibleChildModals.forEach(modal => {
                // 特殊组件调用其专属的关闭协议
                if (modal.id === 'graph-help-modal') {
                    modal.classList.remove('show');
                    setTimeout(() => modal.style.display = 'none', 300);
                } else if (modal.id && modal.id.includes('role')) {
                    if (typeof roleUI !== 'undefined' && roleUI.closeModal) {
                        try { roleUI.closeModal(); } catch(err) { modal.style.display = 'none'; }
                    } else { modal.style.display = 'none'; }
                } else {
                    // 常规弹窗执行物理隐藏
                    modal.style.display = 'none';
                }
            });
        }

        // 退出特殊光标模式 (如抹杀模式、连线模式)
        if (!intercepted && this.mode !== 'VIEW') {
            this.setMode('VIEW');
            intercepted = true;
        }

        if (intercepted) {
            // 🌟 绝对领域展开：吞噬 ESC 指令！
            // 阻止信号向下传播，这样其他组件的 ESC 监听器就彻底变成了瞎子！
            e.preventDefault();
            e.stopPropagation();
            e.stopImmediatePropagation();
            return;
        }

        // 只有当屏幕干干净净，且处于 VIEW 模式时，才允许执行大退！
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        this.closeGraph();
    }

    closeGraph() { 
        // 🟢 【解除接管】：撤销主编辑器的白膜
        blurManager.unlock();

        const modal = document.getElementById('graph-modal'); 
        if (modal) modal.style.display = 'none'; 
        this.setMode('VIEW'); 
    }
    zoom(s) { if(this.network) this.network.moveTo({ scale: this.network.getScale()+s, animation:true }); }
    toggleLock() {
        this.nodesLocked = !this.nodesLocked; const btn = document.getElementById('btn-graph-lock'); if(btn) btn.innerHTML = this.nodesLocked ? "🔒" : "🔓";
        if(this.network) { this.network.setOptions({ nodes: { fixed: this.nodesLocked }, interaction: { dragNodes: !this.nodesLocked } }); }
        if(window.showIOSNotify) window.showIOSNotify(this.nodesLocked ? "星系坐标已锁定" : "星系坐标已解锁");
    }

    setMode(newMode) {
        const oldMode = this.mode; // 核心：记录上一个状态，防止初始化时误触发通知
        this.mode = newMode;
        const w = document.querySelector('.macos-graph-window');
        if(w) {
            w.classList.remove('delete-mode-active', 'link-mode-active');
            const container = document.getElementById('3d-graph-container');
            const btnDel = document.getElementById('btn-graph-del');

            if(newMode === 'DELETE') {
                w.classList.add('delete-mode-active');
                if (container) {
                    const visNet = container.querySelector('.vis-network');
                    const targetEl = visNet || container;
                    targetEl.style.transition = 'all 0.4s ease';
                    targetEl.style.borderRadius = '14px';
                    targetEl.style.overflow = 'hidden';
                    targetEl.style.boxShadow = 'inset 0 0 60px rgba(255, 59, 48, 0.25), inset 0 0 15px rgba(255, 59, 48, 0.5)';
                    targetEl.style.border = 'none';
                    if (visNet) container.style.border = 'none';
                }
                if (btnDel) { btnDel.style.color = '#FF3B30'; btnDel.style.textShadow = '0 0 10px rgba(255,59,48,0.8)'; }

                // 需求 4：点击删除选中提示“抹杀模式已进入” (拦截非主动点击的误报)
                if(oldMode !== 'DELETE' && window.showIOSNotify) window.showIOSNotify('抹杀模式已进入');
            } else {
                if(newMode.startsWith('LINK')) w.classList.add('link-mode-active');
                if (container) {
                    const visNet = container.querySelector('.vis-network');
                    if (visNet) { visNet.style.boxShadow = ''; visNet.style.border = ''; visNet.style.borderRadius = ''; }
                    container.style.boxShadow = ''; container.style.border = ''; container.style.borderRadius = '';
                }
                if (btnDel) { btnDel.style.color = ''; btnDel.style.textShadow = ''; }

                // 需求 4：点击取消(退出)删除模式时提示“已退出抹杀模式”
                if(oldMode === 'DELETE' && window.showIOSNotify) window.showIOSNotify('已退出抹杀模式');
            }
        }
        if(this.network) {
            const isLocked = (newMode !== 'VIEW') || this.nodesLocked;
            this.network.setOptions({ interaction: { dragNodes: !isLocked, dragView: !isLocked }, nodes: { fixed: isLocked } });
            const container = this.network.canvas.body.container;
            if (newMode === 'VIEW') container.style.cursor = 'default'; else if (newMode === 'DELETE') container.style.cursor = 'not-allowed'; else container.style.cursor = 'crosshair';
        }
    }

    // 🌟 [高阶功能] A.E.G.I.S V9.1 协议适配版：虚拟节点分类与转化交互舱
    // [Feature/功能] 未分类信息补全向导 [Context/对应关联] 双击 lore_ 节点 [AI-Beacon] Lore_Classify_Modal_V2_AEGIS
    showLoreClassificationModal(nodeId) {
        let modal = document.getElementById('lore-classify-modal');
        if (!modal) {
            modal = document.createElement('div');
            modal.id = 'lore-classify-modal';
            modal.style.cssText = 'position:fixed; top:0; left:0; width:100vw; height:100vh; background:rgba(0,0,0,0.85); transform:translateZ(0); z-index:1000000; display:none; align-items:center; justify-content:center;';
            // 🚨 注入 A.E.G.I.S V9.1 终极 CSS 协议：已修复横向溢出，改为自适应包裹尺寸！
            const style = document.createElement('style');
            style.innerHTML = `
                @keyframes lc-aegis-spin { 0% { transform: translate(-50%, -50%) rotate(0deg); } 100% { transform: translate(-50%, -50%) rotate(360deg); } }

                /* 底座容器：纯净渐变黑曜石，物理切角，利用 drop-shadow 防残影 */
                .lc-aegis-card {
                    width: 480px; box-sizing: border-box;
                    background: linear-gradient(135deg, rgba(16, 20, 26, 0.95) 0%, rgba(6, 8, 12, 0.98) 100%);
                    border: 1px solid rgba(255,255,255,0.1);
                    padding: 40px; text-align: center;
                    clip-path: polygon(20px 0, 100% 0, 100% calc(100% - 20px), calc(100% - 20px) 100%, 0 100%, 0 20px);
                    filter: drop-shadow(0 20px 50px rgba(0,0,0,0.9));
                    font-family: 'Courier New', monospace; color: #fff;
                }

                /* 主题色环境绑定 */
                #lc-step-1.lc-aegis-card { border-left: 4px solid #FF9500; border-color: rgba(255,149,0,0.3); }
                #lc-step-delete.lc-aegis-card { border-left: 4px solid #FF3B30; border-color: rgba(255,59,48,0.3); }
                #lc-step-classify.lc-aegis-card { border-left: 4px solid #00C6FF; border-color: rgba(0,198,255,0.3); }

                /* 终极过载按钮引擎：绝对包裹防溢出版 (Fit-Content) */
                .lc-aegis-btn {
                    --cut-outer: 12px; --cut-inner: calc(var(--cut-outer) - 2px);
                    position: relative; border-radius: 0 !important; border: none !important;
                    background-color: transparent !important; box-shadow: none !important; outline: none !important;
                    overflow: hidden; z-index: 1; transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
                    color: var(--star-color, #ffffff) !important;
                    clip-path: polygon(var(--cut-outer) 0, 100% 0, 100% calc(100% - var(--cut-outer)), calc(100% - var(--cut-outer)) 100%, 0 100%, 0 var(--cut-outer)) !important;
                    background-image: linear-gradient(135deg, var(--star-color) 0%, rgba(255,255,255,0.1) 15%, rgba(255,255,255,0.1) 85%, var(--star-color) 100%) !important;

                    /* 🌟 核心修复：内边距放大10%紧密包裹，宽度自适应，强制居中 */
                    padding: 12px 24px; width: fit-content; margin: 0 auto;

                    font-size: 13px; font-weight: 900; cursor: pointer;
                    display: flex; align-items: center; justify-content: center;
                    font-family: 'Courier New', monospace; letter-spacing: 2px; text-transform: uppercase;
                    flex-shrink: 0; min-height: 42px;
                }

                /* 第一层：边缘流光盘 */
                .lc-aegis-btn::before {
                    content: ''; position: absolute;
                    top: 50%; left: 50%; width: 300%;
                    aspect-ratio: 1 / 1;
                    background: conic-gradient(from 45deg, transparent 0%, transparent 35%, var(--star-color, #00C6FF) 50%, transparent 50%, transparent 85%, var(--star-color, #00C6FF) 100%);
                    transform-origin: center;
                    animation: lc-aegis-spin 2.5s linear infinite;
                    z-index: -2; opacity: 0; transition: opacity 0.3s ease;
                }

                /* 第二层：内层黑曜石遮罩 (🚨 V9.1 纯黑实体防御) */
                .lc-aegis-btn::after {
                    content: ''; position: absolute;
                    inset: 2px;
                    background: #05070A !important;
                    z-index: -1;
                    clip-path: polygon(var(--cut-inner) 0, 100% 0, 100% calc(100% - var(--cut-inner)), calc(100% - var(--cut-inner)) 100%, 0 100%, 0 var(--cut-inner)) !important;
                    transition: opacity 0.3s ease;
                }

                /* 🚨 悬停状态爆发：实体填充 + 黑字反转 */
                .lc-aegis-btn:hover {
                    background-color: var(--star-color) !important; background-image: none !important;
                    color: #000000 !important; text-shadow: none !important;
                    box-shadow: 0 0 30px var(--star-soft) !important;
                    transform: scale(1.05);
                }

                .lc-aegis-btn:hover::before { opacity: 1; filter: brightness(1.5); }
                .lc-aegis-btn:hover::after { opacity: 0; }
                .lc-aegis-btn.danger-spec:hover { color: #ffffff !important; }

                /* 下拉框物理结构 */
                .lc-hud-select {
                    background: rgba(0,0,0,0.6); border: 1px solid rgba(0,198,255,0.3); border-left: 3px solid #00C6FF;
                    padding: 14px 18px; color: #fff; cursor: pointer; display: flex; justify-content: space-between; align-items: center;
                    font-family: 'Microsoft YaHei', sans-serif; font-size: 14px; transition: 0.3s;
                    clip-path: polygon(10px 0, 100% 0, 100% calc(100% - 10px), calc(100% - 10px) 100%, 0 100%, 0 10px);
                }
                .lc-hud-select:hover, .lc-hud-select.open { border-color: #00C6FF; filter: drop-shadow(0 0 10px rgba(0,198,255,0.3)); }

                .lc-hud-options {
                    display: none; position: absolute; top: calc(100% + 6px); left: 0; width: 100%;
                    background: rgba(10,14,20,0.98); border: 1px solid rgba(0,198,255,0.4); border-top: 2px solid #00C6FF;
                    z-index: 999999; box-shadow: 0 20px 50px rgba(0,0,0,0.9);
                    clip-path: polygon(0 0, 100% 0, 100% calc(100% - 10px), calc(100% - 10px) 100%, 0 100%, 0 10px);
                }
                .lc-hud-option {
                    padding: 14px 18px; color: #ccc; cursor: pointer; font-family: 'Microsoft YaHei', sans-serif; font-size: 13px;
                    transition: 0.2s; border-bottom: 1px solid rgba(255,255,255,0.05); border-left: 2px solid transparent;
                }
                .lc-hud-option:hover { background: rgba(0,198,255,0.15); color: #00C6FF; padding-left: 22px; border-left-color: #00C6FF; }
            `;
            document.head.appendChild(style);

            // 注入 A.E.G.I.S 协议级 HTML (🌟 已重构为上下垂直排列，逻辑主次分明！)
            modal.innerHTML = `
                <div id="lc-step-1" class="lc-aegis-card">
                    <div style="color:#FF9500; font-size:18px; font-weight:900; margin-bottom:15px; letter-spacing:2px; text-transform:uppercase; text-shadow:0 0 10px rgba(255,149,0,0.5);">> 实体分类缺失 UNCLASSIFIED</div>
                    <div style="font-size:14px; color:rgba(255,255,255,0.7); margin-bottom:30px; font-family:'Microsoft YaHei', sans-serif; line-height:1.6;">系统检测到该节点游离于主轴之外，<br>请为其注入明确的物理形态。</div>

                    <div style="display:flex; flex-direction:column; align-items:center; gap:16px;">
                        <button id="lc-btn-start" class="lc-aegis-btn" style="--star-color: #00C6FF; --star-soft: rgba(0,198,255,0.35);">开始分类 INJECT</button>
                        <button id="lc-btn-cancel" class="lc-aegis-btn" style="--star-color: #FF3B30; --star-soft: rgba(255,59,48,0.35);">取消解析 ABORT</button>
                    </div>
                </div>

                <div id="lc-step-delete" class="lc-aegis-card" style="display:none;">
                    <div style="color:#FF3B30; font-size:18px; font-weight:900; margin-bottom:15px; letter-spacing:2px; text-transform:uppercase; text-shadow:0 0 15px rgba(255,59,48,0.6);">> 物理抹杀协议 ERADICATE</div>
                    <div style="font-size:14px; color:rgba(255,255,255,0.7); margin-bottom:10px; font-family:'Microsoft YaHei', sans-serif; line-height:1.6;">取消分类将切断所有量子纠缠。</div>
                    <div style="font-size:13px; color:#FF9500; margin-bottom:30px; font-weight:bold;">此信息与【设定控制】绑定，删除将连带斩断并彻底销毁！</div>

                    <div style="display:flex; flex-direction:column; align-items:center; gap:16px;">
                        <button id="lc-btn-confirm-del" class="lc-aegis-btn danger-spec" style="--star-color: #FF3B30; --star-soft: rgba(255,59,48,0.35);">确认抹杀 EXECUTE</button>
                        <button id="lc-btn-back" class="lc-aegis-btn" style="--star-color: #00C6FF; --star-soft: rgba(0,198,255,0.35);">返回 RETREAT</button>
                    </div>
                </div>

                <div id="lc-step-classify" class="lc-aegis-card" style="display:none; text-align:left;">
                    <div style="color:#00C6FF; font-size:18px; font-weight:900; margin-bottom:25px; text-align:center; letter-spacing:2px; text-transform:uppercase; text-shadow:0 0 10px rgba(0,198,255,0.5);">> 赋能形态 ASSIGN_FORM</div>

                    <div style="position:relative; margin-bottom:35px;" id="lc-dropdown-container">
                        <div id="lc-custom-select" class="lc-hud-select">
                            <span id="lc-select-text">新建角色 (Human Role)</span>
                            <span style="font-size:12px; color:#00C6FF;">▼</span>
                        </div>
                        <div id="lc-dropdown-list" class="lc-hud-options">
                            <div class="lc-hud-option" data-val="role">新建角色 (Human Role)</div>
                            <div class="lc-hud-option" data-val="entity" style="border-bottom:none;">新建实体 (Object Entity)</div>
                        </div>
                    </div>

                    <div style="display:flex; flex-direction:column; align-items:center; gap:16px;">
                        <button id="lc-btn-class-confirm" class="lc-aegis-btn" style="--star-color: #34C759; --star-soft: rgba(52,199,89,0.35);">确认刻录 COMMIT</button>
                        <button id="lc-btn-class-close" class="lc-aegis-btn" style="--star-color: #FF9500; --star-soft: rgba(255,149,0,0.35);">放弃 ABORT</button>
                    </div>
                </div>
            `;
            document.body.appendChild(modal);
        }
        const dataManager = require('./data-manager');
        const roleUI = require('./role-ui');

        // 提取 DOM
        const step1 = document.getElementById('lc-step-1');
        const stepDel = document.getElementById('lc-step-delete');
        const stepClass = document.getElementById('lc-step-classify');
        const customSelect = document.getElementById('lc-custom-select');
        const dropdownList = document.getElementById('lc-dropdown-list');
        const selectText = document.getElementById('lc-select-text');

        let selectedType = 'role';

        // 重置视口状态
        step1.style.display = 'block';
        stepDel.style.display = 'none';
        stepClass.style.display = 'none';
        dropdownList.style.display = 'none';
        customSelect.classList.remove('open');
        selectText.innerText = '新建角色 (Human Role)';
        selectedType = 'role';
        modal.style.display = 'flex';

        // 提取原始设定的名称和简介 (用于填充表单)
        const virtualEntities = dataManager.getVirtualEntitiesFromLore ? dataManager.getVirtualEntitiesFromLore() : [];
        const loreItem = virtualEntities.find(v => v.id === nodeId) || { id: nodeId, name: '未知设定', desc: '' };

        // 🌟 [高维路由引擎] 记忆上一级路径，实现红屏的完美折返
        let previousStep = step1;

        // 绑定事件：开始分类 -> 切换到下拉菜单界面 (进入蓝屏)
        document.getElementById('lc-btn-start').onclick = () => {
            previousStep = step1;
            step1.style.display = 'none';
            stepClass.style.display = 'block';
        };

        // 绑定事件：取消解析 -> 切换到红屏抹杀界面 (从橙屏进红屏)
        document.getElementById('lc-btn-cancel').onclick = () => {
            previousStep = step1;
            step1.style.display = 'none';
            stepDel.style.display = 'block';
        };

        // 🌟 绑定事件：动态返回 (从哪里进的红屏，就退回到哪里！)
        document.getElementById('lc-btn-back').onclick = () => {
            stepDel.style.display = 'none';
            previousStep.style.display = 'block';
        };

        // 绑定事件：执行物理双向抹除
        document.getElementById('lc-btn-confirm-del').onclick = async () => {
            modal.style.display = 'none';
            if (typeof dataManager.deleteVirtualEntityFromLore === 'function') {
                await dataManager.deleteVirtualEntityFromLore(nodeId);
            }
            this.refresh();
            if(window.showIOSNotify) window.showIOSNotify("🗑️ 已双向抹除该未分类设定");
        };

        // 绑定事件：物理下拉框的无遮挡开关
        customSelect.onclick = (e) => {
            e.stopPropagation();
            const isClosed = dropdownList.style.display === 'none';
            dropdownList.style.display = isClosed ? 'block' : 'none';
            if (isClosed) customSelect.classList.add('open');
            else customSelect.classList.remove('open');
        };

        // 点击空白处收起下拉框
        document.addEventListener('click', (e) => {
            if (!customSelect.contains(e.target)) {
                dropdownList.style.display = 'none';
                customSelect.classList.remove('open');
            }
        });

        // 绑定事件：点击下拉项赋值
        document.querySelectorAll('.lc-hud-option').forEach(opt => {
            opt.onclick = (e) => {
                e.stopPropagation();
                selectedType = opt.getAttribute('data-val');
                selectText.innerText = opt.innerText;
                dropdownList.style.display = 'none';
                customSelect.classList.remove('open');
            };
        });

        // 🌟 核心修复：放弃刻录 -> 强制拦截并弹往红屏抹杀界面 (从蓝屏进红屏)
        document.getElementById('lc-btn-class-close').onclick = () => {
            previousStep = stepClass; // 记忆当前是军工蓝分类面板
            stepClass.style.display = 'none';
            stepDel.style.display = 'block';
        };

        // 🌟 核心调度：确认后唤醒对应组件，并将源数据无缝过渡！
        document.getElementById('lc-btn-class-confirm').onclick = () => {
            modal.style.display = 'none';

            // 🌟 核心修复：注入合法的保底属性，防止被角色/实体管理器当作非法数据剔除！
            const passObj = {
                id: nodeId,
                name: loreItem.name || '未知',
                desc: loreItem.desc || '',
                level: '核心配角', // 给个默认身份，防止渲染时找不到等级
                type: 'neutral'   // 给实体的默认属性
            };

            if (selectedType === 'role') {
                if (typeof roleUI !== 'undefined' && roleUI.openModal) {
                    roleUI.openModal(passObj);
                } else {
                    alert("⚠️ 角色系统未挂载");
                }
            } else {
                passObj.type = 'neutral';
                this.openEntityModal(passObj);
            }
        };
    }

    refresh() {
        this.render();
        // 🌟 V3.0 状态自愈：如果在上帝视角下新建或删除了因果，渲染完成后自动在 0.1 秒内执行二次净化！
        if (this.godModeActive) {
            setTimeout(() => this.activateGodMode(), 100);
        }
    }

    refresh() {
        this.render();
        // 🌟 V3.0 状态自愈：如果在上帝视角下新建或删除了因果，渲染完成后自动在 0.1 秒内执行二次净化！
        if (this.godModeActive) {
            setTimeout(() => this.activateGodMode(), 100);
        }
    }

    bindEvents() {
        const btnOpen = document.getElementById('btn-open-graph');
        const modal = document.getElementById('graph-modal');
        const btnClose = document.getElementById('btn-close-graph-pro');

        if (btnOpen) btnOpen.onclick = () => {
            // 🟢 【底层接管】：呼叫管理器，给主编辑器糊上 15px 白膜！
            blurManager.lock();

            if (modal) {
                modal.style.display = 'flex';
                modal.style.zIndex = '99990';
            }

            const island = document.getElementById('anson-geek-notify') || document.getElementById('dynamic-island') || document.querySelector('.geek-notify');
            if (island) island.style.setProperty('z-index', '2147483647', 'important');

            if (window.showIOSNotify) window.showIOSNotify("进入·全息图谱");
            this.initTimelineSlider();
            setTimeout(() => this.render(), 100);

            if (window.causalityScanner) {
                setTimeout(() => window.causalityScanner.scan(), 800);
            }
        };
        if (btnClose) btnClose.onclick = () => this.closeGraph();

        const bind = (id, fn) => { const el = document.getElementById(id); if(el) el.onclick = fn; };

        document.body.addEventListener('click', (e) => {
            const btn = e.target.closest('#btn-graph-add');
            if (btn) { e.preventDefault(); e.stopPropagation(); if (roleUI && typeof roleUI.openModal === 'function') { roleUI.openModal({}, () => setTimeout(() => this.refresh(), 500)); } }
        });

        bind('btn-graph-link', () => this.setMode(this.mode === 'VIEW' ? 'LINK_WAIT_A' : 'VIEW'));
        bind('btn-graph-del', () => this.setMode(this.mode === 'VIEW' ? 'DELETE' : 'VIEW'));
        bind('btn-confirm-link', () => this.confirmLink());
        bind('btn-delete-link-real', () => this.deleteCurrentLink());
        bind('btn-graph-reset', () => this.network && this.network.fit({ animation: true }));
        bind('btn-graph-zoom-in', () => this.zoom(0.2));
        bind('btn-graph-zoom-out', () => this.zoom(-0.2));
        bind('btn-graph-lock', () => this.toggleLock());

        const slider = document.getElementById('link-strength-input');
        if(slider) slider.oninput = (e) => { const valEl = document.getElementById('link-strength-val'); if (valEl) valEl.innerText = e.target.value; };

        // 🌟 降维打击：直接绑定在 window 最顶层，并开启 capture: true。
        // 这意味着按键信号刚进入浏览器，就会立刻被图谱引擎截获，比任何子组件都要快！
        if (!this.escBound) {
            window.addEventListener('keydown', (e) => {
                if ((e.key === 'Escape' || e.keyCode === 27) && this.isGraphVisible()) {
                    this.handleEscKey(e);
                }
            }, true);
            this.escBound = true;
        }
        // 🌟 1. 连线颜色视觉下拉逻辑 (保留不变)
        const typeDisplay = document.getElementById('link-type-display');
        const typeDropdown = document.getElementById('link-type-dropdown');
        const typeInput = document.getElementById('link-type-input');
        const typeText = document.getElementById('link-type-text');

        if (typeDisplay && typeDropdown) {
            typeDisplay.onclick = (e) => { e.stopPropagation(); const isClosed = typeDropdown.style.display === 'none'; typeDropdown.style.display = isClosed ? 'block' : 'none'; typeDisplay.style.borderColor = isClosed ? '#00C6FF' : 'rgba(255,255,255,0.15)'; typeDisplay.style.boxShadow = isClosed ? '0 0 12px rgba(0,198,255,0.3)' : 'none'; };
            typeDropdown.querySelectorAll('.link-opt-pro').forEach(opt => {
                opt.onclick = (e) => { e.stopPropagation(); if (typeInput) typeInput.value = opt.getAttribute('data-val'); if (typeText) typeText.innerText = opt.getAttribute('data-txt'); typeDropdown.style.display = 'none'; typeDisplay.style.borderColor = 'rgba(255,255,255,0.15)'; typeDisplay.style.boxShadow = 'none'; };
            });
        }

        // =====================================================================
        // 🌟 神级两级级联分类引擎 (剔除 Emoji，注入滚动条物理记忆)
        // =====================================================================
        const dictOp1 = {
            "基础常规": ["是", "与", "和", "对", "被"],
            "统领从属": ["属于", "统领", "效忠于", "追随", "掌控", "辅佐", "臣服于"],
            "敌对冲突": ["死敌", "宿敌", "天敌", "针对", "追杀", "碾压", "制衡", "敌视"],
            "隐秘伪装": ["伪装成", "潜伏于", "暗中保护", "秘密监视", "假意逢迎"],
            "因果宿命": ["亏欠", "命中注定", "纠缠于", "传承自", "救赎"],
            "言情核心": ["倾慕", "暗恋", "守护", "痴情于", "结契于", "双修", "挚爱"],
            "古风亲友": ["师承", "相伴", "结义于", "知己", "同行"]
        };

        const dictOp2 = {
            "基础常规": ["的", "(无后缀)"],
            "阵营归属": ["阵营的", "麾下的", "势力的", "门下的", "背后的", "一脉的"],
            "古风雅致": ["之", "座下", "阁中", "殿内", "门中"],
            "情感浓度": ["唯一的", "挚爱的", "绝对信任的", "不可触碰的", "生死相托的"],
            "敌对虚假": ["血海深仇的", "名义上的", "虚假的", "伪装的", "不死不休的"],
            "时效阶段": ["曾经的", "现任的", "未来的", "临时的", "短暂的"]
        };

        const setupCascadingDropdown = (displayId, dropdownId, inputId, dictData) => {
            const display = document.getElementById(displayId);
            const dropdown = document.getElementById(dropdownId);
            const input = document.getElementById(inputId);
            if(!display || !dropdown || !input) return;

            let lastScrollTop = 0; // 🌟 定义神经中枢：用于记忆离开一级菜单时的滚动条高度

            // 渲染第一级：大类
            const renderCategories = () => {
                dropdown.innerHTML = '';
                Object.keys(dictData).forEach(cat => {
                    const div = document.createElement('div');
                    div.className = 'link-opt-pro';
                    div.style.display = 'flex';
                    div.style.justifyContent = 'space-between';
                    div.innerHTML = `<span style="font-weight:bold; color:#fff;">${cat}</span><span style="font-size:10px; color:#00C6FF; opacity:0.8;">▶</span>`;
                    div.onclick = (e) => {
                        e.stopPropagation();
                        // 🌟 核心拦截：点击进入二级菜单的一瞬间，死锁当前滚动条的高度
                        lastScrollTop = dropdown.scrollTop;
                        renderOptions(cat); // 钻入第二级
                    };
                    dropdown.appendChild(div);
                });
            };

            // 渲染第二级：具体算子
            const renderOptions = (cat) => {
                dropdown.innerHTML = '';
                // 返回上一级的按钮
                const backDiv = document.createElement('div');
                backDiv.className = 'link-opt-pro';
                backDiv.innerHTML = `<span style="font-size:12px; color:#00C6FF; font-weight:900; display:flex; align-items:center; gap:5px;">◀ 返回上一级</span>`;
                backDiv.style.background = 'rgba(0,198,255,0.1)';
                backDiv.style.borderBottom = '1px solid rgba(0,198,255,0.3)';
                backDiv.style.justifyContent = 'center';
                backDiv.onclick = (e) => {
                    e.stopPropagation();
                    renderCategories();
                    // 🌟 核心返航：渲染完大类列表后，瞬间将滚动高度恢复为刚才死锁的坐标
                    setTimeout(() => { dropdown.scrollTop = lastScrollTop; }, 0);
                };
                dropdown.appendChild(backDiv);

                // 循环渲染该类目下的具体词汇
                dictData[cat].forEach(txt => {
                    const div = document.createElement('div');
                    div.className = 'link-opt-pro';
                    div.style.justifyContent = 'center';
                    div.style.color = '#FFD700';
                    div.style.fontWeight = 'bold';
                    div.innerText = txt;
                    div.onclick = (e) => {
                        e.stopPropagation();
                        let realVal = txt === "(无后缀)" ? "" : txt;
                        input.value = realVal;
                        display.innerText = txt === "" ? "(无)" : txt;
                        dropdown.style.display = 'none';
                        this.updateSemanticPreview(); // 触发造句
                    };
                    dropdown.appendChild(div);
                });
            };

            display.onclick = (e) => {
                e.stopPropagation();
                if (dropdown.style.display === 'block') {
                    dropdown.style.display = 'none';
                } else {
                    renderCategories();
                    dropdown.scrollTop = 0; // 首次打开时，归零
                    dropdown.style.display = 'block';
                }
            };
        };

        // 挂载两大核心算子引擎
        setupCascadingDropdown('conn1-display', 'conn1-dropdown', 'link-semantic-conn1', dictOp1);
        setupCascadingDropdown('conn2-display', 'conn2-dropdown', 'link-semantic-conn2', dictOp2);

        // 🌟 统一点击空白处收起所有悬浮下拉 (防遮挡核心)
        document.addEventListener('click', (e) => {
            if (typeDisplay && typeDropdown && !typeDisplay.contains(e.target) && !typeDropdown.contains(e.target)) { typeDropdown.style.display = 'none'; typeDisplay.style.borderColor = 'rgba(255,255,255,0.15)'; typeDisplay.style.boxShadow = 'none'; }

            const c1Disp = document.getElementById('conn1-display'); const c1Drop = document.getElementById('conn1-dropdown');
            if (c1Disp && c1Drop && !c1Disp.contains(e.target) && !c1Drop.contains(e.target)) c1Drop.style.display = 'none';

            const c2Disp = document.getElementById('conn2-display'); const c2Drop = document.getElementById('conn2-dropdown');
            if (c2Disp && c2Drop && !c2Disp.contains(e.target) && !c2Drop.contains(e.target)) c2Drop.style.display = 'none';
        });

        // 🌟 绑定实时输入触发推演句子更新
        ['link-semantic-source', 'link-semantic-target', 'link-semantic-identity'].forEach(id => {
            const el = document.getElementById(id);
            if(el) el.addEventListener('input', () => this.updateSemanticPreview());
        });
    }

    initTimelineSlider() {
        const switcher = document.getElementById('graph-stage-switcher');
        if (!switcher) return;
        const chapters = dataManager.chapters || []; const maxChapters = Math.max(1, chapters.length);
        switcher.innerHTML = `<div style="display:flex; align-items:center; gap: 15px; padding: 0 10px;"><span style="font-size:12px; font-weight:900; color:#00C6FF; text-shadow: 0 0 5px rgba(0,198,255,0.5);">时空轴</span><input type="range" id="graph-timeline-slider" min="1" max="${maxChapters}" value="${this.currentStage}" style="width: 250px; cursor: pointer; accent-color: #00C6FF; filter: drop-shadow(0 0 5px rgba(0,198,255,0.5));"><span id="graph-timeline-display" style="font-size:13px; font-weight:900; color:#AF52DE; min-width: 60px; text-shadow: 0 0 5px rgba(175,82,222,0.5);">第 ${this.currentStage} 章</span></div>`;
        const slider = document.getElementById('graph-timeline-slider'); const display = document.getElementById('graph-timeline-display');
        if (slider) {
            slider.oninput = (e) => {
                const val = parseInt(e.target.value);
                if (display) display.innerText = `第 ${val} 章`;
                this.currentStage = val;
                this.render();

                // 🌟 核心贯通：发射量子脉冲，唤醒编年史 HUD 同步显示事件！
                window.dispatchEvent(new CustomEvent('graph-timeline-scroll', { detail: { chapter: val } }));
            };

            // 🌟 初始化时自动发射一次脉冲，确保刚打开图谱就能看到当前章节对应的历史事件
            setTimeout(() => {
                window.dispatchEvent(new CustomEvent('graph-timeline-scroll', { detail: { chapter: this.currentStage } }));
            }, 200);
        }
    }
}

// =========================================================================
// 🚀 [第二层：纯原生挂载的纯物理星空引擎]
// =========================================================================
class HoloCanvasEngine {
    constructor() { this.canvas = null; this.ctx = null; this.animationId = null; this.nodes = []; this.edges = []; this.isDragging = false; this.draggedNode = null; this.modal = null; }
    init() { this.injectStyles(); this.injectHTML(); this.bindEvents(); }
    // 🌟 [A.E.G.I.S V9.1 强改] 物理星空引擎控制台
    injectStyles() {
        if (document.getElementById('holo-canvas-engine-css')) return;
        const style = document.createElement('style'); style.id = 'holo-canvas-engine-css';
        style.innerHTML = `
            #anson-holo-modal { position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; background: rgba(10, 10, 15, 0.98); z-index: 9999999; display: none; flex-direction: column; opacity: 0; transition: opacity 0.3s ease; }
            #anson-holo-modal.show { display: flex; opacity: 1; }
            .holo-header { padding: 20px 35px; display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid rgba(175, 82, 222, 0.2); background: rgba(0,0,0,0.6); }

            /* V9.1 极客控制台标题 */
            .holo-title { font-family: 'Courier New', monospace; font-size: 18px; font-weight: 900; color: #AF52DE; letter-spacing: 2px; text-transform: uppercase; text-shadow: 0 0 10px rgba(175, 82, 222, 0.5); }
            .holo-title span { font-size: 12px; color: rgba(255,255,255,0.3); margin-left: 10px; font-weight: normal; }

            /* 🌟 A.E.G.I.S V9.1 强制销毁键引擎 (Obliteration Key) */
            .aegis-close-btn { background: rgba(255, 45, 85, 0.05); border: 1px solid rgba(255, 45, 85, 0.4); color: #FF2D55; width: 32px; height: 32px; font-size: 22px; font-weight: bold; font-family: monospace; display: flex; align-items: center; justify-content: center; padding-bottom: 2px; clip-path: polygon(8px 0, 100% 0, 100% calc(100% - 8px), calc(100% - 8px) 100%, 0 100%, 0 8px); transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1); cursor: pointer; outline: none; }
            .aegis-close-btn:hover { background: #FF2D55; color: #000000; border-color: #FF2D55; filter: drop-shadow(0 0 10px rgba(255, 45, 85, 0.6)); transform: scale(1.05); }

            #holo-canvas { flex: 1; width: 100%; height: 100%; cursor: grab; }
            #holo-canvas:active { cursor: grabbing; }
        `;
        document.head.appendChild(style);
    }
    injectHTML() {
        if (document.getElementById('anson-holo-modal')) return;
        document.body.insertAdjacentHTML('beforeend', `
            <div id="anson-holo-modal">
                <div class="holo-header">
                    <div class="holo-title">> 物理星空因果图 <span>[PHYSICS_HOLO_GRAPH]</span></div>
                    <button id="btn-close-holo" class="graph-manager-comet-close-btn" title="强制脱离">
                      <span class="armor-core"><span class="text-container"><span class="text">关闭</span></span></span>
                    </button>
                </div>
                <canvas id="holo-canvas"></canvas>
            </div>
        `);
        this.modal = document.getElementById('anson-holo-modal'); this.canvas = document.getElementById('holo-canvas'); this.ctx = this.canvas.getContext('2d'); document.getElementById('btn-close-holo').onclick = () => this.close();
    }
    bindEvents() {
        this.canvas.addEventListener('mousedown', (e) => this.onMouseDown(e));
        this.canvas.addEventListener('mousemove', (e) => this.onMouseMove(e));
        this.canvas.addEventListener('mouseup', () => this.onMouseUp());
        this.canvas.addEventListener('mouseleave', () => this.onMouseUp());
        window.addEventListener('resize', () => this.resizeCanvas());

        // 🌟 硬件级防线：绑定 ESC 键关闭物理星空图
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.modal && this.modal.classList.contains('show')) {
                this.close();
            }
        });
    }
    open() { this.modal.classList.add('show'); this.resizeCanvas(); this.loadData(); this.startPhysicsLoop(); if (window.showIOSNotify) window.showIOSNotify("🌌 星空物理引擎启动..."); }
    close() { this.modal.classList.remove('show'); cancelAnimationFrame(this.animationId); }
    resizeCanvas() { if (!this.canvas) return; const rect = this.canvas.parentElement.getBoundingClientRect(); this.canvas.width = rect.width; this.canvas.height = rect.height - 77; }
    loadData() {
        this.nodes = []; this.edges = []; const roles = dataManager.roles || []; const entities = dataManager.entities || []; const rels = dataManager.data.relationships || []; const w = this.canvas.width; const h = this.canvas.height;
        if (roles.length === 0 && entities.length === 0) { this.nodes = [ { id: '1', label: '天命主角', shape:'circle', x: w/2, y: h/2, vx: 0, vy: 0, color: '#FFD700' } ]; return; }
        roles.forEach(r => { let color = '#AF52DE'; if(r.name.includes("反派")) color = '#FF2E63'; if(r.name.includes("主角")) color = '#FFD700'; this.nodes.push({ id: r.id || r.name, label: r.name, shape: 'circle', x: w/2 + (Math.random()*200-100), y: h/2 + (Math.random()*200-100), vx: 0, vy: 0, color: color }); });
        entities.forEach(e => { let color = '#00C6FF'; let shape = 'diamond'; if (e.type && e.type.includes('势力')) { color = '#34C759'; shape = 'hexagon'; } this.nodes.push({ id: e.id, label: e.name, shape: shape, x: w/2 + (Math.random()*200-100), y: h/2 + (Math.random()*200-100), vx: 0, vy: 0, color: color }); });
        rels.forEach(rel => { const stageData = rel.stages && rel.stages['early'] ? rel.stages['early'] : rel; this.edges.push({ source: rel.source, target: rel.target, label: stageData.name || '羁绊' }); });
    }
    startPhysicsLoop() { const update = () => { this.calculatePhysics(); this.draw(); this.animationId = requestAnimationFrame(update); }; cancelAnimationFrame(this.animationId); update(); }
    calculatePhysics() {
        for (let i = 0; i < this.nodes.length; i++) { for (let j = i + 1; j < this.nodes.length; j++) { let n1 = this.nodes[i], n2 = this.nodes[j]; let dx = n1.x - n2.x, dy = n1.y - n2.y; let dist = Math.sqrt(dx*dx + dy*dy) || 1; let force = 8000 / (dist * dist); n1.vx += (dx/dist)*force; n1.vy += (dy/dist)*force; n2.vx -= (dx/dist)*force; n2.vy -= (dy/dist)*force; } }
        for (let edge of this.edges) { let n1 = this.nodes.find(n => n.id === edge.source); let n2 = this.nodes.find(n => n.id === edge.target); if (!n1 || !n2) continue; let dx = n2.x - n1.x, dy = n2.y - n1.y; let dist = Math.sqrt(dx*dx + dy*dy) || 1; let force = (dist - 250) * 0.02; n1.vx += (dx/dist)*force; n1.vy += (dy/dist)*force; n2.vx -= (dx/dist)*force; n2.vy -= (dy/dist)*force; }
        const cx = this.canvas.width / 2, cy = this.canvas.height / 2;
        for (let n of this.nodes) { n.vx += (cx - n.x)*0.002; n.vy += (cy - n.y)*0.002; n.vx *= 0.85; n.vy *= 0.85; if (this.draggedNode && this.draggedNode.id === n.id) continue; n.x += n.vx; n.y += n.vy; }
    }
    draw() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.edges.forEach(edge => { let n1 = this.nodes.find(n => n.id === edge.source); let n2 = this.nodes.find(n => n.id === edge.target); if (!n1 || !n2) return; this.ctx.beginPath(); this.ctx.moveTo(n1.x, n1.y); this.ctx.lineTo(n2.x, n2.y); this.ctx.strokeStyle = "rgba(255, 255, 255, 0.2)"; this.ctx.lineWidth = 1.5; this.ctx.stroke(); const midX = (n1.x + n2.x)/2, midY = (n1.y + n2.y)/2; this.ctx.fillStyle = "rgba(255, 255, 255, 0.7)"; this.ctx.font = "12px sans-serif"; this.ctx.textAlign = "center"; this.ctx.fillText(edge.label, midX, midY - 5); });
        this.nodes.forEach(n => { this.ctx.beginPath(); const r = 20; if (n.shape === 'hexagon') { for (let i = 0; i < 6; i++) { let angle = 2*Math.PI/6*i; let x = n.x + r*Math.cos(angle); let y = n.y + r*Math.sin(angle); if (i === 0) this.ctx.moveTo(x, y); else this.ctx.lineTo(x, y); } this.ctx.closePath(); } else if (n.shape === 'diamond') { this.ctx.moveTo(n.x, n.y-r-5); this.ctx.lineTo(n.x+r+5, n.y); this.ctx.lineTo(n.x, n.y+r+5); this.ctx.lineTo(n.x-r-5, n.y); this.ctx.closePath(); } else { this.ctx.arc(n.x, n.y, 18, 0, Math.PI * 2); } this.ctx.fillStyle = n.color; this.ctx.shadowColor = n.color; this.ctx.shadowBlur = 20; this.ctx.fill(); this.ctx.shadowBlur = 0; this.ctx.fillStyle = "#ffffff"; this.ctx.font = "bold 13px sans-serif"; this.ctx.textAlign = "center"; this.ctx.textBaseline = "middle"; this.ctx.fillText(n.label.charAt(0), n.x, n.y); this.ctx.fillStyle = "rgba(255, 255, 255, 0.9)"; this.ctx.font = "12px sans-serif"; this.ctx.fillText(n.label, n.x, n.y + 35); });
    }
    onMouseDown(e) { const rect = this.canvas.getBoundingClientRect(); const mx = e.clientX - rect.left, my = e.clientY - rect.top; for (let n of this.nodes) { const dx = mx - n.x, dy = my - n.y; if (dx*dx + dy*dy < 400) { this.isDragging = true; this.draggedNode = n; break; } } }
    onMouseMove(e) { if (!this.isDragging || !this.draggedNode) return; const rect = this.canvas.getBoundingClientRect(); this.draggedNode.x = e.clientX - rect.left; this.draggedNode.y = e.clientY - rect.top; this.draggedNode.vx = 0; this.draggedNode.vy = 0; }
    onMouseUp() { this.isDragging = false; this.draggedNode = null; }
}

const legacyGraph = new GraphManager();
const holoGraph = new HoloCanvasEngine();
const originalInit = legacyGraph.init.bind(legacyGraph);
legacyGraph.init = function() { originalInit(); holoGraph.init(); };
legacyGraph.openHolo = function() { holoGraph.open(); };

module.exports = legacyGraph;