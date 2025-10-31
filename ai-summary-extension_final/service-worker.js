import { setupContextMenus, handleContextMenuClick } from './context-menus.js';

// 1. Set up the menus when the extension is installed
chrome.runtime.onInstalled.addListener(setupContextMenus);

// 2. Handle clicks on the menu items
chrome.contextMenus.onClicked.addListener(handleContextMenuClick);

// 3. Handle clicks on the toolbar icon (action)
chrome.action.onClicked.addListener((tab) => {
  chrome.sidePanel.open({ windowId: tab.windowId });
});