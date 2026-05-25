// src/modules/chapter-sys.js
// [Phase 17 Refined] 章节列表系统
// 职责：渲染列表、显示摘要状态徽章

class ChapterSystem {
    constructor() {
        this.container = null;
        this.activeId = null;
    }

    init() {
        this.container = document.getElementById('new-chapter-list');
    }

    // 新增 summaries 参数
    render(chapters, currentId, summaries = {}, callbacks) {
        if (!this.container) return;
        this.activeId = currentId;
        this.container.innerHTML = ''; 

        chapters.forEach(ch => {
            const el = document.createElement('div');
            el.className = `sys-list-item ${ch.id === currentId ? 'active' : ''}`;
    // --- [DELETE START：从该行起始选中] ---
            
            // 标题区
// --- [DELETE END：选中结束] ---
// === [AI-Beacon: ChapterSys_DragEngine_V1] ===
// [Feature]: 为每个章节卡片注入 H5 原生拖拽能力 (draggable) 及其物理反馈逻辑
// ============================================
            el.draggable = true; 
            el.style.webkitUserDrag = 'element'; // [核心修复1] 强制突破 core.css 的全局 -webkit-user-drag: none 封锁
            el.dataset.id = ch.id;

            // 1. 拖拽开始：记录身份并施加半透明幽灵状态
            el.addEventListener('dragstart', (e) => {
                this.draggedElementId = ch.id;
                e.dataTransfer.effectAllowed = 'move';
                e.dataTransfer.setData('text/plain', ch.id); // [核心修复2] 补充必需的 payload，否则 Chromium 会直接掐断拖拽
                setTimeout(() => el.style.opacity = '0.4', 0);
            });

            // 2. 拖拽悬停：阻止默认行为，并为目标着陆点增加视觉反馈（蓝色边框高亮）
            el.addEventListener('dragover', (e) => {
                e.preventDefault(); 
                e.dataTransfer.dropEffect = 'move';
                if (this.draggedElementId !== ch.id) {
                    el.style.border = '1px solid var(--accent)';
                    el.style.transform = 'translateX(5px)'; // 提示插入位置
                }
            });

            // 3. 拖拽离开：恢复目标着陆点的原本样式
            el.addEventListener('dragleave', () => {
                el.style.border = '';
                el.style.transform = '';
            });

            // 4. 拖拽释放(Drop)：呼叫数据中枢执行物理数组换位
            el.addEventListener('drop', (e) => {
                e.preventDefault();
                el.style.border = '';
                el.style.transform = '';
                
                if (this.draggedElementId && this.draggedElementId !== ch.id) {
                    const dataManager = require('./data-manager');
                    // 呼叫中枢进行数组换位
                    if (dataManager.reorderChapter(this.draggedElementId, ch.id)) {
                        // 换位成功后，触发外部传入的回调函数，让 renderer.js 重新渲染整个列表
                        if (callbacks.onSwitch) {
                            // 这里不切换 activeId，只要求刷新视图
                            const currentEditorId = dataManager.currentChapterId;
                            dataManager.switchChapter(currentEditorId); // 强刷
                            if (window.showIOSNotify) window.showIOSNotify("章节排序已保存");
                            
                            // 这里触发外层传入的空刷新（如果外层提供了的话，由于您的 renderer.js 里是重新 render 的，
                            // 我们这里借用 onSwitch() 触发整个页面的 update）
                            // 更好的方式是暴露一个通用的 onReorder 回调，但为了兼容您的 renderer.js 结构，
                            // 直接触发 onSwitch 传入当前章节即可达到刷新列表的目的。
                            callbacks.onSwitch(currentEditorId);
                        }
                    }
                }
            });

            // 5. 拖拽结束：无论成功失败，恢复自己的幽灵状态
            el.addEventListener('dragend', () => {
                el.style.opacity = '1';
                this.draggedElementId = null;
                // 兜底清理所有可能残留的边框
                Array.from(this.container.children).forEach(child => {
                    child.style.border = '';
                    child.style.transform = '';
                });
            });        
            
            // 标题区
            const titleRow = document.createElement('div');
            titleRow.style.flex = '1';
            titleRow.style.display = 'flex';
            titleRow.style.alignItems = 'center';
            titleRow.style.overflow = 'hidden';

            const titleSpan = document.createElement('span');
            titleSpan.className = 'sys-item-title';
            titleSpan.innerText = ch.title;
            titleRow.appendChild(titleSpan);

            // [核心修复] 摘要徽章 (Refined Badge)
            if (summaries && summaries[ch.id]) {
                const badge = document.createElement('span');
                badge.className = 'badge-refined';
                // [Feature/高维摘要阅读舱] [Context/徽章唤醒] [AI-Beacon/Badge-Click-Trigger]
                badge.innerText = '已提炼';
                badge.title = '点击查看结构化摘要';
                
                // 🌟 终极物理剥夺法则：只要鼠标悬停在徽章上，瞬间没收父节点(整张卡片)的拖拽权！
                badge.onmouseenter = () => { el.draggable = false; };
                // 鼠标离开时，归还父节点的拖拽权
                badge.onmouseleave = () => { el.draggable = true; };
                
                // 彻底恢复极其丝滑的【单次点击】唤醒！
                badge.onclick = (e) => {
                    e.preventDefault();
                    e.stopPropagation(); // 绝对阻断冒泡，防止触发外层章节切换
                    if (callbacks.onViewSummary) {
                        callbacks.onViewSummary(ch.title, summaries[ch.id]);
                    }
                };
                titleRow.appendChild(badge);
            }
            
            // 按钮容器
            const btnGroup = document.createElement('div');
            btnGroup.className = 'sys-btn-group';

            // 📂 储存路径
            const folderBtn = document.createElement('button');
            folderBtn.className = 'sys-icon-btn btn-folder'; 
            folderBtn.innerHTML = '📂'; // 或者用 SVG 图标更精致
            folderBtn.title = "打开储存位置";
            folderBtn.onclick = (e) => { e.stopPropagation(); callbacks.onOpenFolder && callbacks.onOpenFolder(); };

            // ⚡ 摘要按钮
            const sparkBtn = document.createElement('button');
            sparkBtn.className = 'sys-icon-btn btn-spark';
            sparkBtn.innerHTML = '⚡';
            sparkBtn.title = "生成摘要";
            sparkBtn.onclick = (e) => { e.stopPropagation(); callbacks.onSummary && callbacks.onSummary(ch.id); };

            btnGroup.appendChild(folderBtn);
            btnGroup.appendChild(sparkBtn);

            el.onclick = () => { if(callbacks.onSwitch) callbacks.onSwitch(ch.id); };

            el.appendChild(titleRow);
            el.appendChild(btnGroup);
            this.container.appendChild(el);
        });
    }
}

module.exports = new ChapterSystem();