// src/modules/ai-foreshadowing.js
// [Strategic Feature] 全息伏笔管理控制台 (The Foreshadowing Ledger)
// 职责：管理当前书籍的因果暗线，与 ai-service.js 的潜意识雷达物理闭环。

const Store = require('electron-store');
const dataManager = require('./data-manager');
// 🌟 核心修正：正式接入 ESC 宇宙统战中枢
const escManager = require('./esc-manager'); 

class AIForeshadowing {
    constructor() {
        this.store = new Store();
        this.dom = {};
        
        // 🌟 更新：纯大白话版伏笔运转总纲 (零英文、零图标)
        this.manualContent = `【伏笔与因果账本使用说明】

这个功能是专门用来帮您记住小说里的“坑”，并自动让 AI 帮您“填坑”的神器。

[ 第一步：怎么记？ ]
当您在剧情里挖了一个坑，比如主角获得了一个神秘道具，或者遇到一个神秘人，您就在这里把它记下来。

[ 第二步：AI怎么用？ ]
只要这个坑还是“未填”状态，当您在右边使用【高阶续写】或【生成正文】时，系统会悄悄把这些未填的坑塞给 AI。AI 在写正文的时候，就会自动找机会去描写这个道具、或者让这个神秘人出场。

[ 第三步：写完了怎么办？ ]
当您发现 AI 已经在正文里把这个坑给圆回来了，您就点一下“标记已填”。这样这个坑就会进入“休眠”状态，AI 以后就不会再反反复复提它了。

[ 写作小技巧 ]
您记的伏笔越详细，AI 填得就越自然。
错误写法：“主角身上有个秘密”。（太笼统，AI 没法写）
满分写法：“主角在黑市买到的那把生锈铁剑，只要遇到魔修靠近就会发烫”。（非常具体，AI 很容易就能安排剧情）`;
    }

    // 动态获取当前书籍的专属账本 Key
    get storeKey() {
        const bookId = dataManager.currentBookId || 'default_book';
        return `anson_foreshadowing_book_${bookId}`;
    }

    init() {
        this.injectHTML();
        this.bindEvents();
        console.log("A.E.G.I.S: 🪝 全息伏笔管理控制台挂载完毕");
    }

    injectHTML() {
        if (document.getElementById('aif-overlay')) return;
        
        // 🌟 核心视觉引擎注入：Void-Aurora Glassmorphism 隔离协议版
        if (!document.getElementById('ai-foreshadowing-styles')) {
            const style = document.createElement('style');
            style.id = 'ai-foreshadowing-styles';
            style.innerHTML = `
                /* 1. 遮罩层与环境模糊 (模糊度下调至 5px，更清爽) */
                #aif-overlay, #aif-help-overlay {
                    position: fixed; top: 0; left: 0; width: 100vw; height: 100vh;
                    background: rgba(0, 0, 0, 0.6); backdrop-filter: blur(5px); -webkit-backdrop-filter: blur(5px);
                    z-index: 100000; display: none; align-items: center; justify-content: center;
                    opacity: 0; transition: opacity 0.4s cubic-bezier(0.25, 0.8, 0.25, 1);
                }
                #aif-overlay.show, #aif-help-overlay.show { opacity: 1; }

                /* 2. 主控极光玻璃面板 (青色与浅蓝渐变) */
                .ai-foreshadowing-aurora-panel {
                    background: linear-gradient(135deg, rgba(6, 20, 25, 0.85) 0%, rgba(10, 45, 60, 0.9) 100%) !important;
                    backdrop-filter: blur(20px) !important; -webkit-backdrop-filter: blur(20px) !important;
                    border: 1px solid rgba(0, 198, 255, 0.4) !important;
                    border-radius: 30px !important;
                    clip-path: none !important;
                    box-shadow: 0 40px 80px rgba(0,0,0,0.8), inset 0 0 30px rgba(0, 198, 255, 0.15) !important;
                    width: 600px; max-width: 90vw; height: 85vh; display: flex; flex-direction: column; overflow: hidden;
                    transform: translateY(20px) scale(0.95); transition: all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
                }
                #aif-overlay.show .ai-foreshadowing-aurora-panel { transform: translateY(0) scale(1); }

                /* 3. 深红警告窗同级适配 (血红暗光玻璃 - 兼容说明书) */
                .ai-foreshadowing-aurora-warning {
                    background: radial-gradient(circle at top left, rgba(80, 15, 15, 0.95) 0%, rgba(15, 5, 5, 0.98) 100%) !important;
                    backdrop-filter: blur(20px) !important; -webkit-backdrop-filter: blur(20px) !important;
                    border: 1px solid rgba(255, 59, 48, 0.6) !important;
                    border-radius: 30px !important;
                    clip-path: none !important;
                    box-shadow: 0 40px 80px rgba(0,0,0,0.8), inset 0 0 40px rgba(255, 59, 48, 0.15) !important;
                    width: 480px; max-width: 90vw; display: flex; flex-direction: column; overflow: hidden;
                    transform: scale(0.95); transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
                }
                #aif-help-overlay.show .ai-foreshadowing-aurora-warning { transform: scale(1); }

                /* 4. 面板内部输入框 (融合无界圆润设计) */
                .ai-foreshadowing-input, .ai-foreshadowing-textarea {
                    background: rgba(0, 0, 0, 0.4) !important; 
                    border: 1px solid rgba(0, 198, 255, 0.2) !important; 
                    color: #00C6FF !important; caret-color: #00C6FF !important; 
                    padding: 10px 14px; font-size: 12px; outline: none;
                    transition: all 0.3s ease; font-family: 'Courier New', monospace;
                    border-radius: 12px !important; clip-path: none !important;
                }
                .ai-foreshadowing-input::placeholder, .ai-foreshadowing-textarea::placeholder { color: rgba(0, 198, 255, 0.3) !important; }
                .ai-foreshadowing-input:focus, .ai-foreshadowing-textarea:focus { border-color: #00C6FF !important; box-shadow: 0 0 15px rgba(0, 198, 255, 0.3) inset !important; }
                .ai-foreshadowing-textarea { font-family: 'Microsoft YaHei', sans-serif; min-height: 60px; margin-top: 5px; resize: none; }

                /* 5. 🌟 绝对强制指令：[A.E.G.I.S V11.5 - Fusion-Edge Tracing Button] 锐利切割装甲 */
                @keyframes ai-foreshadowing-fusion-trace-spin {
                  0% { transform: translate(-50%, -50%) rotate(0deg); }
                  100% { transform: translate(-50%, -50%) rotate(360deg); }
                }

                .ai-foreshadowing-fusion-btn {
                  position: relative; display: inline-flex; align-items: center; justify-content: center;
                  background-color: rgba(0, 198, 255, 0.4); /* 静态时显示的边框底色，克制的青蓝色 */
                  border: 0; box-sizing: border-box; color: #ffffff;
                  font-family: 'Microsoft YaHei', sans-serif; font-weight: 900;
                  min-width: 130px; border-radius: 12px; 
                  padding: 2px; /* 🚨 轨道宽度：严格锁定为 2px */
                  overflow: hidden; /* 🚨 核心切割：切除所有多余光芒，防止向外扩散，禁止 box-shadow 污染 */
                  cursor: pointer; transition: transform 0.2s;
                  align-self: flex-end; margin-top: 10px; letter-spacing: 1px; outline: none;
                }
                .ai-foreshadowing-fusion-btn:active, .ai-foreshadowing-fusion-btn:hover { outline: 0; }

                /* 流光追踪引擎 (常态隐藏，悬停触发) */
                .ai-foreshadowing-fusion-btn::before {
                  content: ''; position: absolute; top: 50%; left: 50%; width: 300%; aspect-ratio: 1/1;
                  /* 射线结构：前 70% 透明透出静态边框，后段生成拖尾，尾部为纯白极光 */
                  background: conic-gradient(from 0deg, transparent 0%, transparent 70%, #00C6FF 90%, #ffffff 100%);
                  animation: ai-foreshadowing-fusion-trace-spin 1.5s linear infinite; 
                  opacity: 0; transition: opacity 0.3s ease; z-index: 0;
                }
                .ai-foreshadowing-fusion-btn:hover::before { opacity: 1; }

                /* 遮罩内芯 (暗物质核心) */
                .ai-foreshadowing-fusion-btn span.btn-inner {
                  position: relative; z-index: 1; 
                  background-color: rgb(8, 14, 22); /* 完美融入青蓝面板的深邃底色 */
                  border-radius: 10px; /* 完美贴合外圆角：12px - 2px = 10px */
                  padding: 10px 25px; width: 100%; height: 100%;
                  display: flex; align-items: center; justify-content: center; 
                  transition: background-color 0.3s;
                }

                /* 交互反馈 */
                .ai-foreshadowing-fusion-btn:hover span.btn-inner { background-color: rgb(12, 28, 40); }
                .ai-foreshadowing-fusion-btn:active { transform: scale(0.95); }

                /* 🌟 6. 绝对强制指令：[A.E.G.I.S V11.4 - Pill-Expand Tactical Help Key] 胶囊伸缩战术按键 */
                .ai-foreshadowing-help-expand-btn { 
                  display: inline-flex; align-items: center; justify-content: flex-start; 
                  width: 28px; height: 28px; border: none; border-radius: 50%; cursor: pointer; 
                  position: relative; overflow: hidden; transition-duration: 0.3s; 
                  box-shadow: 2px 2px 10px rgba(0, 0, 0, 0.5); outline: none;
                  background: linear-gradient(250deg, rgba(0, 198, 255, 1) 15%, rgba(10, 45, 60, 1) 65%); margin-left: 15px; 
                } 
                .ai-foreshadowing-help-expand-btn .sign { 
                  width: 100%; transition-duration: 0.3s; display: flex; align-items: center; justify-content: center; 
                  color: white; font-size: 14px; font-family: monospace; font-weight: 900; text-shadow: 0 0 5px rgba(255,255,255,0.5); 
                } 
                .ai-foreshadowing-help-expand-btn .text { 
                  position: absolute; right: 0%; width: 0%; opacity: 0; color: white; font-size: 12px; 
                  font-family: 'Microsoft YaHei', sans-serif; font-weight: 900; transition-duration: 0.3s; white-space: nowrap; 
                } 
                .ai-foreshadowing-help-expand-btn:hover { 
                  width: 85px; border-radius: 28px; transition-duration: 0.3s; box-shadow: 0 0 15px rgba(0, 198, 255, 0.6); 
                } 
                .ai-foreshadowing-help-expand-btn:hover .sign { width: 30%; transition-duration: 0.3s; padding-left: 8px; } 
                .ai-foreshadowing-help-expand-btn:hover .text { opacity: 1; width: 70%; transition-duration: 0.3s; padding-right: 8px; } 
                .ai-foreshadowing-help-expand-btn:active { transform: translate(1px, 1px); }

                /* 🌟 7. 绝对强制指令：[A.E.G.I.S V11.3 - Comet-Strike Tactical Close Key] 彗星打击关闭键 */
                @keyframes ai-foreshadowing-comet-holo-spin { 0% { transform: translate(-50%, -50%) rotate(0deg); } 100% { transform: translate(-50%, -50%) rotate(360deg); } }
                @keyframes ai-foreshadowing-move-up-alternate {
                  0% { transform: translateY(0); } 50% { transform: translateY(80%); }
                  51% { transform: translateY(-80%); } to { transform: translateY(0); }
                }

                .ai-foreshadowing-comet-close-btn {
                  position: relative; display: inline-flex; align-items: center; justify-content: center;
                  background-color: transparent; border: 0; box-sizing: border-box;
                  font-family: 'Microsoft YaHei', sans-serif; font-weight: 900;
                  min-width: auto; padding: 3px; border-radius: 30px !important; height: 32px;
                  overflow: hidden; cursor: pointer; transition: transform 0.2s, box-shadow 0.3s; box-shadow: 0 4px 15px rgba(0,0,0,0.1); outline: none;
                }

                .ai-foreshadowing-comet-close-btn::before {
                  content: ''; position: absolute; top: 50%; left: 50%; width: 300%; aspect-ratio: 1/1;
                  /* 底部青蓝光晕，融合尾部危险血红闪现 */
                  background: conic-gradient(from 0deg, transparent 0%, transparent 20%, #00C6FF 60%, #FF2D55 90%, #ffffff 100%);
                  animation: ai-foreshadowing-comet-holo-spin 1.5s linear infinite; opacity: 0; transition: opacity 0.3s ease; z-index: 0;
                }

                /* 🌟 核心修正：将 Armor-Core 底色重铸为面板同款【青蓝深渊渐变】，抹杀旧版粉蓝！ */
                .ai-foreshadowing-comet-close-btn .armor-core {
                  position: relative; z-index: 1; 
                  background: linear-gradient(90deg, rgba(6, 20, 25, 0.95) 0%, rgba(10, 45, 60, 0.95) 100%);
                  border-radius: 27px; width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; overflow: hidden;
                }

                .ai-foreshadowing-comet-close-btn:hover::before { opacity: 1; filter: brightness(2); }
                .ai-foreshadowing-comet-close-btn:hover { box-shadow: 0 0 30px rgba(255, 45, 85, 0.9), 0 0 15px rgba(0, 198, 255, 0.8); }
                .ai-foreshadowing-comet-close-btn:active { transform: scale(0.92); }

                .ai-foreshadowing-comet-close-btn .text-container { display: block; padding: 0 20px; z-index: 2; position: relative; }
                
                /* 🌟 文字静默态修正：使用青蓝色替代原本不协调的紫色 */
                .ai-foreshadowing-comet-close-btn .text { display: block; position: relative; color: #00C6FF; font-size: 13px; letter-spacing: 2px; transition: color 0.3s ease; }
                .ai-foreshadowing-comet-close-btn:hover .text { color: #ffffff; animation: ai-foreshadowing-move-up-alternate 0.3s forwards; }

                /* 战术切割红翼 (保持血红警告色不变) */
                .ai-foreshadowing-comet-close-btn .armor-core:after, .ai-foreshadowing-comet-close-btn .armor-core:before {
                  --skew: 0.2; background: #FF2D55; content: ""; display: block; height: 102%;
                  left: calc(-50% - 50% * var(--skew)); pointer-events: none; position: absolute; top: -104%; z-index: 1;
                  transform: skew(calc(150deg * var(--skew))) translateY(var(--progress, 0)); transition: transform 0.2s ease; width: 100%;
                }
                .ai-foreshadowing-comet-close-btn .armor-core:after { --progress: 0%; left: calc(50% + 50% * var(--skew)); top: 102%; z-index: 1; }
                .ai-foreshadowing-comet-close-btn:hover .armor-core:before { --progress: 100%; }
                .ai-foreshadowing-comet-close-btn:hover .armor-core:after { --progress: -102%; }

                /* 内部组件布局修正 */
                .aif-header { padding: 20px 25px; border-bottom: 1px solid rgba(0, 198, 255, 0.2); display: flex; justify-content: space-between; align-items: center; background: rgba(0, 0, 0, 0.3); }
                .aif-title { font-size: 16px; font-weight: 900; color: #00C6FF; letter-spacing: 1px; text-shadow: 0 0 10px rgba(0, 198, 255, 0.5); display: flex; align-items: center; }
                .aif-input-area { background: rgba(0, 0, 0, 0.2); border-bottom: 1px solid rgba(0, 198, 255, 0.2); display: flex; flex-direction: column; gap: 10px; padding: 20px 25px; }
                .aif-list-container { flex: 1; padding: 15px 25px; overflow-y: auto; display: flex; flex-direction: column; gap: 12px; }
                .aif-list-container::-webkit-scrollbar { width: 4px; }
                .aif-list-container::-webkit-scrollbar-thumb { background: rgba(0, 198, 255, 0.5); border-radius: 2px; }
                .aif-item { border-radius: 16px; padding: 16px; background: rgba(0, 198, 255, 0.05); border: 1px solid rgba(0, 198, 255, 0.15); transition: 0.3s; }
                .aif-item:hover { background: rgba(0, 198, 255, 0.1); border-color: rgba(0, 198, 255, 0.3); box-shadow: 0 5px 15px rgba(0, 198, 255, 0.1); transform: translateX(2px); }
            `;
            document.head.appendChild(style);
        }

        const html = `
            <div id="aif-overlay">
                <div class="ai-foreshadowing-aurora-panel">
                    <div class="aif-header">
                        <div class="aif-title">
                            <span>伏笔与因果账本</span>
                            <button class="ai-foreshadowing-help-expand-btn" id="aif-btn-manual" title="查阅运转总纲">
                                <span class="sign">?</span>
                                <span class="text">说明书</span>
                            </button>
                        </div>
                        
                        <button class="ai-foreshadowing-comet-close-btn" id="aif-close-btn" title="强制脱离">
                          <span class="armor-core">
                            <span class="text-container">
                              <span class="text">关闭</span>
                            </span>
                          </span>
                        </button>
                    </div>
                    
                    <div class="aif-input-area">
                        <div style="display: flex; gap: 10px;">
                            <input type="text" id="aif-input-plotline" class="ai-foreshadowing-input" placeholder="剧情线" style="flex: 1;">
                            <input type="text" id="aif-input-role" class="ai-foreshadowing-input" placeholder="关联角色" style="flex: 1;">
                            <input type="number" id="aif-input-chapter" class="ai-foreshadowing-input" placeholder="填坑章" min="1" style="width: 90px;">
                        </div>
                        <textarea id="aif-input-desc" class="ai-foreshadowing-textarea" placeholder="在此记录剧情伏笔和挖下的坑..."></textarea>
                        
                        <button class="ai-foreshadowing-fusion-btn" id="aif-add-btn">
                            <span class="btn-inner">确认记录伏笔</span>
                        </button>
                    </div>
                    <div class="aif-list-container" id="aif-list-container"></div>
                </div>
            </div>
            
            <div id="aif-help-overlay">
                <div class="ai-foreshadowing-aurora-warning">
                    <div class="aif-header" style="border-bottom-color: rgba(255,59,48,0.3);">
                        <span class="aec-help-title" style="color: #FF3B30; font-weight: 900; text-shadow: 0 0 10px rgba(255,59,48,0.5); font-size: 16px;">载入中...</span>
                        
                        <button class="ai-foreshadowing-comet-close-btn" id="aif-help-close-btn" title="强制脱离">
                          <span class="armor-core">
                            <span class="text-container">
                              <span class="text" style="color: #8B0000;">关闭</span>
                            </span>
                          </span>
                        </button>
                    </div>
                    <div class="aec-help-body" id="aif-help-body" style="padding: 25px; color: rgba(255,255,255,0.85); font-size: 13px; line-height: 1.8; white-space: pre-wrap; font-family: 'Microsoft YaHei', sans-serif;"></div>
                </div>
            </div>
        `;
        document.body.insertAdjacentHTML('beforeend', html);
        
        this.dom.overlay = document.getElementById('aif-overlay');
        this.dom.closeBtn = document.getElementById('aif-close-btn');
        this.dom.inputDesc = document.getElementById('aif-input-desc');
        // 绑定高维输入探针
        this.dom.inputPlotLine = document.getElementById('aif-input-plotline');
        this.dom.inputRole = document.getElementById('aif-input-role');
        this.dom.inputChapter = document.getElementById('aif-input-chapter');
        this.dom.addBtn = document.getElementById('aif-add-btn');
        this.dom.listContainer = document.getElementById('aif-list-container');
        
        // 绑定说明书 DOM
        this.dom.btnManual = document.getElementById('aif-btn-manual');
        this.dom.helpOverlay = document.getElementById('aif-help-overlay');
        this.dom.helpTitle = document.querySelector('#aif-help-overlay .aec-help-title');
        this.dom.helpBody = document.getElementById('aif-help-body');
        this.dom.helpCloseBtn = document.getElementById('aif-help-close-btn');
    }

    bindEvents() {
        this.dom.closeBtn.addEventListener('click', () => this.close());
        this.dom.overlay.addEventListener('click', (e) => {
            if (e.target === this.dom.overlay) this.close();
        });

        this.dom.addBtn.addEventListener('click', () => {
            const desc = this.dom.inputDesc.value.trim();
            const plotLine = this.dom.inputPlotLine.value.trim() || '主线';
            const role = this.dom.inputRole.value.trim() || '全局';
            const expectChapter = parseInt(this.dom.inputChapter.value) || 999;
            
            if (desc) {
                this.addHook({ desc, plotLine, role, expectChapter });
                // 播种后清空输入舱
                this.dom.inputDesc.value = '';
                this.dom.inputPlotLine.value = '';
                this.dom.inputRole.value = '';
                this.dom.inputChapter.value = '';
            } else {
                if (window.showIOSNotify) window.showIOSNotify("🚨 物理阻断：伏笔描述不可为空！");
            }
        });

        // 监听并绑定脊椎竖向功能条上的触发按钮
        const openBtn = document.getElementById('btn-open-foreshadowing');
        if (openBtn) {
            openBtn.addEventListener('click', () => this.open());
        }

        // 🌟 新增：绑定说明书点击事件
        if (this.dom.btnManual) {
            this.dom.btnManual.addEventListener('click', () => {
                this.showHelp('因果账本运转总纲', this.manualContent);
            });
        }
        if (this.dom.helpCloseBtn) {
            this.dom.helpCloseBtn.addEventListener('click', () => this.closeHelp());
        }
        if (this.dom.helpOverlay) {
            this.dom.helpOverlay.addEventListener('click', (e) => {
                if (e.target === this.dom.helpOverlay) this.closeHelp();
            });
        }

        // 🌟 核心修正：绝对接驳入 ESC 宇宙统战中枢 (剥洋葱式退层)
        if (typeof escManager !== 'undefined' && escManager.register) {
            // 创建主面板的 ESC 防线 (优先级稍低)
            escManager.register('aif-main-modal', 
                () => this.dom.overlay && this.dom.overlay.classList.contains('show'), 
                () => this.close()
            );
            // 创建说明书弹窗的 ESC 防线 (优先级更高，如果在看说明书时按 ESC，只关说明书)
            escManager.register('aif-help-modal', 
                () => this.dom.helpOverlay && this.dom.helpOverlay.classList.contains('show'), 
                () => this.closeHelp()
            );
        }
    }

    // 🌟 新增：显示说明书逻辑
    showHelp(title, content) {
        this.dom.helpTitle.innerText = title;
        this.dom.helpBody.innerText = content;
        this.dom.helpOverlay.style.display = 'flex';
        void this.dom.helpOverlay.offsetWidth;
        this.dom.helpOverlay.classList.add('show');
    }

    // 🌟 新增：关闭说明书逻辑
    closeHelp() {
        this.dom.helpOverlay.classList.remove('show');
        setTimeout(() => {
            this.dom.helpOverlay.style.display = 'none';
        }, 300);
    }

    open() {
        this.renderList(); // 每次打开时重新拉取数据
        this.dom.overlay.style.display = 'flex';
        void this.dom.overlay.offsetWidth; // 触发重绘
        this.dom.overlay.classList.add('show');
    }

    close() {
        this.dom.overlay.classList.remove('show');
        setTimeout(() => {
            this.dom.overlay.style.display = 'none';
        }, 300);
    }

    // =====================================
    // 核心数据操作
    // =====================================

    getHooks() {
        return this.store.get(this.storeKey) || [];
    }

    saveHooks(hooks) {
        this.store.set(this.storeKey, hooks);
        this.renderList();
    }

    // [Feature/高维因果律录入]
    addHook(data) {
        const hooks = this.getHooks();
        const newHook = {
            id: 'hook_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
            desc: data.desc,
            plotLine: data.plotLine,
            role: data.role,
            expectChapter: data.expectChapter,
            status: 'active', // 初始为“未填坑 (警告红)”
            createdAt: new Date().toLocaleString()
        };
        hooks.unshift(newHook); // 新坑强行置顶
        this.saveHooks(hooks);
        console.log(`[伏笔录入] 已物理烙印潜意识库: [${data.plotLine}] - [${data.role}] -> ${data.desc.substring(0, 10)}...`);
        if (window.showIOSNotify) window.showIOSNotify(`🪝 [${data.plotLine}] 伏笔已成功录入世界线！`);
    }

    toggleStatus(id) {
        const hooks = this.getHooks();
        const index = hooks.findIndex(h => h.id === id);
        if (index > -1) {
            // 切换状态: active <-> resolved
            hooks[index].status = hooks[index].status === 'active' ? 'resolved' : 'active';
            this.saveHooks(hooks);
        }
    }

    deleteHook(id) {
        const hooks = this.getHooks();
        const filtered = hooks.filter(h => h.id !== id);
        this.saveHooks(filtered);
    }

    // =====================================
    // 动态渲染
    // =====================================

    renderList() {
        const hooks = this.getHooks();
        this.dom.listContainer.innerHTML = '';

        if (hooks.length === 0) {
            this.dom.listContainer.innerHTML = `<div class="aif-empty">[ 当前世界线尚未埋设任何因果伏笔 ]</div>`;
            return;
        }

        // [Feature/上帝视角因果律防线] 动态获取当前物理章节进度
        const currentChapter = (dataManager.chapters && dataManager.chapters.length) ? dataManager.chapters.length : 1;
        let overdueCount = 0;

        hooks.forEach(hook => {
            const isResolved = hook.status === 'resolved';
            // 兼容历史旧数据，赋予高维默认值
            const plotLine = hook.plotLine || '主线';
            const role = hook.role || '全局';
            const expectChapter = parseInt(hook.expectChapter) || 999;
            // 触发超期条件：未解决 且 当前已写章节 >= 预期填坑章节
            const isOverdue = (!isResolved && currentChapter >= expectChapter);
            
            if (isOverdue) overdueCount++;

            const itemDiv = document.createElement('div');
            // 引入 V10 战术告警样式
            itemDiv.className = `aif-item ${hook.status} ${isOverdue ? 'aif-item-overdue' : ''}`;
            if (isOverdue) {
                itemDiv.style.borderLeft = '3px solid #FF3B30';
                itemDiv.style.background = 'rgba(255, 59, 48, 0.05)';
            }
            
            // 构建 V10 战术切角多维属性徽章
            const badgesHtml = `
                <div style="margin-bottom: 8px; display: flex; gap: 6px; font-size: 11px; font-family: 'Courier New', monospace;">
                    <span style="background: rgba(0, 198, 255, 0.15); color: var(--accent); padding: 2px 6px; border: 1px solid var(--accent); clip-path: polygon(3px 0, 100% 0, 100% calc(100% - 3px), calc(100% - 3px) 100%, 0 100%, 0 3px);">[线] ${plotLine}</span>
                    <span style="background: rgba(175, 82, 222, 0.15); color: #AF52DE; padding: 2px 6px; border: 1px solid #AF52DE; clip-path: polygon(3px 0, 100% 0, 100% calc(100% - 3px), calc(100% - 3px) 100%, 0 100%, 0 3px);">[角] ${role}</span>
                    ${isOverdue 
                        ? `<span style="background: #FF3B30; color: #fff; padding: 2px 6px; box-shadow: 0 0 10px rgba(255,59,48,0.5); font-weight: bold; clip-path: polygon(3px 0, 100% 0, 100% calc(100% - 3px), calc(100% - 3px) 100%, 0 100%, 0 3px);">🚨 超期 ${currentChapter - expectChapter + 1} 章未填！</span>` 
                        : `<span style="border: 1px dashed var(--border); color: var(--text-sec); padding: 2px 6px; clip-path: polygon(3px 0, 100% 0, 100% calc(100% - 3px), calc(100% - 3px) 100%, 0 100%, 0 3px);">预填: 第 ${expectChapter === 999 ? '∞' : expectChapter} 章</span>`
                    }
                </div>
            `;

            itemDiv.innerHTML = `
                ${badgesHtml}
                <div class="aif-item-desc" style="line-height: 1.6; font-size: 13px; color: ${isOverdue ? '#FF3B30' : 'var(--text-main)'};">${hook.desc}</div>
                <div class="aif-item-footer" style="margin-top: 10px; border-top: 1px solid var(--border); padding-top: 8px;">
                    <span class="aif-item-date" style="opacity: 0.5;">${hook.createdAt}</span>
                    <div class="aif-item-actions">
                        <button class="aif-action-btn aif-btn-resolve" data-id="${hook.id}" style="border: 1px solid ${isResolved ? 'var(--text-sec)' : 'var(--accent)'}; color: ${isResolved ? 'var(--text-sec)' : 'var(--accent)'}; background: transparent; padding: 4px 10px; cursor: pointer; transition: 0.3s; clip-path: polygon(4px 0, 100% 0, 100% calc(100% - 4px), calc(100% - 4px) 100%, 0 100%, 0 4px);">
                            ${isResolved ? '↺ 重启此坑' : '✓ 标记已填'}
                        </button>
                        <button class="aif-action-btn aif-btn-delete" data-id="${hook.id}" style="border: 1px solid #FF3B30; color: #FF3B30; background: transparent; padding: 4px 10px; cursor: pointer; margin-left: 8px; transition: 0.3s; clip-path: polygon(4px 0, 100% 0, 100% calc(100% - 4px), calc(100% - 4px) 100%, 0 100%, 0 4px);">删除</button>
                    </div>
                </div>
            `;

            this.dom.listContainer.appendChild(itemDiv);
        });

        // 触发全局顶部强震慑告警
        if (overdueCount > 0) {
            if (window.showIOSNotify) window.showIOSNotify(`🚨 警告：系统雷达检测到 ${overdueCount} 个伏笔已超期未填！`, true);
        }

        // 绑定列表内按钮事件
        this.dom.listContainer.querySelectorAll('.aif-btn-resolve').forEach(btn => {
            btn.onclick = (e) => this.toggleStatus(e.target.dataset.id);
        });
        this.dom.listContainer.querySelectorAll('.aif-btn-delete').forEach(btn => {
            btn.onclick = (e) => this.deleteHook(e.target.dataset.id);
        });
    }
}

module.exports = new AIForeshadowing();