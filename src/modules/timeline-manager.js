// src/modules/timeline-manager.js
// [Phase G - 3 Dawn Light Edition] 剧情编年史巨幕引擎 
// 职责：引入与架构向导同源的 85vw 沉浸式巨幕。
// 色系：星穹晨曦 (浅青晶蓝 #88d3ce -> 极光浅紫 #d4a5f9 -> 晨曦粉 #f194c4)。剔除所有 Emoji。

const dataManager = require('./data-manager');
const causalityEngine = require('./causality-engine'); // 引入因果律外挂

class TimelineManager {
    constructor() {
        this.isVisible = false;
    }

    init() {
        this.injectStyles();
        this.injectUI();
        this.injectGraphHUD(); 
        this.bindEvents();
        console.log("TimelineManager: 剧情编年史巨幕引擎已挂载！");
    }

    // 🌟 [A.E.G.I.S V9.1 强改] 1. 注入黑域机甲风的剧情编年史 (粉紫渐变特调版)
    injectStyles() {
        if (document.getElementById('timeline-manager-css')) return;
        const style = document.createElement('style');
        style.id = 'timeline-manager-css';
        
        style.innerHTML = `
            @keyframes tl-spin-overload { 0% { transform: translate(-50%, -50%) rotate(0deg); } 100% { transform: translate(-50%, -50%) rotate(360deg); } }

            #tl-modal-overlay {
                position: fixed; top: 0; left: 0; width: 100vw; height: 100vh;
                /* [Feature] A.E.G.I.S 透视引擎 - 10px 高斯模糊白膜，透视底层主编辑器 */
                background: rgba(255, 255, 255, 0.08); backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px);
                z-index: 100000; display: none; align-items: center; justify-content: center;
                opacity: 0; transition: opacity 0.4s cubic-bezier(0.25, 0.8, 0.25, 1);
            }
            
            /* 🌟 [Feature] A.E.G.I.S V11 - 纯黑曜石物理面板 (修复 Blur 嵌套导致的斜线折痕) */
            .timeline-manager-aurora-panel {
                width: 85vw; height: 85vh; min-width: 1000px; min-height: 700px;
                /* [Feature] 废除透明度与模糊，采用纯实色灰黑渐变，彻底阻断背景透视与折痕撕裂 */
                background: linear-gradient(135deg, rgb(22, 26, 34) 0%, rgb(10, 12, 16) 100%) !important;
                border: 1px solid rgba(212, 165, 249, 0.4) !important;
                border-radius: 30px !important;
                clip-path: none !important;
                box-shadow: 0 40px 80px rgba(0,0,0,0.8), inset 0 0 30px rgba(212, 165, 249, 0.15);
                display: flex; flex-direction: column; overflow: hidden;
                transform: translateY(30px) scale(0.98); transition: all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
            }

            .tl-header {
                height: 65px; border-bottom: 1px solid rgba(212, 165, 249, 0.15);
                display: flex; align-items: center; justify-content: space-between; padding: 0 35px;
                background: rgba(0,0,0,0.6);
            }

            /* 🌟 粉紫渐变发光标题 */
            .tl-logo {
                font-family: 'Microsoft YaHei', sans-serif; font-size: 20px; font-weight: 900; letter-spacing: 2px;
                background: linear-gradient(135deg, #d4a5f9 0%, #f194c4 100%);
                -webkit-background-clip: text; color: transparent;
                text-shadow: 0 0 15px rgba(212, 165, 249, 0.4);
            }

            /* 🌟 [Feature] A.E.G.I.S V11.3 - Comet-Strike Tactical Close Key (TimelineManager 隔离) */
            @keyframes tm-comet-holo-spin { 0% { transform: translate(-50%, -50%) rotate(0deg); } 100% { transform: translate(-50%, -50%) rotate(360deg); } }
            @keyframes tm-move-up-alternate {
                0% { transform: translateY(0); } 50% { transform: translateY(80%); }
                51% { transform: translateY(-80%); } to { transform: translateY(0); }
            }

            .timeline-manager-close-btn {
                position: relative; display: inline-flex; align-items: center; justify-content: center;
                background-color: transparent; border: 0; box-sizing: border-box;
                font-family: 'Microsoft YaHei', sans-serif; font-weight: 900;
                min-width: auto; padding: 3px; border-radius: 30px !important;
                overflow: hidden; cursor: pointer; transition: transform 0.2s, box-shadow 0.3s; box-shadow: 0 4px 15px rgba(0,0,0,0.1);
            }
            .timeline-manager-close-btn:active, .timeline-manager-close-btn:focus { outline: 0; }

            .timeline-manager-close-btn::before {
                content: ''; position: absolute; top: 50%; left: 50%; width: 300%; aspect-ratio: 1/1;
                background: conic-gradient(from 0deg, transparent 0%, transparent 20%, #00C6FF 60%, #FF2D55 90%, #ffffff 100%);
                animation: tm-comet-holo-spin 1.5s linear infinite; opacity: 0; transition: opacity 0.3s ease; z-index: 0;
            }

            .timeline-manager-close-btn .tm-armor-core {
                position: relative; z-index: 1; background: linear-gradient(90deg, #d4a5f9 0%, #f194c4 100%); 
                border-radius: 27px; width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; overflow: hidden;
            }

            .timeline-manager-close-btn:hover::before { opacity: 1; filter: brightness(2); }
            .timeline-manager-close-btn:hover { box-shadow: 0 0 30px rgba(241, 148, 196, 0.9), 0 0 15px rgba(212, 165, 249, 0.8); }
            .timeline-manager-close-btn:active { transform: scale(0.92); }

            .timeline-manager-close-btn .tm-text-container { display: block; padding: 6px 20px; z-index: 2; position: relative; }
            .timeline-manager-close-btn .tm-text { display: block; position: relative; color: rgba(255,255,255,0.9); transition: color 0.3s ease; }
            .timeline-manager-close-btn:hover .tm-text { color: #ffffff; -webkit-animation: tm-move-up-alternate 0.3s forwards; animation: tm-move-up-alternate 0.3s forwards; }

            /* [Feature] A.E.G.I.S 视觉修正 - 将悬停滑入的机甲切片背景色修正为战术警告红 */
            .timeline-manager-close-btn .tm-armor-core:after, .timeline-manager-close-btn .tm-armor-core:before {
                --skew: 0.2; background: #FF2D55; content: ""; display: block; height: 102%;
                left: calc(-50% - 50% * var(--skew)); pointer-events: none; position: absolute; top: -104%; z-index: 1;
                transform: skew(calc(150deg * var(--skew))) translateY(var(--progress, 0)); transition: transform 0.2s ease; width: 100%;
            }
            .timeline-manager-close-btn .tm-armor-core:after { --progress: 0%; left: calc(50% + 50% * var(--skew)); top: 102%; z-index: 1; }
            .timeline-manager-close-btn:hover .tm-armor-core:before { --progress: 100%; }
            .timeline-manager-close-btn:hover .tm-armor-core:after { --progress: -102%; }

            /* 内部结构 */
            .tl-container { display: flex; width: 100%; height: calc(100% - 65px); color: white; }
            
            /* 左侧控制台 */
            .tl-left { 
                width: 380px; display: flex; flex-direction: column; padding: 35px;
                border-right: none; overflow-y: auto; background: transparent; /* 🚨 物理销毁左侧分割线，打通无界通透感 */
            }
            .tl-left::-webkit-scrollbar { width: 4px; }
            .tl-left::-webkit-scrollbar-thumb { background: rgba(212, 165, 249, 0.5); }

            .tl-title { font-family: 'Microsoft YaHei', sans-serif; font-size: 18px; font-weight: 900; background: linear-gradient(135deg, #d4a5f9 0%, #f194c4 100%); -webkit-background-clip: text; color: transparent; margin-bottom: 5px; letter-spacing: 1px; text-shadow: 0 0 10px rgba(241, 148, 196, 0.3); }
            .tl-subtitle { font-family: 'Microsoft YaHei', sans-serif; font-size: 12px; color: rgba(255,255,255,0.5); margin-bottom: 25px; line-height: 1.6; }
            
            .tl-form-group { display: flex; flex-direction: column; gap: 10px; margin-top: 20px; }
            .tl-label { font-family: 'Microsoft YaHei', sans-serif; font-size: 12px; font-weight: 900; color: #d4a5f9; }
            
            /* 🌟 [Feature] A.E.G.I.S V11 视觉校准 - 销毁边框线条，完全隐藏包裹框的纯粹无界态 */
            .tl-input { 
                background: rgba(0,0,0,0.6); border: none !important; color: white; 
                padding: 12px 20px; font-size: 13px; outline: none !important; transition: 0.3s; width: 100%; box-sizing: border-box; 
                border-radius: 30px; clip-path: none; 
                font-family: 'Microsoft YaHei', sans-serif;
                box-shadow: inset 0 2px 8px rgba(0,0,0,0.8); /* 仅以柔和深邃的内阴影区分层级 */
            }
            .tl-input:focus { background: rgba(241, 148, 196, 0.08); box-shadow: inset 0 0 15px rgba(241, 148, 196, 0.3); }
            textarea.tl-input { height: 110px; resize: none; padding: 20px; border-radius: 30px; }

            /* 🌟 [Feature] A.E.G.I.S V11.5 - Fusion-Edge Tracing Button 边缘追踪光学架构 (独立防污染隔离) */
            @keyframes tm-fusion-trace-spin {
                0% { transform: translate(-50%, -50%) rotate(0deg); }
                100% { transform: translate(-50%, -50%) rotate(360deg); }
            }

            /* [Context] 注入主题色彩弹药匣 (编年史专属粉紫) */
            .tm-theme-pink { --edge-static: #d4a5f9; --flow-head: #f194c4; }

            button.timeline-manager-fusion-btn {
                position: relative; display: inline-flex; align-items: center; justify-content: center;
                background-color: var(--edge-static); 
                border: 0; box-sizing: border-box; color: #ffffff;
                font-family: 'Microsoft YaHei', sans-serif; font-weight: 900;
                min-width: 100px; border-radius: 12px; 
                padding: 2px; /* 严格锁定 2px 轨道 */
                overflow: hidden; 
                cursor: pointer; transition: transform 0.2s;
                /* [Feature] 废除 width: 100%，改为自适应包裹并居中 */
                margin-top: 35px; width: fit-content; align-self: center; height: 40px;
            }
            button.timeline-manager-fusion-btn:active, button.timeline-manager-fusion-btn:hover { outline: 0; }

            button.timeline-manager-fusion-btn::before {
                content: ''; position: absolute; top: 50%; left: 50%; width: 300%; aspect-ratio: 1/1;
                background: conic-gradient(from 0deg, transparent 0%, transparent 70%, var(--flow-head) 90%, #ffffff 100%);
                animation: tm-fusion-trace-spin 1.5s linear infinite; 
                opacity: 0; transition: opacity 0.3s ease; z-index: 0;
            }
            button.timeline-manager-fusion-btn:hover::before { opacity: 1; }

            button.timeline-manager-fusion-btn span.btn-inner {
                position: relative; z-index: 1; 
                background-color: rgba(16, 20, 26, 0.95); /* 深邃底色匹配编年史左侧面板 */
                border-radius: 10px; 
                /* [Feature] 左右 padding 提供 15% 比例的精致包裹感 */
                padding: 0 26px; width: 100%; height: 100%;
                display: flex; align-items: center; justify-content: center; 
                transition: background-color 0.3s;
                font-size: 14px; letter-spacing: 2px;
            }
            button.timeline-manager-fusion-btn:hover span.btn-inner { background-color: rgba(26, 30, 40, 0.95); }
            button.timeline-manager-fusion-btn:active { transform: scale(0.95); }

            /* 右侧画卷区 */
            .tl-right { flex: 1; padding: 50px 60px; overflow-y: auto; scroll-behavior: smooth; position: relative; background: transparent; }
            .tl-right::-webkit-scrollbar { width: 4px; }
            .tl-right::-webkit-scrollbar-thumb { background: rgba(212, 165, 249, 0.5); }

            /* 🌟 赛博光纤轴线 (已物理抹除，释放左侧挤压空间) */
            .tl-track-line { border-left: none; padding-left: 0; margin-left: 0; box-shadow: none; }
            .tl-node-card { position: relative; margin-bottom: 25px; opacity: 0; transform: translateX(20px); animation: slideIn 0.4s forwards; }
            @keyframes slideIn { to { opacity: 1; transform: translateX(0); } }

            /* 🌟 菱形机甲发光锚点 (彻底物理隐藏) */
            .tl-dot { 
                display: none !important; 
            }
            
            .tl-time-row { display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px; padding-right: 40px; /* 留出右上角抹杀按钮的空间 */ }
            .tl-time-text { background: linear-gradient(135deg, #d4a5f9 0%, #f194c4 100%); -webkit-background-clip: text; color: transparent; font-family: 'Microsoft YaHei', sans-serif; font-size: 15px; font-weight: 900; letter-spacing: 1px; text-shadow: 0 0 10px rgba(212, 165, 249, 0.3); }
            .tl-chapter-tag { background: rgba(241, 148, 196, 0.1); color: #f194c4; border: 1px solid rgba(241, 148, 196, 0.3); padding: 4px 10px; font-size: 11px; font-weight: bold; font-family: 'Microsoft YaHei', sans-serif; border-radius: 30px; clip-path: none; }

            /* 🌟 极光圆角记录卡片 (单一整体包裹，30px 圆角) */
            .tl-content-body { 
                background: rgba(212, 165, 249, 0.05); border: none !important; 
                padding: 25px 30px; transition: 0.3s; position: relative; 
                border-radius: 30px; clip-path: none;
                box-shadow: inset 0 0 10px rgba(212, 165, 249, 0.05);
                overflow: hidden; /* 物理锁定内部组件，防止悬停滑出的元素溢出圆角 */
            }
            .tl-content-body:hover { background: rgba(241, 148, 196, 0.08); transform: translateX(5px); filter: drop-shadow(0 0 15px rgba(241, 148, 196, 0.3)); }
            
            /* 释放顶部空间，标题不再需要避让右上角按钮 */
            .tl-item-title { color: #fff; font-family: 'Microsoft YaHei', sans-serif; font-size: 16px; font-weight: 900; margin-bottom: 12px; padding-right: 20px; letter-spacing: 0.5px; }
            .tl-item-desc { color: rgba(255,255,255,0.7); font-family: 'Microsoft YaHei', sans-serif; font-size: 13px; line-height: 1.8; text-align: justify; }

            /* 🌟 纯中文抹杀键 (动态潜伏引擎：悬停右下角滑动弹出) */
            .btn-del-event { 
                position: absolute; bottom: 20px; right: 20px; 
                background: rgba(255, 45, 85, 0.1); color: #FF2D55; 
                border: 1px solid rgba(255, 45, 85, 0.3); border-radius: 20px; padding: 6px 16px;
                font-family: 'Microsoft YaHei', sans-serif; font-size: 12px; font-weight: 900; cursor: pointer; 
                transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1); letter-spacing: 1px;
                opacity: 0; transform: translateX(30px) translateY(10px); pointer-events: none; /* 常态物理放逐 */
            }
            .tl-content-body:hover .btn-del-event { 
                opacity: 1; transform: translateX(0) translateY(0); pointer-events: auto; /* 悬停瞬间召回 */
            }
            .btn-del-event:hover { background: #FF2D55; color: #fff; box-shadow: 0 4px 15px rgba(255, 45, 85, 0.6); transform: scale(1.05); }
            
            .tl-empty { text-align: center; color: rgba(255,255,255,0.4); margin-top: 150px; font-size: 13px; font-family: 'Microsoft YaHei', sans-serif; letter-spacing: 2px; }

            /* 🌟 图谱专属 HUD：粉紫同步 (物理锁定 330x120，植入悬停引擎) */
            #tl-graph-hud {
                position: absolute; top: 140px; left: 30px; 
                background: linear-gradient(135deg, rgba(16, 20, 26, 0.95) 0%, rgba(6, 8, 12, 0.98) 100%);
                border: 1px solid rgba(212, 165, 249, 0.3); border-left: 4px solid #d4a5f9;
                border-radius: 30px; clip-path: none;
                padding: 18px 25px; filter: drop-shadow(0 10px 30px rgba(0,0,0,0.8));
                backdrop-filter: blur(15px); z-index: 50; display: none;
                flex-direction: column; gap: 10px; 
                
                /* 🚨 核心改造：物理锁定固定尺寸，支持悬停放大，并挂载点击指引 */
                width: 330px; height: 120px; box-sizing: border-box;
                transition: transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.3s ease;
                cursor: pointer; overflow: hidden;
            }
            #tl-graph-hud:hover {
                transform: scale(1.1); /* 悬停时轻度放大 10% */
                box-shadow: 0 0 25px rgba(212, 165, 249, 0.4), inset 0 0 15px rgba(212, 165, 249, 0.1);
            }
            .hud-title { color: #fff; font-size: 15px; font-weight: 900; font-family: 'Microsoft YaHei', sans-serif; letter-spacing: 0.5px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
            .hud-time { color: #d4a5f9; font-size: 12px; font-weight: bold; font-family: 'Microsoft YaHei', sans-serif; display: flex; justify-content: space-between; align-items: center; }
            
            /* 悬停时右侧出现点击提示 */
            .hud-time::after { content: '[ 点击查看纪要 ]'; font-size: 10px; color: rgba(255,255,255,0.4); opacity: 0; transition: opacity 0.3s; pointer-events: none; }
            #tl-graph-hud:hover .hud-time::after { opacity: 1; }

            .hud-desc { color: rgba(255,255,255,0.6); font-size: 13px; line-height: 1.6; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; font-family: 'Microsoft YaHei', sans-serif; }
            
            /* 🌟 [Feature] A.E.G.I.S V11.4 - Pill-Expand Tactical Help Key (TimelineManager 隔离) */
            .timeline-manager-help-expand-btn { 
                display: inline-flex; align-items: center; justify-content: flex-start; 
                width: 28px; height: 28px; border: none; border-radius: 50%; cursor: pointer; 
                position: relative; overflow: hidden; transition-duration: 0.3s; 
                box-shadow: 2px 2px 10px rgba(0, 0, 0, 0.5); 
                background: linear-gradient(250deg, #d4a5f9 15%, #f194c4 65%); margin-left: 15px; vertical-align: middle;
            } 
            .timeline-manager-help-expand-btn .tm-help-sign { 
                width: 100%; transition-duration: 0.3s; display: flex; align-items: center; justify-content: center; 
                color: white; font-size: 14px; font-family: monospace; font-weight: 900; text-shadow: 0 0 5px rgba(255,255,255,0.5); 
            } 
            .timeline-manager-help-expand-btn .tm-help-text { 
                position: absolute; right: 0%; width: 0%; opacity: 0; color: white; font-size: 12px; 
                font-family: 'Microsoft YaHei', sans-serif; font-weight: 900; transition-duration: 0.3s; white-space: nowrap; 
            } 
            .timeline-manager-help-expand-btn:hover { 
                width: 95px; border-radius: 28px; transition-duration: 0.3s; box-shadow: 0 0 15px rgba(241, 148, 196, 0.6); 
            } 
            .timeline-manager-help-expand-btn:hover .tm-help-sign { width: 30%; transition-duration: 0.3s; padding-left: 8px; } 
            .timeline-manager-help-expand-btn:hover .tm-help-text { opacity: 1; width: 70%; transition-duration: 0.3s; padding-right: 8px; } 
            .timeline-manager-help-expand-btn:active { transform: translate(1px, 1px); }
            
            /* 🌟 使用说明大白话弹窗 (销毁切角，统御 30px 圆角) */
            #tl-help-modal { position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; background: rgba(0, 0, 0, 0.7); backdrop-filter: blur(5px); z-index: 100001; display: none; align-items: center; justify-content: center; opacity: 0; transition: opacity 0.3s; }
            #tl-help-modal.show { display: flex; opacity: 1; }
            .tl-help-card { width: 450px; background: linear-gradient(135deg, rgba(20, 20, 25, 0.98) 0%, rgba(10, 10, 15, 1) 100%); border: 1px solid rgba(212, 165, 249, 0.3); border-left: 4px solid #d4a5f9; border-radius: 30px; clip-path: none; display: flex; flex-direction: column; box-shadow: 0 20px 50px rgba(0,0,0,0.9); transform: translateY(20px); transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1); }
            #tl-help-modal.show .tl-help-card { transform: translateY(0); }
            .tl-help-header { padding: 15px 25px; border-bottom: 1px solid rgba(212, 165, 249, 0.15); display: flex; justify-content: space-between; align-items: center; background: rgba(0,0,0,0.6); }
            .tl-help-title { font-family: 'Microsoft YaHei', sans-serif; font-size: 16px; font-weight: 900; background: linear-gradient(135deg, #d4a5f9 0%, #f194c4 100%); -webkit-background-clip: text; color: transparent; letter-spacing: 1px;}
            .tl-help-body { padding: 25px; color: rgba(255,255,255,0.8); font-size: 14px; line-height: 1.8; font-family: 'Microsoft YaHei', sans-serif; text-align: justify; }
            .tl-help-body p { margin-bottom: 15px; }
            .tl-help-body p:last-child { margin-bottom: 0; }
            .tl-help-body strong { color: #f194c4; font-weight: bold; }

            /* =========================================================================
               🌟 [Feature] 编年史专属 Uiverse 翻转卡片全景弹窗 (无界悬浮版)
               ========================================================================= */
            /* 🚨 核心改造 1：削弱背景遮罩死黑度，保留微弱高斯模糊，让图谱的星空透出来！ */
            #tl-card-modal { position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; background: rgba(0, 0, 0, 0.3); backdrop-filter: blur(5px); z-index: 100005; display: none; align-items: center; justify-content: center; opacity: 0; transition: opacity 0.4s cubic-bezier(0.25, 0.8, 0.25, 1); cursor: alias; /* 鼠标变为指示可退出状态 */ }
            #tl-card-modal.show { display: flex; opacity: 1; }
            
            /* 🚨 核心改造 2：彻底剥夺 .ui-close-hint 的物理存在 */
            .ui-card-container { position: relative; perspective: 1000px; cursor: default; }
            
            .ui-card { overflow: visible; width: 340px; height: 480px; font-family: 'Microsoft YaHei', sans-serif; }
            .ui-content { width: 100%; height: 100%; transform-style: preserve-3d; transition: transform 600ms cubic-bezier(0.34, 1.56, 0.64, 1); box-shadow: 0px 10px 30px 5px rgba(0,0,0,0.8); border-radius: 15px; }
            .ui-front, .ui-back { background-color: #101216; position: absolute; width: 100%; height: 100%; backface-visibility: hidden; -webkit-backface-visibility: hidden; border-radius: 15px; overflow: hidden; border: 1px solid rgba(212, 165, 249, 0.3); }
            
            /* 潜伏背面 (流光扫描态) */
            .ui-back { width: 100%; height: 100%; justify-content: center; display: flex; align-items: center; overflow: hidden; cursor: pointer; }
            .ui-back::before { position: absolute; content: ' '; display: block; width: 260px; height: 160%; background: linear-gradient(90deg, transparent, #d4a5f9, #f194c4, #00C6FF, #d4a5f9, transparent); animation: ui_rotation_481 4000ms infinite linear; }
            .ui-back-content { position: absolute; width: 98%; height: 98%; background-color: #0b0c10; border-radius: 15px; color: white; display: flex; flex-direction: column; justify-content: center; align-items: center; gap: 20px; }
            .ui-card-container:hover .ui-content { transform: rotateY(180deg); box-shadow: 0px 20px 50px 10px rgba(0,0,0,0.9); }
            @keyframes ui_rotation_481 { 0% { transform: rotateZ(0deg); } 100% { transform: rotateZ(360deg); } }
            
            /* 翻转正面 (数据展现态) */
            .ui-front { transform: rotateY(180deg); color: white; }
            .ui-front .ui-front-content { position: absolute; width: 100%; height: 100%; padding: 25px; display: flex; flex-direction: column; justify-content: space-between; box-sizing: border-box; z-index: 2;}
            .ui-front-content .ui-badge { background-color: rgba(0,0,0,0.5); padding: 6px 15px; border-radius: 20px; backdrop-filter: blur(4px); width: fit-content; font-size: 12px; font-weight: bold; border: 1px solid rgba(212, 165, 249, 0.4); color: #d4a5f9; box-shadow: 0 4px 10px rgba(0,0,0,0.5); }
            
            .ui-description { box-shadow: 0px 10px 20px 5px rgba(0,0,0,0.6); width: 100%; padding: 20px; background-color: rgba(16,20,26,0.85); backdrop-filter: blur(8px); border-radius: 12px; box-sizing: border-box; flex: 1; margin-top: 20px; overflow-y: auto; color: rgba(255,255,255,0.85); font-size: 14px; line-height: 1.8; border: 1px solid rgba(212, 165, 249, 0.2); }
            .ui-description::-webkit-scrollbar { width: 4px; }
            .ui-description::-webkit-scrollbar-thumb { background: rgba(212, 165, 249, 0.5); border-radius: 4px; }
            
            .ui-title { font-size: 18px; font-weight: 900; max-width: 100%; display: flex; justify-content: space-between; margin-bottom: 12px; color: #fff; text-shadow: 0 0 10px rgba(212, 165, 249, 0.5); }
            .ui-title p { width: 100%; margin: 0; line-height: 1.4; }
            .ui-card-footer { color: rgba(255,255,255,0.4); margin-top: 15px; font-size: 12px; text-align: right; font-weight: bold; letter-spacing: 1px; }
            
            /* 正面背景装饰光核 */
            .ui-circle { width: 140px; height: 140px; border-radius: 50%; background-color: #d4a5f9; position: absolute; filter: blur(25px); animation: ui_floating 3000ms infinite linear; z-index: 0; }
            #ui-bottom { background-color: rgba(241, 148, 196, 0.6); left: 80px; top: 20px; width: 200px; height: 200px; animation-delay: -800ms; }
            #ui-right { background-color: rgba(0, 198, 255, 0.5); left: 240px; top: -100px; width: 80px; height: 80px; animation-delay: -1800ms; }
            @keyframes ui_floating { 0% { transform: translateY(0px); } 50% { transform: translateY(15px); } 100% { transform: translateY(0px); } }
        `;
        document.head.appendChild(style);
    }

    // 🌟 [A.E.G.I.S V9.1 强改] 2. 注入 HTML 框架 (包含大白话说明书)
    injectUI() {
        if (document.getElementById('tl-modal-overlay')) return;

        const modalHtml = `
            <div id="tl-modal-overlay">
                <div class="timeline-manager-aurora-panel" id="tl-core-window">
                    
                    <div class="tl-header">
                        <div class="tl-logo">
                            剧情编年史 
                            <button id="btn-tl-help" class="timeline-manager-help-expand-btn" title="查阅全息说明书">
                                <span class="tm-help-sign">?</span>
                                <span class="tm-help-text">说明书</span>
                            </button>
                        </div>
                        <button id="btn-close-timeline-modal" class="timeline-manager-close-btn" title="强制脱离">
                            <span class="tm-armor-core">
                                <span class="tm-text-container">
                                    <span class="tm-text">关闭</span>
                                </span>
                            </span>
                        </button>
                    </div>

                    <div class="tl-container">
                        <div class="tl-left">
                            <div class="tl-title">纪元刻录舱</div>
                            <div class="tl-subtitle">与全息图谱底层量子同步</div>

                            <div class="tl-form-group">
                                <span class="tl-label">时间节点 / 年份 (必填)</span>
                                <input type="text" id="tl-input-time" class="tl-input" placeholder="例如：天星历302年">
                            </div>

                            <div class="tl-form-group" style="position:relative;">
                                <span class="tl-label">物理锚定章节 (图谱联动核心)</span>
                                <input type="number" id="tl-input-chapter" class="tl-input" placeholder="输入数字">
                                <div style="position:absolute; right:15px; top:35px; font-size:11px; font-family:'Microsoft YaHei', sans-serif; color:#d4a5f9; pointer-events:none; font-weight:bold;">联动核心</div>
                            </div>

                            <div class="tl-form-group">
                                <span class="tl-label">大事件代号 (必填)</span>
                                <input type="text" id="tl-input-title" class="tl-input" placeholder="例如：北霜圣峰覆灭">
                            </div>

                            <div class="tl-form-group">
                                <span class="tl-label">机密残卷描述 (可选)</span>
                                <textarea id="tl-input-desc" class="tl-input" placeholder="简述该事件引发的深远多维影响..."></textarea>
                            </div>

                            <button id="btn-add-event" class="timeline-manager-fusion-btn tm-theme-pink"><span class="btn-inner">记录</span></button>
                        </div>

                        <div class="tl-right">
                            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 40px; border-bottom: 1px solid rgba(212, 165, 249, 0.2); padding-bottom: 15px;">
                                <span style="background: linear-gradient(135deg, #d4a5f9 0%, #f194c4 100%); -webkit-background-clip: text; color: transparent; font-family: 'Microsoft YaHei', sans-serif; font-size: 16px; font-weight: 900; letter-spacing:2px;">宇宙因果长河</span>
                            </div>
                            
                            <div class="tl-track-line" id="tl-track-container">
                                </div>
                        </div>
                    </div>

                </div>
            </div>

            <div id="tl-help-modal">
                <div class="tl-help-card">
                    <div class="tl-help-header">
                        <div class="tl-help-title">编年史 · 大白话指南</div>
                        <button id="btn-close-tl-help" class="timeline-manager-close-btn" title="关闭说明">
                            <span class="tm-armor-core">
                                <span class="tm-text-container">
                                    <span class="tm-text">关闭</span>
                                </span>
                            </span>
                        </button>
                    </div>
                    <div class="tl-help-body">
                        <p><strong>🤔 这是干嘛用的？</strong><br>简单说，这就是你小说的“岁月史书”。主角几岁干了啥、哪一年发生了什么惊天大事，全记在这里。以后写再长，也不会吃书忘设定！</p>
                        <p><strong>🔗 怎么跟外面的系统“自动联动”？</strong><br>关键在左边的【物理锚定章节】！比如你填了“5”，以后只要你在主界面写到了第 5 章，屏幕旁边就会自动弹出一个黑框框，悄悄提醒你：“嘿，这章发生了这件大事哦！”</p>
                        <p><strong>📝 具体怎么操作？</strong><br>在左边填好时间、发生在哪一章、叫什么事、有什么影响，然后点底下的“刻录”按钮。右边就会自动连成一条长长的时间线，一目了然！</p>
                    </div>
                </div>
            </div>

            <div id="tl-card-modal">
                <div class="ui-card-container">
                    <div class="ui-card">
                        <div class="ui-content">
                            <div class="ui-back">
                                <div class="ui-back-content">
                                    <i style="font-size: 48px; color: #d4a5f9; text-shadow: 0 0 20px #f194c4; font-style: normal;">👁️</i>
                                    <strong style="letter-spacing: 4px; font-size: 18px;">命运奇点</strong>
                                    <span style="font-size: 12px; color: rgba(255,255,255,0.4); letter-spacing: 1px;">[ 将鼠标悬停于此以解密因果 ]</span>
                                </div>
                            </div>
                            <div class="ui-front">
                                <div class="ui-img">
                                    <div class="ui-circle" id="ui-bottom"></div>
                                    <div class="ui-circle" id="ui-right"></div>
                                </div>
                                <div class="ui-front-content">
                                    <small class="ui-badge" id="ui-card-badge">第 X 章</small>
                                    <div class="ui-description">
                                        <div class="ui-title"><p id="ui-card-title">读取中...</p></div>
                                        <div id="ui-card-desc" style="margin: 0; word-wrap: break-word;"></div>
                                    </div>
                                    <div class="ui-card-footer" id="ui-card-time">Time</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
        document.body.insertAdjacentHTML('beforeend', modalHtml);

        // 🌟 挂载 Uiverse 卡片弹窗的【无界收缩】交互逻辑 (Light Dismiss)
        const cardModal = document.getElementById('tl-card-modal');
        if (cardModal) {
            const closeCard = () => {
                cardModal.classList.remove('show');
                setTimeout(() => cardModal.style.display = 'none', 400); // 预留 400ms 让虚化淡出动画播完
            };
            // 🚨 核心改造 2：点击遮罩层（即卡片外的透明区域）即可丝滑收起
            cardModal.onclick = (e) => { 
                if (e.target === cardModal) closeCard(); 
            };
        }

        // 🌟 挂载说明书交互雷达
        const helpBtn = document.getElementById('btn-tl-help');
        const helpModal = document.getElementById('tl-help-modal');
        const helpCloseBtn = document.getElementById('btn-close-tl-help');

        if (helpBtn && helpModal) {
            helpBtn.addEventListener('click', () => {
                helpModal.style.display = 'flex';
                void helpModal.offsetWidth;
                helpModal.classList.add('show');
            });
        }
        if (helpCloseBtn && helpModal) {
            helpCloseBtn.addEventListener('click', () => {
                helpModal.classList.remove('show');
                setTimeout(() => helpModal.style.display = 'none', 300);
            });
        }
    }

    injectGraphHUD() {
        if (document.getElementById('tl-graph-hud')) return;
        const graphWin = document.querySelector('.macos-graph-window');
        if (graphWin) {
            const hud = document.createElement('div');
            hud.id = 'tl-graph-hud';
            graphWin.appendChild(hud);
        }
    }

    bindEvents() {
        // 绑定顶部入口按钮
        const btnOpen = document.getElementById('btn-open-timeline');
        if (btnOpen) btnOpen.onclick = () => this.openModal();

        // 绑定关闭按钮
        const btnClose = document.getElementById('btn-close-timeline-modal');
        const overlay = document.getElementById('tl-modal-overlay');
        if (btnClose && overlay) {
            btnClose.onclick = () => this.closeModal();
            overlay.onclick = (e) => { if (e.target === overlay) this.closeModal(); };
        }

        // 绑定 ESC 关闭
        // 🚨 性能护城河：防止 document 事件随着重复 init 暴增
        if (!document.body.dataset.timelineEscBound) {
            document.addEventListener('keydown', (e) => {
                const currentOverlay = document.getElementById('tl-modal-overlay');
                if (e.key === 'Escape' && currentOverlay && currentOverlay.style.display === 'flex') {
                    this.closeModal();
                }
            });
            document.body.dataset.timelineEscBound = "true";
        }

        const btnAdd = document.getElementById('btn-add-event');
        if (btnAdd) btnAdd.onclick = () => this.addEvent();

        // 🌟 监听来自全息图谱滑动条的“量子脉冲”
        window.addEventListener('graph-timeline-scroll', (e) => {
            const currentChapter = e.detail.chapter;
            this.updateGraphHUD(currentChapter);
        });
    }

    openModal() {
        const overlay = document.getElementById('tl-modal-overlay');
        const win = document.getElementById('tl-core-window');
        overlay.style.display = 'flex';
        
        this.renderTimeline(); // 打开前先渲染数据

        requestAnimationFrame(() => {
            overlay.style.opacity = '1';
            win.style.transform = 'translateY(0) scale(1)';
        });
    }

    closeModal() {
        const overlay = document.getElementById('tl-modal-overlay');
        const win = document.getElementById('tl-core-window');
        overlay.style.opacity = '0';
        win.style.transform = 'translateY(20px) scale(0.98)';
        setTimeout(() => { overlay.style.display = 'none'; }, 300);
    }

    addEvent() {
        const timeInput = document.getElementById('tl-input-time');
        const chapterInput = document.getElementById('tl-input-chapter');
        const titleInput = document.getElementById('tl-input-title');
        const descInput = document.getElementById('tl-input-desc');

        if (!timeInput.value.trim() || !titleInput.value.trim()) {
            if (window.showIOSNotify) window.showIOSNotify("请至少填写时间和标题");
            return;
        }

        const chapterVal = chapterInput.value ? parseInt(chapterInput.value) : null;

        const newEvent = {
            time: timeInput.value.trim(),
            chapter: chapterVal,
            title: titleInput.value.trim(),
            desc: descInput.value.trim()
        };

        dataManager.addTimelineEvent(newEvent);
        this.renderTimeline();

        timeInput.value = ''; chapterInput.value = ''; titleInput.value = ''; descInput.value = '';
        if (window.showIOSNotify) window.showIOSNotify("事件已成功刻录入世界沙盘！");
        
        setTimeout(() => {
            const scrollArea = document.querySelector('.tl-right');
            if(scrollArea) scrollArea.scrollTop = scrollArea.scrollHeight;
        }, 100);
    }

    async deleteEvent(id) {
        let isConfirmed = false;
        // 抹除确认弹窗 Emoji
        if (window.ansonConfirm) {
            isConfirmed = await window.ansonConfirm(`确定要从时间轴彻底抹除这段历史吗？`);
        } else {
            isConfirmed = confirm("确定要从时间轴彻底抹除这段历史吗？");
        }

        if(isConfirmed) {
            dataManager.deleteTimelineEvent(id);
            this.renderTimeline();
            if (window.showIOSNotify) window.showIOSNotify("历史印记已粉碎。");
        }
    }

    renderTimeline() {
        const container = document.getElementById('tl-track-container');
        if (!container) return;

        container.innerHTML = '';
        const events = dataManager.timelineEvents;

        if (events.length === 0) {
            container.innerHTML = `<div class="tl-empty">时空长河目前一片死寂... 快去左侧留下第一笔世界事件吧。</div>`;
            return;
        }

        events.forEach((ev, index) => {
            const node = document.createElement('div');
            node.className = 'tl-node-card';
            node.style.animationDelay = `${index * 0.05}s`; 
            
            // 剔除定位小红针 Emoji
            const chapTag = (ev.chapter !== null && ev.chapter !== undefined) 
                ? `<span class="tl-chapter-tag">锚定：第 ${ev.chapter} 章</span>` 
                : '';

            // 🌟 V3.0 逆向双通道跃迁：双击事件卡片，触发时空桥接器
            node.ondblclick = () => {
                if (window.spacetimeBridge) {
                    // 将标题和章节打包发给桥接器 (利用 ||| 缝合，避开单传参限制)
                    const jumpTarget = ev.title + "|||" + (ev.chapter || "");
                    window.spacetimeBridge.executeJump(jumpTarget);
                }
            };

            // 🌟 [A.E.G.I.S V11] 极光圆角数据贴片 (整合为单一包裹卡片)
            node.innerHTML = `
                <div class="tl-dot"></div>
                <div class="tl-content-body">
                    <div class="tl-time-row">
                        <span class="tl-time-text">${ev.time}</span>
                        ${chapTag}
                    </div>
                    <button class="btn-del-event" data-id="${ev.id}">抹杀</button>
                    <div class="tl-item-title">${ev.title}</div>
                    ${ev.desc ? `<div class="tl-item-desc">${ev.desc.replace(/\n/g, '<br>')}</div>` : ''}
                </div>
            `;
            container.appendChild(node);
        });

        const delBtns = container.querySelectorAll('.btn-del-event');
        delBtns.forEach(btn => {
            btn.onclick = (e) => this.deleteEvent(e.target.getAttribute('data-id'));
        });
    }

    // 🌟 HUD 渲染逻辑：图谱联动的幻影 UI (启用第四维绝对精确锚定)
    updateGraphHUD(currentChapter) {
        let hud = document.getElementById('tl-graph-hud');
        
        // 🚨 核心自愈基因：如果图谱比编年史渲染得晚导致 HUD 丢失，立即原地重构挂载！
        if (!hud) {
            this.injectGraphHUD();
            hud = document.getElementById('tl-graph-hud');
            if (!hud) return; // 如果依然为空，说明图谱面板未初始化，安全退出
        }

        const events = dataManager.timelineEvents;
        // 🚨 核心修复：将 '<=' 替换为 '==='，实现物理级的绝对精确匹配，断绝历史残影！
        const relevantEvents = events.filter(e => e.chapter !== null && e.chapter === currentChapter);
        
        if (relevantEvents.length > 0) {
            // 🌟 支持单章节多事件并发渲染
            let htmlContent = '';
            relevantEvents.forEach((ev, index) => {
                htmlContent += `
                    <div style="${index > 0 ? 'margin-top: 10px; padding-top: 10px; border-top: 1px dashed rgba(212, 165, 249, 0.2);' : ''}">
                        <div class="hud-time">时间点：${ev.time} (第 ${ev.chapter} 章)</div>
                        <div class="hud-title">${ev.title}</div>
                        <div class="hud-desc">${ev.desc || '时空涟漪震荡中...'}</div>
                    </div>
                `;
            });
            hud.innerHTML = htmlContent;
            hud.style.display = 'flex';
            
            // 🚨 核心挂载：点击 330x120 的 HUD 时，提取数据并弹出 Uiverse 卡片全景！
            hud.onclick = () => {
                const cardModal = document.getElementById('tl-card-modal');
                if (!cardModal) return;
                
                // 将多条事件动态缝合在一起展示
                const combinedTitle = relevantEvents.map(e => e.title).join(' / ');
                const combinedDesc = relevantEvents.map(e => e.desc || '本事件暂无详细因果记载...').join('<br><br>---<br><br>');
                const combinedTime = relevantEvents[0].time; // 提取第一个时间坐标作为展示
                
                document.getElementById('ui-card-badge').innerText = `第 ${currentChapter} 章`;
                document.getElementById('ui-card-title').innerText = combinedTitle;
                document.getElementById('ui-card-desc').innerHTML = combinedDesc;
                document.getElementById('ui-card-time').innerText = combinedTime;
                
                cardModal.style.display = 'flex';
                void cardModal.offsetWidth; // 触发重绘
                cardModal.classList.add('show');
            };
        } else {
            // 🌟 优雅降级：当该章节无事件时，显示暗色调的空载雷达提示
            hud.innerHTML = `
                <div class="hud-time" style="color: #666;">第 ${currentChapter} 章</div>
                <div class="hud-title" style="color: rgba(255,255,255,0.3); font-weight: normal;">当前时空节点无因果事件记录</div>
            `;
            hud.style.display = 'flex';
            hud.onclick = null; // 无事件时，强行摘除点击弹出功能，防止报错
        }
        
        // ==========================================
        // 🌟 插入外挂锚点：把时空变化传递给因果律引擎！
        // ==========================================
        try {
            const graphManager = require('./graph-manager');
            causalityEngine.syncGraphSpace(currentChapter, graphManager);
        } catch(e) {
            // 就算外挂报错，也绝对不会影响上面 HUD 的正常显示！安全第一！
            console.warn("因果律引擎旁路接入失败", e);
        }
        
        // ==========================================
        // [Feature/功能] 🌟 第一阶段突击：发射时间量子脉冲！
        // [Context/对应关联] 将当前章节进度全局广播，用于唤醒沙盘引擎的四维滤镜。
        // [AI-Beacon/识别信标] dispatch-time-pulse
        // ==========================================
        try {
            const timePulse = new CustomEvent('aegis-time-pulse', { detail: { chapter: currentChapter } });
            window.dispatchEvent(timePulse);
            console.log(`[Timeline Bridge] 🌟 时间量子脉冲已发射：当前维度 第 ${currentChapter} 章`);
        } catch(e) {
            console.warn("⚠️ 时间量子脉冲发射失败", e);
        }
    } // 这是 updateGraphHUD 函数的结尾括号
}

module.exports = new TimelineManager();