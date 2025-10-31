import { applyTheme, saveTheme, loadTheme } from "../common/theme.js";

document.addEventListener("DOMContentLoaded", async () => {
  const apiKeyInput = document.getElementById("api-key");
  const saveButton = document.getElementById("save-button");
  const statusMessage = document.getElementById("status-message");
  const themeToggle = document.getElementById("theme-toggle");

  // 1. Load and apply the saved theme
  const loadedTheme = await loadTheme();
  themeToggle.checked = loadedTheme === "dark";

  // 2. Add listener for theme toggle
  themeToggle.addEventListener("change", () => {
    const newTheme = themeToggle.checked ? "dark" : "light";
    applyTheme(newTheme);
    saveTheme(newTheme);
  });

  // 3. Load saved API key
  chrome.storage.sync.get(["geminiApiKey"], (result) => {
    if (result.geminiApiKey) {
      apiKeyInput.value = result.geminiApiKey;
    }
  });

  // 4. Save API key
  saveButton.addEventListener("click", () => {
    const apiKey = apiKeyInput.value.trim();

    chrome.storage.sync.set({ geminiApiKey: apiKey }, () => {
      // Show "Saved!" message and disable button
      statusMessage.textContent = "Settings saved successfully!";
      saveButton.textContent = "Saved!";
      saveButton.disabled = true;

      // Reset button after 2 seconds
      setTimeout(() => {
        statusMessage.textContent = "";
        saveButton.textContent = "Save";
        saveButton.disabled = false;
      }, 2000);
    });
  });
});