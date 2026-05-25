// src/modules/role-ui.js
// [Phase 147 Final] 角色档案UI - 技能矩阵悬浮扩展 & 备注流转终极版
// 修复：拖拽复制 Bug、双击无弹窗 Bug、双行溢出智能下拉菜单

const dataManager = require('./data-manager');
const roleSys = require('./role-sys');

// 身份库定义
const NOVEL_IDENTITIES = {
    "主角阵营": ["天命主角", "核心配角", "核心次角", "配角", "次角"],
    "正派阵营": ["正派顶层", "正派核心", "正派基层", "正派边缘人"],
    "反派阵营": ["终极BOSS", "反派幕后推手", "反派核心", "反派中层", "反派基层", "反派摇摆派"],
    "中立阵营": ["中立顶层", "中立势力领袖", "中立中层战力", "中立基层", "跨界中立者"],
    "路人阵营": ["顶级路人", "核心路人", "普通路人", "功能型路人", "炮灰型路人"],
    "金手指/特殊": ["意识型金手指", "工具型金手指", "成长型金手指", "限制型金手指"]
};

// 铭牌样式映射
const IDENTITY_STYLES = {
    "天命主角": "badge-gold", "终极BOSS": "badge-red",
    "中立顶层": "badge-brown", "中立势力领袖": "badge-brown",
    "顶级路人": "badge-orange",
    "意识型金手指": "badge-cheat", "工具型金手指": "badge-cheat", "成长型金手指": "badge-cheat", "限制型金手指": "badge-cheat",
    "核心配角": "badge-blue", "反派幕后推手": "badge-purple", "正派顶层": "badge-cyan", "反派核心": "badge-dark-red", "路人/炮灰": "badge-gray", "炮灰型路人": "badge-gray"
};

class RoleUI {
    constructor() {
        this.currentRole = null;
        this.dragSrcEl = null; 
        this.observer = null;
        this.onSaveCallback = null; 
    }

    init() {
        this.injectDynamicStyles();
        this.startSidebarObserver();

        const bind = (id, fn) => { const el = document.getElementById(id); if(el) el.onclick = fn; };
        bind('btn-close-role', () => this.closeModal());
        bind('btn-save-role', () => this.saveRole());
        bind('btn-delete-role', () => this.deleteRole());

        document.querySelectorAll('.tag-input-real').forEach(input => {
            input.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') { e.preventDefault(); this.addTagFromInput(input); }
            });
        });
        this.initDropZones();
        console.log("RoleUI: 悬浮下拉胶囊矩阵与备注流转引擎已就绪");
    }

    injectDynamicStyles() {
        if (document.getElementById('role-badges-css')) return;
        const style = document.createElement('style');
        style.id = 'role-badges-css';
        style.innerHTML = `
            .role-badge-base {
                display: inline-flex !important; align-items: center; justify-content: center;
                padding: 2px 8px !important; border-radius: 4px !important;
                font-size: 10px !important; font-weight: 800 !important;
                line-height: 1.4 !important; margin-left: 6px !important;
                text-shadow: 0 1px 1px rgba(0,0,0,0.2); white-space: nowrap; vertical-align: middle; height: 18px;
            }
            .badge-gold { background: linear-gradient(135deg, #FFD700 0%, #FDB931 50%, #C09226 100%) !important; color: #583e03 !important; border: 1px solid rgba(255, 255, 255, 0.4); box-shadow: 0 0 8px rgba(255, 215, 0, 0.6) !important; animation: pulse-gold 3s infinite alternate; }
            @keyframes pulse-gold { 0% { box-shadow: 0 0 4px rgba(255, 215, 0, 0.4); } 100% { box-shadow: 0 0 12px rgba(255, 215, 0, 0.8); } }
            .badge-red { background: linear-gradient(135deg, #8B0000 0%, #FF0000 100%) !important; color: #FFFFFF !important; box-shadow: 0 0 8px rgba(255, 0, 0, 0.6) !important; animation: pulse-red 2s infinite alternate; }
            @keyframes pulse-red { 0% { transform: scale(1); } 100% { transform: scale(1.05); } }
            .badge-brown { background: linear-gradient(135deg, #8D6E63 0%, #3E2723 100%) !important; color: #FFF3E0 !important; border: 1px solid #D7CCC8; }
            .badge-orange { background: linear-gradient(135deg, #FF9966 0%, #FF5E62 100%) !important; color: white !important; }
            .badge-cheat { background: linear-gradient(45deg, #00C6FF, #0072FF, #9D50BB) !important; background-size: 200% 200%; color: white !important; animation: gradient-flow 3s ease infinite; }
            @keyframes gradient-flow { 0% { background-position: 0% 50%; } 50% { background-position: 100% 50%; } 100% { background-position: 0% 50%; } }
            .badge-blue { background: linear-gradient(135deg, #2193b0, #6dd5ed) !important; color: white !important; }
            .badge-purple { background: linear-gradient(135deg, #834d9b, #d04ed6) !important; color: white !important; }
            .badge-cyan { background: linear-gradient(135deg, #11998e, #38ef7d) !important; color: white !important; }
            .badge-dark-red { background: linear-gradient(135deg, #cb2d3e, #ef473a) !important; color: white !important; }
            .badge-gray { background: #e0e0e0 !important; color: #666 !important; }

            /* 🚨 V9.1 悬浮下拉已被物理切除，尺寸死锁交由 HTML 内联引擎管控 */
        `;
        document.head.appendChild(style);
    }

    startSidebarObserver() {
        const targetNodes = [ document.getElementById('new-role-list'), document.getElementById('role-list'), document.getElementById('pane-roles') ];
        const validTarget = targetNodes.find(n => n);
        if (!validTarget) { setTimeout(() => this.startSidebarObserver(), 1000); return; }
        const config = { childList: true, subtree: true, characterData: true };
        this.observer = new MutationObserver((mutations) => {
            if (this._scanTimeout) clearTimeout(this._scanTimeout);
            this._scanTimeout = setTimeout(() => this.scanAndColorizeSidebar(validTarget), 50);
        });
        this.observer.observe(validTarget, config);
        this.scanAndColorizeSidebar(validTarget);
    }

    scanAndColorizeSidebar(container) {
        if (!container) return;
        const candidates = container.querySelectorAll('span:not(.role-badge-base), div:not(.role-badge-base), small:not(.role-badge-base)');
        candidates.forEach(el => {
            const text = el.innerText.trim();
            if (IDENTITY_STYLES[text]) {
                const styleClass = IDENTITY_STYLES[text];
                el.classList.add('role-badge-base', styleClass);
                el.style.backgroundColor = ''; el.style.color = ''; el.style.border = '';
            }
        });
    }

    openModal(role, onSaveCallback = null) {
        this.currentRole = role || {};
        this.onSaveCallback = onSaveCallback;

        const modal = document.getElementById('role-modal');
        if(!modal) return;

        const setVal = (id, val) => { const el = document.getElementById(id); if(el) el.value = val || ''; };
        setVal('role-id', this.currentRole.id);
        setVal('role-name', this.currentRole.name);
        setVal('role-desc', this.currentRole.desc);
        setVal('role-gender', this.currentRole.gender);
        setVal('role-age', this.currentRole.age);
        // 🌟 读取生死簿
        setVal('role-start-chapter', this.currentRole.startChapter);
        setVal('role-end-chapter', this.currentRole.endChapter === 9999 ? '' : this.currentRole.endChapter);
        
        const titleEl = document.getElementById('role-modal-title');
        if(titleEl) titleEl.innerHTML = this.currentRole.name ? `👤 角色档案: <span style="color:white;">${this.currentRole.name}</span>` : '👤 新建维度角色';

        const typeInput = document.getElementById('role-level-input');
        const typeText = document.getElementById('role-level-text');
        const typeDropdown = document.getElementById('role-level-dropdown');
        const typeDisplay = document.getElementById('role-level-display');

        if (typeInput && typeText && typeDropdown) {
            typeInput.value = this.currentRole.level || '';
            typeText.innerText = this.currentRole.level || '-- 请选择身份 --';
            typeText.style.color = this.currentRole.level ? 'white' : 'rgba(255,255,255,0.5)';

            typeDropdown.innerHTML = '';
            for (const [groupName, options] of Object.entries(NOVEL_IDENTITIES)) {
                const groupDiv = document.createElement('div');
                groupDiv.className = 'role-opt-group';
                groupDiv.innerText = groupName;
                typeDropdown.appendChild(groupDiv);

                options.forEach(opt => {
                    const optDiv = document.createElement('div');
                    optDiv.className = 'role-opt-pro';
                    optDiv.innerText = opt;
                    optDiv.onclick = (e) => {
                        e.stopPropagation();
                        typeInput.value = opt;
                        typeText.innerText = opt;
                        typeText.style.color = 'white';
                        typeDropdown.style.display = 'none';
                        typeDisplay.style.borderColor = 'rgba(255,255,255,0.15)';
                        typeDisplay.style.boxShadow = 'none';
                    };
                    typeDropdown.appendChild(optDiv);
                });
            }

            if (typeDisplay) {
                typeDisplay.onclick = (e) => {
                    e.stopPropagation();
                    const isClosed = typeDropdown.style.display === 'none';
                    typeDropdown.style.display = isClosed ? 'block' : 'none';
                    typeDisplay.style.borderColor = isClosed ? '#AF52DE' : 'rgba(255,255,255,0.15)';
                    typeDisplay.style.boxShadow = isClosed ? '0 0 12px rgba(175,82,222,0.3)' : 'none';
                };
            }

            document.addEventListener('click', (e) => {
                if (typeDisplay && typeDropdown && !typeDisplay.contains(e.target) && !typeDropdown.contains(e.target)) {
                    typeDropdown.style.display = 'none';
                    typeDisplay.style.borderColor = 'rgba(255,255,255,0.15)';
                    typeDisplay.style.boxShadow = 'none';
                }
            });
        }

        const btnDel = document.getElementById('btn-delete-role');
        if(btnDel) btnDel.style.display = this.currentRole.id ? 'block' : 'none';

        document.querySelectorAll('.tag-input-container').forEach(con => {
            const input = con.querySelector('.tag-input-real');
            if (input) {
                input.style.background = 'transparent'; input.style.border = 'none'; input.style.color = 'white';
                con.innerHTML = ''; con.appendChild(input);
            }
        });

        const fields = ['tag', 'realm', 'method', 'martial', 'alchemy', 'array', 'medical', 'forging', 'physical', 'spiritual', 'summon', 'deity'];
        fields.forEach(field => {
            const container = document.getElementById(`con-${field}`);
            if(container && this.currentRole[field]) {
                let tags = [];
                try { tags = Array.isArray(this.currentRole[field]) ? this.currentRole[field] : JSON.parse(this.currentRole[field]); } catch(e) { tags = [this.currentRole[field]]; }
                if(Array.isArray(tags)) {
                    tags.forEach(rawTag => {
                        let cleanText = "";
                        let memoText = "";
                        // 🌟 深度兼容：解析包含备忘录的嵌套 JSON 对象
                        if (typeof rawTag === 'object' && rawTag !== null) {
                            cleanText = rawTag.name || rawTag.text || JSON.stringify(rawTag);
                            memoText = rawTag.memo || "";
                        } else { cleanText = String(rawTag); }
                        
                        if (cleanText.trim() !== "" && !cleanText.includes('[object Object]')) {
                            this.createCapsule(container, cleanText.replace(/"/g, ''), false, memoText);
                        }
                    });
                }
            }
        });

        const saveBtn = document.getElementById('btn-save-role');
        if (saveBtn) {
            saveBtn.onmouseover = () => { saveBtn.style.transform = 'translateY(-2px)'; saveBtn.style.boxShadow = '0 12px 35px rgba(175,82,222,0.6)'; };
            saveBtn.onmouseout = () => { saveBtn.style.transform = 'translateY(0)'; saveBtn.style.boxShadow = '0 6px 20px rgba(175,82,222,0.4)'; };
            saveBtn.onmousedown = () => { saveBtn.style.transform = 'translateY(1px) scale(0.98)'; };
        }

        modal.style.display = 'flex';
        if(typeDropdown) typeDropdown.style.display = 'none';
        if(typeDisplay) { typeDisplay.style.borderColor = 'rgba(255,255,255,0.15)'; typeDisplay.style.boxShadow = 'none'; }
    }

    closeModal() {
        const modal = document.getElementById('role-modal');
        if(modal) modal.style.display = 'none';
        this.currentRole = null;
        this.onSaveCallback = null; 
    }

    // 🌟 高维备注弹窗唤醒模块 (接管了您最新设计的高定 memo-modal)
    openMemoModal(cap) {
        const modal = document.getElementById('memo-modal');
        if(!modal) return;
        
        const nameInput = document.getElementById('memo-name-input');
        const memoInput = document.getElementById('memo-input');
        
        // 解析数据 (移除UI展示用的 📝 符号)
        const realName = cap.dataset.realName || cap.childNodes[0].textContent.replace(' 📝', '').trim();
        const memoData = cap.dataset.memo || '';
        
        nameInput.value = realName;
        memoInput.value = memoData;
        
        // 绑定独立保存
        const saveBtn = document.getElementById('btn-save-memo');
        saveBtn.onclick = () => {
            const newName = nameInput.value.trim();
            const newMemo = memoInput.value.trim();
            
            if(newName) {
                cap.dataset.realName = newName;
                cap.dataset.memo = newMemo;
                cap.childNodes[0].textContent = newName + (newMemo ? ' 📝' : '');
            }
            modal.style.display = 'none';
        };
        
        modal.style.display = 'flex';
        setTimeout(() => memoInput.focus(), 100);
    }

    initDropZones() {
        const containers = document.querySelectorAll('.tag-input-container');
        containers.forEach(con => {
            // 🌟 1. 物理锁死点击逻辑：严禁改变尺寸，点击容器空白处直接将光标锁定到内部的输入框！
            con.addEventListener('click', (e) => {
                const input = con.querySelector('.tag-input-real');
                if(input && e.target === con) {
                    input.focus();
                }
            });
            // (所有外部悬浮收起的反人类设计已被彻底物理拔除)

            // 🌟 2. 拖拽核心逻辑
            con.addEventListener('dragover', (e) => {
                e.preventDefault();
                con.style.boxShadow = 'inset 0 0 0 2px #AF52DE';
                e.dataTransfer.dropEffect = 'move';
            });
            con.addEventListener('dragleave', (e) => con.style.boxShadow = 'none');
            
            con.addEventListener('drop', (e) => {
                e.preventDefault();
                con.style.boxShadow = 'none';
                const tagText = e.dataTransfer.getData('text/plain');
                if(!tagText) return;
                
                // 🌟 核心修复 2：彻底斩断拖拽复制 Bug，物理转移胶囊
                let memo = "";
                let realName = tagText;
                if (this.dragSrcEl && this.dragSrcEl.parentNode) {
                    memo = this.dragSrcEl.dataset.memo || "";
                    realName = this.dragSrcEl.dataset.realName || tagText;
                    this.dragSrcEl.remove(); // 将原位置的胶囊物理粉碎！
                }
                
                this.createCapsule(con, realName, false, memo);
            });
        });
    }

    // 🌟 胶囊生成重构：支持备忘录注入与双击事件
    createCapsule(container, text, isError = false, memo = "") {
        if(!text) return;
        const input = container.querySelector('.tag-input-real');
        const cap = document.createElement('span');
        cap.className = 'skill-capsule';
        
        cap.dataset.realName = text;
        if (memo) cap.dataset.memo = memo;
        cap.innerText = text + (memo ? ' 📝' : '');
        
        cap.draggable = true;

        if (isError) { 
            cap.style.backgroundColor = '#FF3B30'; 
        } else { 
            const specialClass = IDENTITY_STYLES[text];
            if (specialClass) {
                cap.classList.add(specialClass); 
            } else {
                const colors = ['#007AFF', '#AF52DE', '#34C759', '#FF9500', '#5856D6', '#FF2D55'];
                cap.style.backgroundColor = colors[Math.abs(text.length) % colors.length];
                cap.style.color = 'white';
            }
        }
        
        // 拖拽挂载
        cap.addEventListener('dragstart', (e) => {
            this.dragSrcEl = cap;
            e.dataTransfer.effectAllowed = 'move';
            e.dataTransfer.setData('text/plain', cap.dataset.realName);
            setTimeout(() => cap.style.opacity = '0.4', 0);
        });
        cap.addEventListener('dragend', () => {
            cap.style.opacity = '1';
            this.dragSrcEl = null;
            document.querySelectorAll('.tag-input-container').forEach(c => c.style.boxShadow = 'none');
        });

        // 🌟 核心修复 1：补回丢失的鼠标双击事件，唤醒高定备注弹窗！
        cap.ondblclick = (e) => {
            e.stopPropagation();
            this.openMemoModal(cap);
        };
        
        const delBtn = document.createElement('span');
        delBtn.className = 'skill-capsule-remove';
        delBtn.innerHTML = ' ×';
        delBtn.onclick = (e) => { e.stopPropagation(); cap.remove(); };
        cap.appendChild(delBtn);
        container.insertBefore(cap, input);
    }

    addTagFromInput(inputElement) {
        const text = inputElement.value.trim();
        if(text) { this.createCapsule(inputElement.parentElement, text); inputElement.value = ''; }
    }

    saveRole() {
        try {
            const nameInput = document.getElementById('role-name');
            if(!nameInput || !nameInput.value.trim()) return alert("姓名不能为空");
            
            const selectedLevel = document.getElementById('role-level-input').value;
            const baseId = (this.currentRole && this.currentRole.id) ? this.currentRole.id : Date.now().toString();

            const updatedRole = {
                id: baseId,
                name: nameInput.value.trim(),
                level: selectedLevel,
                gender: document.getElementById('role-gender').value,
                age: document.getElementById('role-age').value,
                desc: document.getElementById('role-desc').value,
                // 🌟 写入生死簿：如果没有填，登场默认为第1章，退场默认为永生(9999章)
                startChapter: document.getElementById('role-start-chapter').value ? parseInt(document.getElementById('role-start-chapter').value) : 1,
                endChapter: document.getElementById('role-end-chapter').value ? parseInt(document.getElementById('role-end-chapter').value) : 9999,
                updatedAt: Date.now()
            };

            const fields = ['tag', 'realm', 'method', 'martial', 'alchemy', 'array', 'medical', 'forging', 'physical', 'spiritual', 'summon', 'deity'];
            fields.forEach(field => {
                const container = document.getElementById(`con-${field}`);
                if(container) {
                    const caps = container.querySelectorAll('.skill-capsule');
                    // 🌟 写入时深度封装，如果含有备注，则存入 object 结构
                    const tags = Array.from(caps).map(c => {
                        const name = c.dataset.realName || c.childNodes[0].textContent.replace(' 📝', '').trim();
                        const memo = c.dataset.memo || '';
                        return memo ? { name, memo } : name;
                    }).filter(t => t);
                    updatedRole[field] = JSON.stringify(tags);
                }
            });

            if (selectedLevel) {
                let tags = [];
                try { tags = JSON.parse(updatedRole.tag); } catch(e) { tags = []; }
                if (!tags.includes(selectedLevel)) {
                    tags.unshift(selectedLevel);
                    updatedRole.tag = JSON.stringify(tags);
                }
            }

            if (this.currentRole && this.currentRole.id) {
                dataManager.updateRole(updatedRole);
            } else {
                dataManager.addRole(updatedRole);
            }
            
            if(roleSys && roleSys.render) roleSys.render(dataManager.roles, (r) => this.openModal(r));
            
            if (this.onSaveCallback && typeof this.onSaveCallback === 'function') {
                this.onSaveCallback(updatedRole);
            }

            this.closeModal();
            if(window.showIOSNotify) window.showIOSNotify("🌌 角色档案已录入宇宙图谱");
        } catch(e) { alert("保存失败: " + e.message); }
    }
    
    async deleteRole() {
        if(!this.currentRole) return;
        const msg = `⚠️ 确定要将角色 <span style="color:#00C6FF; text-shadow:0 0 8px rgba(0,198,255,0.5);">【${this.currentRole.name}】</span> 彻底抹除吗？`;
        if(await window.ansonConfirm(msg)) {
            dataManager.deleteRole(this.currentRole.id);
            roleSys.render(dataManager.roles, (r) => this.openModal(r));
            this.closeModal();
        }
    }
}

module.exports = new RoleUI();