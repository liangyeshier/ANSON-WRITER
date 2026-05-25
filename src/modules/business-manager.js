// src/modules/business-manager.js
// [Phase 60 New] 执行部 - 具体业务逻辑实现模块
// 职责：处理文件导入/上传、章节增删改、角色提取、保存操作。

const fs = require('fs');
const dataManager = require('./data-manager');
const roleSys = require('./role-sys');
const roleUI = require('./role-ui');
const aiService = require('./ai-service');
const sourceSys = require('./source-sys');
const uiManager = require('./ui-manager');
const editorKit = require('./editor-kit');
const chapterSys = require('./chapter-sys');
const { shell } = require('electron');
const path = require('path');

let mammoth; try { mammoth = require('mammoth'); } catch(e) {}

class BusinessManager {
    constructor() {
        // 用于刷新视图的回调函数
        this.refreshCallback = null; 
    }

    // --- [DELETE START：从该行起始选中] ---
    init(refreshViewFn) {
        this.refreshCallback = refreshViewFn;
        this.bindEvents();
        console.log("BusinessManager: 执行部已就绪");
    }
// --- [DELETE END：选中结束] ---

// 👇 替换为安全挂载版本 (New Code)：
    init(refreshViewFn) {
        this.refreshCallback = refreshViewFn;
        this.bindEvents();
        
        // 🌟 核心修复：在此处(DOM完全就绪后)安全挂载 Doubao 读条舱！
        setTimeout(() => {
            try { require('./doubao-think-ui').init(); } catch(e) { console.error("Doubao UI Init Error:", e); }
        }, 500);

        console.log("BusinessManager: 执行部已就绪");
    }

    // 绑定具体的业务按钮
    bindEvents() {
        // 1. 导入文档
        const btnImp = document.getElementById('btn-import-doc');
        const inpImp = document.getElementById('import-file-input');
        if(btnImp && inpImp) {
            // 🌟 修复：点击按钮前强制清空 input，打破浏览器的值驻留机制！
            btnImp.onclick = (e) => {
                e.preventDefault();
                inpImp.value = ''; 
                inpImp.click();
            };
            inpImp.onchange = (e) => this.handleFileImport(e);
        }

        // 2. 上传大纲
        const uploadZone = document.getElementById('upload-lore-zone');
        const loreInput = document.getElementById('lore-file-input');
        if (uploadZone && loreInput) {
            uploadZone.onclick = () => loreInput.click();
            loreInput.onchange = (e) => this.handleLoreUpload(e);
        }

        // 3. 章节操作 (新建/删除/恢复)
        const btnAdd = document.getElementById('btn-add-chapter');
        if (btnAdd) btnAdd.onclick = () => {
            dataManager.switchChapter(dataManager.addChapter());
            this.refreshCallback();
            if(window.showIOSNotify) window.showIOSNotify("新章节已创建");
        };

        // === [AI-Beacon: Death_Protocol_Fix] ===
// [Feature]: 修复删除本章失效的异步 Bug
// [Context]: 解决 ansonConfirm 弹窗返回后上下文丢失或视图不刷新的问题。
// ===========================================
        const btnDel = document.getElementById('btn-delete-chapter');
        if (btnDel) {
            // 确保按钮不会被重复点击
            btnDel.onclick = async (e) => { 
                e.preventDefault();
                e.stopPropagation();
                
                // 实时获取最新状态，防止异步滞后
                const ch = dataManager.chapters.find(c => c.id === dataManager.currentChapterId);
                if (!ch) return;
                
                // 组装带有高亮蓝字的高定提示语
                const msg = `⚠️ 确定要将 <span style="color:#FF3B30; text-shadow:0 0 8px rgba(255,59,48,0.5);">【${ch.title}】</span> 移入回收站吗？`;
                
                // 呼叫全新的全息果冻确认舱
                const confirmed = await window.ansonConfirm(msg);
                if (confirmed) {
                    // 执行底层抹杀
                    const success = dataManager.deleteChapter(ch.id);
                    if (success) { 
                        // 强制触发全局视图刷新（重新渲染左侧列表，重置右侧内容）
                        if (typeof this.refreshCallback === 'function') {
                            this.refreshCallback(); 
                        }
                        if(window.showIOSNotify) window.showIOSNotify("🗑️ 章节已移入回收站"); 
                    } else { 
                        alert("规则保护：全息宇宙中至少需保留一个章节锚点。"); 
                    }
                }
            };
        }

        const btnRec = document.getElementById('btn-recover-chapter');
        if (btnRec) btnRec.onclick = () => this.handleRecover();

        // 4. AI 功能 (角色提取/清空源泉)
        const btnReadRole = document.getElementById('btn-read-role');
        if (btnReadRole) btnReadRole.onclick = () => this.handleAiScanRole();

        const btnClearSource = document.getElementById('btn-clear-source');
        if (btnClearSource) btnClearSource.onclick = () => {
            sourceSys.clearAll();
            if(window.showIOSNotify) window.showIOSNotify("源泉已清空");
        };

        // 5. 监听保存触发 (来自 WindowControl 的快捷键或输入)
        document.addEventListener('trigger-save-now', () => this.triggerSave());
        const editor = document.getElementById('editor');
        const titleInput = document.getElementById('chapter-title');
        if(editor) editor.addEventListener('input', () => this.triggerSave());
        if(titleInput) titleInput.addEventListener('input', () => this.triggerSave());
    }

    // --- 具体逻辑实现 ---

    triggerSave() {
        const editor = document.getElementById('editor');
        const titleInput = document.getElementById('chapter-title');
        if(editor && titleInput && dataManager.saveCurrentChapter(titleInput.value, editor.innerHTML)) {
            uiManager.updateSaveStatus("已保存 " + new Date().toLocaleTimeString());
        }
        editorKit.updateMetrics();
    }

    async handleFileImport(e) {
        const file = e.target.files[0]; if(!file) return; 
        if(window.showIOSNotify) window.showIOSNotify("📄 读取文件...");
        try {
            let content = "";
            if(file.name.endsWith('.docx') && mammoth) { 
                const res = await mammoth.convertToHtml({ buffer: fs.readFileSync(file.path) }); 
                content = res.value; 
            } else { 
                content = fs.readFileSync(file.path, 'utf8').split('\n').map(l => "<p>" + l + "</p>").join(''); 
            }
            const editor = document.getElementById('editor');
            const titleInput = document.getElementById('chapter-title');
            if (editor) editor.innerHTML = content; 
            if (titleInput) titleInput.value = file.name.replace(/\.[^/.]+$/, "");
            if(window.showIOSNotify) window.showIOSNotify("导入成功"); 
            this.triggerSave(); 
            this.refreshCallback(); 
        } catch(err) { alert("导入失败: " + err.message); } 
        e.target.value = '';
    }

    async handleLoreUpload(e) {
        const files = e.target.files; if(files.length === 0) return;
        if(window.showIOSNotify) window.showIOSNotify("📄 正在读取设定...");
        let combinedText = "";
        for (let i = 0; i < files.length; i++) {
            const file = files[i];
            try {
                if (file.name.endsWith('.docx') && mammoth) {
                    const buffer = fs.readFileSync(file.path);
                    const res = await mammoth.extractRawText({ buffer: buffer });
                    combinedText += "\n【" + file.name + "】\n" + res.value + "\n";
                } else {
                    combinedText += "\n【" + file.name + "】\n" + fs.readFileSync(file.path, 'utf8') + "\n";
                }
            } catch(err) { console.error(err); }
        }
        if (combinedText) {
            dataManager.saveLore(combinedText);
            if(window.showIOSNotify) window.showIOSNotify("设定加载成功");
            const loreModal = document.getElementById('lore-modal');
            setTimeout(() => { if(loreModal) loreModal.style.display = 'none'; }, 1000);
        }
        e.target.value = ''; 
    }

    async handleAiScanRole() {
        const editor = document.getElementById('editor');
        const editorText = editor ? editor.innerText : "";
        if(window.showIOSNotify) window.showIOSNotify("🕵️ 正在分析角色...");
        try {
            const existingRolesLite = dataManager.roles.map(r => ({ id: r.id, name: r.name, tag: r.tag }));
            const updates = await aiService.extractRoleData(editorText, JSON.stringify(existingRolesLite));
            if (updates && updates.length > 0) {
                updates.forEach(up => {
                    if(!dataManager.roles.find(r => r.name === up.name)) {
                        dataManager.addRole({ id: Date.now() + Math.random(), name: up.name, level: "路人/炮灰", tag: "[]" });
                    }
                });
                if(window.showIOSNotify) window.showIOSNotify("发现 " + updates.length + " 个新角色");
                roleSys.render(dataManager.roles, (role) => roleUI.openModal(role));
            } else { 
                if(window.showIOSNotify) window.showIOSNotify("未发现新角色"); 
            }
        } catch (e) { alert(e.message); }
    }

    /* === [AI-Beacon: Restore_Logic_Rewrite] === */
/* [Feature]: 异步接入高定恢复舱逻辑 */
/* =========================================== */
    handleRecover() {
        uiManager.renderTrashList(dataManager.getTrashList(), async (id) => {
            // 获取章节标题用于显示
            const trashList = dataManager.getTrashList();
            const target = trashList.find(t => t.id === id);
            const title = target ? target.title : "未知章节";

            const msg = `🛡️ 确定要将章节 <span style="color:#34C759; font-weight:bold; text-shadow:0 0 8px rgba(52,199,89,0.5);">【${title}】</span> 从回收站召回并恢复至宇宙锚点吗？`;

            // 调用刚刚注入 index.html 的翡翠绿恢复舱
            if (await window.ansonRestoreConfirm(msg)) {
                dataManager.recoverChapter(id);
                const trashModal = document.getElementById('trash-modal');
                if(trashModal) trashModal.style.display = 'none';
                this.refreshCallback(); 
                if(window.showIOSNotify) window.showIOSNotify("✅ 章节已成功从虚无中召回");
            }
        });
        const trashModal = document.getElementById('trash-modal');
        if(trashModal) trashModal.style.display = 'flex';
        // 关闭按钮绑定在 WindowControl 里，这里只负责显示内容
        const btnClose = document.getElementById('btn-close-trash');
        if(btnClose) btnClose.onclick = () => trashModal.style.display = 'none';
    }

    // [Feature/高精度弹窗反馈] [Context/摘要生成] [AI-Beacon/Summary-Progress-Pod]
    // 章节摘要生成 (供给 chapterSys 调用) - 附带高精度阻尼进度条与浮动弹窗
    async handleChapterSummary(id) {
        if (this.isGeneratingSummary) return; // 物理防抖：防止并发狂点导致内存泄漏
        
        const chapter = dataManager.chapters.find(c => c.id === id);
        if (!chapter) return;
        
        this.isGeneratingSummary = true;

        // 🌟 1. 定位触发源 (左侧章节卡片)，准备将弹窗精准挂载到它旁边
        const chapterItem = document.querySelector(`.sys-list-item[data-id="${id}"]`);
        
        // 🌟 2. 注入高定悬浮进度舱 CSS
        if (!document.getElementById('summary-pod-css')) {
            const style = document.createElement('style');
            style.id = 'summary-pod-css';
            style.innerHTML = `
                #summary-progress-pod {
                    position: fixed;
                    background: rgba(15, 18, 25, 0.95);
                    backdrop-filter: blur(25px); -webkit-backdrop-filter: blur(25px);
                    border: 1px solid rgba(0, 198, 255, 0.3);
                    border-left: 4px solid #00C6FF;
                    border-radius: 12px;
                    padding: 16px 20px;
                    width: 260px;
                    box-shadow: 0 10px 30px rgba(0,0,0,0.8), inset 0 1px 1px rgba(255,255,255,0.1);
                    z-index: 999999;
                    display: flex;
                    flex-direction: column;
                    gap: 12px;
                    transform: translateY(10px);
                    opacity: 0;
                    transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1);
                    pointer-events: none;
                }
                #summary-progress-pod.show { transform: translateY(0); opacity: 1; }
                .spp-title {
                    color: #00C6FF; font-size: 13px; font-weight: bold;
                    display: flex; align-items: center; gap: 8px; letter-spacing: 0.5px;
                }
                .spp-spinner {
                    width: 14px; height: 14px;
                    border: 2px solid rgba(0, 198, 255, 0.2); border-top-color: #00C6FF;
                    border-radius: 50%; animation: spp-spin 0.8s linear infinite;
                }
                @keyframes spp-spin { to { transform: rotate(360deg); } }
                .spp-bar-bg {
                    width: 100%; height: 4px; background: rgba(255,255,255,0.1);
                    border-radius: 2px; overflow: hidden;
                }
                .spp-bar-fill {
                    height: 100%; width: 0%;
                    background: linear-gradient(90deg, #00C6FF, #AF52DE);
                    box-shadow: 0 0 10px rgba(0, 198, 255, 0.6);
                    transition: width 0.1s linear;
                }
                .spp-percent {
                    color: #AF52DE; font-size: 16px; font-weight: 900;
                    font-family: var(--font-ui, monospace); text-align: right;
                }
                /* 置灰按钮防重入 */
                .btn-spark.disabled { opacity: 0.3 !important; pointer-events: none !important; filter: grayscale(100%); }
            `;
            document.head.appendChild(style);
        }

        // 🌟 3. 构建 DOM 骨架
        let progressPod = document.getElementById('summary-progress-pod');
        if (!progressPod) {
            progressPod = document.createElement('div');
            progressPod.id = 'summary-progress-pod';
            progressPod.innerHTML = `
                <div class="spp-title"><div class="spp-spinner"></div><span id="spp-text">正在生成章节摘要...</span></div>
                <div class="spp-bar-bg"><div class="spp-bar-fill" id="spp-fill"></div></div>
                <div class="spp-percent" id="spp-pct">0.00%</div>
            `;
            document.body.appendChild(progressPod);
        }

        // 🌟 4. 动态坐标挂载 (完全对齐用户点击焦点的右侧)
        if (chapterItem) {
            const rect = chapterItem.getBoundingClientRect();
            let left = rect.right + 15; // 悬浮在章节栏右侧 15px 处
            let top = rect.top;
            if (top + 120 > window.innerHeight) top = window.innerHeight - 120; // 防止弹窗超出屏幕底部
            progressPod.style.left = left + 'px';
            progressPod.style.top = top + 'px';
            progressPod.style.transform = 'none'; 
            
            const btn = chapterItem.querySelector('.btn-spark');
            if (btn) btn.classList.add('disabled');
        } else {
            // 兜底：如果找不到元素，则屏幕居中
            progressPod.style.left = '50%';
            progressPod.style.top = '50%';
            progressPod.style.transform = 'translate(-50%, -50%)';
        }

        // 显示舱体
        progressPod.classList.add('show');
        
        const fillEl = document.getElementById('spp-fill');
        const pctEl = document.getElementById('spp-pct');
        const textEl = document.getElementById('spp-text');
        const spinner = progressPod.querySelector('.spp-spinner');

        // 复位初始化状态
        let progress = 0;
        fillEl.style.width = '0%';
        pctEl.innerText = '0.00%';
        pctEl.style.color = '#AF52DE';
        fillEl.style.background = 'linear-gradient(90deg, #00C6FF, #AF52DE)';
        progressPod.style.borderColor = 'rgba(0, 198, 255, 0.3)';
        progressPod.style.borderLeftColor = '#00C6FF';
        textEl.innerText = '正在生成章节摘要...';
        textEl.style.color = '#00C6FF';
        spinner.style.display = 'block';

        // 🌟 5. 启动高精度阻尼进度条 (极客感核心)
        const timer = setInterval(() => {
            let inc = (99.85 - progress) * 0.035 + Math.random() * 0.6;
            progress += inc;
            if(progress >= 99.85) progress = 99.85;
            fillEl.style.width = progress + '%';
            pctEl.innerText = progress.toFixed(2) + '%';
        }, 120);

        // 🌟 6. 执行真实的 AI 呼叫
        try {
            // [Feature/前情提要供给] [Context/摘要生成] [AI-Beacon/Prev-Summary-Injector]
            // 🌟 6.1 智能抓取上一章的摘要（如果存在），作为上下文喂给 AI
            let prevSummaryText = "";
            const currentIndex = dataManager.chapters.findIndex(c => c.id === id);
            if (currentIndex > 0) {
                const prevChapter = dataManager.chapters[currentIndex - 1];
                if (dataManager.chapterSummaries && dataManager.chapterSummaries[prevChapter.id]) {
                    prevSummaryText = dataManager.chapterSummaries[prevChapter.id];
                }
            }
            
            // 🌟 6.2 呼叫升级版的结构化摘要引擎
            const cleanContent = chapter.content.replace(/<[^>]+>/g, '');
            const summary = await aiService.summarizeChapter(cleanContent, prevSummaryText);
            
            // 生成成功，绿芒洗礼
            clearInterval(timer);
            fillEl.style.width = '100%';
            pctEl.innerText = '100.00%';
            pctEl.style.color = '#34C759'; 
            fillEl.style.background = '#34C759';
            progressPod.style.borderColor = 'rgba(52, 199, 89, 0.3)';
            progressPod.style.borderLeftColor = '#34C759';
            textEl.innerText = '摘要提炼完毕';
            textEl.style.color = '#34C759';
            spinner.style.display = 'none';
            
            dataManager.saveSummary(id, summary);
            
            // 延时1秒关闭，让用户尽情欣赏 100% 状态
            setTimeout(() => {
                progressPod.classList.remove('show');
                this.isGeneratingSummary = false;
                this.refreshCallback(); // 会自动重绘章节列表，解除 disabled 状态并挂上“已提炼”徽章
                if(window.showIOSNotify) window.showIOSNotify("✅ 章节摘要提炼成功");
            }, 1000);

        } catch(e) { 
            // 失败：猩红警告洗礼
            clearInterval(timer);
            fillEl.style.background = '#FF3B30';
            pctEl.style.color = '#FF3B30';
            textEl.innerText = '生成中断';
            textEl.style.color = '#FF3B30';
            progressPod.style.borderLeftColor = '#FF3B30';
            spinner.style.display = 'none';

            setTimeout(() => {
                progressPod.classList.remove('show');
                this.isGeneratingSummary = false;
                if (chapterItem) {
                    const btn = chapterItem.querySelector('.btn-spark');
                    if (btn) btn.classList.remove('disabled');
                }
                alert("摘要生成失败: " + e.message); 
            }, 1500);
        }
    }
    
    // [Feature/高维摘要阅读舱] [Context/动态渲染引擎] [AI-Beacon/Summary-Reader-Pod]
    showSummaryModal(chapterTitle, summaryText) {
        let modal = document.getElementById('summary-reader-modal');
        if (!modal) {
            modal = document.createElement('div');
            modal.id = 'summary-reader-modal';
            Object.assign(modal.style, {
                position: 'fixed', top: '0', left: '0', width: '100vw', height: '100vh',
                background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(15px)', zIndex: '9999999',
                display: 'none', alignItems: 'center', justifyContent: 'center', opacity: '0',
                transition: 'opacity 0.3s'
            });
            document.body.appendChild(modal);

            // 注入动态阅读舱的 CSS
            const style = document.createElement('style');
            style.innerHTML = `
                /* 🌟 升级：1200x650 工业级巨幕阅读舱 */
                .srm-card { width: 1200px; height: 650px; max-width: 95vw; max-height: 90vh; background: #0A0C10; border: 1px solid rgba(0,198,255,0.3); border-top: 4px solid #00C6FF; border-radius: 12px; display: flex; flex-direction: column; box-shadow: 0 30px 60px rgba(0,0,0,0.9), inset 0 1px 1px rgba(255,255,255,0.1); transform: scale(0.95); transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1); }
                #summary-reader-modal.show .srm-card { transform: scale(1); }
                .srm-header { padding: 20px 25px; border-bottom: 1px solid rgba(255,255,255,0.08); display: flex; justify-content: space-between; align-items: center; background: linear-gradient(90deg, rgba(0,198,255,0.05), transparent); flex-shrink: 0; }
                .srm-title { color: #00C6FF; font-size: 16px; font-weight: 900; letter-spacing: 1px; display: flex; align-items: center; gap: 10px; }
                .srm-close { background: transparent; border: none; color: #888; font-size: 24px; cursor: pointer; transition: 0.2s; }
                .srm-close:hover { color: #FF3B30; }
                .srm-body { padding: 25px; overflow-y: auto; color: rgba(255,255,255,0.85); font-size: 14px; line-height: 1.8; display: flex; flex-direction: column; gap: 20px; }
                
                /* 结构化渲染法则 */
                .srm-block { background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.05); border-radius: 8px; padding: 15px; }
                .srm-block-title { display: inline-block; padding: 4px 10px; border-radius: 4px; font-size: 12px; font-weight: bold; margin-bottom: 10px; color: #00C6FF; border: 1px solid currentColor; }
                .srm-block-content { font-family: var(--font-editor); font-size: 15px; }
                .srm-empty { font-style: italic; color: #888; }
            `;
            document.head.appendChild(style);

            // 绑定全局 ESC 关闭
            document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape' && modal.style.display === 'flex') {
                    modal.style.opacity = '0';
                    modal.classList.remove('show');
                    setTimeout(() => modal.style.display = 'none', 300);
                }
            });
        }

        // 解析智能结构：将 [模块名]xxxx 转化为极客卡片
        // 兼容普通文本（如果没有方括号，就直接分段显示）
        let parsedHTML = '';
        if (summaryText.includes('[') && summaryText.includes(']')) {
            // 利用正则拆分出所有的 [模块名] 和 对应的内容
            const regex = /\[(.*?)\]([\s\S]*?)(?=\[|$)/g;
            let match;
            while ((match = regex.exec(summaryText)) !== null) {
                const blockTitle = match[1].trim();
                const blockContent = match[2].trim();
                let colorClass = '';
                
                // 🌟 色彩映射全面升级，精准狙击您的资深主编蓝图维度
                if (blockTitle.includes('分类')) colorClass = 'background: rgba(0,198,255,0.1); color: #00C6FF;';
                else if (blockTitle.includes('概述')) colorClass = 'background: rgba(52,199,89,0.1); color: #34C759;';
                else if (blockTitle.includes('铺设') || blockTitle.includes('分段')) colorClass = 'background: rgba(255,214,10,0.1); color: #FFD60A;';
                else if (blockTitle.includes('变量') || blockTitle.includes('快照')) colorClass = 'background: rgba(175,82,222,0.1); color: #AF52DE;';
                else if (blockTitle.includes('基调') || blockTitle.includes('钩子')) colorClass = 'background: rgba(255,59,48,0.1); color: #FF3B30;';
                else colorClass = 'background: rgba(255,255,255,0.05); color: #FFF;';
                
                parsedHTML += `
                    <div class="srm-block">
                        <div class="srm-block-title" style="${colorClass}">${blockTitle}</div>
                        <div class="srm-block-content">${blockContent ? blockContent.replace(/\n/g, '<br>') : '<span class="srm-empty">暂无记录</span>'}</div>
                    </div>
                `;
            }
        } else {
            
            // 兜底：如果 AI 抽风输出了普通文本
            parsedHTML = `<div class="srm-block"><div class="srm-block-content">${summaryText.replace(/\n/g, '<br>')}</div></div>`;
        }

        // 组装最终 DOM
        modal.innerHTML = `
            <div class="srm-card">
                <div class="srm-header">
                    <div class="srm-title"><span>🧬 维度解析报告</span> <span style="font-size: 12px; color: #888; font-weight: normal; margin-left: 10px;">${chapterTitle}</span></div>
                    <button class="srm-close" id="btn-close-srm">×</button>
                </div>
                <div class="srm-body">${parsedHTML}</div>
            </div>
        `;

        // 挂载显示与关闭事件
        modal.style.display = 'flex';
        // 🌟 破壁修复：强制解除 0 透明度的死锁！将 opacity 设为 1，让它变为可视实体！
        requestAnimationFrame(() => {
            modal.style.opacity = '1';
            modal.classList.add('show');
        });
        
        // 绑定关闭按钮（附带透明度平滑退场）
        document.getElementById('btn-close-srm').onclick = () => {
            modal.style.opacity = '0';
            modal.classList.remove('show');
            setTimeout(() => modal.style.display = 'none', 300);
        };

        // 🌟 补充防呆设计：点击遮罩层空白处也能关闭弹窗，随时解除“卡死”状态
        modal.onclick = (e) => {
            if (e.target === modal) {
                modal.style.opacity = '0';
                modal.classList.remove('show');
                setTimeout(() => modal.style.display = 'none', 300);
            }
        };
    }

    // 打开文件夹 (供给 chapterSys 调用)
    openStorageFolder() {
        const rawPath = dataManager.getStoragePath();
        if (rawPath) {
            const targetPath = path.resolve(rawPath);
            if (fs.existsSync(targetPath)) {
                shell.showItemInFolder(targetPath);
                if(window.showIOSNotify) window.showIOSNotify("📂 已定位存档文件");
            } else {
                const dir = path.dirname(targetPath);
                if (fs.existsSync(dir)) shell.openPath(dir);
                if(window.showIOSNotify) window.showIOSNotify("⚠️ 文件未找到，已打开目录");
            }
        }
    }
}

module.exports = new BusinessManager();

// =========================================================================
// [HOTFIX] 终极导入重绘引擎 (三段式延时点火版，彻底解决闪烁与脱节 Bug)
// =========================================================================
const bmInstance = module.exports; 

bmInstance.handleFileImport = async function(e) {
    const file = e.target.files[0]; 
    if (!file) return;

    if (window.showIOSNotify) window.showIOSNotify("📄 1/3: 正在读取并注入原稿...");

    try {
        let rawText = "";
        
        // --- 提取纯文本 ---
        if (file.name.endsWith('.docx') && mammoth) {
            const buffer = fs.readFileSync(file.path);
            const res = await mammoth.extractRawText({ buffer: buffer });
            rawText = res.value;
        } else {
            rawText = fs.readFileSync(file.path, 'utf8');
        }

        if (!rawText || !rawText.trim()) {
            if (window.showIOSNotify) window.showIOSNotify("⚠️ 文档为空或读取失败！");
            e.target.value = '';
            return;
        }

        const editor = document.getElementById('editor');
        const titleInput = document.getElementById('chapter-title');

        if (editor) {
            // ==========================================
            // 🚀 第一阶段：文字原生态上屏
            // ==========================================
            editor.innerText = rawText; 
            const newTitle = file.name ? file.name.replace(/\.[^/.]+$/, "") : "导入文档";
            if (titleInput) titleInput.value = newTitle;

            setTimeout(() => {
                
                if (window.showIOSNotify) window.showIOSNotify("✨ 2/3: 正在执行自动化排版...");

                // ==========================================
                // 🚀 第二阶段：无多余空行的完美排版
                // ==========================================
                let processedText = rawText.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
                const rawParagraphs = processedText.split(/\n+/).filter(p => p.trim() !== '');
                
                const escapeHTML = (str) => {
                    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
                };
                
                editor.innerHTML = rawParagraphs.map(p => `<p>${escapeHTML(p.trim())}</p>`).join('');
                
                if (editorKit && typeof editorKit.forcePurifyAndLayout === 'function') {
                    editorKit.forcePurifyAndLayout();
                }

                setTimeout(() => {

                    if (window.showIOSNotify) window.showIOSNotify("💾 3/3: 正在同步系统记忆...");

                    // ==========================================
                    // 🚀 第三阶段：静默保存 (剔除全局刷新，绝不破坏完美现场)
                    // ==========================================
                    
                    // 1. 调用自身的 triggerSave，直接把当前屏幕上完美的 HTML 写入底层数据库
                    if (typeof bmInstance.triggerSave === 'function') {
                        bmInstance.triggerSave();
                    }

                    // 2. 模拟触发标题的改动，让系统自动更新左侧章节名，而不影响右侧正文
                    if (titleInput) {
                        titleInput.dispatchEvent(new Event('input', { bubbles: true }));
                    }

                    // 🌟 核心：我们彻底删除了 this.refreshCallback()，绝不允许它再来捣乱覆盖屏幕！

                    // 3. 视觉复位
                    editor.scrollTop = 0;
                    editor.focus();

                    if (window.showIOSNotify) window.showIOSNotify("🎉 导入全流程完美结束！");

                }, 800); 

            }, 800); 
        }

    } catch (err) {
        console.error("导入失败:", err);
        alert("导入失败: " + err.message);
    }

    e.target.value = '';
};