// src/modules/v3-spacetime-bridge.js
// [V3.0 科技树] 逆向双通道跃迁中枢 (Spacetime Bridge)
// 职责：作为星际网关，彻底解耦并串联【编年史】与【全息图谱】的 UI 切换与数据传递。
// ==========================================
// 🔗 关联文件拓扑网络：
// 1. timeline-manager.js (触发端)：用户双击事件卡片，呼叫 spacetimeBridge.executeJump(节点名)
// 2. holographic-graph.js (接收端)：暴露出 focusOnNode(节点名) 方法，供本桥接器调用
// 3. index.html (UI层)：提供两个系统的全息弹窗 DOM 供本桥接器进行视觉切换
// ==========================================

class SpacetimeBridge {
    constructor() {
        this.isJumping = false; // 防止狂点导致的量子坍缩 (防抖)
    }

    init() {
        console.log("🌌 V3.0 SpacetimeBridge: 逆向双通道跃迁中枢已挂载！");
        // 将自己挂载到 Window 全局，方便其他独立模块像呼叫 API 一样呼叫跃迁
        window.spacetimeBridge = this;
    }

    // 🌟 核心跃迁引擎
    // targetName: 需要在图谱中高亮和聚焦的节点名称/事件名
    executeJump(targetName) {
        if (this.isJumping) return;
        this.isJumping = true;

        console.log(`🚀 [Spacetime Jump] 收到跃迁请求，目标锚点: ${targetName}`);

        // 1. 调起灵动岛通知，给予用户极客视觉反馈
        if (window.showIOSNotify) {
            window.showIOSNotify(`🌌 时空跃迁引擎启动：正在锁定节点 [${targetName}]...`);
        }

        // 2. 物理关闭【编年史】界面 
        const timelineModal = document.getElementById('tl-modal-overlay');
        const btnTimelineClose = document.getElementById('btn-close-timeline-modal'); // 🚨 核心修复：100% 对齐编年史真实的关闭按钮 ID！
        
        if (btnTimelineClose) {
            btnTimelineClose.click(); // 触发真实按钮，享受完美的 300ms 退场动画
        } else if (timelineModal) {
            // 双保险：如果没找到按钮，强行剥夺它的显示权
            timelineModal.classList.remove('show');
            setTimeout(() => timelineModal.style.display = 'none', 300);
        }

        // 3. 物理唤醒【全息图谱】界面
        const btnOpenGraph = document.getElementById('btn-open-graph');
        if (btnOpenGraph) {
            // 延迟 300ms，等待编年史退场动画完毕，再打开全息图谱，制造丝滑的“转场”感
            setTimeout(() => {
                btnOpenGraph.click(); 
            }, 300);
        }

        // 4. 呼叫图谱引擎进行【因果律聚焦】与镜头拉近
        // 延迟 1200ms，等待图谱动画完全展开、力导向图初次渲染稳定后，执行雷达锁定
        setTimeout(() => {
            // 这里的 window.holographicGraph 是假设您图谱模块挂载的全局变量
            if (window.holographicGraph && typeof window.holographicGraph.focusOnNode === 'function') {
                window.holographicGraph.focusOnNode(targetName);
            } else {
                console.warn("⚠️ [Spacetime Jump] 图谱引擎尚未暴露 focusOnNode 方法，仅完成 UI 跃迁。");
            }
            this.isJumping = false; // 冷却完毕
        }, 1200);
    }
}

module.exports = new SpacetimeBridge();