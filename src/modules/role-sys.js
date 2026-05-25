// src/modules/role-sys.js
// [Phase 10.3] 角色列表系统 - 交互升级版
// 职责：渲染列表、处理选中高亮、双击打开

class RoleSystem {
    constructor() {
        this.container = null;
        this.selectedId = null; // 记录当前选中的角色ID
    }

    init() {
        this.container = document.getElementById('new-role-list');
        if (!this.container) console.error("RoleSystem: 容器未找到");
    }

    render(roles, onOpenModal) {
        if (!this.container) return;
        this.container.innerHTML = '';

        if (!roles || roles.length === 0) {
            this.container.innerHTML = `<div style="text-align:center; color:#999; font-size:12px; margin-top:20px;">暂无角色档案<br>请点击"读取角色"</div>`;
            return;
        }

        roles.forEach(role => {
            const el = document.createElement('div');
            // 动态判断选中状态
            const isActive = this.selectedId === role.id;
            el.className = `sys-list-item ${isActive ? 'active' : ''}`;
            el.dataset.id = role.id;
            
            // 1. 内容构建
            const infoDiv = document.createElement('div');
            infoDiv.style.display = 'flex'; infoDiv.style.alignItems = 'center'; infoDiv.style.overflow = 'hidden';

            const nameSpan = document.createElement('span');
            nameSpan.className = 'sys-item-title';
            nameSpan.innerText = role.name;
            
            const levelSpan = document.createElement('span');
            levelSpan.style.fontSize = '10px';
            levelSpan.style.background = 'rgba(0,0,0,0.05)';
            levelSpan.style.padding = '2px 6px';
            levelSpan.style.borderRadius = '4px';
            levelSpan.style.marginLeft = '8px';
            levelSpan.style.color = '#666';
            levelSpan.innerText = role.level || '未知';

            infoDiv.appendChild(nameSpan);
            infoDiv.appendChild(levelSpan);

            const editBtn = document.createElement('button');
            editBtn.className = 'sys-icon-btn';
            editBtn.innerHTML = '📝';
            editBtn.title = "编辑档案";
            
            // 按钮点击：直接打开
            editBtn.onclick = (e) => {
                e.stopPropagation();
                if(onOpenModal) onOpenModal(role);
            };

            el.appendChild(infoDiv);
            el.appendChild(editBtn);
            this.container.appendChild(el);

            // 2. 交互逻辑绑定 (单击选中，双击打开)
            el.onclick = () => {
                this.highlightItem(role.id);
            };

            el.ondblclick = () => {
                if(onOpenModal) onOpenModal(role);
            };
        });
    }

    // 高亮逻辑
    highlightItem(id) {
        this.selectedId = id;
        // 移除旧高亮
        const prev = this.container.querySelector('.sys-list-item.active');
        if(prev) prev.classList.remove('active');
        // 添加新高亮
        const curr = this.container.querySelector(`.sys-list-item[data-id="${id}"]`);
        if(curr) curr.classList.add('active');
    }
}

module.exports = new RoleSystem();