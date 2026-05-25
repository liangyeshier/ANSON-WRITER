// src/modules/tag-system.js
// 标签与交互系统：负责角色技能胶囊的渲染、拖拽、备注管理 [Phase 8.0 New Module]

class TagSystem {
    constructor() {
        this.currentTags = {}; // 暂存当前正在编辑的角色标签数据
        this.draggedTag = null; // 拖拽状态
        this.editingState = { field: '', index: -1 }; // 备注编辑状态
        
        // 字段映射字典
        this.fieldMap = { 
            'realm': '境界', 'method': '功法', 'martial': '武道', 'tag': '标签', 
            'alchemy': '丹道', 'array': '阵法', 'medical': '医术', 'forging': '锻造', 
            'physical': '肉身', 'spiritual': '神识', 'summon': '召唤', 'deity': '神祇' 
        };
    }

    init() {
        this.bindGlobalEvents();
        this.bindMemoEvents();
        console.log('TagSystem: 交互逻辑已独立挂载');
    }

    // --- 1. 数据加载与解析 ---
    
    // 从角色对象中加载所有标签数据到暂存区
    loadRoleTags(role) {
        this.currentTags = {};
        const fields = Object.keys(this.fieldMap);
        
        fields.forEach(f => {
            let val = role[f];
            this.currentTags[f] = [];
            if (val) {
                if (typeof val === 'string' && val.startsWith('[')) {
                    try { 
                        this.currentTags[f] = JSON.parse(val); 
                    } catch(e) { 
                        this.currentTags[f] = [{ text: val, memo: '' }]; 
                    }
                } else if (typeof val === 'string') {
                    this.currentTags[f] = [{ text: val, memo: '' }];
                }
            }
            this.renderField(f);
        });
    }

    // 导出当前暂存区的所有标签数据（用于保存）
    exportAllTags() {
        return this.currentTags;
    }

    // 清空重置（新建角色时调用）
    reset() {
        this.currentTags = {};
        const fields = Object.keys(this.fieldMap);
        fields.forEach(f => {
            this.currentTags[f] = [];
            this.renderField(f);
        });
        
        // 清空输入框
        document.querySelectorAll('.tag-input-real').forEach(i => i.value = '');
    }

    // --- 2. 事件绑定 ---

    bindGlobalEvents() {
        // 绑定所有 tag-input-real 的回车事件
        const inputs = document.querySelectorAll('.tag-input-real');
        inputs.forEach(input => {
            // 移除旧监听器（如果有），防止重复
            const newClone = input.cloneNode(true);
            input.parentNode.replaceChild(newClone, input);
            
            // 绑定新逻辑
            newClone.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    const text = newClone.value.trim();
                    const field = newClone.dataset.field;
                    if (text) {
                        this.addTag(field, text);
                        newClone.value = '';
                    }
                }
            });
            
            // 点击空白处聚焦输入框
            newClone.parentElement.onclick = (e) => {
                if (e.target === newClone.parentElement) newClone.focus();
            };

            // 绑定容器的拖拽放置事件
            this.bindContainerDragEvents(newClone.parentElement);
        });
    }

    bindContainerDragEvents(container) {
        container.addEventListener('dragover', (e) => {
            e.preventDefault();
            e.dataTransfer.dropEffect = 'move';
            container.style.boxShadow = '0 0 0 2px var(--accent)';
        });

        container.addEventListener('dragleave', (e) => {
            container.style.boxShadow = '';
        });

        container.addEventListener('drop', (e) => {
            e.preventDefault();
            container.style.boxShadow = '';
            
            if (!this.draggedTag) return;
            
            const targetField = container.getAttribute('data-field');
            const { field: sourceField, index: sourceIndex } = this.draggedTag;
            
            if (!targetField || !sourceField || (sourceField === targetField)) return;
            
            this.moveTagData(sourceField, sourceIndex, targetField);
            this.draggedTag = null;
        });
    }

    bindMemoEvents() {
        const btnSave = document.getElementById('btn-save-memo');
        const btnClose = document.getElementById('btn-close-memo');
        
        if (btnSave) {
            btnSave.onclick = () => {
                const memoText = document.getElementById('memo-input').value;
                const nameText = document.getElementById('memo-name-input').value.trim();
                
                const { field, index } = this.editingState;
                if (field && index > -1 && this.currentTags[field]) {
                    if (nameText) this.currentTags[field][index].text = nameText;
                    this.currentTags[field][index].memo = memoText;
                    
                    if (window.showIOSNotify) window.showIOSNotify("技能信息已更新");
                    document.getElementById('memo-modal').style.display = 'none';
                    this.renderField(field);
                }
            };
        }

        if (btnClose) {
            btnClose.onclick = () => document.getElementById('memo-modal').style.display = 'none';
        }
    }

    // --- 3. 核心逻辑 ---

    addTag(field, text, memo = '') {
        if (!this.currentTags[field]) this.currentTags[field] = [];
        this.currentTags[field].push({ text, memo });
        this.renderField(field);
    }

    moveTagData(sourceField, sourceIndex, targetField) {
        if (!this.currentTags[sourceField] || !this.currentTags[sourceField][sourceIndex]) return;
        
        const tagData = this.currentTags[sourceField][sourceIndex];
        this.currentTags[sourceField].splice(sourceIndex, 1);
        
        if (!this.currentTags[targetField]) this.currentTags[targetField] = [];
        this.currentTags[targetField].push(tagData);
        
        this.renderField(sourceField);
        this.renderField(targetField);
        
        const label = this.fieldMap[targetField] || targetField;
        if (window.showIOSNotify) window.showIOSNotify(`已移动到 [${label}]`);
    }

    // --- 4. 渲染逻辑 ---

    renderField(field) {
        const container = document.getElementById(`con-${field}`);
        if (!container) return;
        
        // 清除旧胶囊
        const existingTags = container.querySelectorAll('.skill-capsule');
        existingTags.forEach(t => t.remove());
        
        const tagsData = this.currentTags[field] || [];
        const input = container.querySelector('input'); // 保持输入框在最后
        
        tagsData.forEach((tagData, index) => {
            const capsule = document.createElement('div');
            capsule.className = 'skill-capsule';
            capsule.draggable = true;
            capsule.style.background = this.getColorForField(field, index);
            capsule.style.cursor = 'grab';
            
            // 文本 + 删除按钮
            capsule.innerHTML = `<span>${tagData.text}</span><span class="skill-capsule-remove">×</span>`;
            
            // 绑定拖拽开始
            capsule.addEventListener('dragstart', (e) => {
                this.draggedTag = { field, index };
                e.dataTransfer.effectAllowed = 'move';
                e.dataTransfer.setData('text/plain', JSON.stringify(this.draggedTag));
                capsule.style.opacity = '0.5';
            });
            
            // 绑定拖拽结束
            capsule.addEventListener('dragend', (e) => {
                capsule.style.opacity = '1';
                this.draggedTag = null;
            });

            // 绑定删除
            capsule.querySelector('.skill-capsule-remove').onclick = (e) => {
                e.stopPropagation();
                this.currentTags[field].splice(index, 1);
                this.renderField(field);
            };
            
            // 绑定双击编辑
            capsule.ondblclick = (e) => {
                e.stopPropagation();
                this.openMemoModal(field, index);
            };
            
            container.insertBefore(capsule, input);
        });
    }

    openMemoModal(field, index) {
        this.editingState = { field, index };
        const tag = this.currentTags[field][index];
        
        const nameInput = document.getElementById('memo-name-input');
        if(nameInput) nameInput.value = tag.text;
        
        document.getElementById('memo-input').value = tag.memo || '';
        document.getElementById('memo-modal').style.display = 'flex';
        document.getElementById('memo-input').focus();
    }

    getColorForField(field, index) {
        const fixedColors = {
            'realm': 'hsl(190, 90%, 45%)', 
            'method': 'hsl(350, 80%, 60%)', 
            'martial': 'hsl(30, 90%, 55%)',
            'alchemy': 'hsl(140, 70%, 45%)', 
            'array': 'hsl(260, 70%, 60%)', 
            'medical': 'hsl(170, 80%, 40%)',
            'forging': 'hsl(20, 80%, 50%)', 
            'physical': 'hsl(0, 0%, 40%)', 
            'spiritual': 'hsl(220, 90%, 60%)',
            'summon': 'hsl(280, 80%, 50%)', 
            'deity': 'hsl(50, 90%, 50%)'
        };
        
        if (fixedColors[field]) return fixedColors[field];
        
        const hues = [210, 280, 160, 340, 30, 200, 260, 45];
        const hue = hues[index % hues.length];
        return `hsl(${hue}, 80%, 60%)`;
    }
}

module.exports = new TagSystem();