const Store = require('electron-store');
const store = new Store();

let selectedModel = store.get('ai_provider') || 'deepseek';

function selectModel(model) {
  selectedModel = model;
  document.querySelectorAll('.model-option').forEach((btn) => {
    btn.classList.toggle('selected', btn.dataset.model === model);
  });

  const doubaoWrapper = document.getElementById('doubao-input-wrapper');
  if (doubaoWrapper) doubaoWrapper.classList.toggle('visible', model === 'doubao');

  const keyInput = document.getElementById('api-key-input');
  if (keyInput) keyInput.value = store.get(`ai_key_${model}`) || '';

  const endpointInput = document.getElementById('ep-id-input');
  if (endpointInput) endpointInput.value = store.get('ai_doubao_ep_id') || '';
}

function saveSettings() {
  const remember = document.getElementById('remember-key')?.checked !== false;
  const apiKey = document.getElementById('api-key-input')?.value.trim() || '';
  const endpointId = document.getElementById('ep-id-input')?.value.trim() || '';

  store.set('ai_provider', selectedModel);
  store.set('ai_remember_' + selectedModel, remember);

  if (remember && apiKey) {
    store.set(`ai_key_${selectedModel}`, apiKey);
    store.set(`${selectedModel}_api_key`, apiKey);
    store.set('ai_api_key', apiKey);
  } else if (!remember) {
    store.delete(`ai_key_${selectedModel}`);
    store.delete(`${selectedModel}_api_key`);
  }

  if (selectedModel === 'doubao' && endpointId) {
    store.set('ai_doubao_ep_id', endpointId);
    store.set('doubao_endpoint', endpointId);
  }
}

async function testConnection() {
  saveSettings();
  const apiKey = document.getElementById('api-key-input')?.value.trim();
  if (!apiKey) {
    alert('未填写 API Key。你仍然可以进入本地写作工作区。');
    return;
  }

  const btn = document.getElementById('btn-test-connection');
  const oldText = btn.innerText;
  btn.innerText = '测试中...';
  btn.disabled = true;

  try {
    const aiService = require('./modules/ai-service');
    const result = await aiService.pingProvider(selectedModel, apiKey, store.get('ai_doubao_ep_id'));
    alert(result.success ? '连接成功。' : `连接失败：${result.message}`);
  } finally {
    btn.innerText = oldText;
    btn.disabled = false;
  }
}

window.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.model-option').forEach((btn) => {
    btn.addEventListener('click', () => selectModel(btn.dataset.model));
  });

  document.getElementById('btn-test-connection')?.addEventListener('click', testConnection);
  document.getElementById('btn-launch-system')?.addEventListener('click', () => {
    saveSettings();
    window.location.href = 'launch-universe.html';
  });

  selectModel(selectedModel);
});
