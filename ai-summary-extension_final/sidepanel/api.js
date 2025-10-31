import { updateLoadingMessage, showView, showError } from './ui.js';
import { blobToDataURL, WRITER_TASKS } from './utils.js';

// --- NEW: Add a character limit for on-device models ---
const ON_DEVICE_CHAR_LIMIT = 20000; 

/**
 * Truncates text to a safe limit for on-device models.
 * @param {string} text The input text.
 * @returns {string} The processed (potentially truncated) text.
 */
function truncateForOnDevice(text) {
  if (text.length > ON_DEVICE_CHAR_LIMIT) {
    let truncatedText = text.substring(0, ON_DEVICE_CHAR_LIMIT);
    // Try to cut at the last space to avoid a broken word
    truncatedText = truncatedText.substring(0, truncatedText.lastIndexOf(' '));
    console.warn(`Input text truncated to ${truncatedText.length} chars for on-device model.`);
    return truncatedText;
  }
  return text;
}


/**
 * Creates a reusable monitor object for tracking model download progress.
 */
function createMonitor(messagePrefix = 'Downloading model...') {
  // ... (This function is unchanged)
  return {
    monitor(m) {
      m.addEventListener('downloadprogress', (e) => {
        const progress = Math.round((e.loaded / e.total) * 100);
        console.log(`${messagePrefix} ${progress}%`);
        updateLoadingMessage(`${messagePrefix} ${progress}%`);
      });
    }
  };
}

// --- API Handler Functions (Updated) ---

export async function handleSummarizeIndicative(text) {
  const processedText = truncateForOnDevice(text); // <--- FIX
  const availability = await Summarizer.availability();
  if (availability.state === 'unavailable') {
    throw new Error('Summarizer API is unavailable in this browser.');
  }
  const summarizer = await Summarizer.create({
    type: 'key-points',
    format: 'markdown',
    length: 'short',
    outputLanguage: 'en',
    ...createMonitor('Downloading Summarizer...')
  });
  updateLoadingMessage('Working on it...');
  return await summarizer.summarize(processedText); // <--- FIX
}

export async function handleSummarizeInformative(text) {
  const processedText = truncateForOnDevice(text); // <--- FIX
  const availability = await Summarizer.availability();
  if (availability.state === 'unavailable') {
    throw new Error('Summarizer API is unavailable in this browser.');
  }
  const summarizer = await Summarizer.create({
    type: 'key-points',
    format: 'markdown',
    length: 'long',
    outputLanguage: 'en',
    ...createMonitor('Downloading Summarizer...')
  });
  updateLoadingMessage('Working on it...');
  return await summarizer.summarize(processedText); // <--- FIX
}

export async function handleSummarizeEvaluative(text) {
  const processedText = truncateForOnDevice(text); // <--- FIX
  const session = await LanguageModel.create(createMonitor('Downloading Language Model...'));
  const prompt = `Critically evaluate the following text. Analyze its main points, strengths, weaknesses, and validity:

"${processedText}"`; // <--- FIX
  updateLoadingMessage('Working on it...');
  return await session.prompt(prompt);
}

export async function handleExtract(text, type) {
  const processedText = truncateForOnDevice(text); // <--- FIX
  const session = await LanguageModel.create(createMonitor('Downloading Language Model...'));
  let prompt = '';
  
  if (type === 'data') {
    prompt = `List all specific data points, statistics, and numbers from the following text. Be precise and return only the data.\n\n"${processedText}"`; // <--- FIX
  } else { // 'takeaways'
    prompt = `List the key takeaways from the following text as a bulleted list. Focus on the main conclusions and insights.\n\n"${processedText}"`; // <--- FIX
  }
  
  updateLoadingMessage('Working on it...');
  return await session.prompt(prompt);
}

export async function handleDefineWord(word) {
  const processedText = truncateForOnDevice(word); // <--- FIX
  const session = await LanguageModel.create(createMonitor('Downloading Language Model...'));
  const prompt = `Provide a concise definition for the word: "${processedText}". Include its type (e.g., noun, verb) and one example sentence.`; // <--- FIX
  updateLoadingMessage('Working on it...');
  return await session.prompt(prompt);
}


export async function handleRewrite(text) {
  const processedText = truncateForOnDevice(text); // <--- FIX
  const rewriter = await Rewriter.create(createMonitor('Downloading Rewriter...'));
  updateLoadingMessage('Working on it...');
  return await rewriter.rewrite(processedText, { tone: 'casual' }); // <--- FIX
}

export async function handleTranslate(text, targetLang) {
  // Translate has its own limits, but let's truncate anyway to be safe.
  const processedText = truncateForOnDevice(text); // <--- FIX
  if (!('LanguageDetector'in self) || !('Translator' in self)) {
    throw new Error("LanguageDetector or Translator API not supported by this browser.");
  }
  let sourceLang = 'en'; // Default
  try {
    const detector = await LanguageDetector.create(createMonitor('Downloading Language Detector...'));
    updateLoadingMessage('Detecting language...');
    const detectedResult = await detector.detect(processedText); // <--- FIX
    const detectedCode = detectedResult?.languages?.[0]?.code;
    if (detectedCode && detectedCode !== 'und') {
      sourceLang = detectedCode;
    }
  } catch (error) {
    console.warn('LanguageDetector failed. Defaulting to "en".', error);
  }

  try {
    const translator = await Translator.create({
      sourceLanguage: sourceLang,
      targetLanguage: targetLang
    });
    updateLoadingMessage('Translating...');
    return await translator.translate(processedText); // <--- FIX
  } catch (translatorError) {
    if (translatorError.message.includes("source language is the same as the target language")) {
      throw new Error("Cannot translate: The detected source language is the same as the target language.");
    }
    throw translatorError;
  }
}

export async function handleExplainImage(imageUrl) {
  // This function uses Gemini, which has a much larger limit, so no truncation needed.
  const { geminiApiKey } = await chrome.storage.sync.get('geminiApiKey');
  if (!geminiApiKey) {
    throw new Error("Gemini API key is missing. Please set it in the extension's options page.");
  }
  
  const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${geminiApiKey}`;

  try {
    updateLoadingMessage('Fetching image...');
    // ... (rest of function is unchanged)
    const response = await fetch(imageUrl);
    if (!response.ok) throw new Error(`Failed to fetch image: ${response.statusText}`);
    
    const imageBlob = await response.blob();
    const imageDataURL = await blobToDataURL(imageBlob);
    const base64ImageData = imageDataURL.split(',')[1]; 

    const requestBody = {
      "contents": [{
        "parts": [
          { "text": "Explain what is in this image in one or two sentences." },
          { "inlineData": { "mimeType": imageBlob.type, "data": base64ImageData }}
        ]
      }]
    };

    updateLoadingMessage('Asking Gemini...');
    const apiResponse = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(requestBody)
    });

    if (!apiResponse.ok) {
      const errorData = await apiResponse.json();
      throw new Error(`Gemini API error: ${errorData.error.message}`);
    }

    const data = await apiResponse.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) throw new Error("Gemini API returned an invalid response.");
    
    return text;

  } catch (error) {
    console.error("Error fetching or processing image with Gemini:", error);
    throw error;
  }
}

export async function handleChatWithGemini(prompt, history) {
  // Gemini has a large limit, no truncation needed.
  // ... (This function is unchanged)
  const { geminiApiKey } = await chrome.storage.sync.get('geminiApiKey');
  if (!geminiApiKey) {
    throw new Error("Gemini API key is missing. Please set it in the extension's options page.");
  }
  
  const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${geminiApiKey}`;

  const contents = history.map(turn => ({
    "role": turn.role,
    "parts": [{ "text": turn.message }]
  }));
  
  contents.push({
    "role": "user",
    "parts": [{ "text": prompt }]
  });

  const requestBody = { contents };

  try {
    const apiResponse = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(requestBody)
    });

    if (!apiResponse.ok) {
      const errorData = await apiResponse.json();
      throw new Error(`Gemini API error: ${errorData.error.message}`);
    }

    const data = await apiResponse.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) {
      throw new Error("Gemini API returned an invalid response.");
    }
    return text;
  } catch (error) {
    console.error("Error in Gemini chat:", error);
    throw error;
  }
}


export async function handleWrite(topic, taskKey, resultEl) {
  const processedTopic = truncateForOnDevice(topic); // <--- FIX
  const task = WRITER_TASKS[taskKey];
  if (!task) {
    showError(new Error("Unknown writer task."));
    return false;
  }
  
  try {
    const writer = await Writer.create(createMonitor('Downloading Writer...'));
    
    updateLoadingMessage('Working on it...');
    const stream = writer.writeStreaming(processedTopic, { context: task.context }); // <--- FIX
    
    let firstChunk = true;
    for await (const chunk of stream) {
      if (firstChunk) {
        showView('result');
        resultEl.textContent = '';
        firstChunk = false;
      }
      resultEl.textContent += chunk;
    }
    return true; // Signal success
  } catch (error) {
    showError(error); // Show error if streaming fails
    return false; // Signal failure
  }
}