chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'rewrite') {
    rewriteText(request.text)
      .then(result => sendResponse({ success: true, text: result }))
      .catch(error => sendResponse({ success: false, error: error.message }));
    return true; // Keep channel open for async response
  }
});

async function rewriteText(text) {
  // Get API key from storage
  const { claudeApiKey } = await chrome.storage.local.get('claudeApiKey');
  if (!claudeApiKey) {
    throw new Error('Claude API key not configured. Please set it in the extension popup.');
  }

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': claudeApiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true'
    },
    body: JSON.stringify({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 1024,
      system: 'Fix typos and grammar while retaining the tone and style of the original message. Preserve markdown formatting, emoji, mentions (@user), channels (#channel), and URLs. Do not change abbreviations, acronyms, or proper nouns. Return only the corrected text with no explanations.',
      messages: [
        {
          role: 'user',
          content: text
        }
      ]
    })
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(
      errorData.error?.message || `API error: ${response.status} ${response.statusText}`
    );
  }

  const data = await response.json();
  const rewrittenText = data.content[0].text.trim();
  return rewrittenText;
}
