import { 
  ui, 
  showView, 
  showViewContainer,
  showLoading, 
  showResult, 
  showError,
  addMessageToChatLog,
  showChatLoading,
  populateLanguageDropdown, 
  populateWriterTasks,
  loadTheme, 
  toggleTheme 
} from './ui.js';
import * as api from './api.js';

// --- State Variables ---
let textToTranslate = '';
let textForWriter = '';
let chatHistory = [];

// --- API Handlers Map ---
// (Moved outside the listener for cleanliness)
const API_HANDLERS = {
  'SUMMARIZE_INDICATIVE': api.handleSummarizeIndicative,
  'SUMMARIZE_INFORMATIVE': api.handleSummarizeInformative,
  'SUMMARIZE_EVALUATIVE': api.handleSummarizeEvaluative,
  'REWRITE_TEXT': api.handleRewrite,
  'EXPLAIN_IMAGE': api.handleExplainImage,
  'EXTRACT_TAKEAWAYS': (payload) => api.handleExtract(payload, 'takeaways'),
  'EXTRACT_DATA': (payload) => api.handleExtract(payload, 'data'),
  'DEFINE_WORD': api.handleDefineWord
};

// --- Main Message Listener ---
chrome.runtime.onMessage.addListener(async (message) => {
  const { type, payload } = message;

  if (!type) {
    console.warn("Received message without type", message);
    return;
  }

  try {
    // --- UI-only Actions ---
    if (type === 'SHOW_TRANSLATE_UI') {
      textToTranslate = payload;
      showViewContainer('tools');
      showView('translator');
      return;
    }
    if (type === 'SHOW_WRITE_UI') {
      textForWriter = payload;
      ui.topicTextarea.value = payload;
      showViewContainer('tools');
      showView('writer');
      return;
    }
    if (type === 'SHOW_ERROR') {
      showError(payload);
      return;
    }

    // --- Start Chat with Page Context ---
    if (type === 'START_CHAT_WITH_PAGE') {
      chatHistory = []; // Clear history
      const initialPrompt = `Please analyze the following page content, provide a 1-sentence summary, and then wait for my questions. Page Content: "${payload}"`;
      chatHistory.push({ role: 'user', message: initialPrompt });

      showViewContainer('interact');
      // Clear the log except for the default greeting
      ui.chatLog.innerHTML = `<div class="chat-message model"><p>Hello! I'm Gemini. Ask me anything, or right-click a page and select "Chat about this page..." to get started.</p></div>`;
      addMessageToChatLog('user', "I've sent you the page content. Please analyze it and wait for my questions.");
      showChatLoading(true);
      
      try {
        const modelResponse = await api.handleChatWithGemini(initialPrompt, []); // Send with empty history first
        addMessageToChatLog('model', modelResponse);
        chatHistory.push({ role: 'model', message: modelResponse });
      } catch (e) {
        addMessageToChatLog('model', `Error: ${e.message}`);
      } finally {
        showChatLoading(false);
      }
      return;
    }

    // --- API Actions ---
    const handler = API_HANDLERS[type];
    if (handler) {
      if (!payload) {
         throw new Error(`No text payload provided for action: ${type}`);
      }
      showLoading('Preparing model...');
      const resultText = await handler(payload);
      showResult(resultText);
    } else {
      throw new Error(`Unknown message type: ${type}`);
    }

  } catch (error) {
    showError(error);
  }
});

// --- UI Event Listeners ---

// Tab Navigation
ui.aiToolsTab.addEventListener('click', () => {
  chrome.tts.stop(); // Stop any speech when changing tabs
  showViewContainer('tools');
});
ui.scratchpadTab.addEventListener('click', () => {
  chrome.tts.stop();
  showViewContainer('scratchpad');
});
ui.interactTab.addEventListener('click', () => {
  chrome.tts.stop();
  showViewContainer('interact');
});

// Translator
ui.translateBtn.addEventListener('click', async () => {
  const targetLang = ui.languageSelect.value;
  if (!textToTranslate || !targetLang) return;
  chrome.tts.stop();
  showLoading('Preparing model...');
  try {
    const resultText = await api.handleTranslate(textToTranslate, targetLang);
    showResult(resultText);
  } catch (error) {
    showError(error);
  }
});

// Writer
ui.generateBtn.addEventListener('click', async () => {
  
  // ***** THIS IS THE LINE I FIXED *****
  const topic = ui.topicTextarea.value;
  // ************************************

  const task = ui.taskSelect.value;
  if (!topic || !task) return;
  
  chrome.tts.stop();
  showLoading('Preparing model...');
  const success = await api.handleWrite(topic, task, ui.result);
  
  if (success && ui.result.textContent && ui.result.textContent.trim() !== "") {
    ui.copyBtn.style.display = 'block';
    ui.saveBtn.style.display = 'block';
    ui.listenBtn.classList.add('active');
  }
});

// Result Actions
ui.copyBtn.addEventListener("click", () => {
  const textToCopy = ui.result.innerText;
  if (textToCopy && textToCopy.trim() !== "") {
    navigator.clipboard.writeText(textToCopy)
      .then(() => {
        ui.copyBtn.innerText = "Copied!";
        setTimeout(() => {
          ui.copyBtn.innerText = "Copy";
        }, 2000);
      })
      .catch((err) => console.error("Failed to copy text: ", err));
  }
});

ui.saveBtn.addEventListener('click', () => {
  const textToSave = ui.result.innerText;
  if (!textToSave) return;
  const timestamp = new Date().toLocaleString();
  const separator = "\n\n================================\n";
  const content = `SAVED: [${timestamp}]\n${separator}${textToSave}${separator}\n`;
  
  ui.scratchpadArea.value += content;
  saveScratchpad(); // Save to storage
  showViewContainer('scratchpad');
  ui.scratchpadArea.scrollTop = ui.scratchpadArea.scrollHeight;
});

// --- TTS Listeners ---
ui.listenBtn.addEventListener('click', () => {
  const textToSpeak = ui.result.innerText;
  if (!textToSpeak) return;
  
  chrome.tts.speak(textToSpeak, {
    onEvent: (event) => {
      if (event.type === 'end' || event.type === 'interrupted' || event.type === 'error') {
        ui.listenBtn.classList.add('active');
        ui.stopBtn.classList.remove('active');
      }
    }
  });
  ui.listenBtn.classList.remove('active');
  ui.stopBtn.classList.add('active');
});

ui.stopBtn.addEventListener('click', () => {
  chrome.tts.stop();
  ui.listenBtn.classList.add('active');
  ui.stopBtn.classList.remove('active');
});

// --- Scratchpad Actions ---
ui.copyScratchpadBtn.addEventListener('click', () => {
  const textToCopy = ui.scratchpadArea.value;
  if (textToCopy) {
    navigator.clipboard.writeText(textToCopy)
      .then(() => {
        ui.copyScratchpadBtn.innerText = "Copied!";
        setTimeout(() => {
          ui.copyScratchpadBtn.innerText = "Copy All";
        }, 2000);
      })
      .catch((err) => console.error("Failed to copy text: ", err));
  }
});

ui.clearScratchpadBtn.addEventListener('click', () => {
  if (confirm("Are you sure you want to clear your entire scratchpad? This cannot be undone.")) {
    ui.scratchpadArea.value = '';
    saveScratchpad();
  }
});

ui.scratchpadArea.addEventListener('input', () => {
  clearTimeout(ui.scratchpadArea.saveTimeout);
  ui.scratchpadArea.saveTimeout = setTimeout(saveScratchpad, 500);
});

// --- Chat Listeners ---
async function handleSendChatMessage() {
  const prompt = ui.chatInput.value.trim();
  if (!prompt) return;

  ui.chatInput.value = ''; // Clear input
  addMessageToChatLog('user', prompt);
  showChatLoading(true);

  try {
    const modelResponse = await api.handleChatWithGemini(prompt, chatHistory);
    addMessageToChatLog('model', modelResponse);
    // Add both user prompt and model response to history
    chatHistory.push({ role: 'user', message: prompt });
    chatHistory.push({ role: 'model', message: modelResponse });
  } catch (e) {
    addMessageToChatLog('model', `Error: ${e.message}`);
  } finally {
    showChatLoading(false);
    ui.chatInput.focus();
  }
}

ui.chatSendBtn.addEventListener('click', handleSendChatMessage);
ui.chatInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    handleSendChatMessage();
  }
});

// --- Theme ---
ui.themeToggle.addEventListener('change', toggleTheme);

// --- Storage Logic ---
async function saveScratchpad() {
  await chrome.storage.local.set({ scratchpad: ui.scratchpadArea.value });
  console.log("Scratchpad saved.");
}

async function loadScratchpad() {
  const { scratchpad } = await chrome.storage.local.get('scratchpad');
  if (scratchpad) {
    ui.scratchpadArea.value = scratchpad;
  }
}

// --- Initialization ---
async function init() {
  populateLanguageDropdown();
  populateWriterTasks();
  await loadTheme();
  await loadScratchpad();
  
  showView('controls'); // Show the initial message
  console.log("Modern Side Panel script loaded and initialized.");
}

init();