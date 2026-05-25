// src/modules/context-manager.js
// [Phase 130 New] 档案局 - 上下文与摘要管理模块 (RAG 全知之眼升级版)
// 职责：负责搜集 AI 所需的所有情报，并新增全知之眼情报压缩功能。
// 状态：100% 保留原版逻辑，无损新增。

const dataManager = require('./data-manager');

class ContextManager {
    constructor() {
        console.log("ContextManager: 档案局(全知之眼升级版)已就绪");
    }

    /**
     * [原版逻辑无损增强] 
     * 自动获取前文剧情摘要，增加 limit 参数支持滑动窗口（默认最多5章）
     * @param {number} limit - 限制往前回溯的章节数
     * @returns {string} 拼接好的多章摘要文本
     */
    getPreviousChapterSummaries(limit = 5) {
        let summaryText = "";
        
        // 1. 获取当前章节 ID
        const currentId = dataManager.currentChapterId;
        if (!currentId) return "（未选中章节）";

        // 2. 在章节列表中找到当前章节的索引
        const chapters = dataManager.chapters;
        const currentIndex = chapters.findIndex(c => c.id === currentId);
        
        if (currentIndex > 0) {
            // 3. 倒序/正序读取前文摘要
            // 限制：最多读取前 limit 章，避免 Token 溢出
            const startIndex = Math.max(0, currentIndex - limit);
            
            for (let i = startIndex; i < currentIndex; i++) {
                const ch = chapters[i];
                
                // 从 dataManager.chapterSummaries 中获取对应摘要
                const sum = (dataManager.chapterSummaries && dataManager.chapterSummaries[ch.id]) 
                            ? dataManager.chapterSummaries[ch.id] 
                            : null;
                
                if (sum) {
                    summaryText += `【第${i+1}章 ${ch.title} 剧情提要】：\n${sum}\n\n`;
                }
            }
        }
        
        if (!summaryText) summaryText = "（暂无前文章节摘要，请先对前文章节执行'生成摘要'操作）";
        
        return summaryText;
    }

    /**
     * [纯新增功能] 打造全知之眼 (The Omniscient Eye)
     * 瞬间读取并压缩大纲、角色库、全息图谱连线，生成高密度情报。
     */
    buildOmniscientEye() {
        let eyeData = "=== 📚 核心数据库 (全知之眼) ===\n\n";

        // [Feature/功能] 动态提取专属大纲缓存
        // [Context/对应关联] 解决长文功能串线读取旧大纲的严重 Bug
        // [AI-Beacon/识别信标] OmniscientEye-Outline-Fix-V41
        // A. 提取世界大纲 (从 WorldArchitectHub 动态获取当前书籍专属大纲)
        let rawLore = "";
        try {
            const wah = require('./world-architect-hub');
            // 确保强制刷新读取当前 bookId 的大纲
            wah.loadOutlineData(); 
            if (wah.outlineData && wah.outlineData.length > 0) {
                // 将所有大纲卡片的内容拼合，限制总长度防止 Token 爆炸
                rawLore = wah.outlineData.map(card => `[${card.category}]: ${card.content}`).join('\n\n');
            }
        } catch(e) {
            console.warn("无法从 WorldArchitectHub 提取大纲，尝试回退旧版逻辑:", e);
            rawLore = dataManager.getLore();
        }

        if (rawLore && rawLore.trim()) {
            eyeData += "【世界观与底层大纲】\n" + rawLore.slice(0, 3000) + "\n\n"; // 略微放宽字数限制以容纳更多大纲
        }

        // B. 提取角色情报库 (Role System)
        const roles = dataManager.roles || [];
        if (roles.length > 0) {
            eyeData += "【登场人物机密档案】\n";
            // 将主角和核心人物排在前面供 AI 优先读取
            const sortedRoles = [...roles].sort((a, b) => {
                const aLevel = a.level || ""; const bLevel = b.level || "";
                if (aLevel.includes("主角")) return -1;
                if (bLevel.includes("主角")) return 1;
                return 0;
            });

            // 提取最多 15 个核心角色
            sortedRoles.slice(0, 15).forEach(r => {
                eyeData += `- ${r.name} (${r.level || '未知身份'}): ${r.desc ? r.desc.replace(/\n/g, ' ') : '暂无描述'}\n`;
                try {
                    const tags = JSON.parse(r.tag || "[]");
                    const realms = JSON.parse(r.realm || "[]");
                    if (tags.length > 0 || realms.length > 0) {
                        eyeData += `  * 设定标签: ${[...tags, ...realms].slice(0, 4).join(', ')}\n`;
                    }
                } catch(e) {}
            });
            eyeData += "\n";
        }

        // C. 提取全息图谱连线关系 (Graph Relationships)
        const rels = dataManager.data.relationships || [];
        if (rels.length > 0 && roles.length > 0) {
            eyeData += "【人物关系与势力链路】\n";
            const typeMap = { 'hostile': '⚔️敌对', 'friendly': '🤝友善', 'kinship': '🩸亲属', 'love': '❤️爱慕', 'neutral': '😐中立' };
            
            rels.slice(0, 20).forEach(l => {
                const sourceRole = roles.find(r => r.id === l.source);
                const targetRole = roles.find(r => r.id === l.target);
                if (sourceRole && targetRole) {
                    const typeLabel = typeMap[l.type] || l.type || '关联';
                    eyeData += `- [${sourceRole.name}] 与 [${targetRole.name}]：属于 ${typeLabel} 关系 (${l.name})，强度 Lv.${l.strength || 3}。${l.note ? '备注:'+l.note : ''}\n`;
                }
            });
            eyeData += "\n";
        }

        return eyeData;
    }

    /**
     * [原封不动保留]
     * 获取编辑器当前的智能上下文（前文、选文、全对文本、大纲）
     */
    getSmartContext() {
        const editor = document.getElementById('editor');
        const editorText = editor ? editor.innerText : "";
        const selText = window.getSelection().toString();

        return { 
            // 直接调用 dataManager 获取最新大纲
            lore: dataManager.getLore(), 
            
            // 此时 prevSummaries 留空，由 getPreviousChapterSummaries 专门处理
            prevSummaries: "",
            
            // 截取前文 1000 字 (原逻辑)
            preContext: editorText.slice(-1000), 
            
            // 当前选中的文本
            selText: selText,
            
            // 全文内容
            fullText: editorText
        }; 
    }
}

module.exports = new ContextManager();