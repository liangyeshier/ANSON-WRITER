// src/modules/tts-reader.js
// [Phase 122 Fixed] 听觉校对模块 - 持久悬浮窗 & 退出按钮版

class TTSReader {
    constructor() {
        this.synth = window.speechSynthesis;
        this.utterance = null;
        this.isPlaying = false;
        this.isPaused = false;
        this.currentText = "";
    }

    init() {
        this.injectStyles();
        this.injectControlPanel();
        this.injectButton();
        console.log("TTSReader: 🎧 听觉校对引擎已挂载 (持久驻留版)");
    }

    // 1. 注入样式
    injectStyles() {
        if (document.getElementById('tts-css')) return;
        const style = document.createElement('style');
        style.id = 'tts-css';
        style.innerHTML = `
            /* 底部工具栏【听书】按钮的专属发光质感 (幽蓝) */
            .bottom-tool-btn.btn-tts.active {
                background: rgba(0, 198, 255, 0.15) !important;
                border-color: rgba(0, 198, 255, 0.4) !important;
                color: #00C6FF !important;
                box-shadow: inset 0 0 8px rgba(0, 198, 255, 0.2) !important;
            }
            html[data-theme="light"] .bottom-tool-btn.btn-tts.active,
            html[data-theme="green"] .bottom-tool-btn.btn-tts.active {
                background: rgba(0, 0, 0, 0.8) !important;
                color: #ffffff !important;
            }

            /* ... (保留原来下方 #tts-control-panel 悬浮播控面板的所有代码) ... */
            #tts-control-panel {
                position: fixed !important; bottom: 40px !important; left: 50% !important;       
                width: 280px; background: rgba(25, 25, 30, 0.9) !important;
                backdrop-filter: blur(25px) !important; -webkit-backdrop-filter: blur(25px) !important;
                border: 1px solid rgba(255, 255, 255, 0.15) !important; border-radius: 20px !important;
                box-shadow: 0 20px 50px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(255,255,255,0.05) inset !important;
                padding: 16px 20px !important; display: flex !important; flex-direction: column !important; gap: 14px !important;
                z-index: 2147483647 !important; color: white !important;
                opacity: 0; transform: translateX(-50%) translateY(30px) scale(0.95); pointer-events: none;
                transition: all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
            }
            #tts-control-panel.show { opacity: 1; transform: translateX(-50%) translateY(0) scale(1); pointer-events: auto; }
            .tts-header { display: flex; justify-content: space-between; align-items: center; font-size: 13px; font-weight: 800; color: #00d2ff; }
            .tts-exit-btn { background: rgba(255, 59, 48, 0.15); color: #FF3B30; border: 1px solid rgba(255, 59, 48, 0.3); padding: 4px 10px; border-radius: 12px; font-size: 11px; font-weight: bold; cursor: pointer; transition: all 0.2s; }
            .tts-exit-btn:hover { background: #FF3B30; color: white; box-shadow: 0 2px 10px rgba(255, 59, 48, 0.4); }
            .tts-controls { display: flex; justify-content: center; gap: 25px; align-items: center; }
            .tts-btn { width: 44px; height: 44px; border-radius: 50%; border: none; background: rgba(255,255,255,0.1); color: white; font-size: 16px; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all 0.2s cubic-bezier(0.34, 1.56, 0.64, 1); }
            .tts-btn:hover { background: rgba(255,255,255,0.2); transform: scale(1.1); }
            .tts-btn:active { transform: scale(0.95); }
            .tts-btn.play { background: linear-gradient(135deg, #00d2ff 0%, #3a7bd5 100%); box-shadow: 0 4px 15px rgba(0, 210, 255, 0.4); width: 52px; height: 52px; font-size: 20px;}
            .tts-btn.play:hover { box-shadow: 0 6px 20px rgba(0, 210, 255, 0.6); }
            .tts-btn.stop { color: #FF3B30; background: rgba(255, 59, 48, 0.15); }
            .tts-btn.stop:hover { background: #FF3B30; color: white; box-shadow: 0 4px 15px rgba(255, 59, 48, 0.4); }
            .tts-slider-group { display: flex; align-items: center; gap: 10px; font-size: 11px; color: #ccc; font-weight: bold; }
            .tts-slider { flex: 1; -webkit-appearance: none; height: 6px; background: rgba(255,255,255,0.15); border-radius: 3px; outline: none; box-shadow: inset 0 1px 2px rgba(0,0,0,0.2); }
            .tts-slider::-webkit-slider-thumb { -webkit-appearance: none; width: 14px; height: 14px; border-radius: 50%; background: #00d2ff; cursor: pointer; box-shadow: 0 0 8px rgba(0,210,255,0.6); }
        `;
        document.head.appendChild(style);
    }

    // 2. 注入悬浮播控面板
    injectControlPanel() {
        if (document.getElementById('tts-control-panel')) return;

        const panel = document.createElement('div');
        panel.id = 'tts-control-panel';
        panel.innerHTML = `
            <div class="tts-header">
                <span>🎧 沉浸式听书</span>
                <button class="tts-exit-btn" id="btn-exit-tts">退出听书</button>
            </div>
            
            <div class="tts-controls">
                <button class="tts-btn stop" id="btn-tts-stop" title="停止">⏹</button>
                <button class="tts-btn play" id="btn-tts-play" title="播放/暂停">⏸</button>
            </div>

            <div class="tts-slider-group">
                <span>语速</span>
                <input type="range" id="tts-rate" class="tts-slider" min="0.5" max="2.5" step="0.1" value="1.2">
                <span id="tts-rate-val" style="width: 30px; text-align: right;">1.2x</span>
            </div>
        `;
        
        document.body.appendChild(panel);
        this.bindPanelEvents();
    }

    // 3. 注入工具栏按钮 (导向底部容器，并移除 Emoji)
    injectButton() {
        const timer = setInterval(() => {
            const container = document.getElementById('bottom-tools-container');
            if (container) {
                clearInterval(timer); 
                if (!document.getElementById('btn-tts')) {
                    const btn = document.createElement('button');
                    btn.id = 'btn-tts';
                    // 🌟 统一使用 bottom-tool-btn 类名
                    btn.className = 'bottom-tool-btn btn-tts';
                    btn.innerHTML = '听书'; // 🗑️ 移除 Emoji
                    btn.title = "朗读选中文本或全文";
                    
                    btn.onclick = () => this.startReading();

                    container.appendChild(btn);
                }
            }
        }, 500);
    }

    // 4. 绑定面板控制事件
    bindPanelEvents() {
        const btnExit = document.getElementById('btn-exit-tts');
        const btnPlay = document.getElementById('btn-tts-play');
        const btnStop = document.getElementById('btn-tts-stop');
        const rateSlider = document.getElementById('tts-rate');
        const rateVal = document.getElementById('tts-rate-val');

        // [核心逻辑] 点击“退出听书”才真正关闭面板
        if (btnExit) {
            btnExit.onclick = () => this.exitTTS();
        }
        
        // 播放/暂停逻辑
        if (btnPlay) {
            btnPlay.onclick = () => {
                if (this.isPaused) {
                    this.synth.resume();
                    this.isPaused = false;
                    btnPlay.innerHTML = '⏸';
                } else if (this.isPlaying) {
                    this.synth.pause();
                    this.isPaused = true;
                    btnPlay.innerHTML = '▶';
                } else if (this.currentText) {
                    // 如果已经停止了，再次点击播放，就重新读
                    const rate = rateSlider ? rateSlider.value : 1.2;
                    this.readText(this.currentText, rate);
                }
            };
        }

        // 停止逻辑 (不关面板)
        if (btnStop) {
            btnStop.onclick = () => {
                this.stopReading();
                if(window.showIOSNotify) window.showIOSNotify("朗读已停止");
            };
        }

        // 语速滑块
        if (rateSlider) {
            rateSlider.oninput = (e) => {
                rateVal.innerText = parseFloat(e.target.value).toFixed(1) + 'x';
                if (this.isPlaying && this.currentText) {
                    this.stopReading();
                    this.readText(this.currentText, e.target.value);
                }
            };
        }
    }

    startReading() {
        const editor = document.getElementById('editor');
        if (!editor) return;

        let textToRead = window.getSelection().toString().trim();
        if (!textToRead) {
            textToRead = editor.innerText.trim();
        }

        if (!textToRead) {
            if (window.showIOSNotify) window.showIOSNotify("没有可朗读的内容");
            return;
        }

        this.currentText = textToRead;
        const rate = document.getElementById('tts-rate') ? document.getElementById('tts-rate').value : 1.2;
        
        // 展开面板并开始朗读
        this.showPanel();
        this.readText(textToRead, rate);
    }

    readText(text, rate) {
        this.stopReading(); 

        this.utterance = new SpeechSynthesisUtterance(text);
        this.utterance.lang = 'zh-CN'; 
        this.utterance.rate = parseFloat(rate);
        
        const voices = this.synth.getVoices();
        const preferredVoice = voices.find(v => v.lang.includes('zh') && (v.name.includes('Xiaoxiao') || v.name.includes('Ting-Ting') || v.name.includes('Natural') || v.name.includes('Mei-Jia')));
        if (preferredVoice) {
            this.utterance.voice = preferredVoice;
        }

        // [核心修复] 读完后，只变回播放图标，绝不隐藏面板
        this.utterance.onend = () => {
            this.isPlaying = false;
            this.isPaused = false;
            const btnPlay = document.getElementById('btn-tts-play');
            if (btnPlay) btnPlay.innerHTML = '▶';
            
            const btnTts = document.getElementById('btn-tts');
            if (btnTts) btnTts.classList.remove('active');
        };

        this.utterance.onerror = (e) => {
            console.error("TTS Error:", e);
            const btnPlay = document.getElementById('btn-tts-play');
            if (btnPlay) btnPlay.innerHTML = '▶';
        };

        this.synth.speak(this.utterance);
        this.isPlaying = true;
        this.isPaused = false;

        const btnPlay = document.getElementById('btn-tts-play');
        if (btnPlay) btnPlay.innerHTML = '⏸';
        
        const btnTts = document.getElementById('btn-tts');
        if (btnTts) btnTts.classList.add('active');
    }

    stopReading() {
        if (this.synth) this.synth.cancel();
        this.isPlaying = false;
        this.isPaused = false;
        
        const btnPlay = document.getElementById('btn-tts-play');
        if (btnPlay) btnPlay.innerHTML = '▶';
        
        const btnTts = document.getElementById('btn-tts');
        if (btnTts) btnTts.classList.remove('active');
        // 注意：这里没有 hidePanel()，面板会保持驻留
    }

    // [新增] 彻底退出听书模式
    exitTTS() {
        this.stopReading();
        this.hidePanel();
        if(window.showIOSNotify) window.showIOSNotify("已退出听书模式");
    }

    showPanel() {
        const panel = document.getElementById('tts-control-panel');
        if (panel) panel.classList.add('show');
    }

    hidePanel() {
        const panel = document.getElementById('tts-control-panel');
        if (panel) panel.classList.remove('show');
    }
}

module.exports = new TTSReader();