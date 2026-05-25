// src/modules/data-manager.js
// [Phase 140 Core] 数据中枢 - 全息书架第四维引擎 (Holographic Time-Space Sandbox)
// 升级：引入 entities 实体库（支持宗门/法宝），重构 getGraphData 适配章节时间轴与多维节点。

const Store = require('electron-store');
const store = new Store();

class DataManager {
    constructor() {
        // 1. 书架基础架构
        this.bookIndex = [];
        this.currentBookId = null;

        // 2. 当前选中书籍的内存沙盒 (🌟 引入 entities 万物实体库与四维沙盘)
        this.data = { 
            chapters: [], currentChapterId: null, roles: [], relationships: [], 
            lore: "", trash: [], summaries: {}, entities: [], timeline: [],
            worldMap: [], currentAnchorId: null 
        };
        
        this.loadBooksIndex();
    }

    // ============================================================
    // 1. 书架大厅与数据加载引擎
    // ============================================================
    loadBooksIndex() {
        console.group("🔍 DataManager: 加载多维度书架");

        this.bookIndex = store.get('anson_books_index') || [];
        const lastBookId = store.get('anson_last_book_id');

        // [核心安全机制] 如果是第一次升级到全息书架，执行无损迁移
        if (this.bookIndex.length === 0) {
            console.warn("⚠️ 首次本地开启全息书架架构，正在迁移旧宇宙数据...");
            const defaultBookId = 'book_' + Date.now();
            this.bookIndex.push({
                id: defaultBookId,
                title: '默认作品 (旧数据迁移)',
                updatedAt: Date.now()
            });
            store.set('anson_books_index', this.bookIndex);

            // 提取遗留旧数据
            const savedV2 = store.get('anson_data_v2') || {};
            const oldChapters = store.get('chapters') || [];
            const oldRoles = store.get('roles') || [];

            let migratedData = { ...savedV2 };
            if (Object.keys(migratedData).length === 0) {
                if (oldChapters.length > 0) migratedData.chapters = oldChapters;
                if (oldRoles.length > 0) migratedData.roles = oldRoles;
            }

            // 将旧数据封存入专属的默认书籍位面
            store.set(defaultBookId, migratedData);
            this.currentBookId = defaultBookId;
        } else {
            // 正常读取上一次访问的书
            this.currentBookId = lastBookId && this.bookIndex.some(b => b.id === lastBookId) ? lastBookId : this.bookIndex[0].id;
        }

        store.set('anson_last_book_id', this.currentBookId);
        
        // 挂载当前书籍的具体数据
        this.loadData();
        console.groupEnd();
    }

    loadData() {
        const bookData = store.get(this.currentBookId) || {};
        
        this.data = {
            chapters: [], currentChapterId: null, roles: [], relationships: [], lore: "", trash: [], summaries: {}, entities: [], longTextCache: {},
            ...bookData
        };

        // 兜底补全 (🌟 增加 entities 与 timeline)
        ['roles', 'chapters', 'relationships', 'trash', 'entities', 'timeline'].forEach(k => {
            if (!Array.isArray(this.data[k])) this.data[k] = [];
        });

        this.data.roles = this.data.roles.map(r => {
            if (!r.id) r.id = Date.now() + Math.random().toString();
            if (!r.name) r.name = "未知角色";
            return r;
        });

        if (this.data.chapters.length > 0 && !this.data.currentChapterId) {
            this.data.currentChapterId = this.data.chapters[0].id;
        }
    }

    // ============================================================
    // 2. 双向同步与书本调度
    // ============================================================
    saveData() {
        if (!this.currentBookId) return false;
        try {
            // 存入独立沙盒
            store.set(this.currentBookId, this.data);

            // 更新外部书架大厅的最后修改时间
            const bookIdx = this.bookIndex.findIndex(b => b.id === this.currentBookId);
            if (bookIdx !== -1) {
                this.bookIndex[bookIdx].updatedAt = Date.now();
                store.set('anson_books_index', this.bookIndex);
            }
            return true;
        } catch (e) { console.error("❌ Save Error:", e); return false; }
    }

    getBooksList() { return this.bookIndex; }

    // === [AI-Beacon: Strict_Book_Switch_Isolation_V1] ===
    switchBook(bookId) {
    this.saveData(); // 冻结当前数据
    this.currentBookId = bookId;
    store.set('anson_last_book_id', bookId);
    this.loadData(); // 挂载新数据

    // 🌟 物理绝缘防线：通知世界大纲舱进行硬重置，彻底阻断串库！
    try {
        const loreManager = require('./lore-manager');
        if (loreManager && typeof loreManager.refreshForNewBook === 'function') {
            loreManager.refreshForNewBook();
        }
    } catch (e) {
        console.error("切换书籍时未能刷新世界大纲: ", e);
    }
}

    createBook(title) {
        const newId = 'book_' + Date.now();
        this.bookIndex.push({ id: newId, title: title, updatedAt: Date.now() });
        store.set('anson_books_index', this.bookIndex);
        
        // 🌟 终极物理加固：初始化新书时，强制开辟包含“摘要(summaries)”、“大纲(lore)”、“时间轴(timeline)”在内的全维度绝对隔离沙箱！绝不给串书留任何缝隙！
        store.set(newId, { 
            chapters: [], 
            currentChapterId: null, 
            roles: [], 
            relationships: [], 
            lore: "", 
            trash: [], 
            summaries: {}, // 👈 确保新书摘要库绝对空白
            entities: [], 
            timeline: [], 
            worldMap: [], 
            currentAnchorId: null,
            longTextCache: {} // 🌟 新增：长文提炼增量记忆保险箱
        });
        return newId;
    }

    updateBookMeta(bookId, metaData) {
        const idx = this.bookIndex.findIndex(b => b.id === bookId);
        if (idx !== -1) {
            this.bookIndex[idx] = { ...this.bookIndex[idx], ...metaData, updatedAt: Date.now() };
            store.set('anson_books_index', this.bookIndex);
            return true;
        }
        return false;
    }

    deleteBook(bookId) {
        if (this.bookIndex.length <= 1) return false; // 必须留一本
        
        this.bookIndex = this.bookIndex.filter(b => b.id !== bookId);
        store.set('anson_books_index', this.bookIndex);
        
        // 彻底物理抹除该书的所有数据文件
        store.delete(bookId); 
        
        if (this.currentBookId === bookId) {
            this.switchBook(this.bookIndex[0].id);
        }
        return true;
    }

    // ============================================================
    // 3. Getters
    // ============================================================
    get chapters() { return this.data.chapters || []; }
    get roles() { return this.data.roles || []; }
    get currentChapterId() { return this.data.currentChapterId; }
    get currentChapter() { return this.data.chapters.find(c => c.id === this.data.currentChapterId) || null; }
    get trashBin() { return this.data.trash || []; }
    get chapterSummaries() { return this.data.summaries || {}; }

    // ============================================================
    // 4. 角色管理 (Human Roles)
    // ============================================================
    addRole(role) {
        if (!role.id) role.id = Date.now().toString();
        this.data.roles.push(role);
        this.saveData(); return role;
    }
    createRole(roleData) { return this.addRole(roleData); }

    updateRole(updatedRole) {
        let id, updates;
        if (typeof updatedRole === 'string') { id = updatedRole; updates = arguments[1]; } 
        else { id = updatedRole.id; updates = updatedRole; }

        // 🌟 1. 跨界设定台的双向同步
        if (String(id).startsWith('lore_')) {
            if (typeof this.updateVirtualEntityInLore === 'function') {
                this.updateVirtualEntityInLore(id, { name: updates.name, desc: updates.desc });
                if(window.showIOSNotify) window.showIOSNotify("⬢ 跨界角色档案已同步至【设定控制台】");
            }
        }

        // 🌟 2. 绝对物理写入宇宙图谱数据库
        if (!this.data.roles) this.data.roles = [];
        const idx = this.data.roles.findIndex(r => r.id === id);
        
        if (idx !== -1) { 
            // 原本就存在于图谱中的角色 -> 正常更新并合并属性
            this.data.roles[idx] = { ...this.data.roles[idx], ...updates }; 
        } else {
            // 🌟 核心突破：在图谱中找不到这个 ID！
            // 说明它是一个第一次被双击打开并保存的 lore_ 虚拟节点！
            // 直接将它连同原有的 ID (保留 lore_ 前缀) 作为真身强行插入角色库！
            const newMaterializedRole = { id: id, ...updates };
            this.data.roles.push(newMaterializedRole);
        }
        
        this.saveData(); 
        
        // 🌟 3. 强制唤醒图谱刷新，执行视觉排异与替换！
        try {
            const graphManager = require('./graph-manager');
            if (graphManager && typeof graphManager.refresh === 'function') {
                graphManager.refresh();
            }
        } catch(e) {}

        return true; 
    }

    deleteRole(id) {
        const beforeLen = this.data.roles.length;
        this.data.roles = this.data.roles.filter(r => r.id !== id);
        if (this.data.relationships) {
            this.data.relationships = this.data.relationships.filter(l => l.source !== id && l.target !== id);
        }
        if (this.data.roles.length !== beforeLen) { this.saveData(); return true; }
        return false;
    }

    // ============================================================
    // 4.5 🌟 [全新引擎] 万物实体管理 (势⼒/法宝/事件)
    // ============================================================
    get entities() { return this.data.entities || []; }

    addEntity(entity) {
        if (!entity.id) entity.id = 'ent_' + Date.now().toString();
        if (!this.data.entities) this.data.entities = [];
        this.data.entities.push(entity);
        this.saveData(); return entity;
    }

    updateEntity(id, updates) {
        if (!this.data.entities) this.data.entities = [];
        
        // 🌟 1. 双向通讯同步
        if (String(id).startsWith('lore_')) {
            if (typeof this.updateVirtualEntityInLore === 'function') {
                this.updateVirtualEntityInLore(id, { name: updates.name, desc: updates.desc });
                if(window.showIOSNotify) window.showIOSNotify("⬢ 跨界实体档案已同步至【设定控制台】");
            }
        }

        const idx = this.data.entities.findIndex(e => e.id === id);
        if (idx !== -1) {
            // 更新老实体
            this.data.entities[idx] = { ...this.data.entities[idx], ...updates };
        } else {
            // 🌟 2. 首次实体化：强行赋予肉身并写入图谱库！
            this.data.entities.push({ id: id, ...updates });
        }
        
        this.saveData();
        
        // 🌟 3. 强制唤醒图谱刷新
        try {
            const graphManager = require('./graph-manager');
            if (graphManager && typeof graphManager.refresh === 'function') {
                graphManager.refresh();
            }
        } catch(e) {}
        
        return true;
    }

    deleteEntity(id) {
        if (!this.data.entities) return false;
        const beforeLen = this.data.entities.length;
        this.data.entities = this.data.entities.filter(e => e.id !== id);
        if (this.data.relationships) {
            // 同步销毁该实体产⽣的所有因果连线
            this.data.relationships = this.data.relationships.filter(l => l.source !== id && l.target !== id);
        }
        if (this.data.entities.length !== beforeLen) { this.saveData(); return true; }
        return false;
    }

    // 🌟 [新增中枢桥梁] 从 Lore(世界设定) 提取虚拟实体，将其投射到全息宇宙！
    getVirtualEntitiesFromLore() {
        try {
            const loreManager = require('./lore-manager');
            if (!loreManager || !loreManager.data) return [];
            let virtualEntities = [];
            loreManager.data.forEach(item => {
                const vId = 'lore_' + item.id;
                
                // 🌟 [新增防撞墙]：核心排重！如果这个设定已经被玩家分类实体化了，
                // 它就已经活在 roles 或 entities 里了，这里绝不能再作为虚拟节点输出，防止重叠崩溃！
                const isMaterializedRole = this.data.roles && this.data.roles.some(r => r.id === vId);
                const isMaterializedEntity = this.data.entities && this.data.entities.some(e => e.id === vId);
                
                if (!isMaterializedRole && !isMaterializedEntity) {
                    virtualEntities.push({
                        id: vId,
                        name: item.name,
                        type: 'lore', // Special type for unclassified lore
                        desc: item.desc,
                        color: '#AF52DE',
                        size: 25,
                        font: { color: '#ffffff' }
                    });
                }
            });
            return virtualEntities;
        } catch(e) { return []; }
    }
    // 🌟 [新增中枢桥梁] 提供给 Lore Manager 查询：该设定是否在图谱中有因果连线？
    // [Feature/功能] 跨界连线查杀防具 [Context/对应关联] lore-manager.js 的删除前置校验 [AI-Beacon] Check_Lore_Binding_V1
    checkLoreEntityBinding(realLoreId) {
        const virtualId = 'lore_' + realLoreId;
        if (!this.data.relationships) return false;
        return this.data.relationships.some(l => l.source === virtualId || l.target === virtualId);
    }

    // 🌟 [新增中枢桥梁] 接收全息图谱的档案改写，反向更新 Lore(世界设定) 
    // [Feature/功能] 跨模块虚拟实体档案同步 [Context/对应关联] graph-manager.js 的保存操作 [AI-Beacon] Update_Virtual_Entity_V1
    updateVirtualEntityInLore(virtualId, updates) {
        try {
            const loreManager = require('./lore-manager');
            if (!loreManager || !loreManager.data) return false;
            
            const realLoreId = virtualId.replace('lore_', '');
            const idx = loreManager.data.findIndex(item => item.id === realLoreId);
            
            if (idx !== -1) {
                // 完美同步名称与描述，保留原有的 Tag 等其他属性不变
                if (updates.name) loreManager.data[idx].name = updates.name;
                if (updates.desc) loreManager.data[idx].desc = updates.desc;
                
                // 强制触发设定控制台的物理落盘与视图刷新
                loreManager.saveData();
                if (typeof loreManager.renderList === 'function') loreManager.renderList();
                
                // 同时触发数据中枢保存，确保图谱更新
                this.saveData(); 
                return true;
            }
            return false;
        } catch(e) {
            console.error("跨模块同步设定档案失败:", e);
            return false;
        }
    }

    // 🌟 [新增中枢桥梁] 接收来自全息图谱的指令，反向抹杀 Lore(世界设定) 中的源实体
    // [Feature/功能] 跨模块虚拟实体销毁 [Context/对应关联] graph-manager.js 的抹杀操作 [AI-Beacon] Delete_Virtual_Entity_V1
    async deleteVirtualEntityFromLore(virtualId) {
        try {
            let dataChanged = false;

            // 1. 斩断 Lore 设定控制台的源数据
            const loreManager = require('./lore-manager');
            if (loreManager && loreManager.data) {
                const realLoreId = virtualId.replace('lore_', '');
                const initialLen = loreManager.data.length;
                loreManager.data = loreManager.data.filter(item => item.id !== realLoreId);
                if (loreManager.data.length < initialLen) {
                    loreManager.saveData();
                    if (typeof loreManager.renderList === 'function') loreManager.renderList();
                    dataChanged = true;
                }
            }

            // 2. 🚨 核心修复：斩断全息图谱中可能已经凝聚出的实体化肉身 (角色库 / 实体库)
            if (this.data.roles) {
                const rLen = this.data.roles.length;
                this.data.roles = this.data.roles.filter(r => r.id !== virtualId);
                if (this.data.roles.length < rLen) dataChanged = true;
            }
            
            if (this.data.entities) {
                const eLen = this.data.entities.length;
                this.data.entities = this.data.entities.filter(e => e.id !== virtualId);
                if (this.data.entities.length < eLen) dataChanged = true;
            }

            // 3. 斩断所有因果连线
            if (this.data.relationships) {
                const relLen = this.data.relationships.length;
                this.data.relationships = this.data.relationships.filter(l => l.source !== virtualId && l.target !== virtualId);
                if (this.data.relationships.length < relLen) dataChanged = true;
            }

            // 4. 统一执行物理落盘
            if (dataChanged) {
                this.saveData();
                return true;
            }
            return false;
        } catch(e) {
            console.error("跨模块抹杀设定实体失败:", e);
            return false;
        }
    }

    // ============================================================
    // 5. 章节管理
    // ============================================================
    switchChapter(id) { 
        if (this.data.chapters.some(c => c.id === id)) { 
            this.data.currentChapterId = id; 
            this.saveData(); 
        } 
    }
    
    addChapter(title = "新章节") {
        const newCh = { id: Date.now().toString(), title: title, content: "", createdAt: Date.now(), updatedAt: Date.now() };
        this.data.chapters.push(newCh);
        this.data.currentChapterId = newCh.id;
        this.saveData(); return newCh.id;
    }
    createChapter(title) { return this.addChapter(title); }

    // 🌟 [升级] 细纲推演舱记忆接口：动态接纳 title, content, outline 和 aiSuggestion
    saveCurrentChapter(title, content, outline, aiSuggestion) {
        const ch = this.currentChapter;
        if (ch) { 
            if (title !== undefined) ch.title = title; 
            if (content !== undefined) ch.content = content; 
            if (outline !== undefined) ch.outline = outline; 
            if (aiSuggestion !== undefined) ch.aiSuggestion = aiSuggestion;
            ch.updatedAt = Date.now(); 
            this.saveData(); 
            return true; 
        }
        return false;
    }

    deleteChapter(id) {
        if (this.data.chapters.length <= 0) return false;
        const idx = this.data.chapters.findIndex(c => c.id === id);
        if (idx !== -1) {
            if (!this.data.trash) this.data.trash = [];
            this.data.trash.push({ ...this.data.chapters[idx], deletedAt: Date.now() });
            this.data.chapters.splice(idx, 1);
            if (id === this.data.currentChapterId) {
                this.data.currentChapterId = this.data.chapters.length > 0 ? this.data.chapters[Math.max(0, idx - 1)].id : null;
            }
            this.saveData(); return true;
        }
        return false;
    }

    reorderChapter(draggedId, targetId) {
        if (draggedId === targetId) return false;
        const chapters = this.data.chapters;
        const draggedIndex = chapters.findIndex(c => c.id === draggedId);
        const targetIndex = chapters.findIndex(c => c.id === targetId);
        if (draggedIndex === -1 || targetIndex === -1) return false;
        const [draggedItem] = chapters.splice(draggedIndex, 1);
        chapters.splice(targetIndex, 0, draggedItem);
        this.saveData(); return true;
    }

    // ============================================================
    // 5.5 🌟 剧情编年史时间轴管理 (Timeline Core)
    // ============================================================
    get timelineEvents() { return this.data.timeline || []; }
    
    addTimelineEvent(event) {
        if (!event.id) event.id = 'tl_' + Date.now() + '_' + Math.floor(Math.random()*1000);
        if (!this.data.timeline) this.data.timeline = [];
        this.data.timeline.push(event);
        // 按章节先后顺序自动排序
        this.data.timeline.sort((a, b) => {
            const ca = a.chapter !== null && a.chapter !== undefined ? a.chapter : 99999;
            const cb = b.chapter !== null && b.chapter !== undefined ? b.chapter : 99999;
            return ca - cb;
        });
        this.saveData(); return event;
    }

    deleteTimelineEvent(id) {
        if (!this.data.timeline) return false;
        const beforeLen = this.data.timeline.length;
        this.data.timeline = this.data.timeline.filter(t => t.id !== id);
        if (this.data.timeline.length !== beforeLen) { this.saveData(); return true; }
        return false;
    }

    // ============================================================
    // 6. 辅助功能 (回收站、图谱、设定)
    // ============================================================
    getTrashList() {
        const now = Date.now();
        if(!this.data.trash) this.data.trash = [];
        this.data.trash = this.data.trash.filter(t => (now - t.deletedAt) < 24 * 60 * 60 * 1000);
        this.saveData(); return this.data.trash;
    }
    getTrash() { return this.getTrashList(); }

    recoverChapter(trashId) { return this.restoreFromTrash(trashId); }
    restoreFromTrash(trashId) {
        const idx = this.data.trash.findIndex(t => t.id === trashId);
        if (idx !== -1) {
            const ch = this.data.trash[idx];
            delete ch.deletedAt;
            this.data.chapters.push(ch);
            this.data.trash.splice(idx, 1);
            this.saveData(); return true;
        }
        return false;
    }

    saveLore(text) { this.data.lore = text; this.saveData(); }
    getLore() { return this.data.lore || ""; }
    
    saveSummary(chapterId, summary) {
        if (!this.data.summaries) this.data.summaries = {};
        this.data.summaries[chapterId] = summary;
        this.saveData();
    }
    
    // 🌟 [高维重构] 兼容时间轴与多实体 (Timeline & Multi-Entity Adapter)
    getGraphData(timePoint = null) {
        const roles = this.data.roles || [];
        // 🌟 核心缝合：将物理实体与从 Lore(设定库) 抓取来的虚拟实体合二为一！
        const entities = [...(this.data.entities || []), ...this.getVirtualEntitiesFromLore()];
        const rels = this.data.relationships || [];

        const nodes = [];

        // 1. 灌入角色节点 (圆形)
        roles.forEach(r => {
            nodes.push({ 
                id: r.id, name: r.name, label: r.name, 
                title: (r.level ? `【${r.level}】` : "") + (r.desc || "暂无描述"),
                nodeType: 'role', // 用于渲染引擎区分形状
                level: r.level
            });
        });

        // 2. 灌入实体节点 (宗门六边形、法宝菱形等)
        entities.forEach(e => {
            nodes.push({
                id: e.id, name: e.name, label: e.name,
                title: `【${e.type || '势力/物品'}】` + (e.desc || "暂无描述"),
                nodeType: e.type || 'entity'
            });
        });

        // 3. 筛选并构建关系链路 (支持旧版 stage 与新版 chapterIndex)
        const activeEdges = [];
        rels.forEach(l => {
            // [兼容旧版] 基于 'early', 'mid' 等静态阶段过滤
            if (typeof timePoint === 'string' && ['early', 'mid', 'late', 'end'].includes(timePoint)) {
                if (l.activeStages && Array.isArray(l.activeStages) && !l.activeStages.includes(timePoint)) {
                    return; // 如果定义了 stages 且当前 stage 不在其中，则跳过
                }
            }

            // [第四维新版] 基于章节滑动条 (Chapter Index) 动态过滤
            if (typeof timePoint === 'number') {
                if (l.startChapter !== undefined && l.startChapter !== null && timePoint < l.startChapter) return; // 还没发⽣
                if (l.endChapter !== undefined && l.endChapter !== null && timePoint > l.endChapter) return; // 已经结束/失效
            }

            // 组装连线 (优先读取旧的阶段特异性数据)
            let displayLabel = l.name;
            let displayStrength = l.strength;
            let displayType = l.type;

            if (typeof timePoint === 'string' && l.stages && l.stages[timePoint]) {
                displayLabel = l.stages[timePoint].name || l.name;
                displayStrength = l.stages[timePoint].strength || l.strength;
                displayType = l.stages[timePoint].type || l.type;
            }

            activeEdges.push({ 
                id: l.id || (l.source + '_' + l.target),
                from: l.source, to: l.target, 
                label: displayLabel, strength: displayStrength, type: displayType,
                note: l.note, startChapter: l.startChapter, endChapter: l.endChapter, fullData: l
            });
        });

        // 4. 清理孤立死链 (防止两端节点已被删除导致的渲染崩溃)
        const finalEdges = activeEdges.filter(l => nodes.find(n => n.id === l.from) && nodes.find(n => n.id === l.to));

        return { nodes, links: finalEdges };
    }

    // 🌟 [重构] 添加/更新关系 (注入 ID 与时间戳维度)
    addRelationship(s, t, info) {
        if (!this.data.relationships) this.data.relationships = [];
        const idx = this.data.relationships.findIndex(r => (r.source===s && r.target===t) || (r.source===t && r.target===s));
        
        let newLink = { source: s, target: t };
        if (typeof info === 'string') { 
            newLink.name = info; newLink.strength = 2; 
        } else { 
            newLink = { ...newLink, ...info }; 
        }
        
        if (idx !== -1) {
            // 如果存在，合并更新
            this.data.relationships[idx] = { ...this.data.relationships[idx], ...newLink };
        } else {
            // 新增关系时赋予绝对唯一 ID
            newLink.id = 'rel_' + Date.now() + '_' + Math.floor(Math.random()*1000);
            this.data.relationships.push(newLink);
        }

        this.saveData(); return true;
    }

    deleteRelationship(sourceId, targetId) {
        if (!this.data.relationships) return false;
        const beforeLen = this.data.relationships.length;
        this.data.relationships = this.data.relationships.filter(r => 
            !((r.source === sourceId && r.target === targetId) || (r.source === targetId && r.target === sourceId))
        );
        if (this.data.relationships.length < beforeLen) { this.saveData(); return true; }
        return false;
    }

    // 🌟 [新增核心] 动态场景因果律雷达 (S级防OOC专属)
    getSceneCausalLinks(sceneText) {
        if (!sceneText || !this.data.relationships || this.data.relationships.length === 0) return "";
        
        // 1. 获取当前章节序号 (第四维时间轴防穿越)
        const currentChIdx = this.data.chapters.findIndex(c => c.id === this.data.currentChapterId) + 1;
        
        // 2. 物理嗅探：当前场景中到底出现了哪些角色或实体？
        const activeIds = new Set();
        const allNodes = [...(this.data.roles || []), ...(this.data.entities || [])];
        allNodes.forEach(node => {
            if (node.name && sceneText.includes(node.name)) {
                activeIds.add(node.id);
            }
        });

        if (activeIds.size === 0) return "";

        // 3. 剥离并提取因果句
        const activeLinks = [];
        this.data.relationships.forEach(rel => {
            // 时间轴校验：还没发生，或已经失效的羁绊，绝对不能喂给 AI！
            if (rel.startChapter !== undefined && rel.startChapter !== null && currentChIdx < rel.startChapter) return;
            if (rel.endChapter !== undefined && rel.endChapter !== null && currentChIdx > rel.endChapter) return;
            
            // 只要连线的【主体】或【客体】有任何一方在场，就激活该因果律！
            // (即使颜正青不在场，只要姜锋在场，AI也要记住他们是盟友，从而影响姜锋的心理活动)
            if (activeIds.has(rel.source) || activeIds.has(rel.target)) {
                if (rel.semanticSentence) activeLinks.push(rel.semanticSentence);
            }
        });

        // 4. 去重并组装为弹药库
        const uniqueLinks = [...new Set(activeLinks)];
        if (uniqueLinks.length === 0) return "";
        
        return uniqueLinks.map(l => `- ${l}`).join('\n');
    }

    // 🌟 [Phase 308 新增] 四维时空沙盘接口
    get worldMap() { return this.data.worldMap || []; }
    get currentAnchorId() { return this.data.currentAnchorId || null; }
    saveWorldMap(mapData) { this.data.worldMap = mapData; this.saveData(); }
    setSpatialAnchor(id) { this.data.currentAnchorId = id; this.saveData(); }

    // ============================================================
    // 🌟 7. 长文增量缓存引擎 (Long Text Cache)
    // ============================================================
    getLongTextCache(chapterId) {
        if (!this.data.longTextCache) this.data.longTextCache = {};
        return this.data.longTextCache[chapterId] || null;
    }

    saveLongTextCache(chapterId, wordCount, analysisResult) {
        if (!this.data.longTextCache) this.data.longTextCache = {};
        this.data.longTextCache[chapterId] = {
            wordCount: wordCount, // 记录字数，用于校验章节内容是否被用户后期修改
            result: analysisResult,
            updatedAt: Date.now()
        };
        this.saveData();
    }
    
    clearLongTextCache() {
        this.data.longTextCache = {};
        this.saveData();
    }

    getStoragePath() { return store.path; }
}

module.exports = new DataManager();