# AI Command Assistant (Gemini)

A Chrome extension that lets you control and query the **active browser tab** with natural language.
Built with **Blazor WebAssembly (C#)** and **Microsoft Semantic Kernel**, powered by **Google Gemini**.

Ask it to summarize a page, extract data, fill a form, click a button, or interpret an image — it reads the page, decides what to do, and either answers in the chat or runs JavaScript on the page for you.

## Features

- 💬 **Chat interface** with persistent history (stored in `chrome.storage.local`)
- 🔧 **Two AI tools** the model can call automatically:
  - `ReadPage` — reads the active tab's HTML to analyze/summarize/extract
  - `RunCode` — runs raw JavaScript on the page (fill forms, click, update)
- 🖼️ **Image understanding** — attach an image and ask about it
- 🎤 **Voice commands** via the Web Speech API
- 📝 **Markdown rendering** of AI replies (via Markdig)

## Tech stack

- Blazor WebAssembly (.NET 8)
- Microsoft Semantic Kernel + Google Gemini connector
- Chrome Extension (Manifest V3)
- Markdig

## Prerequisites

- [.NET 8 SDK](https://dotnet.microsoft.com/download)
- Google Chrome
- A **Gemini API key** — get one free at [Google AI Studio](https://aistudio.google.com/app/apikey)

## Setup

### 1. Add your API key

Open `BrowserCommandAssistant/Program.cs` and replace the placeholder with your own Gemini API key:

```csharp
apiKey: "PASTE YOUR API KEY IN HERE",
```

> ⚠️ **Never commit your real key.** Put it back to the placeholder before pushing to GitHub.

### 2. Publish the project

From the repository root:

```bash
dotnet publish BrowserCommandAssistant -c Release
```

This produces the extension files under
`BrowserCommandAssistant/bin/Release/net8.0/publish/wwwroot`.

> A post-publish step renames `_framework` to `framework`, because Chrome extensions can't load folders whose name starts with `_`.

### 3. Load the extension in Chrome

1. Open `chrome://extensions`
2. Enable **Developer mode** (top-right)
3. Click **Load unpacked**
4. Select the published `wwwroot` folder from step 2

On first install, a tab opens to grant **microphone permission** (needed for voice commands). Click **Allow**, then close that tab.

## Usage

Click the extension icon to open the popup, then type (or speak) a command about the current tab. Examples:

- "Summarize this page."
- "What is the most expensive product in this table?"
- "Fill the name field with John and click submit."

## Project structure

```
BrowserCommandAssistant/
├── Program.cs              # App startup + Semantic Kernel / Gemini setup
├── BrowserTools.cs         # The two AI tools: ReadPage, RunCode
├── Pages/
│   └── Home.razor          # Chat UI + all logic (memory, image, voice)
└── wwwroot/
    ├── interop.js          # Bridge between C# and the Chrome APIs
    ├── manifest.json       # Chrome extension manifest (MV3)
    ├── background.js       # Opens the mic-permission page on install
    ├── mic-permission.*    # One-time microphone permission page
    ├── start.js            # Chrome-compatible Blazor startup
    └── index.html          # Extension popup shell
```

## Notes

- Because this is a client-side extension, the API key ships with the built extension. Keep it out of source control; each user supplies their own key.
- The Gemini model id is set in `Program.cs` and can be changed there.
