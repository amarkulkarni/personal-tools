document.addEventListener('keydown', event => {
  // Check for Ctrl+Shift+S (or Cmd+Shift+S on Mac)
  if (event.ctrlKey && event.shiftKey && event.key === 'S') {
    event.preventDefault();
    handleRewrite();
  }
});

function handleRewrite() {
  // Find Slack's Quill editor
  const editor = document.querySelector('.ql-editor[contenteditable="true"]');
  if (!editor) {
    showToast('Slack composer not found');
    return;
  }

  const text = editor.innerText.trim();
  if (!text) {
    showToast('No text to rewrite');
    return;
  }

  // Show loading state
  const originalOpacity = editor.style.opacity;
  editor.style.opacity = '0.5';
  showToast('Rewriting...');

  // Send message to background script
  chrome.runtime.sendMessage(
    { action: 'rewrite', text },
    response => {
      editor.style.opacity = originalOpacity;

      if (response.success) {
        // Clear and insert new text
        injectTextIntoEditor(editor, response.text);
        showToast('✓ Rewritten');
      } else {
        showToast(`Error: ${response.error}`);
      }
    }
  );
}

function injectTextIntoEditor(editor, newText) {
  editor.focus();
  document.execCommand('selectAll');
  document.execCommand('insertText', false, newText);
}

function showToast(message) {
  // Create a simple toast notification
  const toast = document.createElement('div');
  toast.style.cssText = `
    position: fixed;
    bottom: 20px;
    right: 20px;
    background: #333;
    color: #fff;
    padding: 12px 16px;
    border-radius: 4px;
    font-size: 14px;
    z-index: 99999;
    font-family: system-ui, -apple-system, sans-serif;
  `;
  toast.textContent = message;
  document.body.appendChild(toast);

  setTimeout(() => {
    toast.remove();
  }, 2500);
}
