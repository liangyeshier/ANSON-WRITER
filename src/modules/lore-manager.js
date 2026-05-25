// src/modules/lore-manager.js
// [Phase 131 Fixed] 设定管理器 - 跨平台打包存储修复版
// 修复：剥离 fs 模块，全面接入 electron-store，解决 macOS 打包后文件无读写权限导致崩溃的问题

const Store = require('electron-store');
const store = new Store();

class LoreManager {
    constructor() {
        this.data = [];
        this.isVisible = false;
        // 确保单例初始化
        setTimeout(() => this.init(), 100); 
    }

    init() {
        this.loadData();
        this.injectUI();
        console.log('LoreManager: 设定控制台已挂载 (Store 存储版)');
    }

    // 🌟 [单书物理隔离版] 使用 electron-store 读取当前书籍的专属设定数据
    loadData() {
        try {
            const dataManager = require('./data-manager');
            const currentBookId = dataManager.currentBookId || 'default_book';
            // 使用 bookId 作为前缀，实现绝对物理隔离！
            this.data = store.get(`anson_lore_data_${currentBookId}`) || [];
        } catch (e) {
            console.error('LoreManager: 读取数据失败', e);
            this.data = [];
        }
    }

    // === [AI-Beacon: Lore_Refresh_Hook_V1] ===
    // 🌟 [动态隔离通讯口] 允许外部核心在切换书籍时，强行刷新设定面板
    refreshForNewBook() {
        console.log('LoreManager: 侦测到时空跃迁，正在重载专属设定舱...');
        this.loadData();
        // 如果当前抽屉是打开状态，立即重绘画布
        if (this.isVisible) {
            this.renderList();
        }
    }

    // 🌟 [单书物理隔离版] 将设定数据存入当前书籍的专属隔离舱
    saveData() {
        try {
            const dataManager = require('./data-manager');
            const currentBookId = dataManager.currentBookId || 'default_book';
            // 使用 bookId 作为前缀
            store.set(`anson_lore_data_${currentBookId}`, this.data);
        } catch (e) {
            console.error('LoreManager: 保存数据失败', e);
            alert('保存设定失败，请检查系统存储权限');
        }
    }

    addCharacter(payload, oldTag, oldDesc) {
        let name, tag, desc, vision, bone, face, demeanor, traits, personality;
        
        // 兼容旧版的传参 (name, tag, desc)
        if (typeof payload === 'string') {
            name = payload; tag = oldTag || ''; desc = oldDesc || '';
            personality = desc; // 旧版描述顺滑迁移到内在性格
        } else {
            name = payload.name; tag = payload.tag;
            vision = payload.vision; bone = payload.bone; face = payload.face; demeanor = payload.demeanor;
            traits = payload.traits; personality = payload.personality; desc = payload.desc;
            if (!personality && desc) personality = desc; 
        }

        if (!name) {
            if(window.showIOSNotify) window.showIOSNotify('❌ 角色名不能为空');
            else alert('角色名不能为空');
            return false;
        }
        
        const newChar = {
            id: Date.now().toString(),
            name: name.trim(),
            tag: (tag || '').trim(),
            vision: (vision || '').trim(),
            bone: (bone || '').trim(),
            face: (face || '').trim(),
            demeanor: (demeanor || '').trim(),
            traits: (traits || '').trim(),
            personality: (personality || '').trim(),
            desc: (desc || personality || '').trim(), 
            createAt: new Date().toISOString()
        };
        this.data.unshift(newChar); 
        this.saveData();
        this.renderList(); 
        if(window.showIOSNotify) window.showIOSNotify('✅ 6维设定已物理刻录');
        return true;
    }

    // 🌟 [高阶功能] 跨界连线查杀与双向抹除
    // [Feature/功能] 设定控制台删除警告 [Context/对应关联] data-manager的图谱雷达 [AI-Beacon] Lore_Cross_Delete_V1
    async deleteCharacter(id) {
        const itemToDelete = this.data.find(item => item.id === id);
        if (!itemToDelete) return;
        const name = itemToDelete.name || '该设定';

        const dataManager = require('./data-manager');
        let isBound = false;
        
        // 1. 动用数据中枢的雷达，嗅探图谱连线
        if (typeof dataManager.checkLoreEntityBinding === 'function') {
            isBound = dataManager.checkLoreEntityBinding(id);
        }
        
        let msg = `⚠️ 确定要将核心设定 <span style="color:#FF3B30; text-shadow:0 0 8px rgba(255,59,48,0.5);">【${name}】</span> 彻底抹除吗？`;
        
        // 2. 如果查出羁绊，触发红屏警告！
        if (isBound) {
            msg = `
                <div style="color:#FF3B30; font-size:16px; font-weight:900; margin-bottom:10px; letter-spacing:1px;">[ 🚨 跨界连线崩塌警告 ]</div>
                <div style="font-size:14px; margin-bottom:10px;">设定 <span style="color:#FFD700;">【${name}】</span> 已在【全息图谱】中建立因果羁绊！</div>
                <div style="color:#AF52DE; font-size:13px; font-weight:bold; background:rgba(175,82,222,0.1); padding:8px; border-radius:6px; border:1px solid rgba(175,82,222,0.3); line-height:1.5;">
                    在此删除将连带斩断图谱中的所有连线，导致物理不可逆的记忆损坏！<br>是否强制执行？
                </div>
            `;
        }

        if (await window.ansonConfirm(msg)) {
            // 3. 执行终极抹杀！
            if (isBound && typeof dataManager.deleteVirtualEntityFromLore === 'function') {
                // 如果有连线，直接抛给 dataManager 执行“双杀”
                await dataManager.deleteVirtualEntityFromLore('lore_' + id);
            } else {
                // 没有连线，走普通的本地删除
                this.data = this.data.filter(item => item.id !== id);
                this.saveData();
                this.renderList();
            }
            
            // 4. 视觉同步：如果图谱当前是打开的，强制它刷新重绘，让连线瞬间消失
            if (window.holographicGraph && typeof window.holographicGraph.refresh === 'function') {
                window.holographicGraph.refresh();
            }
        }
    }

    injectUI() {
        const existing = document.getElementById('lore-drawer');
        if (existing) existing.remove();

        const drawer = document.createElement('div');
        drawer.id = 'lore-drawer';
        drawer.style.zIndex = '9000'; 
        
        drawer.innerHTML = `
            <div class="lore-header">
                <h3 style="display:flex; align-items:center; gap:5px; margin:0;">
                    📜 设定控制台
                </h3>
                <div style="display:flex; gap:12px; align-items:center;">
                    <button id="lore-help-btn" title="新手指南" style="cursor:pointer;">?</button>
                    
                    <button id="lore-close-btn" title="关闭" style="cursor:pointer; position:relative; z-index:9001; pointer-events:all;">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
                            <line x1="18" y1="6" x2="6" y2="18"></line>
                            <line x1="6" y1="6" x2="18" y2="18"></line>
                        </svg>
                    </button>
                </div>
            </div>
            
            <div class="lore-input-area">
                <input type="text" id="lore-name" placeholder="名称 (如: 云天河 / 蜀山)" autocomplete="off" />
                <input type="text" id="lore-tag" placeholder="身份标签 (如: 剑修, 热血, 主角)" autocomplete="off" />
                <textarea id="lore-desc" placeholder="简要描述 (AI将读取此内容作为上下文参考)..."></textarea>
                <button id="lore-add-btn">✨ 写入设定库</button>
            </div>

            <div class="lore-list" id="lore-list-container"></div>
            
            <div id="lore-guide-overlay" style="display:none; position:absolute; top:0; left:0; width:100%; height:100%; background:var(--bg-app); z-index:9002; flex-direction:column; padding:25px; box-sizing:border-box;">
                <h3 style="margin-top:0; color:var(--accent); border-bottom:1px solid var(--border); padding-bottom:10px;">📘 新手使用指南</h3>
                <div style="flex:1; overflow-y:auto; font-size:13px; color:var(--text-primary); line-height:1.8;">
                    <p><strong>这是什么？</strong><br>这是给 AI 看的“备忘录”。当你在这里记录了人物或地点，AI 在写作时就会“认识”他们。</p>
                    <p><strong>怎么填？(示范)</strong></p>
                    <ul style="padding-left:15px; margin:5px 0; color:var(--text-sec);">
                        <li><strong>名称：</strong>萧炎</li>
                        <li><strong>标签：</strong>莫欺少年穷，炼药师，异火</li>
                        <li><strong>描述：</strong>随身带着老爷爷，性格坚毅，擅长扮猪吃虎。</li>
                    </ul>
                </div>
                <button id="lore-guide-close" class="jelly-btn" style="height:40px; margin-top:15px;">我学会了</button>
            </div>
        `;
        document.body.appendChild(drawer);

        const closeBtn = drawer.querySelector('#lore-close-btn');
        if(closeBtn) {
            closeBtn.onclick = (e) => {
                e.stopPropagation();
                this.toggle(false); 
            };
        }

        const helpBtn = drawer.querySelector('#lore-help-btn');
        const guideCloseBtn = drawer.querySelector('#lore-guide-close');
        if(helpBtn) helpBtn.onclick = () => this.showGuide(true);
        if(guideCloseBtn) guideCloseBtn.onclick = () => this.showGuide(false);
        
        const addBtn = drawer.querySelector('#lore-add-btn');
        if(addBtn) {
            addBtn.onclick = () => {
                const nameInp = drawer.querySelector('#lore-name');
                const tagInp = drawer.querySelector('#lore-tag');
                const descInp = drawer.querySelector('#lore-desc');

                if (this.addCharacter(nameInp.value, tagInp.value, descInp.value)) {
                    nameInp.value = '';
                    tagInp.value = '';
                    descInp.value = '';
                }
            };
        }
    }

    renderList() {
        const container = document.getElementById('lore-list-container');
        if (!container) return;
        
        container.innerHTML = ''; 
        
        if (this.data.length === 0) {
            container.innerHTML = `<div style="text-align:center; color:rgba(255,255,255,0.3); margin-top:30px; font-size:13px; font-family:'Courier New', monospace; letter-spacing:1px;"><br>等待因果刻录...</div>`;
            return;
        }

        this.data.forEach(item => {
            // 🌟 1. 智能分词裂变
            const rawTags = item.tag || "";
            const tagArray = rawTags.split(/[,，、\s]+/).map(t => t.trim()).filter(t => t.length > 0);
            const tagsHtml = tagArray.length > 0 
                ? tagArray.map(t => `<span class="lore-tag" style="border-color:#00C6FF; color:#00C6FF; background:rgba(0,198,255,0.05);">${t}</span>`).join('') 
                : `<span class="lore-tag" style="opacity: 0.3; border-color: transparent;">暂无系统定位</span>`;

            // 🌟 2. 组装终极机甲卡片 HTML (直接内联插值，彻底杜绝 TypeScript 的重复声明报错！同时实现强行分行排版)
            const card = document.createElement('div');
            card.className = 'lore-card';
            card.style.cssText = "background: rgba(0,0,0,0.4); border: 1px solid rgba(0,198,255,0.2); border-left: 3px solid #00C6FF; border-radius: 0; padding: 15px; margin-bottom: 12px; position: relative; transition: all 0.3s; clip-path: polygon(10px 0, 100% 0, 100% calc(100% - 10px), calc(100% - 10px) 100%, 0 100%, 0 10px); cursor: pointer;";
            card.title = "双击卡片以唤醒重塑引擎"; // 鼠标悬浮时的提示
            
            card.innerHTML = `
                <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:10px; border-bottom:1px solid rgba(255,255,255,0.05); padding-bottom:8px;">
                    <div style="display:flex; align-items:center; gap:10px;">
                        <span style="font-family:'Microsoft YaHei', sans-serif; font-size:16px; font-weight:900; color:#fff; text-shadow:0 0 8px rgba(255,255,255,0.3);">${item.name}</span>
                        <span style="font-size:10px; color:rgba(0,198,255,0.4); font-family:'Courier New', monospace; border:1px solid rgba(0,198,255,0.2); padding:2px 4px; border-radius:2px; pointer-events:none;">[双击重塑]</span>
                    </div>
                    <div style="display:flex; gap:6px; flex-wrap:wrap; justify-content:flex-end;">${tagsHtml}</div>
                </div>
                <div style="font-size:13px; line-height:1.6; font-family:'Microsoft YaHei', sans-serif; color:rgba(255,255,255,0.85);">
                    ${item.vision ? `<div style="margin-bottom:6px;"><span style="color:#FF9500; font-weight:900;">[绝对视觉]</span> ${item.vision}</div>` : ""}
                    ${item.bone ? `<div style="margin-bottom:6px;"><span style="color:#00C6FF; font-weight:900;">[骨相]</span> ${item.bone}</div>` : ""}
                    ${item.face ? `<div style="margin-bottom:6px;"><span style="color:#00C6FF; font-weight:900;">[五官]</span> ${item.face}</div>` : ""}
                    ${item.demeanor ? `<div style="margin-bottom:6px;"><span style="color:#00C6FF; font-weight:900;">[神态]</span> ${item.demeanor}</div>` : ""}
                    ${item.traits ? `<div style="margin-bottom:6px;"><span style="color:#34C759; font-weight:900;">[外在特质]</span> ${item.traits}</div>` : ""}
                    ${item.personality ? `<div style="margin-bottom:2px;"><span style="color:#AF52DE; font-weight:900;">[内在性格]</span> ${item.personality}</div>` : (item.desc ? `<div style="margin-bottom:2px;"><span style="color:#AF52DE; font-weight:900;">[核心设定]</span> ${item.desc}</div>` : "")}
                </div>
                
                <button class="lore-del-btn" data-id="${item.id}" style="position:absolute; bottom:12px; right:15px; background:transparent; border:1px solid rgba(255,59,48,0.4); color:#FF3B30; padding:4px 12px; font-size:12px; font-weight:bold; cursor:pointer; clip-path: polygon(6px 0, 100% 0, 100% calc(100% - 6px), calc(100% - 6px) 100%, 0 100%, 0 6px); transition:0.3s; z-index:10;">抹杀</button>
            `;
            
            // 绑定机甲悬浮特效
            card.onmouseenter = () => { card.style.borderColor = "#00C6FF"; card.style.boxShadow = "0 5px 20px rgba(0,198,255,0.2)"; };
            card.onmouseleave = () => { card.style.borderColor = "rgba(0,198,255,0.2)"; card.style.boxShadow = "none"; };
            
            // 🌟 绑定双击事件，唤醒重塑引擎
            card.ondblclick = () => this.openEditModal(item);

            const delBtn = card.querySelector('.lore-del-btn');
            if(delBtn) {
                delBtn.onmouseenter = () => { delBtn.style.background = "#FF3B30"; delBtn.style.color = "#000"; };
                delBtn.onmouseleave = () => { delBtn.style.background = "transparent"; delBtn.style.color = "#FF3B30"; };
                delBtn.onclick = (e) => { e.stopPropagation(); this.deleteCharacter(e.target.dataset.id); }; // 阻止冒泡，防止误触发双击
            }
            
            container.appendChild(card);
        });
    }

openEditModal(item) {
        let modal = document.getElementById('lore-edit-modal');
        if (!modal) {
            const html = `
                <div id="lore-edit-modal" class="modal-overlay" style="z-index: 100050; display: none; backdrop-filter: blur(15px); -webkit-backdrop-filter: blur(15px); align-items: center; justify-content: center; position: fixed; top: 0; left: 0; width: 100vw; height: 100vh;">
                    <div style="width: 620px; background: linear-gradient(135deg, rgba(16, 20, 26, 0.95) 0%, rgba(6, 8, 12, 0.98) 100%); border: 1px solid rgba(0, 198, 255, 0.3); border-left: 4px solid #00C6FF; box-shadow: 0 20px 60px rgba(0,0,0,0.9); display: flex; flex-direction: column; position: relative; clip-path: polygon(24px 0, 100% 0, 100% calc(100% - 24px), calc(100% - 24px) 100%, 0 100%, 0 24px);">
                        <div style="padding: 20px 30px 15px 30px; display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid rgba(0, 198, 255, 0.15); background: rgba(0,0,0,0.6);">
                            <span style="font-family:'Microsoft YaHei', sans-serif; font-weight:900; font-size:16px; color:#00C6FF; letter-spacing: 2px; text-shadow: 0 0 10px rgba(0, 198, 255, 0.5);">重塑设定档案 (EDIT)</span>
                            <button id="btn-close-lore-edit" class="btn-wah-close" title="关闭 (ESC)">×</button>
                        </div>
                        <div class="role-scroll-area" style="padding: 25px 30px; overflow-y:auto; max-height:65vh; position: relative; display: block !important;">
                            <input type="hidden" id="edit-lore-id">
                            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 20px;">
                                <div><span style="font-family:'Microsoft YaHei', sans-serif; font-size:12px; color:#00C6FF; font-weight:bold; margin-bottom:6px; display:block;">> 设定名称</span><input type="text" id="edit-lore-name" class="role-input-pro" style="color:#00C6FF; font-weight:bold;"></div>
                                <div><span style="font-family:'Microsoft YaHei', sans-serif; font-size:12px; color:#ccc; font-weight:bold; margin-bottom:6px; display:block;">> 系统定位</span><input type="text" id="edit-lore-tag" class="role-input-pro"></div>
                                <div><span style="font-family:'Microsoft YaHei', sans-serif; font-size:12px; color:#FF9500; font-weight:bold; margin-bottom:6px; display:block;">> 绝对视觉</span><input type="text" id="edit-lore-vision" class="role-input-pro" style="border-left: 2px solid #FF9500;"></div>
                                <div><span style="font-family:'Microsoft YaHei', sans-serif; font-size:12px; color:#FF9500; font-weight:bold; margin-bottom:6px; display:block;">> 神态气质</span><input type="text" id="edit-lore-demeanor" class="role-input-pro" style="border-left: 2px solid #FF9500;"></div>
                                <div><span style="font-family:'Microsoft YaHei', sans-serif; font-size:12px; color:#FF9500; font-weight:bold; margin-bottom:6px; display:block;">> 骨相轮廓</span><input type="text" id="edit-lore-bone" class="role-input-pro" style="border-left: 2px solid #FF9500;"></div>
                                <div><span style="font-family:'Microsoft YaHei', sans-serif; font-size:12px; color:#FF9500; font-weight:bold; margin-bottom:6px; display:block;">> 五官细节</span><input type="text" id="edit-lore-face" class="role-input-pro" style="border-left: 2px solid #FF9500;"></div>
                            </div>
                            <div style="margin-bottom: 20px;">
                                <span style="font-family:'Microsoft YaHei', sans-serif; font-size:12px; color:#34C759; font-weight:bold; margin-bottom:6px; display:block;">> 外在特质 (物理印记与习惯)</span>
                                <textarea id="edit-lore-traits" class="role-input-pro" style="height: 60px; resize: none; border-left: 2px solid #34C759; line-height:1.5;"></textarea>
                            </div>
                            <div>
                                <span style="font-family:'Microsoft YaHei', sans-serif; font-size:12px; color:#AF52DE; font-weight:bold; margin-bottom:6px; display:block;">> 内在性格 (灵魂与决策基座)</span>
                                <textarea id="edit-lore-personality" class="role-input-pro" style="height: 70px; resize: none; border-left: 2px solid #AF52DE; line-height:1.5;"></textarea>
                            </div>
                        </div>
                        <div style="padding: 15px 30px 25px 30px; display:flex; background: rgba(0,0,0,0.4); border-top: 1px solid rgba(0, 198, 255, 0.15);">
                            <button id="btn-save-lore-edit" class="role-aegis-btn" style="--star-color: #00C6FF; width: 100%;">确立物理重塑</button>
                        </div>
                    </div>
                </div>
            `;
            document.body.insertAdjacentHTML('beforeend', html);
            
            document.getElementById('btn-close-lore-edit').onclick = () => {
                document.getElementById('lore-edit-modal').style.display = 'none';
            };
            
            document.getElementById('btn-save-lore-edit').onclick = () => {
                this.saveEditedLore();
            };
        }
        
        document.getElementById('edit-lore-id').value = item.id;
        document.getElementById('edit-lore-name').value = item.name || '';
        document.getElementById('edit-lore-tag').value = item.tag || '';
        document.getElementById('edit-lore-vision').value = item.vision || '';
        document.getElementById('edit-lore-demeanor').value = item.demeanor || '';
        document.getElementById('edit-lore-bone').value = item.bone || '';
        document.getElementById('edit-lore-face').value = item.face || '';
        document.getElementById('edit-lore-traits').value = item.traits || '';
        document.getElementById('edit-lore-personality').value = item.personality || item.desc || '';
        
        modal = document.getElementById('lore-edit-modal');
        modal.style.display = 'flex';
    }
    
    saveEditedLore() {
        const id = document.getElementById('edit-lore-id').value;
        const name = document.getElementById('edit-lore-name').value.trim();
        if(!name) { 
            if(window.showIOSNotify) window.showIOSNotify("❌ 设定名称不可为空！");
            else alert("设定名称不可为空！"); 
            return; 
        }
        
        // 查找并覆写底层数组
        const index = this.data.findIndex(d => d.id === id);
        if(index > -1) {
            this.data[index].name = name;
            this.data[index].tag = document.getElementById('edit-lore-tag').value.trim();
            this.data[index].vision = document.getElementById('edit-lore-vision').value.trim();
            this.data[index].demeanor = document.getElementById('edit-lore-demeanor').value.trim();
            this.data[index].bone = document.getElementById('edit-lore-bone').value.trim();
            this.data[index].face = document.getElementById('edit-lore-face').value.trim();
            this.data[index].traits = document.getElementById('edit-lore-traits').value.trim();
            this.data[index].personality = document.getElementById('edit-lore-personality').value.trim();
            this.data[index].desc = this.data[index].personality; // 冗余同步防崩坏
            
            this.saveData();
            this.renderList(); // 触发刚刚写好的无错分行渲染
            document.getElementById('lore-edit-modal').style.display = 'none';
            if(window.showIOSNotify) window.showIOSNotify("🔄 档案已完美重塑并写入主脑");
        }
    }

    toggle(forceState) {
        const drawer = document.getElementById('lore-drawer');
        if(!drawer) {
            this.injectUI(); 
            return;
        }

        if (typeof forceState === 'boolean') {
            this.isVisible = forceState;
        } else {
            this.isVisible = !this.isVisible;
        }

        if (this.isVisible) {
            drawer.classList.add('open');
            this.renderList();
        } else {
            drawer.classList.remove('open');
            this.showGuide(false);
        }
    }

    showGuide(show) {
        const guide = document.getElementById('lore-guide-overlay');
        if(guide) guide.style.display = show ? 'flex' : 'none';
    }
}

module.exports = new LoreManager();