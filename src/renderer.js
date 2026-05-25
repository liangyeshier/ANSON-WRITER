// src/renderer.js
// [Phase 90 Final Fix] 渲染主进程 - 侧边栏按钮修复版
// 修复：【角色】栏目下的【新建角色】按钮点击无反应的问题
// 职责：全量管理启动流程，强制绑定关键事件

// --- 1. 召集内阁 (Modules) ---
const graphManager = require('./modules/graph-manager');
const uiManager = require('./modules/ui-manager');   
const visualLayer = require('./modules/visual-layer'); 
const aiService = require('./modules/ai-service');   
const dataManager = require('./modules/data-manager'); 
const backupService = require('./modules/backup-service'); 
const loreManager = require('./modules/lore-manager'); 

// [业务部门]
const chapterSys = require('./modules/chapter-sys'); 
const roleSys = require('./modules/role-sys');
const roleUI = require('./modules/role-ui');         
const sourceSys = require('./modules/source-sys');   
const tagSystem = require('./modules/tag-system'); 
const editorKit = require('./modules/editor-kit');   
const flowSpark = require('./modules/flow-spark');
// [DLC] 激活深度续写外挂 (安全注入)
try { require('./modules/deep-continue-manager').init(); } catch(e) { console.error("DLC Load Failed", e); }  
// [Phase 114] 加载长文本管理器
try { require('./modules/long-text-manager').init(); } catch(e) { console.error("LongText load failed", e); } 
// [Phase 118] 激活万物命名机
try { require('./modules/naming-tool').init(); } catch(e) { console.error("Naming Tool load failed", e); }
// [Phase 119] 激活词法净化器
try { require('./modules/compliance-checker').init(); } catch(e) { console.error("Compliance Checker load failed", e); }
// --- [DELETE START：在此处插入新代码] ---
// [Phase 120] 激活听觉校对引擎
try { require('./modules/tts-reader').init(); } catch(e) { console.error("TTS Reader load failed", e); }
// [战略方向一] 激活全新合体中枢：世界架构引擎 (旧的 architect-wizard 暂时封存)
try { require('./modules/world-architect-hub').init(); } catch(e) { console.error("World Architect Hub load failed", e); }
// [Phase 124] 激活打字机沉浸引擎 (Typewriter Mode)
try { require('./modules/typewriter-mode').init(); } catch(e) { console.error("Typewriter Mode load failed", e); }
// [Phase 125] 激活高定右键菜单 (Custom Context Menu)
try { require('./modules/context-menu').init(); } catch(e) { console.error("Context Menu load failed", e); }
// [Phase 126] 激活专注淡出引擎 (Focus Fade Mode)
try { require('./modules/focus-fade').init(); } catch(e) { console.error("Focus Fade Mode load failed", e); }
// [Phase 127] 激活字数里程碑烟花 (Milestone Celebration)
try { require('./modules/milestone-fireworks').init(); } catch(e) { console.error("Milestone Fireworks load failed", e); }
// [Phase 128] 激活使用说明模块 (Help System)
try { require('./modules/help-system').init(); } catch(e) { console.error("Help System load failed", e); }
// [Phase 129] 激活悬浮魔法舱 (Floating Prompt Bar)
try { require('./modules/floating-prompt').init(); } catch(e) { console.error("Floating Prompt load failed", e); }
// [Phase 130] 激活 AI 极速流式输出引擎 (Stream Reactor)
try { require('./modules/ai-stream-engine'); } catch(e) { console.error("Stream Engine load failed", e); }
// [Phase 131] 激活幽灵对比审核引擎 (Inline Diff Review)
try { require('./modules/inline-diff').init(); } catch(e) { console.error("Inline Diff load failed", e); }
// [Phase 132] 激活全局嗅探雷达 (Context Sniffer)
try { require('./modules/context-sniffer').init(); } catch(e) { console.error("Context Sniffer load failed", e); }
// [Phase 133] 激活量子多线程中枢 (Web Worker Performance Engine)
try { require('./modules/worker-core').init(); } catch(e) { console.error("Worker Core load failed", e); }
// [Phase 134] 激活视口空间折叠引擎 (Render Boost Engine)
try { require('./modules/render-boost').init(); } catch(e) { console.error("Render Boost load failed", e); }
// [Phase 135] 激活防抖增量存储引擎 (Debounced I/O Engine)
try { require('./modules/io-throttle').init(); } catch(e) { console.error("IO Throttle load failed", e); }
// [Phase G-2] 激活剧情编年史时间轴引擎 (Timeline Drawer)
try { require('./modules/timeline-manager').init(); } catch(e) { console.error("Timeline Manager load failed", e); }
// [Phase G-3] 激活 AI 逻辑质检官 (Plot-Hole Scanner)
try { require('./modules/plot-scanner').init(); } catch(e) { console.error("Plot Scanner load failed", e); }
// [Phase I] 激活一键正文双核生成舱 (Chapter Generator Pro)
try { require('./modules/chapter-generator').init(); } catch(e) { console.error("Chapter Generator load failed", e); }
// [Phase 145] 激活图谱因果律雷达引擎 (Radar Silent Engine)
try { require('./modules/radar-engine').init(); } catch(e) { console.error("Radar Engine load failed", e); }
// 🌟 [战略级视觉] 挂载专属 Doubao 逻辑读条舱
try { require('./modules/doubao-think-ui').init(); } catch(e) { console.error("Doubao Think UI load failed", e); }
// 🌟 [Phase 146] 挂载细纲双开推演舱
try { require('./modules/outline-manager').init(); } catch(e) { console.error("Outline Manager load failed", e); }
// 🔮 [Phase 300] 召唤虚拟编剧部 (Multi-Agent 圆桌会议)
try { require('./modules/multi-agent-arena').init(); } catch(e) { console.error("Multi-Agent Arena load failed", e); }
// 🧬 [Phase 301] 召唤文风自我吞噬与克隆引擎 (The Doppelgänger)
try { require('./modules/style-clone-engine').init(); } catch(e) { console.error("Style Clone Engine load failed", e); }
// 🗺️ [Phase 308] 初始化四维时空罗盘引擎 (旧版空间地图)
try { require('./modules/spatial-map').init(); } catch(e) { console.error("Spatial Map load failed", e); }

// 🌌 [Phase 309] 初始化全息宇宙地图引擎 (全新动态注入版)
try { require('./modules/trace-map-engine').init(); } catch(e) { console.error("Trace Map Engine load failed", e); }

// =============================================================================
// 🌟 核心突破：中央司令部统战模式 (Centralized Event Delegation)
// =============================================================================
// [指令] 彻底废除分散在各个子文件里的 document 监听，在此建立全域唯一的安检闸机。
// [机制] 监听带有 data-aegis-target 属性的按钮，进行精准的模块分发。
if (!window.aegisCentralCommandBound) {
    document.addEventListener('click', (e) => {
        // 向上寻找最近的带有 data-aegis-target 属性的按钮
        const triggerBtn = e.target.closest('[data-aegis-target]');
        if (!triggerBtn) return;

        const targetModule = triggerBtn.getAttribute('data-aegis-target');

        // 统一阻止默认行为和冒泡，防止外部污染
        e.preventDefault();
        e.stopPropagation();

        try {
            switch (targetModule) {
                case 'ecology-matrix': // 全息生态舱 (V11)
                    if (window.showIOSNotify) window.showIOSNotify("🪐 正在唤醒全息生态舱...");
                    require('./modules/ai-ecology').open(); // 注意：生态舱原来是用 .open()
                    break;
                case 'style-clone': // 写作大脑克隆中心
                    // 🛡️ 补齐防线：呼叫权能矩阵进行权威裁决，拦截越权唤醒
                    try {
                        const powerMatrix = require('./modules/power-matrix-engine.js');
                        if (!powerMatrix.check('spine-btn-clone', '【写作大脑克隆中心】为 S级专属高维引擎，请升级后唤醒。')) return;
                    } catch(err) { console.warn("权能矩阵调用失败"); }
                    
                    if (window.showIOSNotify) window.showIOSNotify("🧬 正在对接克隆中心...");
                    require('./modules/style-clone-engine').openModal();
                    break;
                case 'trace-map': // 全息宇宙地图
                    if (window.showIOSNotify) window.showIOSNotify("🌌 正在展开全息宇宙地图...");
                    require('./modules/trace-map-engine').openModal();
                    break;
                case 'spatial-map': // 四维时空罗盘
                    if (window.showIOSNotify) window.showIOSNotify("🗺️ 正在展开四维时空罗盘...");
                    require('./modules/spatial-map').openModal();
                    break;
                default:
                    console.warn("⚠️ 中央司令部收到未知调度指令:", targetModule);
                    break;
            }
        } catch (err) {
            console.error(`💥 唤醒模块 [${targetModule}] 失败:`, err);
            if (window.showIOSNotify) window.showIOSNotify(`唤醒受阻: 引擎尚未装载`);
        }
    }, true); // 捕获阶段强杀，确保优先级最高

    window.aegisCentralCommandBound = true; // 物理落锁，绝对单例！
    console.log("A.E.G.I.S: 🏛️ 中央司令部统战模式已激活。所有舱门调度权收归总台。");
}

// [可选模块兼容加载]
let windowControl, businessManager, aiInteraction, exportManager, worldMatrix;
try { windowControl = require('./modules/window-control'); } catch(e){}
try { businessManager = require('./modules/business-manager'); } catch(e){}
try { aiInteraction = require('./modules/ai-interaction'); } catch(e){}
try { exportManager = require('./modules/export-manager'); } catch(e){}
try { worldMatrix = require('./modules/world-matrix'); } catch(e){}

// --- 基础依赖 ---
const Store = require('electron-store');
const { ipcRenderer, shell } = require('electron');
const path = require('path');
const fs = require('fs');
const store = new Store();

// =============================================================================
//  全局通知挂载
// =============================================================================
window.showIOSNotify = function(msg, duration = 3000) {
    if (visualLayer && visualLayer.showIOSNotify) {
        visualLayer.showIOSNotify(msg); 
    } else {
        console.log("System Notify:", msg);
    }
};

// =============================================================================
//  生命周期：跨页面无缝极速启动 (取代旧的 handleLogin)
// =============================================================================

function bootWorkspace() {
    console.log("System: Booting Main Workspace UI...");
    
    // 1. 初始化基础视觉
    visualLayer.init(); 
    
    // 2. 由于我们是从 login.html 跳转过来的，这里必须重新读取 API 密钥以唤醒 AI 中枢
    const provider = store.get('ai_provider') || 'deepseek';
    // 🌟 核心修复：根据当前 provider 提取专属金库里的密钥
    const savedKey = store.get('ai_key_' + provider) || store.get('ds_key'); 
    const extraConfig = { endpointId: store.get('ai_doubao_ep_id') };
    
    if (savedKey) {
        aiService.initClient(savedKey, provider, extraConfig);
    } else {
        console.warn(`⚠️ API Key Missed for [${provider}]! Please Re-login.`);
    }

    // 3. 极速全功率拉起核心引擎
    startApp();
}

// [新增] 操作系统嗅探神经
const isWindowsOS = process.platform === 'win32';
// 给 body 打上系统标签，供 CSS 调用
document.documentElement.classList.add(isWindowsOS ? 'os-windows' : 'os-macos');

// [核心修复] 防止 DOM 已经加载完毕导致错过事件监听
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootWorkspace);
} else {
    // DOM 已经准备好，直接起飞！
    bootWorkspace();
}

// =============================================================================
//  核心启动逻辑 (100% 完美保留原文件内容，未删减一字)
// =============================================================================
function startApp() {
    console.log("System: Starting Main App...");
    
    if (visualLayer.clearStartupEffect) visualLayer.clearStartupEffect();
    const savedTheme = localStorage.getItem('app_theme') || 'light';
    uiManager.setTheme(savedTheme);

    uiManager.init();
    chapterSys.init();
    roleSys.init();
    sourceSys.init();
    tagSystem.init();
    editorKit.init();
    roleUI.init();
    flowSpark.init();
    graphManager.init();
    
    // 确保 LoreManager 初始化 (加载数据)
    loreManager.init();

    if(windowControl) windowControl.init();
    if(worldMatrix) worldMatrix.init();
    if(exportManager) exportManager.init();
    if(businessManager) businessManager.init(refreshView);
    if(aiInteraction) aiInteraction.init(() => worldMatrix ? worldMatrix.getConfig() : {});

    // [关键修复] 绑定侧边栏【新建角色】按钮
    const btnNewRole = document.getElementById('btn-open-role-modal');
    if (btnNewRole) {
        console.log("Renderer: Binding New Role Button...");
        btnNewRole.onclick = function(e) {
            e.preventDefault();
            // 传入空对象表示新建
            roleUI.openModal({});
        };
    } else {
        console.warn("Renderer: Sidebar New Role Button NOT found!");
    }

    if (!businessManager) bindFallbackEvents();

    backupService.startAutoBackup(collectSystemData);
    refreshView();
    
    setTimeout(() => {
        window.showIOSNotify("Anson AI 引擎全功率运行中");
    }, 500);
}

// =============================================================================
//  辅助函数 (100% 完美保留原文件内容，未删减一字)
// =============================================================================

function collectSystemData() {
    return {
        timestamp: Date.now(),
        chapters: dataManager.chapters,
        roles: dataManager.roles,
        deepLore: loreManager.data,
        trashBin: dataManager.trashBin,
        summaries: dataManager.chapterSummaries
    };
}

function refreshView() {
    const chapterSummaries = dataManager.chapterSummaries || {};
    chapterSys.render(
        dataManager.chapters,
        dataManager.currentChapterId,
        chapterSummaries, 
        {
            onSwitch: (id) => { dataManager.switchChapter(id); refreshView(); },
            onSummary: (id) => handleChapterSummary(id),
            onOpenFolder: () => handleOpenFolder(),
            // [Feature/高维摘要阅读舱] [Context/信号中继] [AI-Beacon/View-Summary-Bridge]
            onViewSummary: (title, summaryText) => {
                if (businessManager && businessManager.showSummaryModal) {
                    businessManager.showSummaryModal(title, summaryText);
                } else {
                    alert(`【${title}】摘要：\n${summaryText}`);
                }
            }
        }
    );

    uiManager.updateEditor(dataManager.currentChapter);
    editorKit.sanitize(); 
    
    // 🌟 核心同步：章节切换时，瞬间刷新右侧双开舱的细纲内容！
    try { require('./modules/outline-manager').loadCurrentChapterOutline(); } catch(e) {}

    const editor = document.getElementById('editor');
    if (editor && editor.classList.contains('layout-mode')) {
        editorKit.normalize();
    }
    
    roleSys.render(dataManager.roles, (role) => roleUI.openModal(role));
    editorKit.updateMetrics(); 
}

function bindFallbackEvents() {
    const editor = document.getElementById('editor');
    const titleInput = document.getElementById('chapter-title');
    const triggerSave = () => {
        if(editor && titleInput && dataManager.saveCurrentChapter(titleInput.value, editor.innerHTML)) {
            uiManager.updateSaveStatus("已保存 " + new Date().toLocaleTimeString());
        }
        editorKit.updateMetrics();
    };
    if (editor) editor.addEventListener('input', triggerSave);
    if (titleInput) titleInput.addEventListener('input', triggerSave);
}

async function handleChapterSummary(id) {
    if (businessManager && businessManager.handleChapterSummary) {
        return businessManager.handleChapterSummary(id);
    }
    const chapter = dataManager.chapters.find(c => c.id === id);
    if(!chapter) return;
    window.showIOSNotify("AI 阅读中...");
    try {
        const summary = await aiService.summarizeChapter(chapter.content.replace(/<[^>]+>/g, ''));
        dataManager.saveSummary(id, summary);
        refreshView();
        window.showIOSNotify("摘要生成完毕");
    } catch(e) { alert(e.message); }
}

function handleOpenFolder() {
    if (businessManager && businessManager.openStorageFolder) {
        return businessManager.openStorageFolder();
    }
    const rawPath = dataManager.getStoragePath();
    if (rawPath) shell.showItemInFolder(path.resolve(rawPath));
}

