document.addEventListener('DOMContentLoaded', async () => {
  const form = document.getElementById('settingsForm');
  const apiKeyInput = document.getElementById('apiKey');
  const statusEl = document.getElementById('status');

  // Load saved API key on popup open
  const { claudeApiKey } = await chrome.storage.local.get('claudeApiKey');
  if (claudeApiKey) {
    apiKeyInput.value = claudeApiKey;
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const apiKey = apiKeyInput.value.trim();

    if (!apiKey) {
      showStatus('Please enter an API key', 'error');
      return;
    }

    // Validate API key format (basic check)
    if (!apiKey.startsWith('sk-ant-')) {
      showStatus('Invalid API key format', 'error');
      return;
    }

    // Save to chrome storage (encrypted by browser)
    chrome.storage.local.set({ claudeApiKey: apiKey }, () => {
      showStatus('API key saved successfully', 'success');
      setTimeout(() => {
        statusEl.textContent = '';
        statusEl.className = 'status';
      }, 3000);
    });
  });

  function showStatus(message, type) {
    statusEl.textContent = message;
    statusEl.className = `status ${type}`;
  }
});
