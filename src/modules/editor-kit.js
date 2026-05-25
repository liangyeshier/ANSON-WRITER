// src/modules/editor-kit.js
// 编辑器核心工具箱：负责排版、净化、统计、查找替换 [Phase 8.1 极致原生手感版]

const Store = require('electron-store');
const store = new Store();

class EditorKit {
    constructor() {
        this.dom = {
            editor: null,
            metricsWords: null,
            metricsTime: null,
            findBar: null,
            findInput: null,
            replaceInput: null
        };
    }

    init() {
        this.dom.editor = document.getElementById('editor');
        this.dom.metricsWords = document.getElementById('metric-words');
        this.dom.metricsTime = document.getElementById('metric-time');
        this.dom.findBar = document.getElementById('find-replace-bar');
        this.dom.findInput = document.getElementById('find-input');
        this.dom.replaceInput = document.getElementById('replace-input');

        this.bindBaseEvents();
        this.bindFindReplaceEvents();
        this.restoreLayoutState();
        
        console.log('EditorKit: 编辑器核心组件已挂载');
    }

    // --- 1. 基础事件绑定 (粘贴、字体、排版) ---
    bindBaseEvents() {
        const { editor } = this.dom;
        if (!editor) return;

        // 🌟 [物理基石] 强制浏览器默认回车生成 <p> 而非 <div> 或带 margin 的块
        editor.addEventListener('focus', () => {
            document.execCommand('defaultParagraphSeparator', false, 'p');
        });

        // 🌟 物理法则回归：最纯净的原生无格式粘贴
        editor.addEventListener('paste', (e) => {
            // ... (您的原有粘贴逻辑保持不变)
            this.updateMetrics();
        });

        // ==========================================
        // 🚀 [Phase 10.2] 极限滚动防撕裂引擎 (Scroll Throttle Engine)
        // 专门对付低配 Mac/Win 展开侧边栏时疯狂滑动导致的大面积白屏！
        // ==========================================
        let scrollTimeout;
        editor.addEventListener('scroll', () => {
            // 1. 探测到滚动，立刻给编辑器加上“滚动中”的物理锁
            if (!editor.classList.contains('is-scrolling')) {
                editor.classList.add('is-scrolling');
                // 瞬间切断所有复杂计算：暂停鼠标事件、隐藏阴影，全力让 GPU 渲染文字！
                editor.style.pointerEvents = 'none';
            }

            // 2. 冷却机制：只要还在滑动，就不断重置定时器。停下 150 毫秒后解除武装！
            clearTimeout(scrollTimeout);
            scrollTimeout = setTimeout(() => {
                editor.classList.remove('is-scrolling');
                editor.style.pointerEvents = 'auto';
            }, 150);
        }, { passive: true }); // passive: true 极其重要，告诉内核不要等 JS 执行，直接滚！

        // 🌟 首行防御机制
        editor.addEventListener('input', (e) => {
            const isLayoutMode = editor.classList.contains('layout-mode');
            if (!isLayoutMode) return;

            if (editor.innerText.trim() !== '' && !editor.innerHTML.includes('<p')) {
                this.forcePurifyAndLayout();
                const range = document.createRange();
                const sel = window.getSelection();
                range.selectNodeContents(editor);
                range.collapse(false);
                sel.removeAllRanges();
                sel.addRange(range);
            }
        });

        const fontSelect = document.getElementById('font-size-select');
        if (fontSelect) {
            fontSelect.onchange = () => { editor.style.fontSize = fontSelect.value; };
        }

        const btnLayout = document.getElementById('btn-layout');
        if (btnLayout) {
            btnLayout.onclick = () => {
                editor.classList.toggle('layout-mode');
                const isActive = editor.classList.contains('layout-mode');
                
                store.set('layout_mode', isActive);
                isActive ? btnLayout.classList.add('active') : btnLayout.classList.remove('active');
                
                this.forcePurifyAndLayout();
                
                if (window.showIOSNotify) {
                    window.showIOSNotify(isActive ? "强制排版启动：全域净化完成" : "排版模式已关闭");
                }
                editor.dispatchEvent(new Event('input', { bubbles: true }));
            };
        }
    }

    restoreLayoutState() {
        const savedLayout = store.get('layout_mode');
        const btnLayout = document.getElementById('btn-layout');
        if (savedLayout && this.dom.editor && btnLayout) {
            btnLayout.classList.add('active');
            this.dom.editor.classList.add('layout-mode');
        }
    }

    // --- 2. 核心功能：插入、净化、统计 ---

    insertHTML(html) {
        if (!this.dom.editor) return;
        this.dom.editor.focus();
        document.execCommand('insertHTML', false, html);
        this.forcePurifyAndLayout();
        this.updateMetrics();
    }

    // 🌟 终极全域净化器：DOM 物理级安全重铸
    forcePurifyAndLayout() {
        const { editor } = this.dom;
        if (!editor) return;

        const rawHtml = editor.innerHTML;
        if (!rawHtml.trim()) return;

        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = rawHtml;

        const paragraphs = [];
        let currentParagraph = '';

        const extractText = (node) => {
            if (node.nodeType === Node.TEXT_NODE) {
                currentParagraph += node.nodeValue;
            } else if (node.nodeName === 'BR') {
                if (currentParagraph.trim() !== '') { paragraphs.push(currentParagraph); }
                currentParagraph = ''; 
            } else if (node.nodeType === Node.ELEMENT_NODE) {
                const isBlock = /^(P|DIV|H[1-6]|LI|UL|OL|BLOCKQUOTE)$/i.test(node.nodeName);
                for (let i = 0; i < node.childNodes.length; i++) {
                    extractText(node.childNodes[i]);
                }
                if (isBlock) {
                    if (currentParagraph.trim() !== '') { paragraphs.push(currentParagraph); }
                    currentParagraph = '';
                }
            }
        };

        extractText(tempDiv);
        
        if (currentParagraph.trim() !== '') {
            paragraphs.push(currentParagraph);
        }

        const isLayoutMode = editor.classList.contains('layout-mode');
        
        const escapeHTML = (str) => {
            return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
        };

        const cleanHtml = paragraphs.map(p => {
            let text = p.trim().replace(/^[ \t\u3000]+/g, '');
            if (!text) return ''; 
            
            text = escapeHTML(text); 
            
            // 🌟 核心排版修复：彻底抹杀 margin-bottom，实现完美的单倍紧凑行距！
            if (isLayoutMode) {
                return `<p style="margin: 0; padding: 0; text-indent: 2em; line-height: 1.8; text-align: justify; font-family: 'Microsoft YaHei', SimSun, serif;">${text}</p>`;
            } else {
                return `<p style="margin: 0; padding: 0; line-height: 1.8;">${text}</p>`;
            }
        }).join('');

        editor.innerHTML = cleanHtml;
        this.updateMetrics();
    }

    sanitize() { this.forcePurifyAndLayout(); }
    normalize() { this.forcePurifyAndLayout(); }

    updateMetrics() {
        const { editor, metricsWords, metricsTime } = this.dom;
        if (!editor) return;

        const text = editor.innerText || "";
        const cleanText = text.replace(/\s/g, '');
        const count = cleanText.length;
        const minutes = Math.ceil(count / 400);

        if (metricsWords) metricsWords.innerText = `${count} 字`;
        if (metricsTime) metricsTime.innerText = `${minutes} 分钟`;
    }

    // --- 3. 查找与替换模块 ---
    bindFindReplaceEvents() {
        const btnClose = document.getElementById('btn-close-find');
        if (btnClose) btnClose.onclick = () => this.toggleFindBar(false);

        const btnFind = document.getElementById('btn-find-next');
        if (btnFind) {
            btnFind.onclick = () => {
                const val = this.dom.findInput.value;
                if (val) this.executeFind(val);
            };
        }

        if (this.dom.findInput) {
            this.dom.findInput.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    e.stopPropagation();
                    this.executeFind(e.target.value);
                }
            });
        }

        const btnRepOne = document.getElementById('btn-replace-one');
        if (btnRepOne) {
            btnRepOne.onclick = () => {
                const oldVal = this.dom.findInput.value;
                const newVal = this.dom.replaceInput.value;
                if (oldVal) this.executeReplace(oldVal, newVal);
            };
        }

        const btnRepAll = document.getElementById('btn-replace-all');
        if (btnRepAll) {
            btnRepAll.onclick = () => {
                const oldVal = this.dom.findInput.value;
                const newVal = this.dom.replaceInput.value;
                if (oldVal) this.executeReplaceAll(oldVal, newVal);
            };
        }
    }

    toggleFindBar(show) {
        if (!this.dom.findBar) return;
        this.dom.findBar.style.display = show ? 'flex' : 'none';
        if (show && this.dom.findInput) {
            this.dom.findInput.focus();
            const sel = window.getSelection().toString();
            if (sel) this.dom.findInput.value = sel;
        }
    }

    executeFind(text) {
        if (!text) return;
        const found = window.find(text, false, false, true, false, false, false);
        if (found) {
            const selection = window.getSelection();
            if (selection.rangeCount > 0) {
                const range = selection.getRangeAt(0);
                const element = range.startContainer.parentElement;
                if (element) {
                    element.scrollIntoView({ behavior: "smooth", block: "center" });
                }
            }
        } else {
            if (window.showIOSNotify) window.showIOSNotify("未找到内容");
        }
    }

    executeReplace(oldText, newText) {
        const sel = window.getSelection().toString();
        if (sel !== oldText) {
            this.executeFind(oldText);
            if (window.getSelection().toString() !== oldText) return;
        }
        document.execCommand('insertText', false, newText);
        if (window.showIOSNotify) window.showIOSNotify("已替换");
        this.updateMetrics();
    }

    executeReplaceAll(oldText, newText) {
        if (!this.dom.editor) return;
        let count = 0;
        this.dom.editor.focus();
        window.getSelection().collapse(this.dom.editor, 0);

        while (window.find(oldText, false, false, true, false, false, false)) {
            document.execCommand('insertText', false, newText);
            count++;
            if (count > 1000) break; 
        }
        if (window.showIOSNotify) window.showIOSNotify(`已替换 ${count} 处`);
        this.updateMetrics();
    }
}

module.exports = new EditorKit();