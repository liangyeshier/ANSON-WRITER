// src/modules/export-manager.js
// [Strategic Phase H] 出版级工业导出引擎 (Publishing Engine Pro)
// 特性：双屏出版工作台 / 动态目录树生成(TOC) / 书籍元数据绑定 / 全格式制霸
// [Visual Fix V8]: 彻底隐藏 X 键默认方形轮廓；将“更改”按钮升级为科技蓝果冻物理按钮。

const { ipcRenderer } = require('electron');
const aiService = require('./ai-service'); // [AI-Beacon/Compliance-Injection]
const dataManager = require('./data-manager');
const SENSITIVE_DICTIONARY = require('./sensitive-words'); 
// 🌟 [Feature/现代 Word 引擎] 引入纯净的 OpenXML 构造器
const { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType } = require('docx'); 

class ExportManager {
    constructor() {
        this.config = {
            format: 'docx',
            path: '',
            platform: 'general' // [Feature/多平台分发] 新增平台协议状态
        };
        this.coverBase64 = null; 
    }

    init() {
        this.injectProUI(); 
        this.bindEvents();
        console.log("ExportManager: 🖨️ 出版级输出中台已就绪 (Pro Visual V8 - 果冻全域覆盖版)");
    }

    injectProUI() {
        const modal = document.getElementById('export-modal');
        if (!modal) return;

        if (!document.getElementById('export-pro-css')) {
            const style = document.createElement('style');
            style.id = 'export-pro-css';
            style.innerHTML = `
                /* 🌟 [全域自适应主题 V9] 霓虹过载 (Neon Overdrive) 引擎 */
                @keyframes aegis-spin-dual { 0% { transform: translate(-50%, -50%) rotate(0deg); } 100% { transform: translate(-50%, -50%) rotate(360deg); } }

                .aegis-star-hover { 
                    --cut-outer: 12px; 
                    --cut-inner: calc(var(--cut-outer) - 2px); 
                    position: relative; border-radius: 0 !important; border: none !important;
                    /* 绝对抹杀原生阴影带来的直角残影干扰 */
                    box-shadow: none !important; outline: none !important;
                    
                    overflow: hidden; z-index: 1; 
                    
                    /* 🚨 V9 核心：常态下文字必须极度清晰，绑定系统主题色 */
                    color: var(--star-color, #00C6FF) !important; 
                    transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
                    
                    clip-path: polygon(var(--cut-outer) 0, 100% 0, 100% calc(100% - var(--cut-outer)), calc(100% - var(--cut-outer)) 100%, 0 100%, 0 var(--cut-outer)) !important;
                    background: linear-gradient(135deg, var(--star-color, #00C6FF) 0%, var(--border) 15%, var(--border) 85%, var(--star-color, #00C6FF) 100%) !important;
                }
                
                /* 第一层：边缘旋转流光盘 */
                .aegis-star-hover::before {
                    content: ''; position: absolute; top: 50%; left: 50%; width: 300%; aspect-ratio: 1 / 1;
                    /* 聚拢光束，让边缘轨道光更加尖锐锋利 */
                    background: conic-gradient(from 45deg, transparent 0%, transparent 35%, var(--star-color, #00C6FF) 50%, transparent 50%, transparent 85%, var(--star-color, #00C6FF) 100%);
                    transform-origin: center; animation: aegis-spin-dual 2.5s linear infinite;
                    z-index: -2; opacity: 0; transition: opacity 0.3s ease;
                }
                
                /* 第二层：适应主题的内层遮罩 */
                .aegis-star-hover::after {
                    content: ''; position: absolute; inset: 2px; border-radius: 0;
                    /* 底层垫入系统绝不透明的实心底板(--bg-main)，上层叠加面板色。彻底杀除光线穿透！ */
                    background-color: var(--bg-main, #ffffff) !important;
                    background-image: linear-gradient(var(--bg-panel), var(--bg-panel)) !important;
                    z-index: -1;
                    clip-path: polygon(var(--cut-inner) 0, 100% 0, 100% calc(100% - var(--cut-inner)), calc(100% - var(--cut-inner)) 100%, 0 100%, 0 var(--cut-inner)) !important;
                    transition: opacity 0.3s ease;
                }
                
                /* 🚨 V9 跃迁：悬停实体填充 + 柔光爆发 */
                .aegis-star-hover:hover { 
                    /* 按钮背景完全被当前主题色填满 */
                    background: var(--star-color) !important; 
                    box-shadow: 0 0 30px var(--star-soft) !important; 
                    text-shadow: none !important;
                    transform: scale(1.02);
                }
                .aegis-star-hover:hover::before { opacity: 1; filter: brightness(1.5); }
                /* 悬停时，内层玻璃瞬间消失，让底色的实体颜色透出来！ */
                .aegis-star-hover:hover::after { opacity: 0; }

                /* 🛡️ 自适应面板：完美融合日间/夜间/护眼模式 */
                .export-pro-modal {
                    width: 760px !important; max-width: 90vw !important; min-height: 520px !important;
                    padding: 0 !important; display: flex !important; flex-direction: row !important;
                    background: var(--bg-panel) !important;
                    border: 1px solid var(--border) !important; border-left: 4px solid var(--accent, #00C6FF) !important;
                    border-radius: 0 !important; font-family: 'Courier New', Consolas, monospace;
                    
                    /* 废弃会导致直角残影的 box-shadow，改用完美贴合切角的 drop-shadow 真实阴影！ */
                    box-shadow: none !important;
                    filter: drop-shadow(0 20px 40px rgba(0,0,0,0.15)) !important;
                    
                    clip-path: polygon(25px 0, 100% 0, 100% calc(100% - 25px), calc(100% - 25px) 100%, 0 100%, 0 25px) !important;
                }
                
                .export-left-panel {
                    flex: 0 0 280px !important;
                    background: var(--bg-sidebar) !important; border-right: 1px solid var(--border) !important;
                    padding: 30px !important; display: flex !important; flex-direction: column !important;
                    align-items: center !important; gap: 15px !important; box-sizing: border-box !important;
                }
                .export-right-panel {
                    flex: 1 !important; padding: 30px !important; display: flex !important; flex-direction: column !important;
                    gap: 20px !important; position: relative !important; box-sizing: border-box !important;
                }
                
                /* 书籍封面上传区 */
                .cover-upload-zone {
                    width: 140px; height: 200px; background: var(--bg-app);
                    border: 1px dashed var(--border); border-radius: 0; 
                    display: flex; flex-direction: column; align-items: center; justify-content: center;
                    cursor: pointer; transition: all 0.3s; position: relative; overflow: hidden;
                    clip-path: polygon(10px 0, 100% 0, 100% calc(100% - 10px), calc(100% - 10px) 100%, 0 100%, 0 10px);
                }
                .cover-upload-zone:hover { border-color: var(--accent, #00C6FF); background: var(--bg-hover, rgba(0,198,255,0.05)); }
                .cover-preview { position: absolute; top:0; left:0; width:100%; height:100%; object-fit: cover; display: none; }
                .cover-placeholder { text-align: center; color: var(--text-sec); font-size: 12px; z-index: 2; pointer-events: none; }
                
                /* 元数据输入框 */
                .meta-input {
                    width: 100%; background: var(--bg-app); border: 1px solid var(--border); border-left: 3px solid var(--border);
                    color: var(--text-main); padding: 12px 14px; border-radius: 0; font-size: 13px; outline: none; transition: 0.3s;
                    box-sizing: border-box !important; font-family: inherit;
                }
                .meta-input:focus { border-color: var(--accent, #00C6FF); border-left-color: var(--accent, #00C6FF); }
                .meta-input::placeholder { color: var(--text-muted); }
                textarea.meta-input { resize: none; height: 90px; }
                
                /* 作品名称输入框高亮 */
                #export-filename { color: var(--accent, #00C6FF) !important; font-weight: 900 !important; letter-spacing: 1px !important; background: var(--bg-hover, rgba(0, 198, 255, 0.05)) !important; border-color: var(--border) !important; border-left-color: var(--accent, #00C6FF) !important; }
                #export-filename::placeholder { color: var(--text-muted) !important; font-weight: normal; }

                /* 格式选择网格 - 剥离父级 clip-path 限制，找回丢失的代码！ */
                .format-grid { display: grid !important; grid-template-columns: repeat(4, 1fr) !important; gap: 12px !important; }
                
                .format-card {
                    position: relative; border-radius: 0 !important; padding: 12px 5px; text-align: center; 
                    cursor: pointer; transition: 0.3s; display: flex; flex-direction: column; align-items: center; gap: 6px;
                    /* 让父级彻底变成全透明且不切角，允许内部红色标签完美悬挂溢出！ */
                    background: transparent !important; border: none !important; box-shadow: none !important;
                    clip-path: none !important;
                }
                
                /* 将切角、背景、边框转移至伪元素，它相当于一张绝对定位的“画板”，这样就不会切掉外面的角标 */
                .format-card::before {
                    content: ''; position: absolute; top: 0; left: 0; width: 100%; height: 100%;
                    background: var(--bg-app); border: 1px solid var(--border); box-sizing: border-box;
                    z-index: -1; transition: all 0.3s;
                    clip-path: polygon(8px 0, 100% 0, 100% calc(100% - 8px), calc(100% - 8px) 100%, 0 100%, 0 8px);
                }

                .format-card:hover { transform: translateY(-2px); }
                .format-card:hover::before { border-color: var(--border-hover, rgba(0,198,255,0.4)); background: var(--bg-hover); }
                
                .format-card.active::before { background: var(--bg-hover, rgba(0,198,255,0.15)); border-color: var(--accent, #00C6FF); }
                
                .fmt-ico { font-size: 24px; font-weight: 900; line-height: 1; opacity: 0.8; color: var(--text-main); transition: 0.3s; }
                .format-card.active .fmt-ico { opacity: 1; text-shadow: 0 0 10px currentColor; color: var(--accent, #00C6FF); }
                .fmt-name { font-size: 12px; font-weight: 600; color: var(--text-sec); transition: 0.3s; }
                .format-card.active .fmt-name { color: var(--accent, #00C6FF); }
                
                /* 红色“推荐”角标完美重生！ */
                .fmt-tag { position: absolute; top: -8px; right: -8px; font-size: 10px; background: rgba(255,59,48,0.15); color: #FF3B30; padding: 2px 6px; border: 1px solid #FF3B30; font-weight: bold; z-index: 2; font-family: 'Microsoft YaHei', sans-serif; clip-path: polygon(4px 0, 100% 0, 100% calc(100% - 4px), calc(100% - 4px) 100%, 0 100%, 0 4px); }

                /* 🌟 右上角关闭按钮 */
                #btn-close-export-x {
                    transition: color 0.3s, text-shadow 0.3s !important;
                    display: flex !important; align-items: center !important; justify-content: center !important;
                    width: 28px !important; height: 28px !important;
                    background: transparent !important; color: var(--text-sec) !important;
                    padding: 0 !important; margin-left: auto !important; font-family: sans-serif;
                    font-size: 26px !important; line-height: 1 !important; cursor: pointer !important;
                }
                #btn-close-export-x:hover { color: #FF3B30 !important; transform: scale(1.1) !important; }

                /* 🌟 极客动作按钮配置 (V9 黑白字反转路由) */
                .action-btn-jelly {
                    font-size: 13px !important; font-weight: 900 !important; padding: 10px 25px !important; display: inline-flex !important;
                    text-transform: uppercase; letter-spacing: 1px;
                }
                
                /* 取消按钮：创伤红 (悬停白字反转) */
                #btn-cancel-export { 
                    --cut-outer: 10px; 
                    --star-color: #FF3B30; 
                    --star-soft: rgba(255, 59, 48, 0.35); 
                }
                #btn-cancel-export:hover { 
                    color: #ffffff !important; 
                }
                
                /* 确认解包 / 更改目录按钮：科技蓝 (悬停黑字反转) */
                #btn-confirm-export, #btn-select-path { 
                    --cut-outer: 10px; 
                    --star-color: var(--accent, #00C6FF); 
                    --star-soft: rgba(0, 198, 255, 0.35); 
                }
                #btn-confirm-export:hover, #btn-select-path:hover { 
                    color: #000000 !important; 
                }
                #btn-select-path { padding: 8px 16px !important; }

                /* 作用域与路径容器 */
                .scope-box { background: var(--bg-app) !important; border: 1px solid var(--border) !important; border-radius: 0 !important; clip-path: polygon(8px 0, 100% 0, 100% calc(100% - 8px), calc(100% - 8px) 100%, 0 100%, 0 8px); }
                .path-display-wrapper { background: var(--bg-app) !important; border: 1px solid var(--border) !important; border-radius: 0 !important; clip-path: polygon(8px 0, 100% 0, 100% calc(100% - 8px), calc(100% - 8px) 100%, 0 100%, 0 8px); }
                .path-input-clean { color: var(--text-main) !important; font-family: 'Courier New', monospace; }
                
                /* 定制赛博单选框 */
                .cyber-radio input[type="radio"] { display: none; }
                .cyber-radio { display: flex; align-items: center; gap: 8px; cursor: pointer; color: var(--text-sec); font-family: 'Microsoft YaHei', sans-serif; transition: 0.3s; }
                .radio-mark { width: 12px; height: 12px; border: 1px solid var(--border); display: inline-block; position: relative; clip-path: polygon(3px 0, 100% 0, 100% calc(100% - 3px), calc(100% - 3px) 100%, 0 100%, 0 3px); transition: 0.3s; }
                .cyber-radio input[type="radio"]:checked + .radio-mark { border-color: var(--accent, #00C6FF); background: var(--bg-hover, rgba(0,198,255,0.2)); }
                .cyber-radio input[type="radio"]:checked + .radio-mark::after { content: ''; position: absolute; top: 2px; left: 2px; width: 6px; height: 6px; background: var(--accent, #00C6FF); clip-path: polygon(2px 0, 100% 0, 100% calc(100% - 2px), calc(100% - 2px) 100%, 0 100%, 0 2px); }
                .cyber-radio input[type="radio"]:checked ~ span { color: var(--accent, #00C6FF); font-weight: bold; }
            /* 🚨 V10 A.E.G.I.S 战术拦截舱 CSS */
                .v10-tactical-panel {
                    background: rgba(12, 16, 24, 0.95) !important;
                    backdrop-filter: blur(25px); -webkit-backdrop-filter: blur(25px);
                    border: none !important; border-radius: 0 !important;
                    border-left: 3px solid #FF3B30 !important;
                    box-shadow: 10px 20px 50px rgba(0,0,0,0.8), inset 0 0 20px rgba(255,59,48,0.1) !important;
                    font-family: 'Courier New', Consolas, monospace !important;
                    /* 核心灵魂：左上与右下机甲战术切角 */
                    clip-path: polygon(15px 0, 100% 0, 100% calc(100% - 15px), calc(100% - 15px) 100%, 0 100%, 0 15px) !important;
                }
                
                .v10-tactical-btn-outline {
                    background: rgba(255,59,48,0.05) !important; color: #FF3B30 !important;
                    border: 1px solid rgba(255,59,48,0.5) !important; border-radius: 0 !important;
                    padding: 8px 18px !important; font-size: 12px !important; font-weight: 900 !important;
                    text-transform: uppercase !important; letter-spacing: 1px !important; cursor: pointer; transition: 0.3s;
                    /* 按钮专属：左上与右下微型切角 */
                    clip-path: polygon(8px 0, 100% 0, 100% calc(100% - 8px), calc(100% - 8px) 100%, 0 100%, 0 8px) !important;
                }
                .v10-tactical-btn-outline:hover { background: rgba(255,59,48,0.2) !important; color: #fff !important; }

                .v10-tactical-btn-solid {
                    background: #FF3B30 !important; color: #fff !important;
                    border: none !important; border-radius: 0 !important;
                    padding: 8px 18px !important; font-size: 12px !important; font-weight: 900 !important;
                    text-transform: uppercase !important; letter-spacing: 1px !important; cursor: pointer; transition: 0.3s;
                    /* 按钮专属：左上与右下微型切角 */
                    clip-path: polygon(8px 0, 100% 0, 100% calc(100% - 8px), calc(100% - 8px) 100%, 0 100%, 0 8px) !important;
                    box-shadow: 0 0 15px rgba(255,59,48,0.4) !important;
                }
                .v10-tactical-btn-solid:hover { filter: brightness(1.2); box-shadow: 0 0 25px rgba(255,59,48,0.6) !important; transform: scale(1.02); }
            `;
            document.head.appendChild(style);
        }

        modal.innerHTML = `
            <div class="export-pro-modal">
                <div class="export-left-panel">
                    <div style="font-size: 14px; font-weight: 900; color: var(--accent, #00C6FF); margin-bottom: 5px; text-align: center; text-transform: uppercase; letter-spacing: 1px;">> 卷宗元数据</div>
                    <div class="cover-upload-zone" id="btn-upload-cover">
                        <img id="cover-preview-img" class="cover-preview" src="" alt="封面">
                        <div class="cover-placeholder" id="cover-placeholder-text">
                            <div style="font-size: 24px; margin-bottom: 5px; opacity: 0.8;">[IMG]</div>
                            装载数据封面<br><span style="font-size: 10px; opacity: 0.5;">(3:4 比例极佳)</span>
                        </div>
                        <input type="file" id="cover-file-input" accept="image/png, image/jpeg, image/jpg" style="display:none;">
                    </div>
                    <input type="text" id="export-author" class="meta-input" placeholder="造物主代号 (可选)">
                    <textarea id="export-desc" class="meta-input" placeholder="宇宙纪元序言 / 简介 (注入 EPUB 底层)"></textarea>
                </div>

                <div class="export-right-panel">
                    <div style="display:flex !important; flex-direction:row !important; align-items:center !important; padding:0 !important; border:none !important; margin-bottom:10px !important; width:100% !important;">
                        <span style="font-size: 18px; font-weight: 900; color: var(--accent, #00C6FF); text-transform: uppercase; letter-spacing: 2px;">> 终端数据解包矩阵</span>
                        <span id="btn-close-export-x">×</span>
                    </div>
                    
                    <div class="macos-input-group" style="margin-bottom: 15px;">
                        <span class="macos-label" style="color: var(--text-sec); font-family: 'Courier New', monospace; font-size: 12px; font-weight: 900; text-transform: uppercase; letter-spacing: 1px;">> File Name (数据簇命名)</span>
                        <input type="text" id="export-filename" class="meta-input" placeholder="请输入核心命名...">
                    </div>

                    <div class="macos-input-group" style="margin-bottom: 15px;">
                        <span class="macos-label" style="color: var(--text-sec); font-family: 'Courier New', monospace; font-size: 12px; font-weight: 900; text-transform: uppercase; letter-spacing: 1px;">> Scope (解包协议范围)</span>
                        <div class="scope-box" style="display:flex; gap:25px; padding: 12px 15px;">
                            <label class="cyber-radio">
                                <input type="radio" name="export-scope" value="current" checked> 
                                <div class="radio-mark"></div>
                                <span>当前独立切片 (单章)</span>
                            </label>
                            <label class="cyber-radio">
                                <input type="radio" name="export-scope" value="all"> 
                                <div class="radio-mark"></div>
                                <span>全域数据缝合 (带目录)</span>
                            </label>
                        </div>
                    </div>

                    <div class="macos-input-group" style="margin-bottom: 15px;">
                        <span class="macos-label" style="color: var(--text-sec); font-family: 'Courier New', monospace; font-size: 12px; font-weight: 900; text-transform: uppercase; letter-spacing: 1px;">> Target Platform (分发阵地)</span>
                        <div class="format-grid" id="platform-grid">
                            <div class="format-card platform-card active" data-value="general">
                                <div class="fmt-ico" style="color: #888;">🌐</div><span class="fmt-name">通用排版</span>
                            </div>
                            <div class="format-card platform-card" data-value="tomato">
                                <div class="fmt-tag">极碎分段</div>
                                <div class="fmt-ico" style="color: #FF3B30;">🍅</div><span class="fmt-name">番茄小说</span>
                            </div>
                            <div class="format-card platform-card" data-value="qidian">
                                <div class="fmt-ico" style="color: #2B579A;">🦅</div><span class="fmt-name">起点沉浸</span>
                            </div>
                            <div class="format-card platform-card" data-value="qimao">
                                <div class="fmt-tag">矛盾前置</div>
                                <div class="fmt-ico" style="color: #FF9500;">🐱</div><span class="fmt-name">新媒体/七猫</span>
                            </div>
                        </div>
                        <div style="margin-top: 8px; display: flex; align-items: center; padding-left: 5px;">
                            <label style="display:flex; align-items:center; gap:8px; cursor:pointer; font-size:11px; font-family:'Courier New', monospace;">
                                <input type="checkbox" id="export-ai-rewrite" style="accent-color: #00C6FF; width: 14px; height: 14px; cursor:pointer;">
                                <span style="color: var(--accent); font-weight: bold;">[高维指令] 启用大模型进行全域文风降维洗稿 (极耗时)</span>
                            </label>
                        </div>
                    </div>

                    <div class="macos-input-group" style="margin-bottom: 15px;">
                        <span class="macos-label" style="color: var(--text-sec); font-family: 'Courier New', monospace; font-size: 12px; font-weight: 900; text-transform: uppercase; letter-spacing: 1px;">> Format (工业压缩格式)</span>
                        <div class="format-grid">
                            <div class="format-card active" data-value="docx">
                                <div class="fmt-ico" style="color: #2B579A;">W</div><span class="fmt-name">DOCX</span>
                            </div>
                            <div class="format-card" data-value="epub">
                                <div class="fmt-tag">推荐</div>
                                <div class="fmt-ico" style="color: #34C759;">E</div><span class="fmt-name">EPUB</span>
                            </div>
                            <div class="format-card" data-value="pdf">
                                <div class="fmt-ico" style="color: #FF3B30;">P</div><span class="fmt-name">PDF</span>
                            </div>
                            <div class="format-card" data-value="txt">
                                <div class="fmt-ico" style="color: #888;">T</div><span class="fmt-name">TXT</span>
                            </div>
                        </div>
                    </div>

                    <div class="macos-input-group" style="margin-bottom: 20px;">
                        <span class="macos-label" style="color: var(--text-sec); font-family: 'Courier New', monospace; font-size: 12px; font-weight: 900; text-transform: uppercase; letter-spacing: 1px;">> Destination (空间锚点定标)</span>
                        <div style="display:flex; gap:12px; height: 38px;">
                            <div class="path-display-wrapper" style="flex:1; padding-left:12px; display:flex; align-items:center;">
                                <span class="path-icon" style="opacity: 0.6;">📁</span>
                                <input type="text" id="export-path-display" class="path-input-clean" readonly placeholder="Desktop (默认输送至桌面)" style="border:none; background:transparent; outline:none; flex:1; padding: 0 10px; font-size: 12px;">
                            </div>
                            <button id="btn-select-path" class="action-btn-jelly aegis-star-hover">重定向目录</button>
                        </div>
                    </div>

                    <div style="margin-top: auto; display:flex; justify-content: flex-end; gap:15px; position: relative;">
                        <div id="compliance-panel" class="v10-tactical-panel" style="display:none; position:absolute; bottom:50px; right:0; width: 600px; max-height: 400px; z-index: 999; padding: 25px; overflow-y: auto;">
                            <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid rgba(255,59,48,0.3); padding-bottom: 10px; margin-bottom: 15px;">
                                <h3 style="color: #FF3B30; margin: 0; font-size: 16px; font-weight: 900; letter-spacing: 1px; text-transform: uppercase;">🚨 [A.E.G.I.S] 战术合规协议拦截</h3>
                                <span style="font-size: 10px; color: rgba(255,59,48,0.6); font-family: 'Courier New', monospace; font-weight: bold;">SYS.WARN.0X99</span>
                            </div>
                            <div id="compliance-content"></div>
                            <div style="text-align: right; margin-top: 20px; display: flex; justify-content: flex-end; gap: 10px;">
                                <button id="btn-ignore-compliance" class="v10-tactical-btn-outline">忽略风险 OVERRIDE</button>
                                <button id="btn-auto-rewrite" class="v10-tactical-btn-solid">AI 物理洗稿 REWRITE</button>
                            </div>
                        </div>                        
                        <button id="btn-cancel-export" class="action-btn-jelly aegis-star-hover">取消 ABORT</button>
                        <button id="btn-confirm-export" class="action-btn-jelly aegis-star-hover">执行全域解包 EXECUTE</button>
                    </div>
                </div>
            </div>
        `;
    }

    bindEvents() {
        const btnExport = document.getElementById('btn-export');
        if (btnExport) btnExport.onclick = () => this.openModal();

        const btnConfirm = document.getElementById('btn-confirm-export');
        if (btnConfirm) btnConfirm.onclick = () => this.executeExport();

        const btnCancel = document.getElementById('btn-cancel-export');
        if (btnCancel) btnCancel.onclick = () => this.closeModal();

        const btnCloseX = document.getElementById('btn-close-export-x');
        if (btnCloseX) btnCloseX.onclick = () => this.closeModal();

        const btnSelectPath = document.getElementById('btn-select-path');
        if (btnSelectPath) {
            btnSelectPath.onclick = async () => {
                const res = await ipcRenderer.invoke('select-folder-dialog');
                if (!res.canceled && res.filePaths.length > 0) {
                    this.config.path = res.filePaths[0];
                    const display = document.getElementById('export-path-display');
                    if(display) display.value = this.config.path;
                }
            };
        }

        const btnUploadCover = document.getElementById('btn-upload-cover');
        const coverInput = document.getElementById('cover-file-input');
        const coverPreview = document.getElementById('cover-preview-img');
        const coverPlaceholder = document.getElementById('cover-placeholder-text');

        if (btnUploadCover && coverInput) {
            btnUploadCover.onclick = () => coverInput.click();
            coverInput.onchange = (e) => {
                const file = e.target.files[0];
                if (file) {
                    const reader = new FileReader();
                    reader.onload = (event) => {
                        this.coverBase64 = event.target.result; 
                        if (coverPreview) {
                            coverPreview.src = this.coverBase64;
                            coverPreview.style.display = 'block';
                        }
                        if (coverPlaceholder) coverPlaceholder.style.display = 'none';
                    };
                    reader.readAsDataURL(file);
                }
            };
        }

        this.bindFormatSelectors();
        this.bindPlatformSelectors(); // [Feature/多平台分发] 挂载事件
        window.closeExportModal = () => this.closeModal(); 
    }

    bindPlatformSelectors() {
        const options = document.querySelectorAll('.platform-card');
        options.forEach(opt => {
            opt.onclick = () => {
                options.forEach(d => d.classList.remove('active'));
                opt.classList.add('active');
                this.config.platform = opt.getAttribute('data-value');
            };
        });
    }

    bindFormatSelectors() {
        const options = document.querySelectorAll('.format-card');
        options.forEach(opt => {
            opt.onclick = () => {
                options.forEach(d => d.classList.remove('active'));
                opt.classList.add('active');
                this.config.format = opt.getAttribute('data-value');
            };
        });
    }

    openModal() {
        const titleInput = document.getElementById('chapter-title');
        const filenameInput = document.getElementById('export-filename');
        if (filenameInput) {
            filenameInput.value = (titleInput && titleInput.value) ? titleInput.value : "未命名作品";
        }
        const modal = document.getElementById('export-modal');
        if (modal) modal.style.display = 'flex';
    }

    closeModal() {
        const modal = document.getElementById('export-modal');
        if (modal) modal.style.display = 'none';
    }

    // 🌟 [强化版] 附带工业级排版清洗与多平台降维粉碎处理器
    formatWordParagraphs(htmlContent, optIndent, optClean, platform = 'general') {
        let text = htmlContent.replace(/<br\s*\/?>/gi, '\n').replace(/<\/p>/gi, '\n').replace(/<[^>]+>/g, '');
        let paragraphsArr = text.split('\n').map(p => p.trim());
        
        // [Feature/物理排版粉碎机] 番茄/新媒体 强制切分规则
        if (platform === 'tomato' || platform === 'qimao') {
            let shattered = [];
            paragraphsArr.forEach(p => {
                if (p.length > 50) { // 超过50个字符的长段落强制粉碎
                    const matches = p.match(/[^。！？!?]+[。！？!?]+[”"]?/g);
                    if (matches) { matches.forEach(m => shattered.push(m.trim())); }
                    else { shattered.push(p); }
                } else {
                    if (p) shattered.push(p);
                }
            });
            paragraphsArr = shattered;
        }

        if (optClean) paragraphsArr = paragraphsArr.filter(p => p.length > 0);
        
        let resultHtml = "";
        paragraphsArr.forEach(p => {
            if (!p && !optClean) {
                resultHtml += `<p style="font-size: 16px; line-height: 1.8; margin-bottom: 1em;">&nbsp;</p>\n`;
            } else if (p) {
                let cleanP = p.replace(/^[ \u3000\t]+/, '');
                let displayP = optIndent ? '\u3000\u3000' + cleanP : cleanP;
                resultHtml += `<p style="font-size: 16px; line-height: 1.8; margin-bottom: 1em; text-align: justify; font-family: 'Microsoft YaHei', SimSun, serif;">${displayP}</p>\n`;
            }
        });
        return resultHtml;
    }

    formatTextParagraphs(htmlContent, optIndent, optClean, platform = 'general') {
        let text = htmlContent.replace(/<br\s*\/?>/gi, '\n').replace(/<\/p>/gi, '\n').replace(/<[^>]+>/g, '');
        let paragraphsArr = text.split('\n').map(p => p.trim());
        
        if (platform === 'tomato' || platform === 'qimao') {
            let shattered = [];
            paragraphsArr.forEach(p => {
                if (p.length > 50) {
                    const matches = p.match(/[^。！？!?]+[。！？!?]+[”"]?/g);
                    if (matches) { matches.forEach(m => shattered.push(m.trim())); }
                    else { shattered.push(p); }
                } else {
                    if (p) shattered.push(p);
                }
            });
            paragraphsArr = shattered;
        }

        if (optClean) paragraphsArr = paragraphsArr.filter(p => p.length > 0);
        if (optIndent) {
            paragraphsArr = paragraphsArr.map(p => {
                let cleanP = p.replace(/^[ \u3000\t]+/, '');
                return cleanP.length > 0 ? '\u3000\u3000' + cleanP : cleanP;
            });
        }
        return paragraphsArr;
    }

    scanSensitiveWords(text) {
        let foundIssues = [];
        SENSITIVE_DICTIONARY.forEach(category => {
            category.words.forEach(word => {
                if (text.includes(word)) foundIssues.push(word);
            });
        });
        return [...new Set(foundIssues)];
    }

    async executeExport() {
        const filenameInput = document.getElementById('export-filename');
        const filename = filenameInput ? (filenameInput.value.trim() || "未命名作品") : "未命名作品";
        
        const authorInput = document.getElementById('export-author');
        const descInput = document.getElementById('export-desc');
        const authorName = authorInput ? authorInput.value.trim() : "";
        const description = descInput ? descInput.value.trim() : "";
        
        const scopeRadio = document.querySelector('input[name="export-scope"]:checked');
        const scope = scopeRadio ? scopeRadio.value : 'current';
        
        // 🌟 读取排版强化与阵地分发法则
        const optIndent = document.getElementById('export-opt-indent') ? document.getElementById('export-opt-indent').checked : true;
        const optClean = document.getElementById('export-opt-clean') ? document.getElementById('export-opt-clean').checked : true;
        const targetPlatform = this.config.platform;
        const isAIRewrite = document.getElementById('export-ai-rewrite') ? document.getElementById('export-ai-rewrite').checked : false;

        let rawTextForCheck = "";     
        let txtContentForTxt = "";    
        let htmlContentForWord = "";  
        let pptData = []; 

        let tocHTML = '<div style="page-break-after: always;"><h1 style="text-align:center; font-size: 28px; margin-bottom: 2em; font-family: SimHei, sans-serif;">目 录</h1>\n<ul style="list-style:none; padding:0; line-height: 2.2; font-size: 18px; font-family: SimSun, serif;">';

        if (scope === 'current') {
            const editor = document.getElementById('editor');
            const titleInput = document.getElementById('chapter-title');
            const chTitle = titleInput ? (titleInput.value || "未命名章节") : "未命名章节";
            let chHtml = editor ? editor.innerHTML : "";
            let chText = editor ? editor.innerText : "";

            // [Feature/大模型洗稿阻断器] 等待下一轮 ai-service 的弹药装填
            if (isAIRewrite && targetPlatform !== 'general' && aiService.rewriteChapterForPlatform) {
                if(window.showIOSNotify) window.showIOSNotify(`⏳ 正在呼叫算力进行 [${targetPlatform}] 文风降维洗稿...`);
                try {
                    chText = await aiService.rewriteChapterForPlatform(chText, targetPlatform);
                    chHtml = chText.split('\n').map(p => `<p>${p}</p>`).join('');
                } catch(e) { console.error("洗稿失败", e); }
            }

            rawTextForCheck = chText;
            
            // 🌟 物理清洗 TXT 和 PPT 数据 (挂载阵地协议)
            const cleanTxtParagraphs = this.formatTextParagraphs(chHtml, optIndent, optClean, targetPlatform);
            txtContentForTxt = `=== ${chTitle} ===\n\n` + cleanTxtParagraphs.join('\n\n');
            pptData.push({ title: chTitle, content: cleanTxtParagraphs.join('\n') });
            
            // 🌟 物理清洗 Word/EPUB HTML 数据 (挂载阵地协议)
            htmlContentForWord = `<h1 id="chapter-0" style="text-align: center; font-size: 24px; font-weight: bold; margin-top: 1em; margin-bottom: 1.5em; font-family: 'Microsoft YaHei', SimHei, sans-serif;">${chTitle}</h1>\n${this.formatWordParagraphs(chHtml, optIndent, optClean, targetPlatform)}`;
            
            tocHTML += `<li><a href="#chapter-0" style="text-decoration:none; color:black;">${chTitle}</a></li>`;
        } else {
            const chapters = dataManager.chapters;
            if (chapters.length === 0) {
                alert("全书为空，无法打包！");
                return;
            }

            // 🌟 核心升级：将原生 forEach 重构为 for...of 异步阻塞流，为 AI 洗稿提供时空护甲
            for (let index = 0; index < chapters.length; index++) {
                const ch = chapters[index];
                const chTitle = ch.title || `第 ${index + 1} 章`;
                const tempDiv = document.createElement('div');
                tempDiv.innerHTML = ch.content;
                let chText = tempDiv.innerText;
                let chHtml = ch.content;

                // [Feature/大模型批量洗稿] 
                if (isAIRewrite && targetPlatform !== 'general' && aiService.rewriteChapterForPlatform) {
                    if(window.showIOSNotify) window.showIOSNotify(`⏳ 正在对第 ${index + 1} 章进行 [${targetPlatform}] 降维洗稿...`);
                    try {
                        chText = await aiService.rewriteChapterForPlatform(chText, targetPlatform);
                        chHtml = chText.split('\n').map(p => `<p>${p}</p>`).join('');
                    } catch(e) { console.error(`第 ${index + 1} 章洗稿失败`, e); }
                }

                rawTextForCheck += chText + "\n";
                
                // 🌟 物理清洗打包 TXT 和 PPT
                const cleanTxtParagraphs = this.formatTextParagraphs(chHtml, optIndent, optClean, targetPlatform);
                txtContentForTxt += `=== ${chTitle} ===\n\n` + cleanTxtParagraphs.join('\n\n') + `\n\n\n`;
                pptData.push({ title: chTitle, content: cleanTxtParagraphs.join('\n') });
                
                // 🌟 物理清洗打包 Word/EPUB
                const pageBreak = index < chapters.length - 1 ? '<br clear="all" style="page-break-before:always" />' : '';
                htmlContentForWord += `<h1 id="chapter-${index}" style="text-align: center; font-size: 24px; font-weight: bold; margin-top: 1em; margin-bottom: 1.5em; font-family: 'Microsoft YaHei', SimHei, sans-serif;">${chTitle}</h1>\n${this.formatWordParagraphs(chHtml, optIndent, optClean, targetPlatform)}\n${pageBreak}\n`;
                
                tocHTML += `<li><a href="#chapter-${index}" style="text-decoration:none; color:black; display:block; border-bottom: 1px dashed #ccc; margin-bottom: 5px;">${chTitle}</a></li>`;
            }
        }
        
        tocHTML += '</ul></div><br clear="all" style="page-break-before:always" />';

        const violations = this.scanSensitiveWords(rawTextForCheck);
        if (violations.length > 0) {
            // [Feature/量子级合规引擎 拦截动作]
            // 阻断原生导出流，唤醒合规面板
            const panel = document.getElementById('compliance-panel');
            const contentDiv = document.getElementById('compliance-content');
            const btnIgnore = document.getElementById('btn-ignore-compliance');
            const btnRewrite = document.getElementById('btn-auto-rewrite');
            
            if (panel && contentDiv) {
                panel.style.display = 'block';
                
                // 提取第一个敏感词及上下文进行演示 (这里以第一个违规词为例进行深度穿透)
                const targetWord = violations[0];
                const wordIndex = rawTextForCheck.indexOf(targetWord);
                const startIdx = Math.max(0, wordIndex - 100);
                const endIdx = Math.min(rawTextForCheck.length, wordIndex + targetWord.length + 100);
                const contextFragment = rawTextForCheck.substring(startIdx, endIdx);
                
                contentDiv.innerHTML = `
                    <p style="font-size: 13px; color: var(--text-main); margin-bottom: 15px;">全卷扫描共发现 <b style="color:#FF3B30;">${violations.length}</b> 处涉嫌违规风险。以下为首发阻断点：</p>
                    <div style="background: rgba(255,59,48,0.05); border-left: 3px solid #FF3B30; padding: 10px; font-size: 13px; color: var(--text-sec); font-family: 'Courier New', monospace; line-height: 1.6; max-height: 150px; overflow-y: auto;">
                        ...${contextFragment.replace(new RegExp(targetWord, 'g'), `<span style="background: #FF3B30; color: #fff; padding: 0 4px; border-radius: 2px; font-weight: bold;">${targetWord}</span>`)}...
                    </div>
                    <div id="compliance-ai-result" style="margin-top: 15px;"></div>
                `;

                // 绑定忽略并强行导出事件
                btnIgnore.onclick = () => {
                    panel.style.display = 'none';
                    this.executeExportFinal(filename, scope, tocHTML, htmlContentForWord, txtContentForTxt, pptData, authorName, description);
                };

                // 绑定呼叫 AI 算力洗稿事件
                btnRewrite.onclick = async () => {
                    btnRewrite.innerHTML = '⏳ 算力洗稿中...';
                    btnRewrite.disabled = true;
                    const resultDiv = document.getElementById('compliance-ai-result');
                    
                    try {
                        const suggestions = await aiService.rewriteSensitiveContext(contextFragment, targetWord);
                        
                        let html = '<p style="font-size: 12px; font-weight: bold; color: var(--accent); margin-bottom: 5px;">> AI 物理洗稿方案 (请返回编辑器手动替换)：</p><ul style="padding-left: 20px; font-size: 13px; color: var(--text-main); line-height: 1.5;">';
                        suggestions.forEach(sg => {
                            html += `<li>${sg}</li>`;
                        });
                        html += '</ul>';
                        resultDiv.innerHTML = html;
                        
                    } catch (e) {
                        resultDiv.innerHTML = '<span style="color:#FF3B30;">呼叫算力失败，请检查网络或配置。</span>';
                    } finally {
                        btnRewrite.innerHTML = '呼叫 AI 算力洗稿';
                        btnRewrite.disabled = false;
                    }
                };
            }
            return; // 物理阻断当前导出流
        }

        // 无风险，直接执行导出底层逻辑
        this.executeExportFinal(filename, scope, tocHTML, htmlContentForWord, txtContentForTxt, pptData, authorName, description);
    }

    // [Feature/导出底层剥离]
    // 将原有的导出执行逻辑封装为独立方法，供合规引擎放行时调用
    async executeExportFinal(filename, scope, tocHTML, htmlContentForWord, txtContentForTxt, pptData, authorName, description) {
        if(window.showIOSNotify) window.showIOSNotify(`📦 正在构建 ${this.config.format.toUpperCase()} 出版文件...`);
        // 🚨 物理防呆：按钮置灰防连点，禁止在此刻过早关闭模态框！
        const btnConfirm = document.getElementById('btn-confirm-export');
        if (btnConfirm) { btnConfirm.disabled = true; btnConfirm.innerText = "⏳ 正在压制数据..."; }
        
        let finalHtml = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${filename}</title></head><body>`;
        if (scope === 'all') finalHtml += tocHTML;
        finalHtml += htmlContentForWord + `</body></html>`;

        txtContentForTxt = txtContentForTxt.replace(/\n\s*\n\s*\n+/g, '\n\n');

        let contentToSend = "";
        let bufferToSend = null; // 用于装载纯净二进制

        // 🌟 核心分流：针对 DOCX，彻底使用现代 OpenXML 引擎重新压制
        if (this.config.format === 'docx') {
            const docSections = [];
            const optIndent = document.getElementById('export-opt-indent') ? document.getElementById('export-opt-indent').checked : true;
            
            // 将纯净的 TXT 数组按章节重新切分并塞入 Word 结构中
            const chaptersText = txtContentForTxt.split(/===\s*(.*?)\s*===/g).slice(1);
            
            for (let i = 0; i < chaptersText.length; i += 2) {
                const chTitle = chaptersText[i];
                const chContent = chaptersText[i+1];
                const paragraphs = chContent.split('\n').map(p => p.trim()).filter(p => p.length > 0);
                
                const docParagraphs = [
                    new Paragraph({
                        text: chTitle,
                        heading: HeadingLevel.HEADING_1,
                        alignment: AlignmentType.CENTER,
                        spacing: { before: 400, after: 400 },
                    })
                ];
                
                paragraphs.forEach(pText => {
                    // 去除可能遗留的全角空格，交给 docx 自身的 indent 属性处理
                    const cleanP = pText.replace(/^[ \u3000\t]+/, '');
                    docParagraphs.push(new Paragraph({
                        children: [new TextRun({ text: cleanP, size: 24 /* 12pt */ })],
                        indent: optIndent ? { firstLine: 480 /* 约两字符缩进 */ } : undefined,
                        spacing: { line: 360 /* 1.5倍行距 */, before: 120 },
                        alignment: AlignmentType.JUSTIFIED
                    }));
                });
                
                docSections.push({
                    properties: { type: i === 0 ? "continuous" : "nextPage" }, // 除第一章外，后续章节强制换页
                    children: docParagraphs
                });
            }

            try {
                const doc = new Document({
                    creator: authorName || "A.E.G.I.S Writer",
                    title: filename,
                    description: description,
                    sections: docSections
                });
                // 压缩为标准 Buffer
                bufferToSend = await Packer.toBuffer(doc);
            } catch(e) {
                console.error("OpenXML 压制失败，降级回退", e);
                contentToSend = finalHtml; // 失败则回退至旧版 HTML 渲染
            }
        } else if (['epub', 'pdf'].includes(this.config.format)) {
            contentToSend = finalHtml;
        } else if (this.config.format === 'ppt') {
            contentToSend = JSON.stringify(pptData);
        } else {
            contentToSend = txtContentForTxt;
        }
        
        const exportPayload = {
            filename: filename,
            path: this.config.path,
            format: this.config.format,
            content: contentToSend,
            buffer: bufferToSend, // 传输二进制流给主进程
            metadata: {
                title: filename,
                author: authorName,
                description: description,
                coverBase64: this.coverBase64
            }
        };

        try {
            // 等待主进程真实落盘完毕
            const success = await ipcRenderer.invoke('save-export-file', exportPayload);

            if (success) {
                if(window.showIOSNotify) window.showIOSNotify(`✅ ${this.config.format.toUpperCase()} 极速出版成功！`);
            } else {
                if(window.showIOSNotify) window.showIOSNotify("❌ 导出操作取消或失败");
            }
        } catch (e) {
            console.error("Export Failed:", e);
            alert("导出引擎出错: " + e.message + "\n(请确保主进程已更新依赖)");
        } finally {
            // 🌟 核心修复：无论成功、失败还是取消，都在落盘结束后再关闭模态框恢复按钮
            if (btnConfirm) { btnConfirm.disabled = false; btnConfirm.innerText = "执行全域解包 EXECUTE"; }
            this.closeModal();
        }
    }
}

module.exports = new ExportManager();