// src/modules/performance-matrix.js
// [Phase 999 Ultimate] 全域算力统战中枢 (Performance Matrix Engine)
// 职责：作为所有模块的“老大哥”，统一调度高斯模糊、物理引擎、硬盘 I/O 防抖等性能参数。

const Store = require('electron-store');
const store = new Store();

class PerformanceMatrix {
    constructor() {
        // 🌟 读取系统存储的算力等级，默认为 Lv2 (均衡标准模式)
        this.level = store.get('anson_performance_level') || 'Lv2';
        console.log(`[PowerMatrix] 🎛️ 算力统战中枢已上线，当前全域协议: [${this.level}]`);
    }

    // 🌟 热切换引擎：允许在设置面板一键无缝切换，立刻向全网广播信号
    setLevel(newLevel) {
        if (['Lv1', 'Lv2', 'Lv3'].includes(newLevel)) {
            this.level = newLevel;
            store.set('anson_performance_level', newLevel);
            console.log(`[PowerMatrix] ⚠️ 全域算力已强行重载至: [${newLevel}]`);
            
            // 物理广播：通知所有前线模块立刻改变形态
            if (typeof window !== 'undefined') {
                window.dispatchEvent(new CustomEvent('aegis-performance-switch', { detail: { level: newLevel } }));
            }
        }
    }

    // =========================================================================
    // 🛡️ [算力分配白皮书] 
    // =========================================================================

    // 1. 【GPU 减负】高斯模糊半径控制 (Blur Radius)
    getBlurRadius() {
        switch(this.level) {
            case 'Lv1': return '0px';  // [极速生存] 彻底关闭模糊，释放核心渲染力
            case 'Lv2': return '5px';  // [均衡标准] 维持基本的磨砂质感
            case 'Lv3': return '20px'; // [全息沉浸] 满血深渊玻璃态
            default: return '5px';
        }
    }

    // 2. 【CPU 减负】图谱物理引擎演算 (Graph Physics)
    // 决定节点是实时像磁铁一样排斥（极耗CPU），还是渲染完就死锁。
    getGraphPhysics() {
        switch(this.level) {
            case 'Lv1': return false; // [极速生存] 节点展开后，瞬间冻结全域物理引力！
            case 'Lv2': return false; // [均衡标准] 同样冻结，但在拖拽时由专门函数唤醒
            case 'Lv3': return true;  // [全息沉浸] 保持粒子实时游动计算
            default: return false;
        }
    }

    // 3. 【I/O 减负】硬盘防抖落盘间距 (IO Throttle Ms)
    getIoThrottleMs() {
        switch(this.level) {
            case 'Lv1': return 5000; // [极速生存] 键盘停下 5 秒后才写一次硬盘
            case 'Lv2': return 2000; // [均衡标准] 2 秒落盘
            case 'Lv3': return 1000; // [全息沉浸] 1 秒落盘，极度敏锐
            default: return 2000;
        }
    }

    // 4. 【内存减负】AI 长文流式处理切片阈值 (Chunk Size)
    getAiChunkSize() {
        switch(this.level) {
            case 'Lv1': return 2000; // [极速生存] 小口慢咽，防 OOM 内存溢出
            case 'Lv2': return 4000; // [均衡标准] 标准吞吐
            case 'Lv3': return 8000; // [全息沉浸] 巨量上下文暴力灌入
            default: return 4000;
        }
    }
}

// 暴露出单例神格，全网共用一个中枢大脑
module.exports = new PerformanceMatrix();