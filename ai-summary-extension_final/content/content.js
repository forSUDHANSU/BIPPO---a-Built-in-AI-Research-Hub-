/**
 * Tries to find and return the main article text from the page.
 */
function getArticleText() {
  // Try common semantic tags and roles first
  const selectors = [
    "article",
    "main",
    '[role="main"]',
    "#content",
    "#main",
    ".post-content", // Common in blogs
    ".article-body", // Common in news
  ];

  for (const selector of selectors) {
    const element = document.querySelector(selector);
    if (element) {
      return element.innerText;
    }
  }

  // Fallback: join all paragraphs, but filter out tiny ones (nav links, etc.)
  const paragraphs = Array.from(document.querySelectorAll("p"));
  return paragraphs
    .map((p) => p.innerText)
    .filter((text) => text.length > 100) // Filter out short text
    .join("\n\n");
}

chrome.runtime.onMessage.addListener((req, sender, sendResponse) => {
  if (req.type === "GET_ARTICLE_TEXT") {
    const text = getArticleText();
    sendResponse({ text });
  }
  // Return true to indicate you wish to send a response asynchronously
  // (This is good practice, though not strictly needed for this simple case)
  return true;
});