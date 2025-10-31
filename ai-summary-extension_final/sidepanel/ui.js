import { LANGUAGES, WRITER_TASKS } from './utils.js';
import { applyTheme, saveTheme, loadTheme as loadThemeFromStorage } from "../common/theme.js";

// --- DOM Elements (Grouped) ---
export const ui = {
  // Views
  views: document.querySelectorAll('[data-view]'),
  viewContainers: document.querySelectorAll('[data-view-container]'),
  
  // Tabs
  aiToolsTab: document.getElementById('ai-tools-tab'),
  scratchpadTab: document.getElementById('scratchpad-tab'),
  interactTab: document.getElementById('interact-tab'),
  
  // Containers
  toolsContainer: document.querySelector('[data-view-container="tools"]'),
  scratchpadContainer: document.querySelector('[data-view-container="scratchpad"]'),
  interactContainer: document.querySelector('[data-view-container="interact"]'),
  
  // Controls
  loading: document.getElementById('loading'),
  loadingMessage: document.getElementById('loading-message'),
  resultContainer: document.getElementById('result-container'),
  result: document.getElementById('result'),
  copyBtn: document.getElementById('copy-btn'),
  saveBtn: document.getElementById('save-btn'),
  listenBtn: document.getElementById('listen-btn'),
  stopBtn: document.getElementById('stop-btn'),
  
  // Translator
  languageSelect: document.getElementById('language-select'),
  translateBtn: document.getElementById('translate-btn'),
  
  // Writer
  topicTextarea: document.getElementById('topic-textarea'),
  taskSelect: document.getElementById('task-select'),
  generateBtn: document.getElementById('generate-btn'),
  
  // Theme
  themeToggle: document.getElementById('theme-toggle'),
  
  // Scratchpad
  scratchpadArea: document.getElementById('scratchpad-area'),
  copyScratchpadBtn: document.getElementById('copy-scratchpad-btn'),
  clearScratchpadBtn: document.getElementById('clear-scratchpad-btn'),
  
  // Interact AI
  chatLog: document.getElementById('chat-log'),
  chatInput: document.getElementById('chat-input'),
  chatSendBtn: document.getElementById('chat-send-btn'),
  chatLoading: document.getElementById('chat-loading')
};

// --- UI State Management Functions ---

/**
 * Shows a top-level container ('tools', 'scratchpad', or 'interact').
 */
export function showViewContainer(containerName) {
  ui.viewContainers.forEach(container => {
    container.classList.toggle('active', container.dataset.viewContainer === containerName);
  });
  
  // Update tab buttons
  ui.aiToolsTab.classList.toggle('active', containerName === 'tools');
  ui.scratchpadTab.classList.toggle('active', containerName === 'scratchpad');
  ui.interactTab.classList.toggle('active', containerName === 'interact');
}

/**
 * Hides all [data-view] views and shows the one specified.
 */
export function showView(viewName) {
  ui.views.forEach(view => {
    view.classList.toggle('active', view.dataset.view === viewName);
  });
}

/**
 * Displays the loading indicator with a specific message.
 */
export function showLoading(message = 'Working on it...') {
  showViewContainer('tools'); 
  showView('loading'); // <-- This now correctly targets the data-view="loading" element
  ui.loadingMessage.textContent = message;
  // The 'loading' view is already a flex container, no need to set it
  ui.copyBtn.style.display = 'none';
  ui.saveBtn.style.display = 'none';
  ui.listenBtn.classList.remove('active');
  ui.stopBtn.classList.remove('active');
}

/**
 * Updates the loading message text while the loader is already visible.
 */
export function updateLoadingMessage(message) {
  ui.loadingMessage.textContent = message;
}

/**
 * Displays the final result text in the result view.
 */
export function showResult(text) {
  showViewContainer('tools'); 
  ui.result.textContent = text;
  showView('result'); // <-- This now correctly targets the data-view="result" element
  
  if (text && text.trim() !== "") {
    ui.copyBtn.innerText = 'Copy';
    ui.copyBtn.style.display = 'block';
    ui.saveBtn.style.display = 'block';
    ui.listenBtn.classList.add('active');
    ui.stopBtn.classList.remove('active');
  } else {
    ui.copyBtn.style.display = 'none';
    ui.saveBtn.style.display = 'none';
    ui.listenBtn.classList.remove('active');
    ui.stopBtn.classList.remove('active');
  }
}

/**
 * Displays an error message in the result view.
 */
export function showError(error) {
  console.error("AI Hub Error:", error);
  const message = (error instanceof Error) ? error.message : String(error);
  
  showViewContainer('tools');
  ui.result.innerHTML = `<p class="error">${message || 'An unknown error occurred.'}</p>`;
  showView('result'); // <-- This now correctly targets the data-view="result" element
  ui.copyBtn.style.display = 'none';
  ui.saveBtn.style.display = 'none';
  ui.listenBtn.classList.remove('active');
  ui.stopBtn.classList.remove('active');
}

// --- Chat UI Functions ---

/**
 * Adds a message to the chat log.
 * @param {'user' | 'model'} sender 
 * @param {string} message 
 */
export function addMessageToChatLog(sender, message) {
  const messageEl = document.createElement('div');
  messageEl.classList.add('chat-message', sender);
  
  const p = document.createElement('p');
  p.textContent = message;
  messageEl.appendChild(p);
  
  ui.chatLog.appendChild(messageEl);
  // Scroll to bottom
  ui.chatLog.scrollTop = ui.chatLog.scrollHeight;
}

/**
 * Shows or hides the loading indicator in the chat.
 */
export function showChatLoading(isLoading) {
  ui.chatLoading.style.display = isLoading ? 'flex' : 'none';
  ui.chatSendBtn.disabled = isLoading;
  ui.chatInput.disabled = isLoading;
}


// --- UI Initialization Functions ---

export function populateLanguageDropdown() {
  LANGUAGES.sort((a, b) => a.name.localeCompare(b.name));
  for (const lang of LANGUAGES) {
    const option = document.createElement('option');
    option.value = lang.code;
    option.textContent = lang.name;
    ui.languageSelect.appendChild(option);
  }
}

export function populateWriterTasks() {
  ui.taskSelect.innerHTML = ''; // Clear existing
  for (const [key, task] of Object.entries(WRITER_TASKS)) {
    const option = document.createElement('option');
    option.value = key;
    option.textContent = task.name;
    ui.taskSelect.appendChild(option);
  }
}

// --- Theme Management ---

export async function toggleTheme() {
  const newTheme = ui.themeToggle.checked ? 'dark' : 'light';
  applyTheme(newTheme);
  await saveTheme(newTheme);
}

export async function loadTheme() {
  const theme = await loadThemeFromStorage();
  ui.themeToggle.checked = (theme === 'dark');
}