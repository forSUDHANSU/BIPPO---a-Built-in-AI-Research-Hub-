/**
 * A helper module to set up and handle context menu interactions.
 */

// 1. Function to create all context menus
export function setupContextMenus() {
  // Clear all existing menus first
  chrome.contextMenus.removeAll(() => {
    
    // --- Summarize Parent Menu ---
    chrome.contextMenus.create({
      id: "summarize-parent",
      title: "Summarize selection as...",
      contexts: ["selection"]
    });
    chrome.contextMenus.create({
      id: "summarize-indicative",
      title: "Indicative (Key Points)",
      contexts: ["selection"],
      parentId: "summarize-parent"
    });
    chrome.contextMenus.create({
      id: "summarize-informative",
      title: "Informative (Detailed)",
      contexts: ["selection"],
      parentId: "summarize-parent"
    });
    chrome.contextMenus.create({
      id: "summarize-evaluative",
      title: "Evaluative (Critique)",
      contexts: ["selection"],
      parentId: "summarize-parent"
    });

    // --- Full Page Summary ---
    chrome.contextMenus.create({
      id: "summarize-full-page",
      title: "Summarize this Page",
      contexts: ["page"] 
    });

    // --- Extract Parent Menu ---
    chrome.contextMenus.create({
      id: "extract-parent",
      title: "Extract from selection...",
      contexts: ["selection"]
    });
    chrome.contextMenus.create({
      id: "extract-takeaways",
      title: "Key Takeaways (as bullets)",
      contexts: ["selection"],
      parentId: "extract-parent"
    });
    chrome.contextMenus.create({
      id: "extract-data",
      title: "Data & Statistics",
      contexts: ["selection"],
      parentId: "extract-parent"
    });

    // --- Separator ---
    chrome.contextMenus.create({
      id: "separator-1",
      type: "separator",
      contexts: ["selection"]
    });

    // --- Other Text Menus ---
    chrome.contextMenus.create({
      id: "define-word",
      title: "Define word...",
      contexts: ["selection"]
    });
    chrome.contextMenus.create({
      id: "rewrite-text",
      title: "Rewrite selected text (casual)",
      contexts: ["selection"]
    });
    chrome.contextMenus.create({
      id: "translate-show-ui",
      title: "Translate selected text...",
      contexts: ["selection"]
    });
    chrome.contextMenus.create({
      id: "write-show-ui",
      title: "Write with AI...",
      contexts: ["selection"]
    });

    // --- Chat about page ---
    chrome.contextMenus.create({
      id: "chat-about-page",
      title: "Chat about this page...",
      contexts: ["page"]
    });

    // --- Image Menu ---
    chrome.contextMenus.create({
      id: "explain-image",
      title: "Explain this image",
      contexts: ["image"]
    });
  });
}

/**
 * Helper to open the panel and send a message, handling the race condition.
 */
function openPanelAndSendMessage(type, payload) {
  setTimeout(() => {
    chrome.runtime.sendMessage({ type, payload }).catch(error => {
      if (error.message.includes("Receiving end does not exist")) {
        console.warn("Side panel wasn't ready for message.");
      } else {
        console.error("Error sending message:", error);
      }
    });
  }, 100); // 100ms delay to allow side panel to open
}

// 2. Function to handle menu clicks
export async function handleContextMenuClick(info, tab) {
  // First, open the side panel for all clicks
  try {
    await chrome.sidePanel.open({ windowId: tab.windowId });
  } catch (e) {
    console.error("Error opening side panel:", e);
    return;
  }
  
  const { menuItemId, selectionText, srcUrl } = info;

  // --- Handle Special Cases: Full Page Actions ---
  if (menuItemId === 'summarize-full-page' || menuItemId === 'chat-about-page') {
    try {
      
      // ***** THIS IS THE LINE I FIXED *****
      const response = await chrome.tabs.sendMessage(tab.id, { type: "GET_ARTICLE_TEXT" });
      // ************************************

      if (response && response.text) {
        if (menuItemId === 'summarize-full-page') {
          openPanelAndSendMessage('SUMMARIZE_INFORMATIVE', response.text);
        } else {
          openPanelAndSendMessage('START_CHAT_WITH_PAGE', response.text);
        }
      } else {
        openPanelAndSendMessage('SHOW_ERROR', 'Could not get article text from page.');
      }
    } catch (e) {
      // This catch block will now correctly handle the "Receiving end does not exist" error
      console.error("Full page action failed:", e);
      openPanelAndSendMessage('SHOW_ERROR', 'Cannot access this page. Please reload the tab and try again.');
    }
    return; // Stop execution here
  }

  // --- Handle all other cases ---
  let messageType = "";
  let payload = "";

  switch (menuItemId) {
    case "summarize-indicative":
      messageType = "SUMMARIZE_INDICATIVE";
      payload = selectionText;
      break;
    case "summarize-informative":
      messageType = "SUMMARIZE_INFORMATIVE";
      payload = selectionText;
      break;
    case "summarize-evaluative":
      messageType = "SUMMARIZE_EVALUATIVE";
      payload = selectionText;
      break;
    case "rewrite-text":
      messageType = "REWRITE_TEXT";
      payload = selectionText;
      break;
    case "define-word":
      messageType = "DEFINE_WORD";
      payload = selectionText;
      break;
    case "translate-show-ui":
      messageType = "SHOW_TRANSLATE_UI";
      payload = selectionText;
      break;
    case "write-show-ui":
      messageType = "SHOW_WRITE_UI";
      payload = selectionText;
      break;
    case "explain-image":
      messageType = "EXPLAIN_IMAGE";
      payload = srcUrl;
      break;
    case "extract-takeaways":
      messageType = "EXTRACT_TAKEAWAYS";
      payload = selectionText;
      break;
    case "extract-data":
      messageType = "EXTRACT_DATA";
      payload = selectionText;
      break;
    default:
      return;
  }
  
  if (messageType) {
    openPanelAndSendMessage(messageType, payload);
  }
}