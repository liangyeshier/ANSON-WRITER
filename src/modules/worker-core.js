// src/modules/worker-core.js
// [Strategic Phase E - 1] 量子多线程中枢 (Web Worker Offloading)
// 职责：通过内联 Blob 技术创建独立物理子线程，接管主线程的字数统计等重度正则运算，实现长文本零延迟敲击。

const editorKit = require('./editor-kit');

class WorkerCore {
    constructor() {
        this.worker = null;
        this.debounceTimer = null;
    }

    init() {
        this.buildWorker();
        this.hijackHeavyTasks();
        console.log("WorkerCore: 🧵 量子多线程中枢已挂载 (主线程减负完成)");
    }

    // 1. 构建内联子线程 (完美避开 Electron 打包路径丢失问题)
    buildWorker() {
        // 这是运行在另一个 CPU 核心上的纯净代码，绝不阻塞 UI
        const workerScript = `
            self.onmessage = function(e) {
                const { type, payload } = e.data;
                
                if (type === 'COUNT_WORDS') {
                    // 1. 剔除 HTML 标签并处理空格
                    const plainText = payload.replace(/<[^>]+>/g, '').trim();
                    
                    // 2. 中文字符统计 (纯汉字)
                    const cjk = (plainText.match(/[\\u4e00-\\u9fa5]/g) || []).length;
                    
                    // 3. 🌟 核心修复：中文标点符号统计 (对标 Word 和番茄/阅文算法)
                    // 包含：全角标点、日韩标点、特殊排版符号 (，。！？《》“”‘’…—等)
                    const punctuation = (plainText.match(/[\\u3000-\\u303f\\uff00-\\uffef\\u2000-\\u206f]/g) || []).length;
                    
                    // 4. 英文单词与连续数字统计 (作为一个整体计为 1 个字)
                    const eng = (plainText.match(/[a-zA-Z0-9_]+/g) || []).length;
                    
                    // 5. 计算完美贴合小说平台的总字数
                    const total = cjk + punctuation + eng;
                    
                    // 运算完毕，将结果汇报给主线程
                    self.postMessage({ type: 'COUNT_RESULT', result: total });
                }
            };
        `;
        
        // 封装为二进制大对象并生成虚拟 URL，瞬间启动物理子线程
        const blob = new Blob([workerScript], { type: 'application/javascript' });
        this.worker = new Worker(URL.createObjectURL(blob));

        // 监听子线程传回的情报
        this.worker.onmessage = (e) => {
            const { type, result } = e.data;
            if (type === 'COUNT_RESULT') {
                const metricWords = document.getElementById('metric-words');
                if (metricWords) {
                    metricWords.innerText = result + ' 字';
                }
            }
        };
    }

    // 2. 核心劫持：拦截原有的同步耗时任务，重定向至量子线程
    hijackHeavyTasks() {
        if (!editorKit || typeof editorKit.updateMetrics !== 'function') {
            setTimeout(() => this.hijackHeavyTasks(), 1000); // 轮询等待 editorKit 就绪
            return;
        }

        // 拦截底层的 updateMetrics，将其变为【异步防抖派发】
        editorKit.updateMetrics = () => {
            const editor = document.getElementById('editor');
            if (!editor) return;
            
            // 极限防抖：如果用户正在疯狂打字(间隔小于300ms)，先不派发任务，绝不抢占算力
            if (this.debounceTimer) clearTimeout(this.debounceTimer);
            
            this.debounceTimer = setTimeout(() => {
                // 获取当前庞大的 DOM 字符串，打包扔进量子信道，主线程立刻下班！
                this.worker.postMessage({ 
                    type: 'COUNT_WORDS', 
                    payload: editor.innerHTML 
                });
            }, 300); 
        };
    }
}

module.exports = new WorkerCore();