// src/modules/causality-engine.js
// [Phase 400] 第四维因果律引擎 (Causality Engine) - 独立外挂模块
// 职责：监听时间轴变动，动态修改全息图谱中节点的生死，附着极客风(Cyberpunk)数据崩坏裂痕。

const dataManager = require('./data-manager');

class CausalityEngine {
    constructor() {
        console.log("🌌 因果律引擎 (Causality Engine) 已启动并静默待命...");
    }

    /**
     * 核心视觉黑科技：生成极客风(Geek/Glitch)数字崩坏遗像
     * 特性：全息网格底座 + 赛博霓虹裂纹(红/青交织) + 凌驾于裂痕之上的高光文字
     */
    createBrokenImage() {
        const svg = `
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
                <defs>
                    <filter id="neon-glow-red" x="-50%" y="-50%" width="200%" height="200%">
                        <feGaussianBlur in="SourceGraphic" stdDeviation="2" result="blur1"/>
                        <feGaussianBlur in="SourceGraphic" stdDeviation="5" result="blur2"/>
                        <feMerge>
                            <feMergeNode in="blur2"/>
                            <feMergeNode in="blur1"/>
                            <feMergeNode in="SourceGraphic"/>
                        </feMerge>
                    </filter>
                    <filter id="neon-glow-cyan" x="-50%" y="-50%" width="200%" height="200%">
                        <feGaussianBlur in="SourceGraphic" stdDeviation="2" result="blur1"/>
                        <feGaussianBlur in="SourceGraphic" stdDeviation="4" result="blur2"/>
                        <feMerge>
                            <feMergeNode in="blur2"/>
                            <feMergeNode in="blur1"/>
                            <feMergeNode in="SourceGraphic"/>
                        </feMerge>
                    </filter>

                    <pattern id="cyber-grid" width="10" height="10" patternUnits="userSpaceOnUse">
                        <path d="M 10 0 L 0 0 0 10" fill="none" stroke="rgba(0,198,255,0.15)" stroke-width="0.5"/>
                    </pattern>
                </defs>
                
                <circle cx="50" cy="50" r="48" fill="#050508" stroke="#FF3B30" stroke-width="2" stroke-dasharray="6 3" opacity="0.8"/>
                <circle cx="50" cy="50" r="48" fill="url(#cyber-grid)" />
                
                <path d="M 50 2 L 40 25 L 55 45 L 35 60 L 65 80 L 45 98" stroke="#FF3B30" stroke-width="2.5" fill="none" filter="url(#neon-glow-red)"/>
                <path d="M 50 2 L 40 25 L 55 45 L 35 60 L 65 80 L 45 98" stroke="#FFFFFF" stroke-width="1" fill="none"/>
                
                <path d="M 40 25 L 15 30 L 10 45" stroke="#00C6FF" stroke-width="1.5" fill="none" filter="url(#neon-glow-cyan)"/>
                <path d="M 55 45 L 80 40 L 90 55" stroke="#FF3B30" stroke-width="1.5" fill="none" filter="url(#neon-glow-red)"/>
                <path d="M 35 60 L 10 70" stroke="#00C6FF" stroke-width="1.5" fill="none" filter="url(#neon-glow-cyan)"/>
                <path d="M 65 80 L 85 90" stroke="#00C6FF" stroke-width="1.5" fill="none" filter="url(#neon-glow-cyan)"/>
                
                <g font-family="system-ui, -apple-system, 'Microsoft YaHei', sans-serif" font-weight="900" text-anchor="middle" dominant-baseline="central">
                    
                    <text x="50" y="32" font-size="26" fill="#000" stroke="#000" stroke-width="8" stroke-linejoin="round">死</text>
                    <text x="50" y="68" font-size="26" fill="#000" stroke="#000" stroke-width="8" stroke-linejoin="round">亡</text>
                    
                    <text x="50" y="32" font-size="26" fill="#FF3B30" filter="url(#neon-glow-red)">死</text>
                    <text x="50" y="68" font-size="26" fill="#FF3B30" filter="url(#neon-glow-red)">亡</text>
                    
                    <text x="50" y="32" font-size="26" fill="#FFFFFF">死</text>
                    <text x="50" y="68" font-size="26" fill="#FFFFFF">亡</text>
                </g>
            </svg>
        `;
        return 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svg)));
    }

    syncGraphSpace(currentChapter, graphManager) {
        if (!graphManager || !graphManager.nodesDataSet) return;

        const roles = dataManager.roles || [];
        const nodesToUpdate = [];

        roles.forEach(role => {
            const startChap = role.startChapter !== undefined ? parseInt(role.startChapter) : 1;
            const endChap = role.endChapter !== undefined ? parseInt(role.endChapter) : 9999;

            let newNodeState = { id: role.id };

            if (currentChapter < startChap) {
                newNodeState.hidden = true;
                nodesToUpdate.push(newNodeState);
            } 
            else if (currentChapter > endChap) {
                newNodeState.hidden = false;
                
                // 🌟 核心视觉劫持：注入极客数据崩坏 SVG
                newNodeState.shape = 'image';
                newNodeState.image = this.createBrokenImage(); 
                
                // 让外部原本悬浮的名字变成暗色极客绿/红，减弱存在感
                newNodeState.font = { color: 'rgba(255,59,48,0.7)', size: 10, strokeColor: 'transparent' }; 
                nodesToUpdate.push(newNodeState);
            } 
            // 状态 C：活着，跳过
        });

        try {
            if (nodesToUpdate.length > 0) {
                graphManager.nodesDataSet.update(nodesToUpdate);
            }
        } catch (e) {
            console.warn("[因果律] 图谱节点刷新被阻断:", e);
        }
    }
}

module.exports = new CausalityEngine();