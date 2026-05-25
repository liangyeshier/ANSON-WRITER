// src/modules/ai-stream-engine.js
// [Strategic Phase D - 2] 极速流式输出引擎 (Stream API Reactor)
// 职责：纯底层数据流引擎，建立实时长连接，将大模型的输出逐字解析并回调。绝对物理隔离。

const Store = require('electron-store');
const store = new Store();

class AIStreamEngine {
    constructor() {
        console.log("AIStreamEngine: 🌊 极速流式引擎已就绪 (独立反应堆)");
    }

    /**
     * 发起流式请求的核心方法
     * @param {string} prompt 完整提示
     * @param {function} onChunk 接收到新字符时的回调
     * @param {function} onDone 生成完成时的回调
     * @param {function} onError 发生错误时的回调
     */
    async streamMagic(prompt, onChunk, onDone, onError) {
        try {
            // 🌟 物理切除：拔除底层的 formatLock 强行追加！
            // 绝对不允许在这里修改 prompt，这会破坏前端精心构造的【末端死锁(终极警告)】的最高注意力权重！排版法则已移交中央大脑。

            const provider = store.get('ai_provider') || 'deepseek';
            // 🌟 核心修复：根据 provider 获取专属密钥
            if (typeof window !== 'undefined') {
                window.dispatchEvent(new CustomEvent('ai-think-start', { detail: { provider: provider } }));
            }

            // 🌟 核心修复：根据 provider 获取专属密钥
            const apiKey = store.get('ai_key_' + provider) || store.get('ds_key');
            if (!apiKey) throw new Error(`[${provider}] API Key 未配置`);

            let apiUrl = 'https://api.deepseek.com/chat/completions';
            let modelId = 'deepseek-chat';
            
            if (provider === 'doubao') {
                apiUrl = 'https://ark.cn-beijing.volces.com/api/v3/chat/completions';
                modelId = store.get('ai_doubao_ep_id') || '';
                if (!modelId) throw new Error("豆包 Endpoint ID 未配置");
            } else if (provider === 'openai') {
                apiUrl = 'https://api.openai.com/v1/chat/completions';
                modelId = 'gpt-4o-mini';
            } else if (provider === 'qwen') {
                apiUrl = 'https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions';
                modelId = 'qwen-plus';
            }

            // 🌟 核心物理修复：精准剥离 System 级指令，赋予其大模型最高服从权重！
            let sysMessage = '你是一个顶级网文作家私人助理。';
            let userMessage = prompt;

            // 🌟 核心物理防线：严格解析防弹隔离网，确保几千字的 S级/本地管理员 禁令能 100% 注入 System 权重！
            const separator = '|||USER_PROMPT_SEPARATOR|||';
            if (prompt.startsWith('System: ') && prompt.includes(separator)) {
                sysMessage = prompt.substring(8, prompt.indexOf(separator)).trim();
                userMessage = prompt.substring(prompt.indexOf(separator) + separator.length).trim();
            } else if (prompt.startsWith('System: ')) {
                // 兜底旧逻辑
                const splitIndex = prompt.indexOf('\n\n');
                if (splitIndex !== -1) {
                    sysMessage = prompt.substring(8, splitIndex).trim();
                    userMessage = prompt.substring(splitIndex + 2).trim();
                }
            }

            const response = await fetch(apiUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${apiKey}`
                },
                body: JSON.stringify({
                    model: modelId,
                    messages: [
                        { role: 'system', content: sysMessage }, // 🚀 恢复神级权重！
                        { role: 'user', content: userMessage }
                    ],
                    temperature: 0.7,
                    stream: true // 核心：开启原生流式传输
                })
            });

            if (!response.ok) {
                const errData = await response.json();
                throw new Error(`请求失败: ${response.status} - ${errData.error?.message || '未知异常'}`);
            }

            // 建立字节流读取器
            const reader = response.body.getReader();
            const decoder = new TextDecoder("utf-8");
            let done = false;
            let buffer = ''; // 防止数据包被中途截断的缓冲池

            while (!done) {
                const { value, done: readerDone } = await reader.read();
                done = readerDone;
                if (value) {
                    buffer += decoder.decode(value, { stream: true });
                    const lines = buffer.split('\n');
                    buffer = lines.pop(); // 把最后一行可能不完整的 JSON 留到下一次拼接

                    for (const line of lines) {
                        if (line.trim() === '') continue;
                        if (line.replace(/^data: /, '').trim() === '[DONE]') {
                            done = true;
                            break;
                        }
                        if (line.startsWith('data: ')) {
                            try {
                                const parsed = JSON.parse(line.slice(6));
                                const text = parsed.choices[0]?.delta?.content || "";
                                if (text) onChunk(text); // 逐字回调给 UI 层
                            } catch (e) {
                                // 忽略半截 JSON 的解析错误
                            }
                        }
                    }
                }
            }
            // 🌟 物理切断：当流彻底结束时，发射关闭读条舱的信号！
            if (typeof window !== 'undefined') window.dispatchEvent(new Event('ai-think-end'));

            if (onDone) onDone();

        } catch (error) {
            // 🌟 兜底防卡死：如果发生网络断裂等异常，强行关闭读条舱！
            if (typeof window !== 'undefined') window.dispatchEvent(new Event('ai-think-end'));
            console.error("Stream Reactor Error:", error);
            if (onError) onError(error);
        }
    }
}

module.exports = new AIStreamEngine();