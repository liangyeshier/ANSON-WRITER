// src/modules/source-sys.js
// [战略方向二] 源泉系统 - 极速流式与双轨瀑布流布局版
// 职责：支持 AI 流式打字机渲染，物理定宽保障正文空间，绝不向左侵蚀。

class SourceSystem {
    constructor() {
        this.container = null;
    }

    init() {
        this.container = document.getElementById('card-container');
        if (!this.container) console.error("SourceSystem: 容器 #card-container 未找到");
        this.injectStyles();
    }

    injectStyles() {
        if (document.getElementById('source-sys-css')) return;
        const style = document.createElement('style');
        style.id = 'source-sys-css';
        style.innerHTML = `
            /* ================= V9.2 流光自旋轴引擎 ================= */
            @keyframes v9-matrix-spin { 
                0% { transform: translate(-50%, -50%) rotate(0deg); } 
                100% { transform: translate(-50%, -50%) rotate(360deg); } 
            }

            /* 🌟 核心：卡片物理尺寸强制锁定！V10.0 高透光玻璃态与物理呼吸间距 */
            .ai-card-item { 
                position: relative; 
                transition: all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1);
                flex: 0 0 auto !important; 
                /* 🚨 V10.0 绝对物理死锁：强制 300x200 刚体尺寸 */
                width: 300px !important;     
                min-width: 300px !important; 
                max-width: 300px !important;
                height: 200px !important;
                min-height: 200px !important;
                max-height: 200px !important;
                
                box-sizing: border-box !important;
                background: rgba(25, 30, 40, 0.45); 
                backdrop-filter: blur(15px);
                -webkit-backdrop-filter: blur(15px);
                border: 1px solid rgba(255, 45, 85, 0.25); 
                color: #ffffff;
                margin: 0 auto 20px auto; 
                padding: 0 !important; 
                clip-path: polygon(12px 0, 100% 0, 100% calc(100% - 12px), calc(100% - 12px) 100%, 0 100%, 0 12px); 

                /* 🚨 核心修复：外层绝对不能滚动！必须死锁，让中间的 content 去滚动！ */
                display: flex !important;
                flex-direction: column !important;
                overflow: hidden !important;
            }

            /* 🌟 源泉舱卡片专属：机甲微型隐形滑轨 (转移给 content) */
            .ai-card-content::-webkit-scrollbar {
                width: 4px; /* 极细滚动条 */
                background: transparent;
            }
            .ai-card-content::-webkit-scrollbar-track {
                background: rgba(0, 0, 0, 0.2);
            }
            .ai-card-content::-webkit-scrollbar-thumb {
                background: rgba(255, 45, 85, 0.4); 
                border-radius: 0; 
            }
            .ai-card-content::-webkit-scrollbar-thumb:hover {
                background: rgba(255, 45, 85, 0.8); 
            }
                width: 4px; /* 极细滚动条 */
                background: transparent;
            }
            .ai-card-item::-webkit-scrollbar-track {
                background: rgba(0, 0, 0, 0.2);
            }
            .ai-card-item::-webkit-scrollbar-thumb {
                background: rgba(255, 45, 85, 0.3); /* 弱化状态的创伤红 */
                border-radius: 0; /* 配合机甲风不要圆角 */
            }
            .ai-card-item::-webkit-scrollbar-thumb:hover {
                background: rgba(255, 45, 85, 0.8); /* 悬停爆亮 */
            }

            /* 卡片外围流光边框模拟 (使用伪元素在 clip-path 下方垫一层) */
            .ai-card-item::before {
                content: ''; position: absolute; inset: 0; padding: 1px;
                background: linear-gradient(135deg, rgba(0, 198, 255, 0.5), transparent, rgba(0, 198, 255, 0.5));
                -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
                -webkit-mask-composite: xor; mask-composite: exclude; z-index: 10; pointer-events: none;
            }

            /* =========================================================
               🌟 独立黑色吸顶标题栏 (V10.0 机甲风分层设计)
               ========================================================= */
            .ai-card-header {
                display: flex !important; align-items: center !important; 
                padding: 12px 15px !important;
                /* 🚨 因为外层已经是 flex column 了，头部就不需要 sticky，直接禁止收缩即可 */
                flex-shrink: 0 !important; 
                z-index: 100 !important; 
                background: #000000 !important; 
                
                overflow: hidden !important;
                border-radius: 0 !important;
            }
            
            /* 标题文本共性：纯净基础，V9.2 等宽字体 */
            .header-title-text {
                position: relative; z-index: 10;
                font-weight: 900 !important; letter-spacing: 1px !important; font-size: 14px !important;
                font-family: 'Courier New', monospace; text-transform: uppercase;
            }

            /* 共通扫光引擎 */
            .ai-card-header::after {
                content: ''; position: absolute; top: 0; left: -100%; width: 50%; height: 100%;
                transform: skewX(-25deg); pointer-events: none;
            }

            /* 1.细腻流 */
            .ai-card-header.style-delicate { border-bottom: 1px solid rgba(0, 198, 255, 0.4) !important; border-left: 3px solid #00C6FF !important; }
            .ai-card-header.style-delicate .header-title-text { color: #00C6FF !important; text-shadow: 0 0 10px rgba(0, 198, 255, 0.6) !important; }
            .ai-card-header.style-delicate::after { background: linear-gradient(90deg, transparent, rgba(0, 198, 255, 0.15), transparent); animation: card-sweep 2.5s infinite ease-in-out; animation-delay: 0s; }

            /* 2.爽文流 */
            .ai-card-header.style-cool { border-bottom: 1px solid rgba(255, 75, 43, 0.4) !important; border-left: 3px solid #FF4B2B !important; }
            .ai-card-header.style-cool .header-title-text { color: #FF4B2B !important; text-shadow: 0 0 10px rgba(255, 75, 43, 0.6) !important; }
            .ai-card-header.style-cool::after { background: linear-gradient(90deg, transparent, rgba(255, 75, 43, 0.15), transparent); animation: card-sweep 2.5s infinite ease-in-out; animation-delay: 0.5s; }

            /* 3.ANSON 高阶 */
            .ai-card-header.style-advanced { border-bottom: 1px solid rgba(255, 215, 0, 0.4) !important; border-left: 3px solid #FFD700 !important; }
            .ai-card-header.style-advanced .header-title-text { color: #FFD700 !important; text-shadow: 0 0 10px rgba(255, 215, 0, 0.6) !important; }
            .ai-card-header.style-advanced::after { background: linear-gradient(90deg, transparent, rgba(255, 215, 0, 0.15), transparent); animation: card-sweep 2.5s infinite ease-in-out; animation-delay: 1s; }

            /* 默认兜底 */
            .ai-card-header.style-default { border-bottom: 1px dashed rgba(255,255,255,0.2) !important; border-left: 3px solid #ddd !important;}
            .ai-card-header.style-default .header-title-text { color: #ddd !important; }

            @keyframes card-sweep { 0% { left: -100%; } 100% { left: 200%; } }

            /* 状态指示器 */
            .stream-status {
                font-size: 10px; font-weight: 900; margin-left: auto; font-family: monospace; 
                animation: text-flow 2s infinite; position: relative; z-index: 10;
                color: #fff !important; text-shadow: 0 0 5px rgba(0,0,0,0.5) !important;
                background: rgba(0,0,0,0.3); padding: 3px 8px; border-radius: 4px;
            }

            /* 🌟 内部正文区滑动轴 (真正的滚动发生地) */
            .ai-card-content {
                flex: 1 !important; 
                /* 🚨 核心修复：开启正文区自己的独立滑轨 */
                overflow-y: auto !important; 
                overflow-x: hidden !important;
                padding: 15px !important;
                font-size: 13px !important; 
                line-height: 1.6 !important;
                color: rgba(255,255,255,0.85);
            }

            /* 打字机光标闪烁效果 */
            .stream-cursor {
                display: inline-block; width: 6px; height: 14px; background: #00C6FF; 
                margin-left: 4px; animation: stream-blink 0.8s infinite; vertical-align: middle;
                box-shadow: 0 0 8px #00C6FF;
            }
            @keyframes stream-blink { 0%, 100% { opacity: 1; } 50% { opacity: 0; } }
            
            /* =========================================================
               🌟 卡片底部：V9.2 赛博机甲风操作台 (绝对死锁防溢出)
               ========================================================= */
            .ai-card-footer {
                display: flex; justify-content: space-between; gap: 8px; padding: 12px;
                background: #000000 !important; /* 🌟 底部也用纯黑实体承托 */
                border-top: 1px solid rgba(255, 45, 85, 0.3) !important;
                /* 🚨 强制不许收缩，死死钉在底部 */
                flex-shrink: 0 !important; 
                
                opacity: 0; transform: translateY(10px); transition: all 0.4s cubic-bezier(0.25, 0.8, 0.25, 1);
            }
            .ai-card-item:hover .ai-card-footer, .ai-card-footer.show {
                opacity: 1; transform: translateY(0);
            }
            
            /* 🌟 V9.2 纽带机甲按钮基座 (无情抹除圆角，完美继承创作参考矩阵) */
            .ghost-btn {
                --cut-outer: 6px; --cut-inner: 4px;
                position: relative; border-radius: 0 !important; border: none !important;
                background-color: transparent !important; box-shadow: none !important; outline: none !important;
                display: flex; align-items: center; justify-content: center; gap: 4px;
                overflow: hidden; z-index: 1; cursor: pointer; flex: 1; padding: 8px 0;
                transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
                color: var(--star-color) !important;
                font-family: 'Courier New', monospace; font-weight: bold; font-size: 12px; letter-spacing: 1px;
                background-image: linear-gradient(135deg, var(--star-color) 0%, rgba(255,255,255,0.05) 15%, rgba(255,255,255,0.05) 85%, var(--star-color) 100%) !important;
                clip-path: polygon(var(--cut-outer) 0, 100% 0, 100% calc(100% - var(--cut-outer)), calc(100% - var(--cut-outer)) 100%, 0 100%, 0 var(--cut-outer)) !important;
            }

            .ghost-btn::before {
                content: ''; position: absolute; top: 50%; left: 50%; width: 300%; aspect-ratio: 1 / 1;
                background: conic-gradient(from 45deg, transparent 0%, transparent 35%, var(--star-color) 50%, transparent 50%, transparent 85%, var(--star-color) 100%);
                transform-origin: center; animation: v9-matrix-spin 2.5s linear infinite;
                z-index: -2; opacity: 0; transition: opacity 0.3s ease;
            }

            .ghost-btn::after {
                content: ''; position: absolute; inset: 2px; background: #05070A !important; z-index: -1;
                clip-path: polygon(var(--cut-inner) 0, 100% 0, 100% calc(100% - var(--cut-inner)), calc(100% - var(--cut-inner)) 100%, 0 100%, 0 var(--cut-inner)) !important;
                transition: opacity 0.3s ease;
            }

            /* 悬停爆屏反转黑字 */
            .ghost-btn:hover { background-color: var(--star-color) !important; background-image: none !important; color: #000000 !important; text-shadow: none !important; box-shadow: 0 0 25px var(--star-soft) !important; transform: scale(1.02); }
            .ghost-btn:hover::before { opacity: 1; filter: brightness(1.5); }
            .ghost-btn:hover::after { opacity: 0; }

            /* 分配物理色值 */
            .ghost-btn.replace { --star-color: #00C6FF; --star-soft: rgba(0, 198, 255, 0.4); } /* 幽蓝 */
            .ghost-btn.insert { --star-color: #34C759; --star-soft: rgba(52, 199, 89, 0.4); } /* 翠绿 */
            .ghost-btn.discard { --star-color: #FF3B30; --star-soft: rgba(255, 59, 48, 0.4); } /* 警戒红 */

            .ghost-btn:active { transform: scale(0.98); }
        `;
        document.head.appendChild(style);
    }

    createStreamCard(type, onReplace, onInsert) {
        if (!this.container) return null;

        const div = document.createElement('div');
        div.className = 'ai-card-item'; 
        div.style.overflow = 'visible'; 
        
        let styleClass = 'style-default';
        let colorVar = '#ffffff'; 
        if (type.includes('细腻') || type.includes('沉浸')) { styleClass = 'style-delicate'; colorVar = '#00C6FF'; }
        else if (type.includes('爽文') || type.includes('冷峻') || type.includes('热血')) { styleClass = 'style-cool'; colorVar = '#FF4B2B'; }
        else if (type.includes('灵感') || type.includes('推演')) { styleClass = 'style-plot'; colorVar = '#AF52DE'; }
        else if (type.includes('高阶') || type.includes('ANSON')) { styleClass = 'style-advanced'; colorVar = '#FFD700'; }

        div.innerHTML = `
            <div class="ai-card-header ${styleClass}" style="display:flex; flex-direction: column;">
                <div style="display:flex; align-items:center; width: 100%;">
                    <div style="display:flex; align-items:center; z-index:10; flex:1;">
                        <span class="header-title-text">${type}</span>
                        <div class="analysis-badge" style="
                            display: none; align-items: center; justify-content: center;
                            margin-left: 10px; padding: 2px 8px; border-radius: 4px;
                            background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.2);
                            font-size: 10px; color: rgba(255,255,255,0.8); cursor: pointer; transition: 0.3s;
                        " onmouseover="this.style.background='${colorVar}30'; this.style.color='${colorVar}';"
                          onmouseout="this.style.background='rgba(255,255,255,0.1)'; this.style.color='rgba(255,255,255,0.8)';"
                          onclick="
                            const box = this.closest('.ai-card-header').querySelector('.analysis-drawer');
                            if(box.style.maxHeight === '0px') { box.style.maxHeight = '150px'; box.style.opacity = '1'; box.style.marginTop = '8px'; }
                            else { box.style.maxHeight = '0px'; box.style.opacity = '0'; box.style.marginTop = '0px'; }
                          ">
                            本次分析
                        </div>
                    </div>
                    <span class="stream-status">⚡ STREAMING...</span>
                </div>
                <div class="analysis-drawer" style="
                    max-height: 0px; opacity: 0; overflow-y: auto; transition: all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
                    width: 100%; font-size: 11px; color: rgba(255,255,255,0.7); line-height: 1.5; font-weight: normal;
                    background: rgba(0,0,0,0.4); border-radius: 6px; padding: 0 10px; box-sizing: border-box;
                    border-left: 2px solid ${colorVar};
                "></div>
            </div>
            <div class="ai-card-content" contenteditable="true" spellcheck="false"><span class="stream-cursor"></span></div>
            <div class="ai-card-footer">
                <button class="ghost-btn replace">替换选中</button>
                <button class="ghost-btn insert">插入文末</button>
                <button class="ghost-btn discard">删除卡片</button>
            </div>
        `;

        this.container.prepend(div);
        this.container.scrollTop = 0;

        const contentDiv = div.querySelector('.ai-card-content');
        const footer = div.querySelector('.ai-card-footer');
        const statusEl = div.querySelector('.stream-status');
        
        let fullText = "";

        const getCleanText = () => {
            let raw = contentDiv.innerHTML.replace(/<span class="stream-cursor">.*?<\/span>/, '');
            let processed = raw.replace(/<br\s*\/?>/gi, '\n').replace(/<\/div>/gi, '\n').replace(/<\/p>/gi, '\n\n').replace(/<[^>]+>/g, '');
            const txtArea = document.createElement('textarea');
            txtArea.innerHTML = processed;
            return txtArea.value.replace(/\n\s*\n\s*\n+/g, '\n\n');
        };

        div.querySelector('.replace').onclick = () => { if(onReplace) onReplace(getCleanText()); this.removeCard(div); };
        div.querySelector('.insert').onclick = () => { if(onInsert) onInsert(getCleanText()); this.removeCard(div); };
        div.querySelector('.discard').onclick = () => this.removeCard(div);

        return {
            append: (chunk) => {
                fullText += chunk;
                // 流式期间，直接原样展示（让用户看到它在思考）
                contentDiv.innerHTML = fullText.replace(/\n/g, '<br>') + '<span class="stream-cursor"></span>';
                contentDiv.scrollTop = contentDiv.scrollHeight;
            },
            finish: () => {
                if (div.querySelector('.stream-cursor')) div.querySelector('.stream-cursor').remove();
                
                // === [AI-Beacon: SourceSys_Anti_Friendly_Fire_V2] ===
                // 🌟 终极逐行扫荡引擎：绝不漏过一滴废话！
                let extractedAnalysis = "";
                let cleanText = fullText;

                // 🛡️ [核弹级补丁：免死金牌特权] 物理探测当前卡片是否为分析报告
                const isReportMode = type.includes('分析') || type.includes('报告');

                if (!isReportMode) {
                    // === 仅在【小说正文生成】模式下，启动暴力清洗 ===
                    // 1. 优先抓取乖乖写在标签里的内容
                    const tagMatch = cleanText.match(/<logic_analysis>([\s\S]*?)<\/logic_analysis>/i);
                    if (tagMatch) {
                        extractedAnalysis = tagMatch[1].trim();
                        cleanText = cleanText.replace(/<logic_analysis>[\s\S]*?<\/logic_analysis>/gi, '');
                    } else {
                        // 2. 暴力逐行扫荡 (应对死活不写标签的 Doubao)
                        let lines = cleanText.split('\n');
                        let contentLines = [];
                        let isPurging = true; 
                        
                        for(let line of lines) {
                            let trimmed = line.trim();
                            if (isPurging) {
                                // 只要该行出现 1. 2. 3. 动机 战力 人设等字眼，统统抓进抽屉！
                                if (trimmed.match(/^(?:\d\.|一、|二、|三、|【).*?(?:动机|战力|人设|设定|校验|文风|分析|视角|指令|控量|风格)/)) {
                                    extractedAnalysis += (extractedAnalysis ? "<br>" : "") + trimmed;
                                    continue; 
                                }
                                // 忽略开头的无意义空行或提示
                                if (trimmed === '' || trimmed.match(/^(?:正文|小说正文|润色结果|输出结果|最终版本|细腻流|爽文流|好的)[：:]/)) {
                                    continue;
                                }
                                // 只要不符合上述废话特征，即刻判定为真实的小说正文！关闭清洗模式！
                                isPurging = false;
                                contentLines.push(line);
                            } else {
                                contentLines.push(line);
                            }
                        }
                        cleanText = contentLines.join('\n').trim();
                    }
                    
                    // 清理可能残留的闭合标签
                    cleanText = cleanText.replace(/<\/?(logic_analysis|novel_content)>/gi, '').trim();
                    
                    // 🌟 如果提取到了废话，点亮开关！塞入抽屉！
                    if (extractedAnalysis) {
                        const badge = div.querySelector('.analysis-badge');
                        const drawer = div.querySelector('.analysis-drawer');
                        if (badge && drawer) {
                            drawer.innerHTML = `<div style="padding: 10px 0;">${extractedAnalysis.replace(/\n\s*\n+/g, '\n').replace(/\n/g, '<br>')}</div>`;
                            badge.style.display = 'inline-flex'; 
                        }
                    }

                    // 🔪 终极排版屠夫 (V10.1 温和网文法则：彻底消除散碎的 AI 味)
                    // 1. 先粉碎 AI 乱加的冗余空行，全部压平为单换行
                    cleanText = cleanText.replace(/\n\s*\n+/g, '\n').trim();
                    
                    // 2. 智能长段落温和切割：
                    // 废除“两句必切”的死板法则。保留作者原有的短段落呼吸感。
                    let choppedText = "";
                    let linesArr = cleanText.split('\n');
                    for (let line of linesArr) {
                        // 🌟 核心防线：如果这一段本来就不长（例如少于 120 字），直接原样保留，绝对不乱拆！
                        if (line.length < 120) {
                            choppedText += line + "\n";
                            continue;
                        }
                        
                        // 🌟 对于超长臃肿段落，进行温和拆解
                        let subSentences = line.split(/(?<=[。！？”】）])\s*(?=[[\u4e00-\u9fa5“【（])/g);
                        let newLine = "";
                        let currentLen = 0;
                        
                        for (let i = 0; i < subSentences.length; i++) {
                            newLine += subSentences[i];
                            currentLen += subSentences[i].length;
                            
                            // 当单行累积字数超过 80 字，且遇到句号等完整停顿，才允许物理换行
                            if (currentLen > 80 && i !== subSentences.length - 1) {
                                newLine += "\n"; 
                                currentLen = 0; // 换行后重置字数雷达
                            }
                        }
                        choppedText += newLine + "\n";
                    }
                    cleanText = choppedText.trim();

                } else {
                    // === 🛡️ 报告模式下：尊贵放行，并保留漂亮的段落自然间距 ===
                    cleanText = cleanText.trim(); 
                }

                // 最终渲染时，将换行符转为前端可识别的 <br> 标签，并强制首行缩进视觉（由编辑器接管）
                contentDiv.innerHTML = cleanText.replace(/\n/g, '<br><br>');
                
                footer.classList.add('show'); 
                statusEl.innerText = "✅ DONE";
                statusEl.style.color = "#34C759";
                statusEl.style.background = "rgba(52,199,89,0.2)";
                statusEl.style.animation = "none";
            }
        };
    }

    removeCard(cardDiv) {
        cardDiv.style.opacity = '0';
        cardDiv.style.transform = 'scale(0.9)';
        setTimeout(() => cardDiv.remove(), 300); 
    }

    // 🌟 核心修复：接收并传递 analysis 参数！
    addCard(type, content, onUse, analysis = "") {
        const card = this.createStreamCard(type, onUse, onUse, analysis);
        if (card) {
            card.append(content);
            card.finish();
        }
    }

    clearAll() {
        if (this.container) this.container.innerHTML = '';
    }
}

module.exports = new SourceSystem();