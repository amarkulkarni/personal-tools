# Slack Grammar Rewriter

A Chrome extension that uses Claude AI to fix grammar and typos in Slack messages on the fly.

## Features

- **One-click grammar fixing**: Press `Ctrl+Shift+S` (or `Cmd+Shift+S` on Mac) in any Slack message composer
- **AI-powered**: Uses Claude Haiku for fast, accurate corrections
- **Non-intrusive**: Only fixes typos and grammar; preserves your meaning and style
- **Secure**: API keys stored locally, never transmitted outside of the extension

## Installation

1. Clone or download the [personal-tools](https://github.com/amarkulkarni/personal-tools) repository
2. Open `chrome://extensions` in Chrome
3. Enable **Developer Mode** (toggle in top right)
4. Click **Load unpacked** and select the `slack-rewriter/` folder
5. The extension will appear in your Chrome toolbar

## Setup

1. Click the extension icon in your toolbar
2. Enter your Claude API key (get one at [console.anthropic.com](https://console.anthropic.com))
3. Click **Save API Key**
4. Go to any Slack message composer and press `Ctrl+Shift+S` (or `Cmd+Shift+S` on Mac)

## Security

### API Key Safety

⚠️ **Important**: Your Claude API key is sensitive. Keep it safe:

- **Local storage only**: Your API key is stored in Chrome's local storage, encrypted by the browser
- **Never shared**: The key never leaves your browser
- **No logging**: This extension doesn't log or transmit your key anywhere
- **No analytics**: No usage data is collected

### Best Practices

1. **Keep your key private**: Don't share it with others or paste it into public tools
2. **Rotate regularly**: If you suspect your key is compromised, regenerate it at [console.anthropic.com](https://console.anthropic.com)
3. **Browser security**: Only use this on trusted computers; the key is as secure as your browser
4. **Git safety**: Never commit API keys to version control (see `.gitignore`)

### How It Works

```
Your Slack Message → Content Script → Background Service Worker → Claude API
                                         ↓
                                    [Your API Key]
                                    (Local Storage)
```

The API key stays in your browser and is only sent to Anthropic's API servers for processing.

## Development

### Files

- `manifest.json` - Extension configuration
- `popup.html` / `popup.js` - Settings UI for API key
- `background.js` - API communication layer
- `content.js` - Slack integration and keyboard shortcut handler

### Debugging

Open `chrome://extensions`, find this extension, and click **Details** → **Errors** to see console logs.

## Limitations

- Only works in Slack's web interface (`app.slack.com`)
- Requires active internet connection
- Limited to Claude's rate limits (free tier allows 3 requests/minute)

## License

MIT
