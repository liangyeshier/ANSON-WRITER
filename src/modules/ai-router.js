// src/modules/ai-router.js
// 多核模型调度中枢
// 职责：拦截各个功能的生成请求，弹出机甲风切换询问，记录专属模型挂载，全域接管退出防线。

const Store = require('electron-store');
const store = new Store();
const aiService = require('./ai-service');
const escManager = require('./esc-manager'); // 接入宇宙退出统战中枢

class AIRouter {
    constructor() {
        // 系统支持的模型兵器库
        this.supportedModels = [
            { id: 'deepseek', name: '深度求索' },
            { id: 'doubao', name: '豆包' },
            { id: 'qianwen', name: '通义千问' },
            { id: 'zhipu', name: '智谱清言' },
            { id: 'kimi', name: '月之暗面 (Kimi)' },
            { id: 'baichuan', name: '百川智能' },
            { id: 'gpt', name: 'GPT-4o (海外)' },
            { id: 'claude', name: 'Claude-3.5 (需兼容层)' },
            { id: 'gemini', name: '双子星 Gemini (海外)' }
        ];
        
        // 业务功能清单
        this.features = {
            'static_style': '提取写作风格',
            'rag_memory': '记忆语料库',
            'chapter_gen': '一键正文生成',
            'alpha_pipe': '万字长文生成',
            'deep_continue': '战略长文续写',
            'float_polish': '悬浮润色洗稿',
            'long_analyze': '全书逻辑质检',
            'radar_scan': '因果雷达扫描'
        };
    }

    init() {
        // 🌟 核心修改：每次启动软件时，物理粉碎上一次的“已询问”记忆！
        // 确保本次运行中，每个功能第一次被点击时，都会严格触发拦截弹窗。
        store.delete('ai_asked_features'); 
        
        this.injectRouterUI();
        this.bindGlobalPanelEvents();
        this.registerEscDefenses();
        console.log("模型调度中枢已上线，拦截记忆已重置");
    }

    // 接入退出统战中枢，分配脱离权限
    registerEscDefenses() {
        const checkVis = (id) => {
            const el = document.getElementById(id);
            return el && el.style.opacity === '1';
        };
        const closeAct = (id) => {
            const el = document.getElementById(id);
            if (el) {
                el.style.opacity = '0';
                setTimeout(() => el.style.display = 'none', 300);
            }
        };

        escManager.register('router-first-prompt', () => checkVis('ai-router-overlay'), () => closeAct('ai-router-overlay'));
        escManager.register('router-selector', () => checkVis('ai-router-selector-overlay'), () => closeAct('ai-router-selector-overlay'));
        escManager.register('router-confirm', () => checkVis('ai-router-confirm-overlay'), () => closeAct('ai-router-confirm-overlay'));
        escManager.register('router-global-panel', () => checkVis('ai-global-panel-overlay'), () => closeAct('ai-global-panel-overlay'));
    }

    // 获取进入时选择的默认全局模型
    getGlobalDefaultModel() {
        // 🌟 核心修复：统一口径！读取 login.js 中存入的真实全局选择 'ai_provider'
        // 如果找不到，再尝试抓取 HTML 全局变量，最后才兜底
        return store.get('ai_provider') || (typeof window !== 'undefined' ? window.selectedAiModel : null) || 'deepseek';
    }

    // 获取某个具体功能当前绑定的模型
    getFeatureModel(featureKey) {
        const mapping = store.get('ai_feature_mapping') || {};
        return mapping[featureKey] || this.getGlobalDefaultModel();
    }

    // 修改某个功能的绑定模型
    setFeatureModel(featureKey, modelId) {
        const mapping = store.get('ai_feature_mapping') || {};
        mapping[featureKey] = modelId;
        store.set('ai_feature_mapping', mapping);
    }

    // 检查某个功能是否已经询问过（首次拦截标记）
    hasAskedForFeature(featureKey) {
        const asked = store.get('ai_asked_features') || {};
        return !!asked[featureKey];
    }

    markAsAsked(featureKey) {
        const asked = store.get('ai_asked_features') || {};
        asked[featureKey] = true;
        store.set('ai_asked_features', asked);
    }

    getModelName(modelId) {
        const m = this.supportedModels.find(x => x.id === modelId);
        return m ? m.name : modelId;
    }

    // 核心网关：所有业务调用模型前，必须先经过此函数
    async routeTask(featureKey, executeCallback) {
        const currentModelId = this.getFeatureModel(featureKey);
        const featureName = this.features[featureKey] || featureKey;

        // 如果是首次使用该功能，弹出拦截询问
        if (!this.hasAskedForFeature(featureKey)) {
            this.showFirstTimePrompt(featureKey, featureName, currentModelId, executeCallback);
            return;
        }

        // 非首次，直接切换底层通讯的发包目标并放行
        aiService.setTemporaryProvider(currentModelId);
        executeCallback();
    }

    showFirstTimePrompt(featureKey, featureName, currentModelId, executeCallback) {
        const overlay = document.getElementById('ai-router-overlay');
        const msg = document.getElementById('ai-router-msg');
        const btnKeep = document.getElementById('btn-router-keep');
        const btnChange = document.getElementById('btn-router-change');

        if (!overlay) {
            this.markAsAsked(featureKey);
            aiService.setTemporaryProvider(currentModelId);
            executeCallback();
            return;
        }

        const modelName = this.getModelName(currentModelId);
        msg.innerHTML = `您正在使用运算功能。<br><br>是否需要针对此【${featureName}】功能切换其他模型？<br>还是保持进入时选择好的【${modelName}】作为默认核心？`;

        overlay.style.display = 'flex';
        requestAnimationFrame(() => overlay.style.opacity = '1');

        const closeIt = () => {
            overlay.style.opacity = '0';
            setTimeout(() => overlay.style.display = 'none', 300);
        };

        // 保持默认：也进入静默试探流程
        btnKeep.onclick = () => {
            closeIt();
            this.handleModelSelect(featureKey, featureName, currentModelId, executeCallback);
        };

        // 切换模型
        btnChange.onclick = () => {
            closeIt();
            this.showModelSelector(featureKey, featureName, executeCallback);
        };
    }

    showModelSelector(featureKey, featureName, executeCallback) {
        const overlay = document.getElementById('ai-router-selector-overlay');
        const listContainer = document.getElementById('ai-router-model-list');
        const btnCancel = document.getElementById('btn-selector-cancel');

        if (!overlay) return;

        let html = '';
        this.supportedModels.forEach(m => {
            // 🌟 注入 Cyber-Circuit 线框充能按钮结构
            html += `
            <button class="router-model-item router-model-item-trigger" data-id="${m.id}">
                <div class="button__line"></div>
                <div class="button__line"></div>
                <span class="button__text">
                    <span class="model-text-${m.id}">${m.name}</span>
                </span>
                <div class="button__drow1"></div>
                <div class="button__drow2"></div>
            </button>`;
        });
        listContainer.innerHTML = html;

        overlay.style.display = 'flex';
        requestAnimationFrame(() => overlay.style.opacity = '1');

        const closeIt = () => {
            overlay.style.opacity = '0';
            setTimeout(() => overlay.style.display = 'none', 300);
        };

        btnCancel.onclick = closeIt;

        document.querySelectorAll('.router-model-item').forEach(el => {
            el.onclick = () => {
                const selectedId = el.getAttribute('data-id');
                closeIt();
                // 🌟 核心：用户选择模型后，统一进入静默试探中枢
                this.handleModelSelect(featureKey, featureName, selectedId, executeCallback);
            }
        });
    }

    // 🌟 全新战略中枢：静默试探引擎
    async handleModelSelect(featureKey, featureName, selectedId, executeCallback) {
        const currentKey = store.get(selectedId + '_api_key') || store.get('ai_key_' + selectedId) || '';
        const endpointId = store.get('doubao_endpoint') || store.get('ai_doubao_ep_id') || '';

        // 1. 如果数据库里有密码，先偷偷试探一下
        if (currentKey) {
            // 弹出极简的扫描进度条
            const testOverlay = document.getElementById('ai-router-testing-overlay');
            if (testOverlay) { testOverlay.style.display = 'flex'; requestAnimationFrame(() => testOverlay.style.opacity = '1'); }
            
            const pingRes = await aiService.pingProvider(selectedId, currentKey, endpointId);
            
            if (testOverlay) { testOverlay.style.opacity = '0'; setTimeout(() => testOverlay.style.display = 'none', 300); }

            if (pingRes.success) {
                // 试探成功！无缝挂载，直接开写！
                if (window.showIOSNotify) window.showIOSNotify(`已静默挂载运算核心：${this.getModelName(selectedId)}`);
                this.setFeatureModel(featureKey, selectedId);
                this.markAsAsked(featureKey);
                aiService.setTemporaryProvider(selectedId);
                executeCallback();
                return;
            } else {
                // 试探失败（过期/断网）：降级，弹出密码框要求重新输入
                if (window.showIOSNotify) window.showIOSNotify(`链路阻断，请核验密钥`);
                this.showFinalConfirm(featureKey, featureName, selectedId, executeCallback, pingRes.msg);
                return;
            }
        }
        
        // 2. 如果压根没存过密码，直接弹出输入框
        this.showFinalConfirm(featureKey, featureName, selectedId, executeCallback);
    }

    showFinalConfirm(featureKey, featureName, selectedId, executeCallback, errorMsg = "") {
        const overlay = document.getElementById('ai-router-confirm-overlay');
        const msg = document.getElementById('ai-router-confirm-msg');
        const btnOk = document.getElementById('btn-router-confirm-ok');
        const btnCancel = document.getElementById('btn-router-confirm-cancel');

        if (!overlay) return;

        const targetName = this.getModelName(selectedId);
        const currentKey = store.get(selectedId + '_api_key') || store.get('ai_key_' + selectedId) || '';
        const endpointId = store.get('doubao_endpoint') || store.get('ai_doubao_ep_id') || '';

        let errHtml = errorMsg ? `<div style="color: #FF3B30; font-size: 11px; margin-top: 5px; background: rgba(255, 59, 48, 0.1); padding: 5px; border-left: 2px solid #FF3B30;">节点异常: ${errorMsg}</div>` : '';
        
        let epHtml = '';
        if (['doubao', 'gpt', 'claude', 'gemini'].includes(selectedId)) {
            let epPlaceholder = selectedId === 'doubao' ? '接入点特征码' : '中转代理地址 (若有)';
            epHtml = `<input type="text" id="router-verify-ep-input" value="${endpointId}" placeholder="${epPlaceholder}" style="width: 100%; background: rgba(0,0,0,0.5); border: 1px solid rgba(0, 198, 255, 0.3); color: #00C6FF; padding: 10px; margin-top: 8px; outline: none; font-family: monospace; box-sizing: border-box;">`;
        }

        msg.innerHTML = `此【${featureName}】功能的运算核心将切换调取为【${targetName}】。<br>
        <div style="margin-top: 10px; font-size: 12px; color: rgba(255,255,255,0.6);">请核验该模型的专属通行密钥：</div>
        ${errHtml}
        <input type="text" id="router-verify-key-input" value="${currentKey}" placeholder="请在此输入密钥..." style="width: 100%; background: rgba(0,0,0,0.5); border: 1px solid rgba(0, 198, 255, 0.3); color: #00C6FF; padding: 10px; margin-top: 8px; outline: none; font-family: monospace; box-sizing: border-box;">
        ${epHtml}
        <br><br>是否确认？`;

        overlay.style.display = 'flex';
        requestAnimationFrame(() => overlay.style.opacity = '1');

        const closeIt = () => {
            overlay.style.opacity = '0';
            setTimeout(() => overlay.style.display = 'none', 300);
        };

        btnOk.onclick = async () => {
            const newKey = document.getElementById('router-verify-key-input').value.trim();
            const epInput = document.getElementById('router-verify-ep-input');
            const newEp = epInput ? epInput.value.trim() : '';

            if (!newKey) {
                if (window.showIOSNotify) window.showIOSNotify("通行密钥不能为空！");
                return;
            }
            
            btnOk.disabled = true; 
            btnOk.innerText = "校验中...";

            // 🌟 核心：用户填完新密码后，当面发包测试！
            const pingRes = await aiService.pingProvider(selectedId, newKey, newEp);
            
            btnOk.disabled = false; 
            btnOk.innerText = "确认切换";

            if (pingRes.success) {
                // 试探成功！牢牢焊死在本地数据库
                store.set(selectedId + '_api_key', newKey);
                store.set('ai_key_' + selectedId, newKey);
                if (epInput) {
                    store.set('doubao_endpoint', newEp);
                    store.set('ai_doubao_ep_id', newEp);
                }
                
                closeIt();
                this.setFeatureModel(featureKey, selectedId);
                this.markAsAsked(featureKey);
                aiService.setTemporaryProvider(selectedId);
                executeCallback();
            } else {
                // 试探失败，停留在当前界面并刷新报错信息
                this.showFinalConfirm(featureKey, featureName, selectedId, executeCallback, pingRes.msg);
            }
        };

        btnCancel.onclick = () => {
            closeIt();
            this.showModelSelector(featureKey, featureName, executeCallback);
        };
    }

    // 注入界面框架 (全量列装 V11.5 锐利边框追踪与深空极光)
    injectRouterUI() {
        // 🚨 [核心护盾]：阻止 DOM 无限增殖！如果检测到面板已存在，立刻停止注入！
        if (document.getElementById('ai-global-panel-overlay')) {
            return; 
        }

        if (!document.getElementById('ai-router-css')) {
            const style = document.createElement('style');
            style.id = 'ai-router-css';
            style.innerHTML = `
                /* 🌟 强行覆盖脊椎按钮的默认底色，注入常驻流光呼吸背景 */
                @keyframes ai-router-rgb-flow {
                    0% { background-position: 0% 50%; }
                    50% { background-position: 100% 50%; }
                    100% { background-position: 0% 50%; }
                }
                #btn-open-global-router::before {
                    background: linear-gradient(135deg, #FF2D55, #AF52DE, #00C6FF, #34C759, #FF9500) !important;
                    background-size: 300% 300% !important;
                    animation: ai-router-rgb-flow 4s ease infinite !important;
                    box-shadow: inset 0 0 0 1px rgba(255,255,255,0.4) !important;
                    opacity: 0.9 !important;
                }
                #btn-open-global-router:hover::before {
                    animation: ai-router-rgb-flow 1.5s ease infinite !important;
                    opacity: 1 !important;
                }
                #btn-open-global-router:hover {
                    box-shadow: 0 4px 20px rgba(175, 82, 222, 0.6) !important;
                }

                .router-overlay { position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; background: rgba(5, 2, 12, 0.65); z-index: 100000000; display: none; align-items: center; justify-content: center; opacity: 0; transition: opacity 0.2s; }
                #ai-router-selector-overlay { z-index: 100000005; }
                #ai-router-confirm-overlay { z-index: 100000010; }
                #ai-router-testing-overlay { z-index: 100000020 !important; }

                /* 🔮 [A.E.G.I.S V11] 极光玻璃拟态主容器规范 (深空极光版) */
                .ai-router-aurora-panel {
                    background: radial-gradient(circle at top left, rgba(20, 75, 135, 0.9) 0%, rgba(5, 12, 25, 0.9) 80%, rgba(2, 5, 10, 0.9) 100%) !important;
                    backdrop-filter: blur(20px) !important; -webkit-backdrop-filter: blur(20px) !important;
                    border: 1px solid rgba(255, 255, 255, 0.4) !important;
                    border-radius: 30px !important;
                    clip-path: none !important;
                    box-shadow: 0 40px 80px rgba(0,0,0,0.8), inset 0 0 30px rgba(0, 198, 255, 0.15) !important;
                    display: flex; flex-direction: column; font-family: 'Microsoft YaHei', sans-serif;
                }
                
                /* 2. 深红警告窗同级适配 (血红暗光玻璃) */
                .ai-router-aurora-warning {
                    background: radial-gradient(circle at top left, rgba(80, 15, 15, 0.9) 0%, rgba(15, 5, 5, 0.9) 100%) !important;
                    backdrop-filter: blur(20px) !important; -webkit-backdrop-filter: blur(20px) !important;
                    border: 1px solid rgba(255, 59, 48, 0.6) !important;
                    border-radius: 30px !important;
                    clip-path: none !important;
                    box-shadow: 0 40px 80px rgba(0,0,0,0.8), inset 0 0 40px rgba(255, 59, 48, 0.15) !important;
                    display: flex; flex-direction: column; font-family: 'Microsoft YaHei', sans-serif;
                }

                /* 🌟 [核心重塑] 标题栏独立色阶与层次切分 */
                .router-card-header { 
                    padding: 20px 25px; 
                    font-size: 16px; 
                    font-weight: 900; 
                    color: #00C6FF; 
                    letter-spacing: 2px; 
                    display: flex; 
                    justify-content: space-between; 
                    align-items: center; 
                    /* 注入独立的高定背景：黑紫交织的深邃材质，带来明显的断层感 */
                    background: linear-gradient(180deg, rgba(30, 25, 50, 0.75) 0%, rgba(15, 12, 30, 0.9) 100%);
                    /* 底边框变更为高亮发光线，增强实体感 */
                    border-bottom: 1px solid rgba(0, 198, 255, 0.25);
                    box-shadow: 0 4px 15px rgba(0, 0, 0, 0.5); /* 向下投射阴影，拉开与列表的Z轴距离 */
                    border-top-left-radius: 30px; /* 贴合外层圆角 */
                    border-top-right-radius: 30px;
                    flex-shrink: 0;
                }
                .ai-router-aurora-warning .router-card-header { 
                    color: #FF3B30; 
                    background: linear-gradient(180deg, rgba(50, 10, 10, 0.75) 0%, rgba(20, 5, 5, 0.9) 100%);
                    border-bottom: 1px solid rgba(255, 59, 48, 0.4); 
                }
                
                .router-card-body { padding: 25px; color: rgba(255,255,255,0.85); font-size: 14px; line-height: 1.8; }
                .router-card-footer { padding: 20px 25px; border-top: 1px solid rgba(255,255,255,0.1); display: flex; justify-content: flex-end; gap: 15px; }
                .ai-router-aurora-warning .router-card-footer { border-top: 1px solid rgba(255, 59, 48, 0.3); }
                
                /* =========================================================
                   ✨ [A.E.G.I.S V11.5] Fusion-Edge Tracing Button 锐利切割版
                   ========================================================= */
                @keyframes ai-router-fusion-trace-spin {
                    0% { transform: translate(-50%, -50%) rotate(0deg); }
                    100% { transform: translate(-50%, -50%) rotate(360deg); }
                }

                .ai-router-theme-blue   { --edge-static: #0072FF; --flow-head: #00f2fe; }
                .ai-router-theme-purple { --edge-static: #5b42f3; --flow-head: #af40ff; }
                .ai-router-theme-red    { --edge-static: #D90000; --flow-head: #ff5e55; }

                button.ai-router-fusion-btn {
                    position: relative; display: inline-flex; align-items: center; justify-content: center;
                    background-color: var(--edge-static); 
                    border: 0; box-sizing: border-box; color: #ffffff;
                    font-family: 'Courier New', Consolas, monospace; font-weight: 900;
                    min-width: 130px; border-radius: 12px; 
                    padding: 2px; /* 轨道宽度：严格锁定为 2px */
                    overflow: hidden; /* 核心切割：切除所有多余光芒，防止向外扩散 */
                    cursor: pointer; transition: transform 0.2s;
                    box-shadow: none !important; /* 绝对强制指令：禁止外发光 */
                }
                button.ai-router-fusion-btn:active, button.ai-router-fusion-btn:hover { outline: 0; }

                button.ai-router-fusion-btn::before {
                    content: ''; position: absolute; top: 50%; left: 50%; width: 300%; aspect-ratio: 1/1;
                    background: conic-gradient(from 0deg, transparent 0%, transparent 70%, var(--flow-head) 90%, #ffffff 100%);
                    animation: ai-router-fusion-trace-spin 1.5s linear infinite; 
                    opacity: 0; transition: opacity 0.3s ease; z-index: 0;
                }
                button.ai-router-fusion-btn:hover::before { opacity: 1; }

                button.ai-router-fusion-btn span.btn-inner {
                    position: relative; z-index: 1; 
                    background-color: rgb(8, 12, 22); /* 深邃底色 */
                    border-radius: 10px; /* 完美贴合外圆角：12px - 2px = 10px */
                    padding: 10px 20px; width: 100%; height: 100%;
                    display: flex; align-items: center; justify-content: center; 
                    transition: background-color 0.3s;
                    letter-spacing: 1px;
                }
                button.ai-router-fusion-btn:hover span.btn-inner { background-color: rgb(15, 22, 38); }
                button.ai-router-fusion-btn:active { transform: scale(0.95); }

                /* =========================================================
                   ✨ [专属AI选项] 赛博电路充能胶囊 (Cyber-Circuit Button)
                   ========================================================= */
                .router-model-item {
                    --line_color: rgba(0, 198, 255, 0.8); /* 赛博青金蓝边框 */
                    --back_color: rgba(0, 198, 255, 0.15); /* 充能时的半透明能量背景 */
                    position: relative;
                    z-index: 0;
                    width: 100%;
                    height: 56px; /* 锁定高度以适配两端半圆 */
                    margin-bottom: 20px;
                    text-decoration: none;
                    font-size: 15px;
                    font-family: 'Microsoft YaHei', sans-serif;
                    font-weight: 900;
                    color: rgba(255, 255, 255, 0.85);
                    letter-spacing: 2px;
                    transition: all 0.3s ease;
                    background: transparent;
                    border: none;
                    cursor: pointer;
                    display: block; /* 必须 block 否则定位会乱 */
                    /* 虽然使用线框，但整体视觉是完美的药丸形 (即大圆角) */
                }
                
                .router-model-item .button__text {
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    width: 100%;
                    height: 100%;
                    position: relative;
                    z-index: 2;
                }
                
                /* 上下两条长横线 */
                .router-model-item::before,
                .router-model-item::after,
                .router-model-item .button__text::before,
                .router-model-item .button__text::after {
                    content: "";
                    position: absolute;
                    height: 3px;
                    border-radius: 2px;
                    background: var(--line_color);
                    transition: all 0.5s ease;
                }
                .router-model-item::before { top: 0; left: 54px; width: calc(100% - 56px * 2 - 16px); }
                .router-model-item::after { top: 0; right: 54px; width: 8px; }
                .router-model-item .button__text::before { bottom: 0; right: 54px; width: calc(100% - 56px * 2 - 16px); }
                .router-model-item .button__text::after { bottom: 0; left: 54px; width: 8px; }
                
                /* 左右两端的完美半圆！(满足大圆角需求) */
                .router-model-item .button__line {
                    position: absolute;
                    top: 0;
                    width: 56px;
                    height: 100%;
                    overflow: hidden;
                }
                .router-model-item .button__line::before {
                    content: "";
                    position: absolute;
                    top: 0;
                    width: 150%;
                    height: 100%;
                    box-sizing: border-box;
                    border-radius: 300px; /* 极其圆润的端点 */
                    border: solid 3px var(--line_color);
                }
                .router-model-item .button__line:nth-child(1),
                .router-model-item .button__line:nth-child(1)::before { left: 0; }
                .router-model-item .button__line:nth-child(2),
                .router-model-item .button__line:nth-child(2)::before { right: 0; }
                
                /* 悬停时的边框闭合动作 */
                .router-model-item:hover { letter-spacing: 6px; color: #00C6FF; text-shadow: 0 0 10px rgba(0, 198, 255, 0.6); }
                .router-model-item:hover::before,
                .router-model-item:hover .button__text::before { width: 8px; }
                .router-model-item:hover::after,
                .router-model-item:hover .button__text::after { width: calc(100% - 56px * 2 - 16px); }
                
                /* 内部的赛博充能动画层 */
                .router-model-item .button__drow1,
                .router-model-item .button__drow2 {
                    position: absolute;
                    z-index: -1;
                    border-radius: 16px;
                    transform-origin: 16px 16px;
                }
                .router-model-item .button__drow1 { top: -16px; left: 40px; width: 32px; height: 0; transform: rotate(30deg); }
                .router-model-item .button__drow2 { top: 44px; left: 77px; width: 32px; height: 0; transform: rotate(-127deg); }
                
                .router-model-item .button__drow1::before,
                .router-model-item .button__drow1::after,
                .router-model-item .button__drow2::before,
                .router-model-item .button__drow2::after { content: ""; position: absolute; }
                
                .router-model-item .button__drow1::before { bottom: 0; left: 0; width: 0; height: 32px; border-radius: 16px; transform-origin: 16px 16px; transform: rotate(-60deg); }
                .router-model-item .button__drow1::after { top: -10px; left: 45px; width: 0; height: 32px; border-radius: 16px; transform-origin: 16px 16px; transform: rotate(69deg); }
                .router-model-item .button__drow2::before { bottom: 0; left: 0; width: 0; height: 32px; border-radius: 16px; transform-origin: 16px 16px; transform: rotate(-146deg); }
                .router-model-item .button__drow2::after { bottom: 26px; left: -40px; width: 0; height: 32px; border-radius: 16px; transform-origin: 16px 16px; transform: rotate(-262deg); }
                
                .router-model-item .button__drow1,
                .router-model-item .button__drow1::before,
                .router-model-item .button__drow1::after,
                .router-model-item .button__drow2,
                .router-model-item .button__drow2::before,
                .router-model-item .button__drow2::after { background: var(--back_color); }
                
                .router-model-item:hover .button__drow1 { animation: router-drow1 ease-in 0.06s forwards; }
                .router-model-item:hover .button__drow1::before { animation: router-drow2 linear 0.08s 0.06s forwards; }
                .router-model-item:hover .button__drow1::after { animation: router-drow3 linear 0.03s 0.14s forwards; }
                .router-model-item:hover .button__drow2 { animation: router-drow4 linear 0.06s 0.2s forwards; }
                .router-model-item:hover .button__drow2::before { animation: router-drow3 linear 0.03s 0.26s forwards; }
                .router-model-item:hover .button__drow2::after { animation: router-drow5 linear 0.06s 0.32s forwards; }
                
                @keyframes router-drow1 { 0% { height: 0; } 100% { height: 100px; } }
                @keyframes router-drow2 { 0% { width: 0; opacity: 0; } 10% { opacity: 0; } 11% { opacity: 1; } 100% { width: 120px; } }
                @keyframes router-drow3 { 0% { width: 0; } 100% { width: 80px; } }
                @keyframes router-drow4 { 0% { height: 0; } 100% { height: 120px; } }
                @keyframes router-drow5 { 0% { width: 0; } 100% { width: 124px; } }

                /* 全局列表面板样式保持不变 */
                .global-panel-row { display: flex; justify-content: space-between; align-items: center; padding: 15px 20px; border-bottom: 1px solid rgba(255,255,255,0.05); background: rgba(0,0,0,0.15); transition: 0.2s; }
                .global-panel-row:hover { background: rgba(255,255,255,0.05); }
                .global-panel-row:last-child { border-bottom: none; }
                .global-panel-feature { color: #fff; font-size: 14px; font-weight: bold; letter-spacing: 1px; }
                .global-panel-model { color: rgba(255,255,255,0.6); font-size: 13px; }
                   
                /* 🌟 各大模型专属渐变字效 */
                .model-text-deepseek { background: linear-gradient(135deg, #0052D4, #6FB1FC); -webkit-background-clip: text; -webkit-text-fill-color: transparent; font-weight: 900; }
                .model-text-doubao { background: linear-gradient(135deg, #00C6FF, #E0F7FA); -webkit-background-clip: text; -webkit-text-fill-color: transparent; font-weight: 900; }
                .model-text-qianwen { background: linear-gradient(135deg, #FF4B2B, #FF416C); -webkit-background-clip: text; -webkit-text-fill-color: transparent; font-weight: 900; }
                .model-text-zhipu { background: linear-gradient(135deg, #8E2DE2, #4A00E0); -webkit-background-clip: text; -webkit-text-fill-color: transparent; font-weight: 900; }
                .model-text-kimi { background: linear-gradient(135deg, #cb2d3e, #ef473a); -webkit-background-clip: text; -webkit-text-fill-color: transparent; font-weight: 900; }
                .model-text-baichuan { background: linear-gradient(135deg, #11998E, #38EF7D); -webkit-background-clip: text; -webkit-text-fill-color: transparent; font-weight: 900; }
                .model-text-gpt { background: linear-gradient(135deg, #10A881, #1DD1A1); -webkit-background-clip: text; -webkit-text-fill-color: transparent; font-weight: 900; }
                .model-text-claude { background: linear-gradient(135deg, #F2994A, #F2C94C); -webkit-background-clip: text; -webkit-text-fill-color: transparent; font-weight: 900; }
                .model-text-gemini { background: linear-gradient(135deg, #4285F4, #9B72CB, #D96570); -webkit-background-clip: text; -webkit-text-fill-color: transparent; font-weight: 900; }
                
                .instruction-box { padding: 20px; background: rgba(175, 82, 222, 0.05); border-bottom: 1px solid rgba(255, 255, 255, 0.1); border-left: 3px solid #AF52DE; }
                .instruction-text { font-size: 13px; color: rgba(255,255,255,0.8); line-height: 1.8; }
            `;
            document.head.appendChild(style);
        }

        const html = `
        <style>
            @keyframes ai-router-ping-scan { 0% { transform: translateX(-100%); } 100% { transform: translateX(300%); } }
        </style>
        <div id="ai-router-testing-overlay" class="router-overlay" style="z-index: 100000001;">
            <div class="ai-router-aurora-panel" style="width: 320px; padding: 25px; text-align: center; border-radius: 20px !important;">
                <div style="color: #00C6FF; font-size: 14px; font-weight: 900; margin-bottom: 15px; letter-spacing: 2px;">正在静默探测链路...</div>
                <div style="width: 100%; height: 4px; background: rgba(0, 198, 255, 0.1); overflow: hidden; border-radius: 2px;">
                    <div style="width: 40%; height: 100%; background: #00C6FF; animation: ai-router-ping-scan 1s infinite linear;"></div>
                </div>
            </div>
        </div>

        <div id="ai-router-overlay" class="router-overlay">
            <div class="ai-router-aurora-panel" style="width: 480px;">
                <div class="router-card-header">运算核心确认</div>
                <div class="router-card-body" id="ai-router-msg"></div>
                <div class="router-card-footer">
                    <button id="btn-router-change" class="ai-router-fusion-btn ai-router-theme-blue"><span class="btn-inner">切换模型</span></button>
                    <button id="btn-router-keep" class="ai-router-fusion-btn ai-router-theme-purple"><span class="btn-inner">保持默认</span></button>
                </div>
            </div>
        </div>

        <div id="ai-router-selector-overlay" class="router-overlay">
            <div class="ai-router-aurora-panel" style="width: 480px;">
                <div class="router-card-header">请选择运算核心</div>
                <div class="router-card-body" id="ai-router-model-list" style="max-height: 350px; overflow-y: auto; padding-right: 15px;"></div>
                <div class="router-card-footer">
                    <button id="btn-selector-cancel" class="ai-router-fusion-btn ai-router-theme-red"><span class="btn-inner">取消操作</span></button>
                </div>
            </div>
        </div>

        <div id="ai-router-confirm-overlay" class="router-overlay">
            <div class="ai-router-aurora-warning" style="width: 480px;">
                <div class="router-card-header" style="color: #FF3B30;">终端调度确认</div>
                <div class="router-card-body" id="ai-router-confirm-msg"></div>
                <div class="router-card-footer">
                    <button id="btn-router-confirm-cancel" class="ai-router-fusion-btn ai-router-theme-red"><span class="btn-inner">取消并返回</span></button>
                    <button id="btn-router-confirm-ok" class="ai-router-fusion-btn ai-router-theme-red"><span class="btn-inner">确认切换</span></button>
                </div>
            </div>
        </div>

        <div id="ai-global-panel-overlay" class="router-overlay">
            <div class="ai-router-aurora-panel" style="width: 680px;">
                <div class="router-card-header" style="color: #AF52DE;">
                    <span>全局模型调度中心</span>
                    <div style="display: flex; gap: 15px;">
                        <button id="btn-router-help" class="ai-router-fusion-btn ai-router-theme-purple" style="min-width: 100px;"><span class="btn-inner" style="padding: 6px 12px; font-size: 12px;">说明书</span></button>
                        <button id="btn-close-global-panel" class="ai-router-fusion-btn ai-router-theme-red" style="min-width: 100px;"><span class="btn-inner" style="padding: 6px 12px; font-size: 12px;">关闭面板</span></button>
                    </div>
                </div>
                <div id="router-instruction-box" class="instruction-box" style="display: none;">
                    <div class="instruction-text">
                        <b>为什么同一个软件要用这么多不同的模型？</b><br>
                        因为术业有专攻。您可以用最聪明的模型来做深度润色，用速度最快且最便宜的模型来写长篇大纲，用支持超大词典的模型来建立记忆库。在这里，您可以自由指挥每一个功能该由谁来为您服务。
                    </div>
                </div>
                <div class="router-card-body" id="global-panel-list" style="padding: 0; max-height: 450px; overflow-y: auto; border-bottom-left-radius: 30px; border-bottom-right-radius: 30px;">
                </div>
            </div>
        </div>
        `;
        document.body.insertAdjacentHTML('beforeend', html);
    }

    bindGlobalPanelEvents() {
        const btnOpen = document.getElementById('btn-open-global-router');
        const overlay = document.getElementById('ai-global-panel-overlay');
        const btnClose = document.getElementById('btn-close-global-panel');
        const btnHelp = document.getElementById('btn-router-help');
        const helpBox = document.getElementById('router-instruction-box');

        if (btnOpen) {
            btnOpen.onclick = () => {
                this.renderGlobalPanel();
                overlay.style.display = 'flex';
                requestAnimationFrame(() => overlay.style.opacity = '1');
            };
        }

        if (btnClose) {
            btnClose.onclick = () => {
                overlay.style.opacity = '0';
                setTimeout(() => overlay.style.display = 'none', 300);
            };
        }

        if (btnHelp && helpBox) {
            btnHelp.onclick = () => {
                helpBox.style.display = helpBox.style.display === 'none' ? 'block' : 'none';
            };
        }
    }

    renderGlobalPanel() {
        const listEl = document.getElementById('global-panel-list');
        if (!listEl) return;

        let html = '';
        for (let key in this.features) {
            const fName = this.features[key];
            const curModelId = this.getFeatureModel(key);
            const curModelName = this.getModelName(curModelId);

            html += `
                <div class="global-panel-row">
                    <div class="global-panel-feature">${fName}</div>
                    <div style="display:flex; align-items:center; gap:15px;">
                        <span class="global-panel-model">当前挂载: <strong class="model-text-${curModelId}" style="font-size: 15px;">${curModelName}</strong></span>
                        <button class="ai-router-fusion-btn ai-router-theme-purple btn-change-core-trigger" data-key="${key}" data-fname="${fName}" style="min-width: 100px;">
                            <span class="btn-inner" style="padding: 8px 14px; font-size: 12px;">更换核心</span>
                        </button>
                    </div>
                </div>
            `;
        }
        listEl.innerHTML = html;

        // 🌟 核心修复：等 DOM 渲染完毕后，安全地遍历绑定点击事件，完美避开相对路径错位报错
        const buttons = listEl.querySelectorAll('.btn-change-core-trigger');
        buttons.forEach(btn => {
            btn.onclick = () => {
                const key = btn.getAttribute('data-key');
                const name = btn.getAttribute('data-fname');
                this.showModelSelector(key, name, () => this.renderGlobalPanel());
            };
        });
    }
}

module.exports = new AIRouter();