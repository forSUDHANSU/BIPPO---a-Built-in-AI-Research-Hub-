# BIPPO - Built-in AI Research Hub

**Tagline:** Your Private AI Research Hub in Chrome.

BIPPO is a Chrome extension that acts as a smart research assistant right in your browser's side panel. It integrates powerful AI tools to help you understand and interact with web content more efficiently and privately.

![WhatsApp Image 2025-10-31 at 7 59 58 PM (1)](https://github.com/user-attachments/assets/cee9a925-349d-4e62-919d-13b0f7dbe0f8)


## What Makes BIPPO Special: The Hybrid AI Approach

BIPPO is designed around privacy.

1.  **On-Device AI (Private):** For most core tasks—like **Summarizing**, **Defining**, **Rewriting**, and **Translating** selected text—BIPPO uses Chrome's built-in AI models. The text you select **never leaves your computer**.
2.  **Cloud AI (Powerful):** For more complex tasks—like **Explaining Images** or **Conversational Chat**—BIPPO connects to the Gemini API, giving you state-of-the-art power when you need it.

## Key Features

* **Privacy-First Summaries:** Get summaries of selected text using on-device AI.
* **Full Page Summarization:** Summarize an entire webpage with a single click.
* **On-Device Quick Actions:** Define words, rewrite text, translate, and extract key data.
* **AI-Powered Chat (Gemini):** A full chat interface to have conversations with Google's Gemini.
* **Context-Aware Page Chat:** Send the full text of a webpage to the chat and ask questions about it.
* **Image Explanation (Gemini):** Right-click any image to get a concise explanation.
* **Text-to-Speech:** Listen to any AI-generated result read aloud.
* **Research Scratchpad:** A personal notebook in the side panel to save all your notes and AI results.
* **Light/Dark Mode:** Adapts to your system's theme for comfortable reading.

## Technologies Used

* **Languages:** JavaScript (ES Modules), HTML5, CSS3
* **Platform:** Google Chrome Extension Platform (Manifest V3)
* **Chrome Extension APIs:**
    * `sidePanel`, `contextMenus`, `storage` (`sync` & `local`), `tts`, `runtime`, `tabs`, `action`
* **Artificial Intelligence APIs:**
    * **On-Device:** Chrome's built-in `Summarizer`, `LanguageModel`, `Rewriter`, and `Translator` APIs.
    * **Cloud:** Google Generative Language API (Gemini Flash)
* **Other Web APIs:** Fetch API, Clipboard API, DOM Manipulation

---

## 🚀 How to Install and Test

This guide will walk you through setting up and testing every feature.

### Step 1: Get Your (Free) Gemini API Key

For the "Explain Image" and "Interact AI" chat features, you need a Gemini API key.

1.  Go to [**Google AI Studio**](https://makersuite.google.com/app/apikey).
2.  Sign in with your Google account.
3.  Click "**Create API key in new project**".
4.  Copy the generated API key.

### Step 2: Load the Extension in Chrome

1.  Download this project's code from GitHub (as a ZIP file and unzip it) or clone the repository.
2.  Open Chrome and navigate to `chrome://extensions`.
3.  Turn on **"Developer mode"** using the toggle switch in the top-right corner.
4.  Click the **"Load unpacked"** button in the top-left.
5.  Select the **entire project folder** (the one that contains `manifest.json`).
6.  The **"BIPPO - Built-in AI Research Hub"** card should appear in your extensions list.

### Step 3: Add Your API Key

1.  Find the BIPPO card on your `chrome://extensions` page and click **"Details"**.
2.  Scroll down and click on **"Extension options"**.
3.  Paste your Gemini API key from Step 1 into the input box.
4.  Click **"Save"**.

**You are now ready to test!**
---
**we have used - https://www.worldwildlife.org/species/hippopotamus/ for testing**

---

## 🧪 Testing Guide: How to Use Every Feature

### 1. On-Device AI (Private)

*(These features work without an API key and are 100% private.)*

| Feature | How to Test |
| :--- | :--- |
| **Summarize Text** | Select a paragraph on any webpage, right-click, and choose "Summarize selection as..." -> "Informative (Detailed)". |
| **Define Word** | Select a single word, right-click, and choose "Define word...". |
| **Rewrite Text** | Select a sentence, right-click, and choose "Rewrite selected text (casual)". |
| **Extract Data** | Select a paragraph containing numbers or statistics, right-click, and choose "Extract from selection..." -> "Data & Statistics". |
| **Translate Text** | Select any text, right-click, and choose "Translate selected text...". Select a language (e.g., "Spanish") from the side panel and click "Translate". |
| **Full Page Summary** | Go to any article (e.g., Wikipedia). **Right-click on the page background** (not text), and choose "Summarize this Page". *(Note: This may take a moment and will show "Input text truncated..." in the console, which is normal)*. |

### 2. Cloud AI (Gemini)

*(These features require the API key from Step 3.)*

| Feature | How to Test |
| :--- | :--- |
| **Explain Image** | On a webpage, **right-click any image** and choose "Explain this image". |
| **Chat About Page** | Go to any article. **Right-click on the page background** and choose "Chat about this page...". The side panel will switch to the "Interact AI" tab, analyze the page, and wait for your questions. |
| **Interact AI** | Open the side panel, click the **"Interact AI"** tab, and type any question into the chat box (e.g., "What is the capital of France?"). |

### 3. Side Panel Hub Features

| Feature | How to Test |
| :--- | :--- |
| **Listen to Result** | After getting any text result (like a summary), click the **"Listen"** button in the side panel. Click **"Stop"** to stop it. |
| **Save to Scratchpad** | After getting any result, click the **"Save to Scratchpad"** button. |
| **Use Scratchpad** | Click the **"Scratchpad"** tab. You will see your saved note. You can add your own text, **"Copy All"** to your clipboard, or **"Clear All"** of it. |
| **Change Theme** | Click the **sun/moon icon** in the top-right corner of the side panel to toggle between light and dark modes. |
