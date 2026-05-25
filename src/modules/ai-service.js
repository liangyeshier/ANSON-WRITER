const OpenAI = require('openai');
const Store = require('electron-store');

const store = new Store();

const PROVIDERS = {
  deepseek: { baseURL: 'https://api.deepseek.com', model: 'deepseek-chat' },
  qianwen: { baseURL: 'https://dashscope.aliyuncs.com/compatible-mode/v1', model: 'qwen-plus' },
  kimi: { baseURL: 'https://api.moonshot.cn/v1', model: 'moonshot-v1-32k' },
  baichuan: { baseURL: 'https://api.baichuan-ai.com/v1', model: 'Baichuan4' },
  gpt: { baseURL: 'https://api.openai.com/v1', model: 'gpt-4o-mini' },
  gemini: { baseURL: 'https://generativelanguage.googleapis.com/v1beta/openai', model: 'gemini-1.5-pro' },
  doubao: { baseURL: 'https://ark.cn-beijing.volces.com/api/v3', model: 'doubao-pro-32k' }
};

class AIService {
  constructor() {
    this.client = null;
    this.model = PROVIDERS.deepseek.model;
    this.currentProvider = 'deepseek';
  }

  initClient(apiKey, provider = 'deepseek', extraConfig = {}) {
    if (!apiKey) return;
    const config = PROVIDERS[provider] || PROVIDERS.deepseek;
    const baseURL = extraConfig.baseURL || extraConfig.endpointUrl || config.baseURL;
    const model = extraConfig.model || extraConfig.endpointId || config.model;

    this.currentProvider = provider;
    this.model = model;
    this.client = new OpenAI({ apiKey, baseURL, dangerouslyAllowBrowser: true });
  }

  setTemporaryProvider(providerId) {
    const apiKey = store.get(`${providerId}_api_key`) || store.get(`ai_key_${providerId}`) || store.get('ai_api_key');
    const endpointId = store.get(`${providerId}_endpoint`) || store.get('ai_doubao_ep_id');
    if (apiKey) this.initClient(apiKey, providerId, { endpointId });
  }

  buildUniversalPrompt(config = {}, taskType = 'writing') {
    const genre = Array.isArray(config.mainTags) ? config.mainTags.join(', ') : '';
    return [
      'You are a helpful writing assistant.',
      'Respect the user text, preserve continuity, and return only the requested result.',
      genre ? `Genre/context tags: ${genre}.` : '',
      `Task type: ${taskType}.`
    ].filter(Boolean).join('\n');
  }

  async _callAI(messages, temperature = 0.7) {
    if (!this.client) throw new Error('Please configure your own API key first.');
    const res = await this.client.chat.completions.create({
      model: this.model,
      messages,
      temperature
    });
    return res.choices?.[0]?.message?.content || '';
  }

  async generateDirectly(prompt, temperature = 0.7) {
    return this._callAI([
      { role: 'system', content: this.buildUniversalPrompt({}, 'direct_generation') },
      { role: 'user', content: prompt }
    ], temperature);
  }

  async polishText(text) {
    return this.generateDirectly(`Polish the following text while preserving its meaning:\n\n${text}`);
  }

  async continueText(context) {
    return this.generateDirectly(`Continue the following text naturally:\n\n${context}`);
  }

  async summarizeChapter(text) {
    return this.generateDirectly(`Summarize this chapter in concise bullet points:\n\n${text}`);
  }

  async extractRoleData(text) {
    const raw = await this.generateDirectly(`Extract character names from this text and return a JSON array of objects with name and tag fields:\n\n${text}`);
    try { return JSON.parse(raw); } catch (e) { return []; }
  }

  async analyzeTaxonomy(sample) {
    const raw = await this.generateDirectly(`Return 2-5 genre tags as a JSON array for this sample:\n\n${sample}`);
    try { return JSON.parse(raw); } catch (e) { return []; }
  }

  async pingProvider(providerId, apiKey, endpointId) {
    try {
      this.initClient(apiKey, providerId, { endpointId });
      await this._callAI([{ role: 'user', content: 'Ping' }], 0);
      return { success: true };
    } catch (error) {
      return { success: false, message: error.message };
    }
  }
}

module.exports = new AIService();
