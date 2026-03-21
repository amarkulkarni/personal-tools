# Slack Grammar Rewriter - Development Guide

## Project Overview

**Slack Grammar Rewriter** is a Chrome extension that uses Claude AI to fix grammar and typos in Slack messages. Users press `Ctrl+Shift+S` (or `Cmd+Shift+S` on Mac) in any Slack message composer to instantly rewrite their message.

- **Model**: Claude Haiku (for fast, low-latency corrections)
- **API**: Anthropic Claude API (requires user's own API key)
- **Platform**: Chrome extension (Manifest V3)
- **Scope**: Slack web interface only (`app.slack.com`)

## Architecture

### Three Main Components

1. **Popup (UI)** - `popup.html` / `popup.js`
   - Settings interface where users enter/manage their Claude API key
   - Minimal UI: API key input, save button, validation

2. **Background (Service Worker)** - `background.js`
   - Communication layer with Claude API
   - Stores API key in Chrome local storage
   - Handles API requests and responses
   - No DOM manipulation

3. **Content Script** - `content.js`
   - Injected into `app.slack.com`
   - Listens for keyboard shortcut (`Ctrl+Shift+S` / `Cmd+Shift+S`)
   - Captures message text from active Slack input
   - Communicates with background script via `chrome.runtime.sendMessage`
   - Replaces text after receiving corrected version

## Development Principles

### Security First
- **API keys are sensitive**: Never log, expose, or transmit keys outside the extension
- **Local storage only**: Keys stay in Chrome's local storage; never sent to third-party servers
- **No analytics**: Don't add usage tracking or telemetry
- **No hardcoded keys**: `.gitignore` must always exclude any config files with real keys

### Simplicity Over Features
- Keep the extension lightweight and focused
- One job: fix grammar in Slack messages
- Don't add scope creep (e.g., multi-model selection, complex prompts)
- UI should be minimal and intuitive

### User-Centric
- Clear error messages (API key invalid, rate limited, network issues)
- Non-intrusive corrections (preserve meaning, style, and original intent)
- **Preserve Slack formatting**: Honor mentions (`@user`), channels (`#channel`), and emojis (`:emoji_name:` or actual emoji) - never replace or strip these
- Keyboard shortcut should feel natural in Slack's workflow

## Slack Formatting Requirements

**Critical**: The grammar rewriter must preserve Slack-specific formatting:

- **Mentions**: `@user`, `@channel`, `@here` - pass through unchanged
- **Channels**: `#channel-name` - pass through unchanged
- **Emojis**: Both `:emoji_name:` and actual emoji (😀) - preserve exactly
- **Code blocks & links**: Preserve as-is

**Example**:
```
Input:  "hey @sarah great job on the #project-x i loved the feature 😍"
Output: "Hey @sarah, great job on the #project-x. I loved the feature! 😍"
```

The Claude prompt should instruct the model to only fix grammar/typos while preserving all Slack formatting tokens and emoji exactly as they appear.

## Common Tasks

### Testing the Extension

1. **Load in Chrome**:
   - Open `chrome://extensions`
   - Enable **Developer Mode** (top right)
   - Click **Load unpacked** and select the `slack-rewriter/` folder

2. **Debug in Chrome DevTools**:
   - Right-click extension icon → **Inspect popup** (for popup.js)
   - On `chrome://extensions`, find extension → **Details** → **Errors** (for background.js)
   - In Slack, right-click → **Inspect** (for content.js in Slack context)

3. **Test the Flow**:
   - Go to `app.slack.com`
   - Click message composer input
   - Type a message with typos: "i recieved your mesage yesterday"
   - Press `Ctrl+Shift+S` (or `Cmd+Shift+S` on Mac)
   - Message should be replaced with corrected version

### Adding Features

Before adding features:
1. **Ask**: Does this expand the core purpose or add scope creep?
2. **Minimize**: What's the smallest way to implement it?
3. **Test**: Can you reproduce the behavior locally?
4. **Document**: Update README if it affects usage

### Debugging API Communication

If Claude API calls fail:
- Check the browser console for error messages (`chrome://extensions` → **Errors**)
- Verify API key is valid (test at `console.anthropic.com`)
- Check rate limits (free tier: 3 requests/minute)
- Review Anthropic API docs for response format changes

### Updating Claude Model

To switch from Haiku to another model:
1. Update the `model` field in `background.js` (Claude API call)
2. Test latency and accuracy
3. Update README if cost/performance trade-offs change
4. No need for UI changes (model is an implementation detail)

## File Structure Reference

```
slack-rewriter/
├── manifest.json          # Extension config (MV3, permissions, scripts)
├── popup.html            # Settings UI (API key entry)
├── popup.js              # Settings logic (validation, storage)
├── background.js         # API communication (service worker)
├── content.js            # Slack integration (keyboard shortcut, text replacement)
├── icons/
│   └── icon128.svg       # Extension icon
├── README.md             # User-facing documentation
└── .gitignore            # Exclude config files with real API keys
```

## Key Files & Their Responsibilities

| File | Responsibility | Notes |
|------|---|---|
| `manifest.json` | Extension metadata, permissions, script registration | Don't add unnecessary permissions |
| `popup.js` | API key management UI logic | Must validate key before saving |
| `background.js` | Claude API calls, error handling | Keep API communication here, not in content.js |
| `content.js` | Slack DOM integration, keyboard listener | Don't store API key here |

## Security Checklist

Before committing or sharing:
- ✅ No real API keys in code
- ✅ `.gitignore` includes config files
- ✅ API key only stored in `chrome.storage.local` (Chrome-encrypted)
- ✅ No console.log of sensitive data
- ✅ API calls only to Anthropic endpoints
- ✅ No third-party analytics or telemetry

## Known Limitations

- Only works on `app.slack.com` (not Slack Desktop app)
- Requires active internet connection
- Subject to Claude API rate limits (free tier: 3 requests/minute)
- Only corrects single message at a time

## Future Considerations

- Batch message fixing (multiple messages in one request)
- Custom prompts (allow users to specify correction style)
- Keyboard shortcut customization (currently hardcoded)
- Slack Desktop app support (would require different architecture)

---

**Questions?** Check the README for user-facing docs, or the inline code comments for implementation details.
