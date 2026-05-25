// src/modules/bookshelf-ui.js
// [Phase 148 Final] 全息书架大厅 - 高定充能舱 UI & True Focus 视觉焦点引擎

const dataManager = require('./data-manager');

class BookshelfUI {
    constructor() {
        this.appEl = null;
        this.gridEl = null;
    }

    init() {
        this.injectStyles();
        this.injectModal(); 
        
        this.appEl = document.getElementById('bookshelf-app');
        this.gridEl = document.getElementById('bookshelf-grid');
        
        this.bindEvents();
        this.renderBooks();

        // 🌟 在展示大厅前，唤醒底部注入的原生流体力学引擎
        initSplashCursor();

        this.show();
        console.log("BookshelfUI: 📚 全息书架引擎已就绪 (UI Flow & Autofill Fixed)");
    }

    injectStyles() {
        if (document.getElementById('bookshelf-css')) return;
        const style = document.createElement('style');
        style.id = 'bookshelf-css';
        style.innerHTML = `
            #bookshelf-app {
                position: fixed; top: 0; left: 0; width: 100vw; height: 100vh;
                background: linear-gradient(135deg, #1A1A1D 0%, #0F0F12 100%);
                z-index: 99999; display: flex; flex-direction: column;
                transition: opacity 0.4s ease, transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
            }
            
            /* 🌟 赋予 Grid 相对定位，为准星框提供物理坐标系 */
            #bookshelf-grid { position: relative; }
            
            .book-card {
                position: relative; background: rgba(255,255,255,0.03);
                border: 1px solid rgba(255,255,255,0.08); border-radius: 16px;
                padding: 25px; height: 240px; display: flex; flex-direction: column;
                cursor: pointer; overflow: hidden;
                transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
                box-shadow: 0 10px 30px rgba(0,0,0,0.3);
            }
            .book-card::before { content: ''; position: absolute; top: 0; left: 0; width: 100%; height: 6px; opacity: 0.8; }
            .book-card:hover { transform: translateY(-8px) scale(1.02); background: rgba(255,255,255,0.08); box-shadow: 0 20px 40px rgba(0, 0, 0, 0.4); }
            
            /* ==================================================== */
            /* 🌟 True Focus 视觉焦点降维引擎 (星际战舰 HUD 雷达锁) */
            /* ==================================================== */
            
            /* 当大厅处于专注状态时，未被选中的卡片强制陷入景深后退模糊 */
            #bookshelf-grid.has-focus .book-card:not(.focus-active) {
                filter: blur(5px) brightness(0.5);
                opacity: 0.6;
                transform: scale(0.95); 
                box-shadow: 0 5px 15px rgba(0,0,0,0.2);
            }
            
            /* 当前被聚焦的卡片保持高光突出 */
            #bookshelf-grid.has-focus .book-card.focus-active {
                filter: blur(0px) brightness(1.1);
                opacity: 1;
                z-index: 20; 
            }

            /* 🌟 浮动雷达扫描框总容器 */
            .focus-frame {
                position: absolute; pointer-events: none; z-index: 100;
                opacity: 0; transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
                transform: translateY(-8px) scale(1.02); 
                box-sizing: border-box;
                --focus-color: #00C6FF; 
            }

            /* 🌟 内层扫描容器：完美贴合卡片圆角并裁剪溢出 */
            .focus-scan-container {
                position: absolute; inset: 0; 
                border-radius: 18px; /* 略大于卡片的16px，完美包覆 */
                border: 1px solid rgba(255, 255, 255, 0.05);
                box-shadow: inset 0 0 20px rgba(0, 0, 0, 0.5);
                overflow: hidden;
            }

            /* 🌟 动态全息雷达扫描射线 */
            .focus-scanline {
                position: absolute; top: 0; left: 0; width: 100%; height: 100%;
                background: linear-gradient(to bottom, transparent 0%, var(--focus-color) 50%, transparent 100%);
                opacity: 0.25;
                animation: hud-scan 2s linear infinite;
            }
            @keyframes hud-scan {
                0% { transform: translateY(-100%); }
                100% { transform: translateY(100%); }
            }

            /* 🌟 高级四角机械物理锁扣 (弧度完美贴合) */
            .focus-corner {
                position: absolute; width: 26px; height: 26px;
                border: 2px solid var(--focus-color); 
                filter: drop-shadow(0 0 8px var(--focus-color));
                transition: all 0.3s ease;
                z-index: 2;
            }

            /* 赋予锁扣大圆角，彻底消灭突兀的直角！ */
            .focus-corner.tl { top: -6px; left: -6px; border-right: none; border-bottom: none; border-top-left-radius: 22px; }
            .focus-corner.tr { top: -6px; right: -6px; border-left: none; border-bottom: none; border-top-right-radius: 22px; }
            .focus-corner.bl { bottom: -6px; left: -6px; border-right: none; border-top: none; border-bottom-left-radius: 22px; }
            .focus-corner.br { bottom: -6px; right: -6px; border-left: none; border-top: none; border-bottom-right-radius: 22px; }

            /* 🌟 白矮星能量节点 (在机械线两端注入发光点) */
            .focus-corner::before, .focus-corner::after {
                content: ''; position: absolute;
                width: 4px; height: 4px; background: #ffffff;
                border-radius: 50%;
                box-shadow: 0 0 10px var(--focus-color), 0 0 15px #ffffff;
            }

            /* 精准吸附到线段末端 */
            .focus-corner.tl::before { top: -3px; right: 0; }
            .focus-corner.tl::after { bottom: 0; left: -3px; }

            .focus-corner.tr::before { top: -3px; left: 0; }
            .focus-corner.tr::after { bottom: 0; right: -3px; }

            .focus-corner.bl::before { bottom: -3px; right: 0; }
            .focus-corner.bl::after { top: 0; left: -3px; }

            .focus-corner.br::before { bottom: -3px; left: 0; }
            .focus-corner.br::after { top: 0; right: -3px; }
            /* ==================================================== */

            .book-status {
                position: absolute; top: 15px; right: 15px; font-size: 10px; font-weight: 700;
                padding: 4px 10px; border-radius: 20px; 
                background: linear-gradient(135deg, rgba(0,198,255,0.2) 0%, rgba(0,114,255,0.2) 100%);
                border: 1px solid rgba(0,198,255,0.4); color: #ffffff; text-shadow: 0 1px 2px rgba(0,0,0,0.3);
                box-shadow: inset 0 2px 6px rgba(255,255,255,0.1), 0 4px 10px rgba(0,198,255,0.2);
                backdrop-filter: blur(5px); -webkit-backdrop-filter: blur(5px); letter-spacing: 1px;
                z-index: 10;
            }

            .book-title { 
                font-size: 16px; font-weight: 900; color: #fff; 
                margin-top: 15px; margin-bottom: 8px; 
                padding-right: 0px; white-space: nowrap; 
                overflow: hidden; text-overflow: clip; 
                position: relative; z-index: 1; 
            }

            .book-author { font-size: 13px; color: #00C6FF; font-weight: 600; margin-bottom: 12px; }
            .book-synopsis { font-size: 12px; color: rgba(255,255,255,0.5); line-height: 1.5; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
            .book-meta { font-size: 11px; color: var(--text-sec); margin-top: auto; display: flex; justify-content: space-between; align-items: center;}
            
            .book-actions { position: absolute; bottom: 15px; right: 15px; display: flex; gap: 8px; opacity: 0; transition: all 0.2s; }
            .book-card:hover .book-actions { opacity: 1; }
            .btn-book-act { width: 32px; height: 32px; border-radius: 8px; display: flex; justify-content: center; align-items: center; cursor: pointer; transition: all 0.2s; border: 1px solid transparent; }
            .btn-edit-book { background: rgba(0, 198, 255, 0.1); color: #00C6FF; border-color: rgba(0, 198, 255, 0.3); }
            .btn-edit-book:hover { background: #00C6FF; color: #fff; transform: scale(1.1); }
            .btn-del-book { background: rgba(255, 59, 48, 0.1); color: #FF3B30; border-color: rgba(255, 59, 48, 0.3); }
            .btn-del-book:hover { background: linear-gradient(135deg, #FF3B30, #FF2D55); color: #fff; transform: scale(1.1); box-shadow: 0 4px 15px rgba(255,59,48,0.4); border-color: transparent;}
            
            .book-card-add { justify-content: center; align-items: center; border-style: dashed; border-width: 2px; background: transparent; color: var(--text-sec); }
            .book-card-add::before { display: none; }
            .book-card-add:hover { background: rgba(0, 198, 255, 0.05); color: #00C6FF; border-color: #00C6FF; }

            .custom-select-wrapper { position: relative; width: 100%; user-select: none; }
            .custom-select-options {
                position: absolute; top: calc(100% + 8px); left: 0; width: 100%;
                background: rgba(20, 22, 25, 0.98); border: 1px solid rgba(52,199,89,0.4); border-radius: 10px;
                box-shadow: 0 15px 40px rgba(0,0,0,0.8); backdrop-filter: blur(15px);
                opacity: 0; visibility: hidden; transform: translateY(-10px);
                transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1); z-index: 1000; overflow: hidden;
            }
            .custom-select-trigger.open + .custom-select-options { opacity: 1; visibility: visible; transform: translateY(0); }
            .custom-option {
                padding: 12px 14px; cursor: pointer; color: rgba(255,255,255,0.8); font-size: 14px;
                transition: background 0.2s, color 0.2s; border-bottom: 1px solid rgba(255,255,255,0.05);
            }
            .custom-option:last-child { border-bottom: none; }
            .custom-option:hover { background: rgba(52, 199, 89, 0.15); color: #34C759 !important; padding-left: 18px; }

            /* 🌟 [新增] 轮换文字的弹簧物理动画 */
            .rotating-char {
                display: inline-block;
                /* 采用极具弹性的 cubic-bezier 曲线，模拟 React Framer Motion 的 spring 弹簧效果 */
                transition: transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.4s ease;
                white-space: pre; /* 保证万一有空格也能渲染 */
                color: #00C6FF; /* 默认给轮换的文字加上电光青的高亮色彩 */
                text-shadow: 0 0 12px rgba(0, 198, 255, 0.6);
            }
        `;
        document.head.appendChild(style);
    }

    injectModal() {
        if (document.getElementById('book-meta-modal')) return;
        
        const modalHtml = `
            <style>
                #book-meta-card { transform: translateY(20px); opacity: 0; transition: all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1); }
                #book-meta-card.show { transform: translateY(0) !important; opacity: 1 !important; }
            </style>
            <div id="book-meta-modal" style="position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; background: rgba(10, 10, 15, 0.85); backdrop-filter: blur(15px); -webkit-backdrop-filter: blur(15px); z-index: 100000; display: none; justify-content: center; align-items: center;">
                
                <div id="book-meta-card" style="width: 520px; background: rgba(15, 15, 18, 0.95); border: 1px solid #34C759; border-top: 4px solid #34C759; border-radius: 16px; box-shadow: 0 20px 60px rgba(0,0,0,0.8), 0 0 40px rgba(52,199,89,0.15); display: flex; flex-direction: column; overflow: hidden; position: relative;">
                    
                    <div style="padding: 25px 30px 15px 30px; display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid rgba(255,255,255,0.08);">
                        <span id="meta-modal-title" style="font-weight:900; font-size:18px; background: linear-gradient(135deg, #34C759, #00C6FF); -webkit-background-clip: text; background-clip: text; color: transparent; letter-spacing: 1px; text-shadow: 0 0 10px rgba(52,199,89,0.4);">📚 作品档案</span>
                        
                        <button id="btn-close-meta" class="graph-pro-close-btn" style="width: 28px !important; height: 28px !important; font-size: 20px !important;">×</button>
                    </div>
                    
                    <div style="padding: 25px 30px; display:flex; flex-direction:column; gap:16px;">
                        <input type="hidden" id="meta-book-id">
                        
                        <div style="display: flex; gap: 20px;">
                            <div class="meta-group" style="flex: 1.8; margin-bottom: 0;">
                                <label style="font-size:11px; color:rgba(255,255,255,0.5); font-weight:bold; letter-spacing: 1px; margin-bottom: 8px; display:block;">NOVEL TITLE (作品名称)</label>
                                <input type="text" id="meta-title" class="meta-input" placeholder="输入小说名字..." autocomplete="new-password" style="width: 100%; height: 44px; background: rgba(0,0,0,0.3) !important; color: white !important; border: 1px solid rgba(255,255,255,0.15) !important; border-radius: 10px; padding: 0 14px; font-size: 14px; outline: none; transition: 0.3s; box-sizing: border-box;">
                            </div>
                            
                            <div class="meta-group" style="flex: 1; margin-bottom: 0;">
                                <label style="font-size:11px; color:rgba(255,255,255,0.5); font-weight:bold; letter-spacing: 1px; margin-bottom: 8px; display:block;">STATUS (状态)</label>
                                <div class="custom-select-wrapper" id="meta-status-wrapper">
                                    <div class="custom-select-trigger" id="meta-status-trigger" style="width: 100%; height: 44px; display: flex; justify-content: space-between; align-items: center; cursor: pointer; background: rgba(0,0,0,0.3) !important; color: white !important; border: 1px solid rgba(255,255,255,0.15) !important; border-radius: 10px; padding: 0 14px; font-size: 14px; transition: 0.3s; box-sizing: border-box;">
                                        <span id="meta-status-display">📝 构思中</span>
                                        <span class="select-arrow" style="font-size:10px; color:#34C759; transition: transform 0.3s;">▼</span>
                                    </div>
                                    <div class="custom-select-options" id="meta-status-options" style="background:rgba(20, 22, 25, 0.98); border:1px solid rgba(52,199,89,0.4); border-radius:10px; box-shadow:0 15px 40px rgba(0,0,0,0.7); backdrop-filter: blur(15px);">
                                        <div class="custom-option" data-value="📝 构思中" onmouseover="this.style.color='#34C759'" onmouseout="this.style.color='rgba(255,255,255,0.8)'">📝 构思中</div>
                                        <div class="custom-option" data-value="🔥 连载中" onmouseover="this.style.color='#34C759'" onmouseout="this.style.color='rgba(255,255,255,0.8)'">🔥 连载中</div>
                                        <div class="custom-option" data-value="✨ 已完结" onmouseover="this.style.color='#34C759'" onmouseout="this.style.color='rgba(255,255,255,0.8)'">✨ 已完结</div>
                                        <div class="custom-option" data-value="📦 封存" onmouseover="this.style.color='#34C759'" onmouseout="this.style.color='rgba(255,255,255,0.8)'">📦 封存</div>
                                    </div>
                                    <input type="hidden" id="meta-status" value="📝 构思中">
                                </div>
                            </div>
                        </div>

                        <div class="meta-group" style="margin-bottom: 0;">
                            <label style="font-size:11px; color:rgba(255,255,255,0.5); font-weight:bold; letter-spacing: 1px; margin-bottom: 8px; display:block;">AUTHOR (作者署名)</label>
                            <input type="text" id="meta-author" class="meta-input" placeholder="您的大名..." autocomplete="new-password" style="width: 100%; height: 44px; background: rgba(0,0,0,0.3) !important; color: white !important; border: 1px solid rgba(255,255,255,0.15) !important; border-radius: 10px; padding: 0 14px; font-size: 14px; outline: none; transition: 0.3s; box-sizing: border-box;">
                        </div>

                        <div class="meta-group" style="margin-bottom: 0;">
                            <label style="font-size:11px; color:rgba(255,255,255,0.5); font-weight:bold; letter-spacing: 1px; margin-bottom: 8px; display:block;">SYNOPSIS (作品简介 / 世界观概述)</label>
                            <textarea id="meta-synopsis" class="meta-textarea" placeholder="在这里写下你的史诗开篇... (最高1000字)" maxlength="1000" style="width: 100%; height: 100px; background: rgba(0,0,0,0.3) !important; color: white !important; border: 1px solid rgba(255,255,255,0.15) !important; border-radius: 10px; padding: 14px; font-size: 14px; outline: none; transition: 0.3s; box-sizing: border-box; resize: none; font-family: inherit;"></textarea>
                            <div class="meta-char-count" style="text-align: right; font-size: 11px; color: rgba(255,255,255,0.4); margin-top: 8px;"><span id="meta-count-val">0</span> / 1000</div>
                        </div>
                    </div>

                    <div style="padding: 15px 30px 25px 30px; border-top: 1px solid rgba(255,255,255,0.05); display:flex; background: rgba(0,0,0,0.2);">
                        <button id="btn-meta-save" style="width:100%; padding:14px; background:linear-gradient(135deg, #34C759, #00C6FF); color:white; border:none; border-radius:10px; font-weight:900; font-size:15px; letter-spacing:2px; cursor:pointer; box-shadow: 0 8px 25px rgba(52,199,89,0.3); transition:all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);" onmouseover="this.style.transform='translateY(-2px)'; this.style.boxShadow='0 12px 30px rgba(52,199,89,0.5)';" onmouseout="this.style.transform='translateY(0)'; this.style.boxShadow='0 8px 25px rgba(52,199,89,0.3)';" onmousedown="this.style.transform='translateY(1px) scale(0.98)';">确立宇宙档案</button>
                    </div>
                </div>
            </div>
        `;
        document.body.insertAdjacentHTML('beforeend', modalHtml);

        const closeBtn = document.getElementById('btn-close-meta');
        const closeModal = () => {
            document.getElementById('book-meta-card').classList.remove('show');
            setTimeout(() => { document.getElementById('book-meta-modal').style.display = 'none'; }, 300);
        };
        if (closeBtn) closeBtn.onclick = closeModal;

        const trigger = document.getElementById('meta-status-trigger');
        const display = document.getElementById('meta-status-display');
        const hiddenInput = document.getElementById('meta-status');
        const options = document.querySelectorAll('.custom-option');

        if (trigger) {
            trigger.onclick = (e) => { e.stopPropagation(); trigger.classList.toggle('open'); };
        }

        options.forEach(opt => {
            opt.onclick = (e) => {
                e.stopPropagation();
                display.innerText = opt.dataset.value;
                hiddenInput.value = opt.dataset.value;
                trigger.classList.remove('open');
            };
        });

        document.addEventListener('click', (e) => {
            if (trigger && !e.target.closest('#meta-status-wrapper')) { trigger.classList.remove('open'); }
        });

        const synopsisInput = document.getElementById('meta-synopsis');
        if (synopsisInput) {
            synopsisInput.addEventListener('input', (e) => {
                document.getElementById('meta-count-val').innerText = e.target.value.length;
            });
        }

        const saveBtn = document.getElementById('btn-meta-save');
        if (saveBtn) {
            saveBtn.onclick = () => {
                const id = document.getElementById('meta-book-id').value;
                const title = document.getElementById('meta-title').value.trim() || "未命名史诗";
                const author = document.getElementById('meta-author').value.trim() || "神秘作者";
                const status = document.getElementById('meta-status').value;
                const synopsis = document.getElementById('meta-synopsis').value.trim();

                if (id === 'NEW') {
                    const newId = 'book_' + Date.now();
                    dataManager.bookIndex.push({ id: newId, title, author, status, synopsis, updatedAt: Date.now() });
                    const Store = require('electron-store');
                    const store = new Store();
                    store.set('anson_books_index', dataManager.bookIndex);
                    store.set(newId, { chapters: [], roles: [], relationships: [] });
                    if(window.showIOSNotify) window.showIOSNotify("宇宙大爆炸！新作品已建立");
                } else {
                    dataManager.updateBookMeta(id, { title, author, status, synopsis });
                    if(window.showIOSNotify) window.showIOSNotify("作品档案已更新");
                }

                closeModal();
                this.renderBooks(); 
            };
        }
    }

    openMetaModal(book = null) {
        document.getElementById('book-meta-modal').style.display = 'flex';
        setTimeout(() => { document.getElementById('book-meta-card').classList.add('show'); }, 10);

        if (book) {
            document.getElementById('meta-modal-title').innerHTML = `📚 作品档案: <span style="color:#fff;">${book.title}</span>`;
            document.getElementById('meta-book-id').value = book.id;
            document.getElementById('meta-title').value = book.title || "";
            document.getElementById('meta-author').value = book.author || "";
            
            const statusVal = book.status || "📝 构思中";
            document.getElementById('meta-status').value = statusVal;
            document.getElementById('meta-status-display').innerText = statusVal;
            
            document.getElementById('meta-synopsis').value = book.synopsis || "";
        } else {
            document.getElementById('meta-modal-title').innerText = "开辟新宇宙";
            document.getElementById('meta-book-id').value = 'NEW';
            document.getElementById('meta-title').value = "";
            document.getElementById('meta-author').value = "ANSON";
            
            document.getElementById('meta-status').value = "📝 构思中";
            document.getElementById('meta-status-display').innerText = "📝 构思中";
            
            document.getElementById('meta-synopsis').value = "";
        }
        
        const synopsisVal = document.getElementById('meta-synopsis').value;
        document.getElementById('meta-count-val').innerText = synopsisVal ? synopsisVal.length : 0;
    }

    bindEvents() {}

    // 🌟 [重构] 防鬼畜·防回流的悬停老虎机引擎
    animateTitle(newText) {
        const wrapper = document.getElementById('dynamic-title-part');
        if (!wrapper) return;

        // 🌟 物理锁：如果目标文字跟当前已经显示的文字一模一样，直接拦截，拒绝原地抽搐！
        if (wrapper.dataset.currentText === newText) return;
        wrapper.dataset.currentText = newText;
        
        // 🌟 截流锁：如果用户光速移开鼠标，杀掉还没跑完的上一场文字进场定时器
        if (wrapper.animationTimer) clearTimeout(wrapper.animationTimer);
        
        // 1. 立即把当前所有显示的文字踢出天窗
        const oldChars = Array.from(wrapper.querySelectorAll('.rotating-char'));
        oldChars.forEach((char, index) => {
            char.style.transitionDelay = `${index * 0.03}s`; // 错开0.03秒形成波浪
            char.style.transform = 'translateY(-120%)';
            char.style.opacity = '0';
        });
        
        // 2. 等待旧字符滚走后，新字符从下往上进场
        wrapper.animationTimer = setTimeout(() => {
            wrapper.innerHTML = ''; 
            const chars = Array.from(newText);
            
            chars.forEach((c, index) => {
                const span = document.createElement('span');
                span.innerText = c;
                span.className = 'rotating-char';
                
                span.style.transform = 'translateY(100%)';
                span.style.opacity = '0';
                wrapper.appendChild(span);
                
                // 强制浏览器渲染其初始的深渊位置
                void span.offsetWidth; 
                
                // 弹簧般拔地而起
                span.style.transitionDelay = `${index * 0.03}s`;
                span.style.transform = 'translateY(0)';
                span.style.opacity = '1';
            });
        }, oldChars.length > 0 ? 250 : 0); 
    }

    renderBooks() {
        if (!this.gridEl) return;
        this.gridEl.innerHTML = '';

        const books = dataManager.getBooksList();
        
        // 🌟 定义全息宇宙专属高对比度色彩库，供边框和顶部霓虹使用
        const glowColors = ['#00C6FF', '#FF2E63', '#FF9500', '#38ef7d'];

        books.forEach(book => {
            const card = document.createElement('div');
            card.className = 'book-card';
            
            const gradients = [
                'linear-gradient(90deg, #00C6FF, #0072FF)', 'linear-gradient(90deg, #AF52DE, #FF2E63)',
                'linear-gradient(90deg, #FF9500, #FF5E3A)', 'linear-gradient(90deg, #34C759, #38ef7d)'
            ];
            
            const colorIndex = book.title.length % gradients.length;
            const randGrad = gradients[colorIndex];
            
            // 🌟 为当前卡片打上标签，方便 True Focus 准星引擎吸色
            card.dataset.focusColor = glowColors[colorIndex];
            
            const author = book.author || "未知作者";
            const status = book.status || "📝 构思中";
            const synopsis = book.synopsis ? book.synopsis : "暂无简介，这将会是一段传奇...";

            card.innerHTML = `
                <style>.book-card[data-id="${book.id}"]::before { background: ${randGrad}; }</style>
                <div class="book-status">${status}</div>
                <div class="book-title" title="${book.title}">${book.title}</div>
                <div class="book-author">✍️ ${author}</div>
                <div class="book-synopsis">${synopsis}</div>
                <div class="book-meta"><span>最后编辑: ${new Date(book.updatedAt).toLocaleDateString()}</span></div>
                
                <div class="book-actions">
                    <div class="btn-book-act btn-edit-book" title="编辑作品信息">⚙️</div>
                    <div class="btn-book-act btn-del-book" title="销毁作品">🗑️</div>
                </div>
            `;
            card.dataset.id = book.id;

            card.onclick = (e) => {
                if (e.target.closest('.book-actions')) return; 
                this.enterBook(book.id);
            };

            const btnEdit = card.querySelector('.btn-edit-book');
            btnEdit.onclick = (e) => {
                e.stopPropagation();
                this.openMetaModal(book);
            };

            const btnDel = card.querySelector('.btn-del-book');
            btnDel.onclick = async (e) => {
                e.stopPropagation();
                const msg = `⚠️ 确定要彻底销毁 <span style="color:#FF3B30; text-shadow:0 0 8px rgba(255,59,48,0.5);">《${book.title}》</span> 吗？<br><span style="font-size:12px; color:#888;">此操作将粉碎该宇宙的所有数据，绝对无法恢复。</span>`;
                if (await window.ansonConfirm(msg)) {
                    if (dataManager.deleteBook(book.id)) { this.renderBooks(); } 
                    else { alert("宇宙不能归零，请至少保留一部作品！"); }
                }
            };

            this.gridEl.appendChild(card);
        });

        // "新建" 卡片特殊处理
        const addCard = document.createElement('div');
        addCard.className = 'book-card book-card-add';
        addCard.dataset.focusColor = '#ffffff'; // 新建卡片的准星默认为纯白光晕
        addCard.innerHTML = `<div style="font-size: 40px; margin-bottom: 10px;">➕</div><div style="font-size: 16px; font-weight: bold;">创作新作品</div>`;
        addCard.onclick = () => { this.openMetaModal(null); };
        this.gridEl.appendChild(addCard);
        
        // ===================================================================
        // 🌟 注入 True Focus (动态专注场) 核心雷达跟踪逻辑
        // ===================================================================
        let frame = document.querySelector('.focus-frame');
        if (!frame) {
            frame = document.createElement('div');
            frame.className = 'focus-frame';
            // 🌟 全新星际 HUD 锁敌结构：内外层分离，彻底解决溢出与圆角问题
            frame.innerHTML = `
                <div class="focus-scan-container">
                    <div class="focus-scanline"></div>
                </div>
                <span class="focus-corner tl"></span>
                <span class="focus-corner tr"></span>
                <span class="focus-corner bl"></span>
                <span class="focus-corner br"></span>
            `;
            this.gridEl.appendChild(frame);
        } else {
            this.gridEl.appendChild(frame); // 确保节点在最后面以防被遮挡
        }

        const allCards = Array.from(this.gridEl.querySelectorAll('.book-card'));
        
        // 当鼠标彻底离开大厅时，不仅雷达框消失，标题也要重置回“作品库”
        this.gridEl.addEventListener('mouseleave', () => {
            this.gridEl.classList.remove('has-focus');
            frame.style.opacity = '0';
            allCards.forEach(c => c.classList.remove('focus-active'));
            // 🌟 核心：鼠标移出，让老虎机往回滚到初始状态
            this.animateTitle("作品库");
        });

        // 为每张卡片安装独立的光学雷达与书名提取器
        allCards.forEach(card => {
            card.addEventListener('mouseenter', () => {
                this.gridEl.classList.add('has-focus');
                allCards.forEach(c => c.classList.remove('focus-active'));
                card.classList.add('focus-active');
                
                frame.style.left = card.offsetLeft + 'px';
                frame.style.top = card.offsetTop + 'px';
                frame.style.width = card.offsetWidth + 'px';
                frame.style.height = card.offsetHeight + 'px';
                frame.style.opacity = '1';
                
                const fColor = card.dataset.focusColor || '#00C6FF';
                frame.style.setProperty('--focus-color', fColor);

                // 🌟 核心引擎启动：悬停在此时刻，瞬间提取底层卡片的书名，喂给老虎机！
                if (card.classList.contains('book-card-add')) {
                    this.animateTitle("创作新篇");
                } else {
                    const bookId = card.dataset.id;
                    const books = dataManager.getBooksList();
                    const targetBook = books.find(b => b.id === bookId);
                    if (targetBook) this.animateTitle(targetBook.title);
                }
            });
        });
    }

    enterBook(bookId) {
        // 既然标题在悬停时已经轮换过了，点击时我们只需专心进行时空跃迁黑屏即可！
        dataManager.switchBook(bookId);
        
        const app = document.getElementById('bookshelf-app');
        if(app) {
            app.style.transition = 'all 0.6s cubic-bezier(0.25, 0.8, 0.25, 1)';
            app.style.filter = 'blur(25px) brightness(0.2)';
            app.style.transform = 'scale(0.95)';
        }

        let veil = document.createElement('div');
        veil.id = 'universal-jump-veil';
        veil.innerHTML = `
            <style>
                #universal-jump-veil {
                    position: fixed; top: 0; left: 0; width: 100vw; height: 100vh;
                    background: #050508; 
                    z-index: 2147483647; display: flex; flex-direction: column;
                    align-items: center; justify-content: center; opacity: 0; transition: opacity 0.5s ease;
                }
                #particle-canvas-bookshelf { position: absolute; top: 0; left: 0; width: 100%; height: 100%; z-index: 1; pointer-events: none; opacity: 0.8; }
                .loader-container { position: relative; z-index: 10; display: flex; flex-direction: column; align-items: center; }

                .text-ring-wrapper {
                    width: 140px; height: 140px; margin-bottom: 25px;
                    animation: spin-ring 6s linear infinite;
                    filter: drop-shadow(0 0 15px rgba(0, 198, 255, 0.6));
                    transition: filter 0.5s ease;
                }
                @keyframes spin-ring { 100% { transform: rotate(360deg); } }

                .loader-text { 
                    color: #ffffff; font-size: 16px; font-weight: 800; letter-spacing: 4px; 
                    margin-bottom: 25px; text-shadow: 0 0 10px rgba(0, 242, 254, 0.5); 
                    animation: pulse-text 1.5s ease-in-out infinite alternate; 
                    transition: all 0.3s ease; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
                }
                @keyframes pulse-text { 0% { opacity: 0.7; filter: brightness(0.8); } 100% { opacity: 1; filter: brightness(1.2); } }

                .loader-bar-track { 
                    width: 300px; height: 4px; background: rgba(255, 255, 255, 0.1); 
                    border-radius: 2px; overflow: hidden; margin-bottom: 15px; 
                    box-shadow: inset 0 1px 3px rgba(0,0,0,0.5); backdrop-filter: blur(4px);
                }
                .loader-bar-fill { 
                    height: 100%; width: 0%; 
                    background: linear-gradient(90deg, #0072FF 0%, #00C6FF 100%); 
                    box-shadow: 0 0 15px rgba(0, 198, 255, 0.8); transition: width 0.08s ease-out, background 0.3s; 
                }

                .loader-percent { 
                    color: #00C6FF; font-size: 15px; font-weight: 900; font-family: monospace; 
                    letter-spacing: 1px; transition: color 0.3s; text-shadow: 0 0 10px rgba(0,198,255,0.6);
                }
            </style>
            
            <canvas id="particle-canvas-bookshelf"></canvas>
            
            <div class="loader-container">
                <div class="text-ring-wrapper" id="ring-wrapper">
                    <svg viewBox="0 0 100 100" width="100%" height="100%">
                        <defs>
                            <linearGradient id="ringGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                                <stop id="stop1" offset="0%" stop-color="#00C6FF" />
                                <stop id="stop2" offset="100%" stop-color="#0072FF" />
                            </linearGradient>
                            <path id="text-path" d="M 50, 50 m -38, 0 a 38,38 0 1,1 76,0 a 38,38 0 1,1 -76,0" />
                        </defs>
                        <text font-size="12" font-family="Arial Black, sans-serif" font-weight="900" fill="url(#ringGrad)">
                            <textPath href="#text-path" startOffset="0%" textLength="238" lengthAdjust="spacingAndGlyphs">
                                ANSON AI • ANSON AI • ANSON AI • 
                            </textPath>
                        </text>
                    </svg>
                </div>
                <div class="loader-text" id="loader-status-text">正在进入·位面世界</div>
                <div class="loader-bar-track"><div id="loader-bar-fill" class="loader-bar-fill"></div></div>
                <div id="loader-percent" class="loader-percent">0%</div>
            </div>
        `;
        document.body.appendChild(veil);

        requestAnimationFrame(() => { veil.style.opacity = '1'; });

        const canvas = document.getElementById('particle-canvas-bookshelf');
        if (canvas) {
            const ctx = canvas.getContext('2d');
            let w = canvas.width = window.innerWidth;
            let h = canvas.height = window.innerHeight;
            const particles = [];
            const particleCount = 800; 
            const colors = ['rgba(138, 180, 248, ', 'rgba(216, 180, 226, ', 'rgba(255, 226, 181, ', 'rgba(224, 247, 250, ', 'rgba(255, 255, 255, '];

            class Particle {
                constructor() { this.reset(true); }
                reset(randomZ = false) {
                    const radius = Math.random() * (w * 1.2);
                    const angle = Math.random() * Math.PI * 2;
                    this.x = Math.cos(angle) * radius;
                    this.y = Math.sin(angle) * radius;
                    this.z = randomZ ? Math.random() * w : w; 
                    this.baseSize = Math.random() * 1.5 + 0.2; 
                    this.colorPrefix = colors[Math.floor(Math.random() * colors.length)];
                    this.baseOpacity = Math.random() * 0.5 + 0.2; 
                }
                update() {
                    this.z -= 3; 
                    const angle = 0.001; 
                    const newX = this.x * Math.cos(angle) - this.y * Math.sin(angle);
                    const newY = this.x * Math.sin(angle) + this.y * Math.cos(angle);
                    this.x = newX; this.y = newY;
                    if (this.z <= 1) this.reset(false);
                }
                draw() {
                    const scale = 400 / (400 + this.z);
                    const x2d = w / 2 + this.x * scale;
                    const y2d = h / 2 + this.y * scale;
                    const size = this.baseSize * scale;
                    let depthFade = 1;
                    if (this.z > w * 0.7) depthFade = (w - this.z) / (w * 0.3); 
                    const finalOpacity = Math.max(0, this.baseOpacity * depthFade);

                    ctx.beginPath(); ctx.arc(x2d, y2d, size, 0, Math.PI * 2);
                    ctx.fillStyle = this.colorPrefix + finalOpacity + ')'; ctx.fill();
                    if (size > 0.8 && finalOpacity > 0.1) {
                        ctx.shadowBlur = size * 3; ctx.shadowColor = this.colorPrefix + finalOpacity + ')';
                        ctx.fill(); ctx.shadowBlur = 0;
                    }
                }
            }

            for (let i = 0; i < particleCount; i++) particles.push(new Particle());
            function animate() { 
                if (!document.getElementById('particle-canvas-bookshelf')) return; 
                ctx.fillStyle = 'rgba(5, 5, 8, 0.4)';
                ctx.fillRect(0, 0, w, h); 
                particles.forEach(p => { p.update(); p.draw(); }); 
                requestAnimationFrame(animate); 
            }
            animate();
            window.addEventListener('resize', () => { 
                if (!canvas) return;
                w = canvas.width = window.innerWidth; h = canvas.height = window.innerHeight; 
            });
        }

        const pctEl = document.getElementById('loader-percent');
        const fill = document.getElementById('loader-bar-fill');
        const statusText = document.getElementById('loader-status-text');
        const stop1 = document.getElementById('stop1');
        const stop2 = document.getElementById('stop2');
        const ringWrapper = document.getElementById('ring-wrapper');

        let progress = 0;
        const interval = setInterval(() => {
            progress += Math.random() * 15 + 5; 
            if (progress >= 100) {
                progress = 100;
                clearInterval(interval);
                
                if (pctEl) pctEl.innerText = '100%';
                if (fill) fill.style.width = '100%';
                
                if (statusText) {
                    statusText.innerText = "神经链路链接成功";
                    statusText.style.color = "#34C759"; 
                    statusText.style.textShadow = "0 0 15px rgba(52, 199, 89, 0.6)";
                }
                if (pctEl) {
                    pctEl.style.color = "#34C759"; 
                    pctEl.style.textShadow = "0 0 10px rgba(52, 199, 89, 0.6)";
                }
                if (stop1 && stop2) {
                    stop1.setAttribute('stop-color', '#34C759'); 
                    stop2.setAttribute('stop-color', '#38ef7d');
                }
                if (ringWrapper) {
                    ringWrapper.style.filter = "drop-shadow(0 0 20px rgba(52, 199, 89, 0.8))";
                }
                if (fill) {
                    fill.style.background = "linear-gradient(90deg, #34C759 0%, #38ef7d 100%)"; 
                    fill.style.boxShadow = "0 0 15px rgba(52, 199, 89, 0.8)";
                }

                setTimeout(() => {
                    document.body.style.transition = 'opacity 0.4s ease'; 
                    document.body.style.opacity = '0';
                    setTimeout(() => { window.location.href = 'index.html'; }, 400);
                }, 800);
            } else {
                if (fill) fill.style.width = progress + '%'; 
                if (pctEl) pctEl.innerText = Math.floor(progress) + '%';
            }
        }, 60);
    }

    show() {
        if (this.appEl) {
            this.appEl.style.display = 'flex';
            setTimeout(() => { this.appEl.style.opacity = '1'; this.appEl.style.transform = 'translateY(0)'; }, 50);
        }
    }

    hide() {
        if (this.appEl) {
            this.appEl.style.opacity = '0';
            this.appEl.style.transform = 'translateY(-20px)';
            setTimeout(() => { this.appEl.style.display = 'none'; }, 400);
        }
    }
}

module.exports = new BookshelfUI();

// ===================================================================
// 🌟 宇宙流体力学引擎 (原生 WebGL 降维重构版)
// ===================================================================
function initSplashCursor() {
    if (document.getElementById('splash-cursor-canvas')) return; // 防重复生成

    // 1. 动态生成隐形量子画板
    const canvas = document.createElement('canvas');
    canvas.id = 'splash-cursor-canvas';
    // 核心 CSS：z-index:50 悬浮于书籍之上，pointer-events: none 保证鼠标绝对穿透！
    // 🌟 将 z-index 拔高到 100000，突破大厅背景的 99999 层级封锁！
    canvas.style.cssText = 'position: fixed; top: 0; left: 0; z-index: 100000; pointer-events: none; width: 100vw; height: 100vh; display: block;';
    document.body.appendChild(canvas);

    // 2. 物理参数配置
    let config = {
        SIM_RESOLUTION: 128,
        DYE_RESOLUTION: 1440,
        CAPTURE_RESOLUTION: 512,
        DENSITY_DISSIPATION: 4.5,
        VELOCITY_DISSIPATION: 2,
        PRESSURE: 0.1,
        PRESSURE_ITERATIONS: 20,
        CURL: 3,
        SPLAT_RADIUS: 0.2,
        SPLAT_FORCE: 6000,
        SHADING: true,
        COLOR_UPDATE_SPEED: 10,
        PAUSED: false,
        BACK_COLOR: { r: 0, g: 0, b: 0 },
        TRANSPARENT: true
    };

    function pointerPrototype() {
        this.id = -1; this.texcoordX = 0; this.texcoordY = 0;
        this.prevTexcoordX = 0; this.prevTexcoordY = 0;
        this.deltaX = 0; this.deltaY = 0; this.down = false;
        this.moved = false; this.color = [0, 0, 0];
    }

    let pointers = [new pointerPrototype()];

    // 3. 唤醒 WebGL 显卡接口
    const { gl, ext } = getWebGLContext(canvas);
    if (!ext.supportLinearFiltering) { config.DYE_RESOLUTION = 256; config.SHADING = false; }

    function getWebGLContext(canvas) {
        const params = { alpha: true, depth: false, stencil: false, antialias: false, preserveDrawingBuffer: false };
        let gl = canvas.getContext('webgl2', params);
        const isWebGL2 = !!gl;
        if (!isWebGL2) gl = canvas.getContext('webgl', params) || canvas.getContext('experimental-webgl', params);

        let halfFloat; let supportLinearFiltering;
        if (isWebGL2) {
            gl.getExtension('EXT_color_buffer_float');
            supportLinearFiltering = gl.getExtension('OES_texture_float_linear');
        } else {
            halfFloat = gl.getExtension('OES_texture_half_float');
            supportLinearFiltering = gl.getExtension('OES_texture_half_float_linear');
        }
        gl.clearColor(0.0, 0.0, 0.0, 0.0);

        const halfFloatTexType = isWebGL2 ? gl.HALF_FLOAT : halfFloat && halfFloat.HALF_FLOAT_OES;
        let formatRGBA, formatRG, formatR;

        if (isWebGL2) {
            formatRGBA = getSupportedFormat(gl, gl.RGBA16F, gl.RGBA, halfFloatTexType);
            formatRG = getSupportedFormat(gl, gl.RG16F, gl.RG, halfFloatTexType);
            formatR = getSupportedFormat(gl, gl.R16F, gl.RED, halfFloatTexType);
        } else {
            formatRGBA = getSupportedFormat(gl, gl.RGBA, gl.RGBA, halfFloatTexType);
            formatRG = getSupportedFormat(gl, gl.RGBA, gl.RGBA, halfFloatTexType);
            formatR = getSupportedFormat(gl, gl.RGBA, gl.RGBA, halfFloatTexType);
        }
        return { gl, ext: { formatRGBA, formatRG, formatR, halfFloatTexType, supportLinearFiltering } };
    }

    function getSupportedFormat(gl, internalFormat, format, type) {
        if (!supportRenderTextureFormat(gl, internalFormat, format, type)) {
            switch (internalFormat) {
                case gl.R16F: return getSupportedFormat(gl, gl.RG16F, gl.RG, type);
                case gl.RG16F: return getSupportedFormat(gl, gl.RGBA16F, gl.RGBA, type);
                default: return null;
            }
        }
        return { internalFormat, format };
    }

    function supportRenderTextureFormat(gl, internalFormat, format, type) {
        const texture = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texImage2D(gl.TEXTURE_2D, 0, internalFormat, 4, 4, 0, format, type, null);
        const fbo = gl.createFramebuffer();
        gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
        const status = gl.checkFramebufferStatus(gl.FRAMEBUFFER);
        return status === gl.FRAMEBUFFER_COMPLETE;
    }

    class Material {
        constructor(vertexShader, fragmentShaderSource) {
            this.vertexShader = vertexShader; this.fragmentShaderSource = fragmentShaderSource;
            this.programs = []; this.activeProgram = null; this.uniforms = [];
        }
        setKeywords(keywords) {
            let hash = 0;
            for (let i = 0; i < keywords.length; i++) hash += hashCode(keywords[i]);
            let program = this.programs[hash];
            if (program == null) {
                let fragmentShader = compileShader(gl.FRAGMENT_SHADER, this.fragmentShaderSource, keywords);
                program = createProgram(this.vertexShader, fragmentShader);
                this.programs[hash] = program;
            }
            if (program === this.activeProgram) return;
            this.uniforms = getUniforms(program);
            this.activeProgram = program;
        }
        bind() { gl.useProgram(this.activeProgram); }
    }

    class Program {
        constructor(vertexShader, fragmentShader) {
            this.uniforms = {}; this.program = createProgram(vertexShader, fragmentShader);
            this.uniforms = getUniforms(this.program);
        }
        bind() { gl.useProgram(this.program); }
    }

    function createProgram(vertexShader, fragmentShader) {
        let program = gl.createProgram();
        gl.attachShader(program, vertexShader); gl.attachShader(program, fragmentShader);
        gl.linkProgram(program);
        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) console.trace(gl.getProgramInfoLog(program));
        return program;
    }

    function getUniforms(program) {
        let uniforms = [];
        let uniformCount = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS);
        for (let i = 0; i < uniformCount; i++) {
            let uniformName = gl.getActiveUniform(program, i).name;
            uniforms[uniformName] = gl.getUniformLocation(program, uniformName);
        }
        return uniforms;
    }

    function compileShader(type, source, keywords) {
        source = addKeywords(source, keywords);
        const shader = gl.createShader(type);
        gl.shaderSource(shader, source); gl.compileShader(shader);
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) console.trace(gl.getShaderInfoLog(shader));
        return shader;
    }

    function addKeywords(source, keywords) {
        if (!keywords) return source;
        let keywordsString = '';
        keywords.forEach(keyword => { keywordsString += '#define ' + keyword + '\n'; });
        return keywordsString + source;
    }

    // --- Shader 着色器源码 ---
    const baseVertexShader = compileShader(gl.VERTEX_SHADER, `
        precision highp float; attribute vec2 aPosition; varying vec2 vUv; varying vec2 vL; varying vec2 vR; varying vec2 vT; varying vec2 vB; uniform vec2 texelSize;
        void main () { vUv = aPosition * 0.5 + 0.5; vL = vUv - vec2(texelSize.x, 0.0); vR = vUv + vec2(texelSize.x, 0.0); vT = vUv + vec2(0.0, texelSize.y); vB = vUv - vec2(0.0, texelSize.y); gl_Position = vec4(aPosition, 0.0, 1.0); }
    `);

    const copyShader = compileShader(gl.FRAGMENT_SHADER, `
        precision mediump float; precision mediump sampler2D; varying highp vec2 vUv; uniform sampler2D uTexture;
        void main () { gl_FragColor = texture2D(uTexture, vUv); }
    `);

    const clearShader = compileShader(gl.FRAGMENT_SHADER, `
        precision mediump float; precision mediump sampler2D; varying highp vec2 vUv; uniform sampler2D uTexture; uniform float value;
        void main () { gl_FragColor = value * texture2D(uTexture, vUv); }
    `);

    const displayShaderSource = `
        precision highp float; precision highp sampler2D; varying vec2 vUv; varying vec2 vL; varying vec2 vR; varying vec2 vT; varying vec2 vB; uniform sampler2D uTexture; uniform vec2 texelSize;
        void main () {
            vec3 c = texture2D(uTexture, vUv).rgb;
            #ifdef SHADING
                vec3 lc = texture2D(uTexture, vL).rgb; vec3 rc = texture2D(uTexture, vR).rgb; vec3 tc = texture2D(uTexture, vT).rgb; vec3 bc = texture2D(uTexture, vB).rgb;
                float dx = length(rc) - length(lc); float dy = length(tc) - length(bc);
                vec3 n = normalize(vec3(dx, dy, length(texelSize))); vec3 l = vec3(0.0, 0.0, 1.0);
                float diffuse = clamp(dot(n, l) + 0.7, 0.7, 1.0); c *= diffuse;
            #endif
            float a = max(c.r, max(c.g, c.b)); gl_FragColor = vec4(c, a);
        }
    `;

    const splatShader = compileShader(gl.FRAGMENT_SHADER, `
        precision highp float; precision highp sampler2D; varying vec2 vUv; uniform sampler2D uTarget; uniform float aspectRatio; uniform vec3 color; uniform vec2 point; uniform float radius;
        void main () {
            vec2 p = vUv - point.xy; p.x *= aspectRatio; vec3 splat = exp(-dot(p, p) / radius) * color;
            vec3 base = texture2D(uTarget, vUv).xyz; gl_FragColor = vec4(base + splat, 1.0);
        }
    `);

    const advectionShader = compileShader(gl.FRAGMENT_SHADER, `
        precision highp float; precision highp sampler2D; varying vec2 vUv; uniform sampler2D uVelocity; uniform sampler2D uSource; uniform vec2 texelSize; uniform vec2 dyeTexelSize; uniform float dt; uniform float dissipation;
        vec4 bilerp (sampler2D sam, vec2 uv, vec2 tsize) {
            vec2 st = uv / tsize - 0.5; vec2 iuv = floor(st); vec2 fuv = fract(st);
            vec4 a = texture2D(sam, (iuv + vec2(0.5, 0.5)) * tsize); vec4 b = texture2D(sam, (iuv + vec2(1.5, 0.5)) * tsize); vec4 c = texture2D(sam, (iuv + vec2(0.5, 1.5)) * tsize); vec4 d = texture2D(sam, (iuv + vec2(1.5, 1.5)) * tsize);
            return mix(mix(a, b, fuv.x), mix(c, d, fuv.x), fuv.y);
        }
        void main () {
            #ifdef MANUAL_FILTERING
                vec2 coord = vUv - dt * bilerp(uVelocity, vUv, texelSize).xy * texelSize; vec4 result = bilerp(uSource, coord, dyeTexelSize);
            #else
                vec2 coord = vUv - dt * texture2D(uVelocity, vUv).xy * texelSize; vec4 result = texture2D(uSource, coord);
            #endif
            float decay = 1.0 + dissipation * dt; gl_FragColor = result / decay;
        }
    `, ext.supportLinearFiltering ? null : ['MANUAL_FILTERING']);

    const divergenceShader = compileShader(gl.FRAGMENT_SHADER, `
        precision mediump float; precision mediump sampler2D; varying highp vec2 vUv; varying highp vec2 vL; varying highp vec2 vR; varying highp vec2 vT; varying highp vec2 vB; uniform sampler2D uVelocity;
        void main () {
            float L = texture2D(uVelocity, vL).x; float R = texture2D(uVelocity, vR).x; float T = texture2D(uVelocity, vT).y; float B = texture2D(uVelocity, vB).y;
            vec2 C = texture2D(uVelocity, vUv).xy;
            if (vL.x < 0.0) { L = -C.x; } if (vR.x > 1.0) { R = -C.x; } if (vT.y > 1.0) { T = -C.y; } if (vB.y < 0.0) { B = -C.y; }
            float div = 0.5 * (R - L + T - B); gl_FragColor = vec4(div, 0.0, 0.0, 1.0);
        }
    `);

    const curlShader = compileShader(gl.FRAGMENT_SHADER, `
        precision mediump float; precision mediump sampler2D; varying highp vec2 vUv; varying highp vec2 vL; varying highp vec2 vR; varying highp vec2 vT; varying highp vec2 vB; uniform sampler2D uVelocity;
        void main () {
            float L = texture2D(uVelocity, vL).y; float R = texture2D(uVelocity, vR).y; float T = texture2D(uVelocity, vT).x; float B = texture2D(uVelocity, vB).x;
            float vorticity = R - L - T + B; gl_FragColor = vec4(0.5 * vorticity, 0.0, 0.0, 1.0);
        }
    `);

    const vorticityShader = compileShader(gl.FRAGMENT_SHADER, `
        precision highp float; precision highp sampler2D; varying vec2 vUv; varying vec2 vL; varying vec2 vR; varying vec2 vT; varying vec2 vB; uniform sampler2D uVelocity; uniform sampler2D uCurl; uniform float curl; uniform float dt;
        void main () {
            float L = texture2D(uCurl, vL).x; float R = texture2D(uCurl, vR).x; float T = texture2D(uCurl, vT).x; float B = texture2D(uCurl, vB).x; float C = texture2D(uCurl, vUv).x;
            vec2 force = 0.5 * vec2(abs(T) - abs(B), abs(R) - abs(L)); force /= length(force) + 0.0001; force *= curl * C; force.y *= -1.0;
            vec2 velocity = texture2D(uVelocity, vUv).xy; velocity += force * dt; velocity = min(max(velocity, -1000.0), 1000.0); gl_FragColor = vec4(velocity, 0.0, 1.0);
        }
    `);

    const pressureShader = compileShader(gl.FRAGMENT_SHADER, `
        precision mediump float; precision mediump sampler2D; varying highp vec2 vUv; varying highp vec2 vL; varying highp vec2 vR; varying highp vec2 vT; varying highp vec2 vB; uniform sampler2D uPressure; uniform sampler2D uDivergence;
        void main () {
            float L = texture2D(uPressure, vL).x; float R = texture2D(uPressure, vR).x; float T = texture2D(uPressure, vT).x; float B = texture2D(uPressure, vB).x; float C = texture2D(uPressure, vUv).x; float divergence = texture2D(uDivergence, vUv).x;
            float pressure = (L + R + B + T - divergence) * 0.25; gl_FragColor = vec4(pressure, 0.0, 0.0, 1.0);
        }
    `);

    const gradientSubtractShader = compileShader(gl.FRAGMENT_SHADER, `
        precision mediump float; precision mediump sampler2D; varying highp vec2 vUv; varying highp vec2 vL; varying highp vec2 vR; varying highp vec2 vT; varying highp vec2 vB; uniform sampler2D uPressure; uniform sampler2D uVelocity;
        void main () {
            float L = texture2D(uPressure, vL).x; float R = texture2D(uPressure, vR).x; float T = texture2D(uPressure, vT).x; float B = texture2D(uPressure, vB).x;
            vec2 velocity = texture2D(uVelocity, vUv).xy; velocity.xy -= vec2(R - L, T - B); gl_FragColor = vec4(velocity, 0.0, 1.0);
        }
    `);

    const blit = (() => {
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, -1, 1, 1, 1, 1, -1]), gl.STATIC_DRAW);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array([0, 1, 2, 0, 2, 3]), gl.STATIC_DRAW);
        gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
        gl.enableVertexAttribArray(0);
        return (target, clear = false) => {
            if (target == null) {
                gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
            } else {
                gl.viewport(0, 0, target.width, target.height); gl.bindFramebuffer(gl.FRAMEBUFFER, target.fbo);
            }
            if (clear) { gl.clearColor(0.0, 0.0, 0.0, 1.0); gl.clear(gl.COLOR_BUFFER_BIT); }
            gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0);
        };
    })();

    let dye, velocity, divergence, curl, pressure;
    const copyProgram = new Program(baseVertexShader, copyShader);
    const clearProgram = new Program(baseVertexShader, clearShader);
    const splatProgram = new Program(baseVertexShader, splatShader);
    const advectionProgram = new Program(baseVertexShader, advectionShader);
    const divergenceProgram = new Program(baseVertexShader, divergenceShader);
    const curlProgram = new Program(baseVertexShader, curlShader);
    const vorticityProgram = new Program(baseVertexShader, vorticityShader);
    const pressureProgram = new Program(baseVertexShader, pressureShader);
    const gradienSubtractProgram = new Program(baseVertexShader, gradientSubtractShader);
    const displayMaterial = new Material(baseVertexShader, displayShaderSource);

    function initFramebuffers() {
        let simRes = getResolution(config.SIM_RESOLUTION);
        let dyeRes = getResolution(config.DYE_RESOLUTION);
        const texType = ext.halfFloatTexType; const rgba = ext.formatRGBA; const rg = ext.formatRG; const r = ext.formatR;
        const filtering = ext.supportLinearFiltering ? gl.LINEAR : gl.NEAREST;
        gl.disable(gl.BLEND);

        if (!dye) dye = createDoubleFBO(dyeRes.width, dyeRes.height, rgba.internalFormat, rgba.format, texType, filtering);
        else dye = resizeDoubleFBO(dye, dyeRes.width, dyeRes.height, rgba.internalFormat, rgba.format, texType, filtering);

        if (!velocity) velocity = createDoubleFBO(simRes.width, simRes.height, rg.internalFormat, rg.format, texType, filtering);
        else velocity = resizeDoubleFBO(velocity, simRes.width, simRes.height, rg.internalFormat, rg.format, texType, filtering);

        divergence = createFBO(simRes.width, simRes.height, r.internalFormat, r.format, texType, gl.NEAREST);
        curl = createFBO(simRes.width, simRes.height, r.internalFormat, r.format, texType, gl.NEAREST);
        pressure = createDoubleFBO(simRes.width, simRes.height, r.internalFormat, r.format, texType, gl.NEAREST);
    }

    function createFBO(w, h, internalFormat, format, type, param) {
        gl.activeTexture(gl.TEXTURE0); let texture = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, texture); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, param); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, param); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texImage2D(gl.TEXTURE_2D, 0, internalFormat, w, h, 0, format, type, null);
        let fbo = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0); gl.viewport(0, 0, w, h); gl.clear(gl.COLOR_BUFFER_BIT);
        return { texture, fbo, width: w, height: h, texelSizeX: 1.0 / w, texelSizeY: 1.0 / h, attach(id) { gl.activeTexture(gl.TEXTURE0 + id); gl.bindTexture(gl.TEXTURE_2D, texture); return id; } };
    }

    function createDoubleFBO(w, h, internalFormat, format, type, param) {
        let fbo1 = createFBO(w, h, internalFormat, format, type, param); let fbo2 = createFBO(w, h, internalFormat, format, type, param);
        return { width: w, height: h, texelSizeX: fbo1.texelSizeX, texelSizeY: fbo1.texelSizeY, get read() { return fbo1; }, set read(value) { fbo1 = value; }, get write() { return fbo2; }, set write(value) { fbo2 = value; }, swap() { let temp = fbo1; fbo1 = fbo2; fbo2 = temp; } };
    }

    function resizeFBO(target, w, h, internalFormat, format, type, param) {
        let newFBO = createFBO(w, h, internalFormat, format, type, param); copyProgram.bind(); gl.uniform1i(copyProgram.uniforms.uTexture, target.attach(0)); blit(newFBO); return newFBO;
    }

    function resizeDoubleFBO(target, w, h, internalFormat, format, type, param) {
        if (target.width === w && target.height === h) return target;
        target.read = resizeFBO(target.read, w, h, internalFormat, format, type, param); target.write = createFBO(w, h, internalFormat, format, type, param); target.width = w; target.height = h; target.texelSizeX = 1.0 / w; target.texelSizeY = 1.0 / h; return target;
    }

    function updateKeywords() { let displayKeywords = []; if (config.SHADING) displayKeywords.push('SHADING'); displayMaterial.setKeywords(displayKeywords); }

    updateKeywords(); initFramebuffers();
    let lastUpdateTime = Date.now(); let colorUpdateTimer = 0.0;

    function updateFrame() {
        const dt = calcDeltaTime();
        if (resizeCanvas()) initFramebuffers();
        updateColors(dt); applyInputs(); step(dt); render(null);
        requestAnimationFrame(updateFrame);
    }

    function calcDeltaTime() { let now = Date.now(); let dt = (now - lastUpdateTime) / 1000; dt = Math.min(dt, 0.016666); lastUpdateTime = now; return dt; }

    function resizeCanvas() {
        let width = scaleByPixelRatio(canvas.clientWidth); let height = scaleByPixelRatio(canvas.clientHeight);
        if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; return true; } return false;
    }

    function updateColors(dt) {
        colorUpdateTimer += dt * config.COLOR_UPDATE_SPEED;
        if (colorUpdateTimer >= 1) { colorUpdateTimer = wrap(colorUpdateTimer, 0, 1); pointers.forEach(p => { p.color = generateColor(); }); }
    }

    function applyInputs() { pointers.forEach(p => { if (p.moved) { p.moved = false; splatPointer(p); } }); }

    function step(dt) {
        gl.disable(gl.BLEND);
        curlProgram.bind(); gl.uniform2f(curlProgram.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY); gl.uniform1i(curlProgram.uniforms.uVelocity, velocity.read.attach(0)); blit(curl);
        vorticityProgram.bind(); gl.uniform2f(vorticityProgram.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY); gl.uniform1i(vorticityProgram.uniforms.uVelocity, velocity.read.attach(0)); gl.uniform1i(vorticityProgram.uniforms.uCurl, curl.attach(1)); gl.uniform1f(vorticityProgram.uniforms.curl, config.CURL); gl.uniform1f(vorticityProgram.uniforms.dt, dt); blit(velocity.write); velocity.swap();
        divergenceProgram.bind(); gl.uniform2f(divergenceProgram.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY); gl.uniform1i(divergenceProgram.uniforms.uVelocity, velocity.read.attach(0)); blit(divergence);
        clearProgram.bind(); gl.uniform1i(clearProgram.uniforms.uTexture, pressure.read.attach(0)); gl.uniform1f(clearProgram.uniforms.value, config.PRESSURE); blit(pressure.write); pressure.swap();
        pressureProgram.bind(); gl.uniform2f(pressureProgram.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY); gl.uniform1i(pressureProgram.uniforms.uDivergence, divergence.attach(0));
        for (let i = 0; i < config.PRESSURE_ITERATIONS; i++) { gl.uniform1i(pressureProgram.uniforms.uPressure, pressure.read.attach(1)); blit(pressure.write); pressure.swap(); }
        gradienSubtractProgram.bind(); gl.uniform2f(gradienSubtractProgram.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY); gl.uniform1i(gradienSubtractProgram.uniforms.uPressure, pressure.read.attach(0)); gl.uniform1i(gradienSubtractProgram.uniforms.uVelocity, velocity.read.attach(1)); blit(velocity.write); velocity.swap();
        advectionProgram.bind(); gl.uniform2f(advectionProgram.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY); if (!ext.supportLinearFiltering) gl.uniform2f(advectionProgram.uniforms.dyeTexelSize, velocity.texelSizeX, velocity.texelSizeY);
        let velocityId = velocity.read.attach(0); gl.uniform1i(advectionProgram.uniforms.uVelocity, velocityId); gl.uniform1i(advectionProgram.uniforms.uSource, velocityId); gl.uniform1f(advectionProgram.uniforms.dt, dt); gl.uniform1f(advectionProgram.uniforms.dissipation, config.VELOCITY_DISSIPATION); blit(velocity.write); velocity.swap();
        if (!ext.supportLinearFiltering) gl.uniform2f(advectionProgram.uniforms.dyeTexelSize, dye.texelSizeX, dye.texelSizeY);
        gl.uniform1i(advectionProgram.uniforms.uVelocity, velocity.read.attach(0)); gl.uniform1i(advectionProgram.uniforms.uSource, dye.read.attach(1)); gl.uniform1f(advectionProgram.uniforms.dissipation, config.DENSITY_DISSIPATION); blit(dye.write); dye.swap();
    }

    function render(target) { gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.enable(gl.BLEND); drawDisplay(target); }

    function drawDisplay(target) {
        let width = target == null ? gl.drawingBufferWidth : target.width; let height = target == null ? gl.drawingBufferHeight : target.height;
        displayMaterial.bind(); if (config.SHADING) gl.uniform2f(displayMaterial.uniforms.texelSize, 1.0 / width, 1.0 / height);
        gl.uniform1i(displayMaterial.uniforms.uTexture, dye.read.attach(0)); blit(target);
    }

    function splatPointer(pointer) { let dx = pointer.deltaX * config.SPLAT_FORCE; let dy = pointer.deltaY * config.SPLAT_FORCE; splat(pointer.texcoordX, pointer.texcoordY, dx, dy, pointer.color); }

    function clickSplat(pointer) {
        const color = generateColor(); color.r *= 10.0; color.g *= 10.0; color.b *= 10.0;
        let dx = 10 * (Math.random() - 0.5); let dy = 30 * (Math.random() - 0.5); splat(pointer.texcoordX, pointer.texcoordY, dx, dy, color);
    }

    function splat(x, y, dx, dy, color) {
        splatProgram.bind(); gl.uniform1i(splatProgram.uniforms.uTarget, velocity.read.attach(0)); gl.uniform1f(splatProgram.uniforms.aspectRatio, canvas.width / canvas.height); gl.uniform2f(splatProgram.uniforms.point, x, y); gl.uniform3f(splatProgram.uniforms.color, dx, dy, 0.0); gl.uniform1f(splatProgram.uniforms.radius, correctRadius(config.SPLAT_RADIUS / 100.0)); blit(velocity.write); velocity.swap();
        gl.uniform1i(splatProgram.uniforms.uTarget, dye.read.attach(0)); gl.uniform3f(splatProgram.uniforms.color, color.r, color.g, color.b); blit(dye.write); dye.swap();
    }

    function correctRadius(radius) { let aspectRatio = canvas.width / canvas.height; if (aspectRatio > 1) radius *= aspectRatio; return radius; }

    function updatePointerDownData(pointer, id, posX, posY) {
        pointer.id = id; pointer.down = true; pointer.moved = false; pointer.texcoordX = posX / canvas.width; pointer.texcoordY = 1.0 - posY / canvas.height; pointer.prevTexcoordX = pointer.texcoordX; pointer.prevTexcoordY = pointer.texcoordY; pointer.deltaX = 0; pointer.deltaY = 0; pointer.color = generateColor();
    }

    function updatePointerMoveData(pointer, posX, posY, color) {
        pointer.prevTexcoordX = pointer.texcoordX; pointer.prevTexcoordY = pointer.texcoordY; pointer.texcoordX = posX / canvas.width; pointer.texcoordY = 1.0 - posY / canvas.height; pointer.deltaX = correctDeltaX(pointer.texcoordX - pointer.prevTexcoordX); pointer.deltaY = correctDeltaY(pointer.texcoordY - pointer.prevTexcoordY); pointer.moved = Math.abs(pointer.deltaX) > 0 || Math.abs(pointer.deltaY) > 0; pointer.color = color;
    }

    function updatePointerUpData(pointer) { pointer.down = false; }
    function correctDeltaX(delta) { let aspectRatio = canvas.width / canvas.height; if (aspectRatio < 1) delta *= aspectRatio; return delta; }
    function correctDeltaY(delta) { let aspectRatio = canvas.width / canvas.height; if (aspectRatio > 1) delta /= aspectRatio; return delta; }

    function generateColor() {
        let c = HSVtoRGB(Math.random(), 1.0, 1.0);
        // 🌟 亮度柔和化：调低至原本的 10%，恢复深邃宇宙中微弱而高级的半透明霓虹流光！
        c.r *= 0.15; 
        c.g *= 0.15; 
        c.b *= 0.15;
        return c;
    }

    function HSVtoRGB(h, s, v) {
        let r, g, b, i, f, p, q, t; i = Math.floor(h * 6); f = h * 6 - i; p = v * (1 - s); q = v * (1 - f * s); t = v * (1 - (1 - f) * s);
        switch (i % 6) { case 0: r = v; g = t; b = p; break; case 1: r = q; g = v; b = p; break; case 2: r = p; g = v; b = t; break; case 3: r = p; g = q; b = v; break; case 4: r = t; g = p; b = v; break; case 5: r = v; g = p; b = q; break; default: break; }
        return { r, g, b };
    }
    function wrap(value, min, max) { const range = max - min; if (range === 0) return min; return ((value - min) % range) + min; }
    function getResolution(resolution) {
        let aspectRatio = gl.drawingBufferWidth / gl.drawingBufferHeight; if (aspectRatio < 1) aspectRatio = 1.0 / aspectRatio; const min = Math.round(resolution); const max = Math.round(resolution * aspectRatio); if (gl.drawingBufferWidth > gl.drawingBufferHeight) return { width: max, height: min }; else return { width: min, height: max };
    }
    function scaleByPixelRatio(input) { const pixelRatio = window.devicePixelRatio || 1; return Math.floor(input * pixelRatio); }
    function hashCode(s) { if (s.length === 0) return 0; let hash = 0; for (let i = 0; i < s.length; i++) { hash = (hash << 5) - hash + s.charCodeAt(i); hash |= 0; } return hash; }

    function handleMouseDown(e) { let pointer = pointers[0]; let posX = scaleByPixelRatio(e.clientX); let posY = scaleByPixelRatio(e.clientY); updatePointerDownData(pointer, -1, posX, posY); clickSplat(pointer); }
    let firstMouseMoveHandled = false;
    function handleMouseMove(e) {
        let pointer = pointers[0]; let posX = scaleByPixelRatio(e.clientX); let posY = scaleByPixelRatio(e.clientY);
        if (!firstMouseMoveHandled) { let color = generateColor(); updatePointerMoveData(pointer, posX, posY, color); firstMouseMoveHandled = true; } else { updatePointerMoveData(pointer, posX, posY, pointer.color); }
    }
    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mousemove', handleMouseMove);

    updateFrame();
}