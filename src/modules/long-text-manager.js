// src/modules/long-text-manager.js
// [Phase 117 Final] 长文本业务管理器 (UI Redesign: Deep Ocean + Gold Sheen)
// 视觉：青蓝色渐变 + 金色扫光
// [Phase 135 Hotfix] 修复：彻底废除被 Electron 禁用的 prompt()，引入独立高定可视化弹窗

const batchProcessor = require('./ai-batch-processor');
const sourceSys = require('./source-sys');
const editorKit = require('./editor-kit');
const dataManager = require('./data-manager'); // 🌟 引入数据中枢，用于读取全书章节

class LongTextManager {
    constructor() {
        this.isProcessing = false;
        this.chaptersToAnalyze = []; // 🌟 升级为：暂存全书待分析的章节数组
    }

    init() {
        this.injectStyles();
        this.injectTaskModal(); 
        this.injectProgressUI(); // 🌟 [新增] 挂载常驻悬浮进度条
        this.bindEvents();
        console.log("LongTextManager: 长文本分析模块已挂载 (增量缓存架构版)");
    }

    // 🌟 [新增] 注入 220x65 极客风暗黑玻璃态·常驻悬浮进度条
    injectProgressUI() {
        if (document.getElementById('lt-progress-float')) return;
        const floatUI = document.createElement('div');
        floatUI.id = 'lt-progress-float';
        floatUI.innerHTML = `
            <div style="font-size: 12px; font-weight: bold; color: #00c6ff; margin-bottom: 8px; display: flex; justify-content: space-between; text-shadow: 0 1px 2px rgba(0,0,0,0.5);">
                <span id="lt-progress-text">🚀 引擎预热中...</span>
                <span id="lt-progress-percent">0%</span>
            </div>
            <div style="width: 100%; height: 6px; background: rgba(0,0,0,0.5); border-radius: 3px; overflow: hidden; border: 1px solid rgba(255,255,255,0.1);">
                <div id="lt-progress-bar" style="width: 0%; height: 100%; background: linear-gradient(90deg, #00c6ff, #0072ff); transition: width 0.3s cubic-bezier(0.25, 0.8, 0.25, 1); box-shadow: 0 0 10px rgba(0,198,255,0.5);"></div>
            </div>
        `;
        // 🌟 物理质变：改用 fixed 强制锁定视口！绝对不可能被遮挡！
        // top: 70px 避开顶部栏，right: 320px 避开右侧卡片区
        floatUI.style.cssText = `
            position: fixed; 
            top: 70px; 
            right: 320px; 
            width: 220px;
            height: 65px;
            background: rgba(15, 20, 30, 0.95);
            backdrop-filter: blur(12px);
            border: 1px solid rgba(0, 198, 255, 0.5);
            border-radius: 8px;
            padding: 14px 16px;
            box-shadow: 0 10px 40px rgba(0,0,0,0.8), 0 0 20px rgba(0,198,255,0.2);
            display: none;
            z-index: 999999;
            box-sizing: border-box;
            pointer-events: none;
        `;
        
        // 直接无脑挂载到最外层 body，由 fixed 接管一切定位！
        document.body.appendChild(floatUI);
    }

    // [100% 原样保留] 注入深海极光色 + 金色扫光
    injectStyles() {
        if (document.getElementById('long-text-css')) return;
        const style = document.createElement('style');
        style.id = 'long-text-css';
        style.innerHTML = `
            .btn-analyze-premium {
                background: linear-gradient(135deg, #00c6ff 0%, #0072ff 100%) !important;
                border: 1px solid rgba(255, 255, 255, 0.25) !important;
                color: white !important;
                font-weight: 700 !important;
                font-size: 11px !important;
                border-radius: 4px !important;
                padding: 4px 12px !important;
                margin-right: 8px !important;
                cursor: pointer !important;
                transition: all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1) !important;
                box-shadow: 0 2px 8px rgba(0, 114, 255, 0.3) !important;
                text-shadow: 0 1px 2px rgba(0, 0, 0, 0.2) !important;
                display: flex;
                align-items: center;
                gap: 4px;
                position: relative !important;
                overflow: hidden !important;
                z-index: 1;
            }

            .btn-analyze-premium:hover {
                transform: translateY(-1px) !important;
                box-shadow: 0 4px 15px rgba(0, 198, 255, 0.5) !important;
                border-color: rgba(255,255,255,0.6) !important;
            }

            .btn-analyze-premium:active {
                transform: translateY(0) !important;
                filter: brightness(0.9);
            }

            .btn-analyze-premium::after {
                content: '' !important;
                position: absolute !important;
                top: 0 !important;
                left: -150% !important; 
                width: 200% !important;
                height: 100% !important;
                background: linear-gradient(
                    120deg, 
                    transparent 30%, 
                    rgba(255, 215, 0, 0.4) 50%,  
                    rgba(255, 255, 255, 0.6) 55%, 
                    transparent 70%
                ) !important;
                transform: skewX(-25deg) !important;
                transition: none !important;
                pointer-events: none !important;
                z-index: 2;
            }

            .btn-analyze-premium:hover::after {
                left: 150% !important;
                transition: left 0.6s ease-in-out !important; 
            }
        `;
        document.head.appendChild(style);
    }

    // [核心重构：新增独立指令弹窗，替代 prompt]
    injectTaskModal() {
        if (document.getElementById('long-text-task-modal')) return;

        const modal = document.createElement('div');
        modal.id = 'long-text-task-modal';
        modal.className = 'modal-overlay';
        modal.style.zIndex = '100000'; // 确保在最顶层
        // 复用您核心系统的 modal-card
        modal.innerHTML = `
            <div class="modal-card" style="width: 420px; border: 1px solid rgba(0, 198, 255, 0.3); box-shadow: 0 20px 60px rgba(0,0,0,0.4);">
                <div class="modal-header" style="background: linear-gradient(135deg, #00c6ff 0%, #0072ff 100%); color: white; border-bottom: none;">
                    <span style="font-weight:800; font-size:15px; letter-spacing: 1px;">🧠 深度分析指令</span>
                    <span id="btn-close-lt-modal" style="cursor:pointer; font-size:20px; line-height:1; opacity:0.8;">×</span>
                </div>
                <div class="modal-body" style="padding: 25px;">
                    <div style="font-size: 13px; color: var(--text-sec); margin-bottom: 12px; font-weight: bold;">🎯 请输入您希望 AI 侧重分析的方向：</div>
                    <textarea id="lt-task-input" class="modal-input" style="height: 90px; resize: none; font-size: 14px; line-height: 1.6;" placeholder="例如: 分析文中主要角色的性格与核心冲突，或者梳理时间线..."></textarea>
                    
                    <div style="display:flex; flex-wrap: wrap; gap:8px; margin-top: 12px;">
                        <span class="lt-quick-tag" style="font-size:11px; padding:4px 10px; border-radius:12px; background:rgba(0,198,255,0.1); color:#0072ff; cursor:pointer; font-weight:bold; border:1px solid rgba(0,198,255,0.2);">角色关系梳理</span>
                        <span class="lt-quick-tag" style="font-size:11px; padding:4px 10px; border-radius:12px; background:rgba(0,198,255,0.1); color:#0072ff; cursor:pointer; font-weight:bold; border:1px solid rgba(0,198,255,0.2);">核心逻辑纠错</span>
                        <span class="lt-quick-tag" style="font-size:11px; padding:4px 10px; border-radius:12px; background:rgba(0,198,255,0.1); color:#0072ff; cursor:pointer; font-weight:bold; border:1px solid rgba(0,198,255,0.2);">提炼故事大纲</span>
                    </div>
                </div>
                <div class="modal-footer" style="padding: 15px 25px; border-top: 1px solid var(--border); display: flex; justify-content: flex-end; align-items: center;">
                    <button id="btn-lt-cancel" class="capsule-btn" style="margin-right:10px;">取消</button>
                    <button id="btn-lt-confirm" class="btn-analyze-premium" style="margin:0; padding: 6px 20px !important; font-size: 13px !important;">🚀 开始执行</button>
                </div>
            </div>
        `;
        document.body.appendChild(modal);

        // 绑定快捷标签点击事件
        const tags = modal.querySelectorAll('.lt-quick-tag');
        const input = document.getElementById('lt-task-input');
        tags.forEach(tag => {
            tag.onclick = () => {
                input.value = tag.innerText;
            };
        });

        // 绑定关闭/确认事件
        document.getElementById('btn-close-lt-modal').onclick = () => modal.style.display = 'none';
        document.getElementById('btn-lt-cancel').onclick = () => modal.style.display = 'none';
        document.getElementById('btn-lt-confirm').onclick = () => {
            const task = input.value.trim() || "全面深度分析本文的核心剧情、人物设定与潜在漏洞";
            modal.style.display = 'none';
            this.executeAnalysis(task); // 转交核心引擎执行
        };
    }

    bindEvents() {
        // 🌟 遵从 Local User 旨意：【全文分析】已进化为【逻辑质检官】并移入灵感引擎。
        // 此处彻底切断旧版按钮的事件监听。
    }

    injectAnalyzeButton() {
        // 🌟 源泉面板净化：不再向 DOM 注入多余的 #btn-deep-analyze 按钮。
    }

    // 第一步：收集全书章节，弹出高定指令窗口
    async handleFullAnalysis() {
        if (this.isProcessing) return;

        // 🌟 核心升级：不再只读当前屏幕，而是读取数据中枢里的全书章节！
        const chapters = dataManager.data.chapters || [];
        
        if (chapters.length === 0) {
            // 兜底逻辑：如果没建章节，就读编辑器文本
            const editor = document.getElementById('editor');
            const text = editor ? editor.innerText.trim() : "";
            if (text.length < 100) {
                if(window.showIOSNotify) window.showIOSNotify("字数太少，无需分批分析");
                return;
            }
            this.chaptersToAnalyze = [{ id: 'temp_id', title: '当前文本', content: text }];
        } else {
            // 将真实章节映射为待处理数组
            this.chaptersToAnalyze = chapters.map(ch => ({
                id: ch.id,
                title: ch.title,
                content: ch.content || ""
            })).filter(ch => ch.content.trim().length > 50); // 过滤掉空章节
            
            if (this.chaptersToAnalyze.length === 0) {
                if(window.showIOSNotify) window.showIOSNotify("没有任何有效的章节内容可供分析！");
                return;
            }
        }

        // 打开自定义指令弹窗
        const modal = document.getElementById('long-text-task-modal');
        if (modal) {
            const input = document.getElementById('lt-task-input');
            if (input) input.value = "根据前文全书脉络，分析主要角色的性格演变与核心剧情漏洞"; // 每次打开设置默认词
            modal.style.display = 'flex';
        }
    }

    // 第二步：启动核心增量解析引擎，更新常驻悬浮 UI
    async executeAnalysis(task) {
        this.isProcessing = true;
        
        // 🌟 唤醒常驻悬浮进度条
        const floatUI = document.getElementById('lt-progress-float');
        const progressText = document.getElementById('lt-progress-text');
        const progressPercent = document.getElementById('lt-progress-percent');
        const progressBar = document.getElementById('lt-progress-bar');
        
        if (floatUI) {
            floatUI.style.display = 'block';
            progressText.innerText = '🔍 查阅全书记忆库...';
            progressPercent.innerText = '0%';
            progressBar.style.width = '0%';
        }

        try {
            // 🌟 核心质变：将全书章节数组（chaptersToAnalyze）发给总编！底层引擎将据此进行增量记忆判断！
            const result = await batchProcessor.executeBatchTask(
                this.chaptersToAnalyze,
                task,
                (current, total, statusText) => {
                    // 🌟 动态更新常驻进度条，展示如“命中缓存”或“增量提炼”等状态
                    if (floatUI) {
                        progressText.innerText = statusText || `正在分析 第 ${current}/${total} 章`;
                        const pct = Math.round((current / total) * 100);
                        progressPercent.innerText = `${pct}%`;
                        progressBar.style.width = `${pct}%`;
                    }
                }
            );

            // 🌟 进度条满溢动画与自动销毁
            if (floatUI) {
                progressText.innerText = '✅ 全书报告生成完毕！';
                progressPercent.innerText = '100%';
                progressBar.style.width = '100%';
                setTimeout(() => { floatUI.style.display = 'none'; }, 3500); // 3.5秒后自动隐藏
            }

            sourceSys.addCard(`全书深度分析报告`, result, (txt) => {
                editorKit.insertHTML(txt.replace(/\n/g, '<br>'));
            });

            if(window.showIOSNotify) window.showIOSNotify("✅ 全书分析完成");

        } catch (e) {
            console.error(e);
            alert("分析失败: " + e.message);
            if (floatUI) floatUI.style.display = 'none';
        } finally {
            this.isProcessing = false;
        }
    }
}

module.exports = new LongTextManager();