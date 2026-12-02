// interop.js — the bridge between C# (Blazor) and the Chrome APIs.
// The model is reached through Semantic Kernel: Home.razor → Semantic Kernel → Gemini

// Opens a new tab. Called from Home.razor; used for the microphone permission page.
window.openTab = (url) => chrome.tabs.create({ url: url });

// ---- Speech recognition ----
// Uses the Web Speech API to open the mic and turn speech into text,
// then sends the transcribed text back to C# via dotnetRef.

let recognizer = null; // holds the webkitSpeechRecognition instance

window.startSpeech = (dotnetRef) => {
    recognizer = new webkitSpeechRecognition();
    recognizer.lang = 'en-US';        // recognition language
    recognizer.interimResults = true; // get partial results while speaking
    recognizer.continuous = true;     // keep listening until stop() is called

    // Fires as text arrives. Because continuous is true, the pieces are joined.
    recognizer.onresult = (event) => {
        let text = '';
        for (const result of event.results) {
            text += result[0].transcript;
        }
        dotnetRef.invokeMethodAsync('OnSpeechText', text); // send the text to Home.razor
    };

    // On error, send the error to Home.razor.
    recognizer.onerror = (event) => {
        dotnetRef.invokeMethodAsync('OnSpeechError', event.error);
    };

    // When recognition ends, notify Home.razor.
    recognizer.onend = () => {
        dotnetRef.invokeMethodAsync('OnSpeechEnd');
    };

    recognizer.start(); // open the mic and start listening
};

window.stopSpeech = () => {
    recognizer?.stop(); // stop if a recognizer exists
};

// ---- Chat memory ----
// The popup closes and its state is lost, so we persist to chrome.storage.local.

// Save the current chat.
window.saveMessages = (messages) => chrome.storage.local.set({ chat: messages });
// Load the saved chat, or return an empty array if none.
window.loadMessages = async () => {
    const data = await chrome.storage.local.get('chat');
    return data.chat ?? [];
};
// Clear the saved chat.
window.clearMessages = () => chrome.storage.local.remove('chat');

// Save / load the archived history.
window.saveHistory = (list) => chrome.storage.local.set({ history: list });
window.loadHistory = async () => {
    const data = await chrome.storage.local.get('history');
    return data.history ?? [];
};

// ---- TOOLS ----

// TOOL 1: readPage — returns the HTML of the active tab to Home.razor.
window.readPage = async () => {
    console.log("[interop] readPage bridge called");
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    const results = await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: () => document.documentElement.innerHTML // grab the active tab's HTML
    });
    return results[0].result; // executeScript returns an array; take the first result
};

// TOOL 2: runCode — runs code in the active tab and returns the result to Home.razor.
window.runCode = async (code) => {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    const results = await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        world: 'MAIN', // 'MAIN' runs in the page's own JS world (vs. the extension's isolated world)
        args: [code],  // pass the code coming from C# via args
        func: (incomingCode) => {
            console.log("[interop] runCode bridge, incoming code:", incomingCode);
            try {
                const result = new Function(incomingCode)();          // run the code
                return JSON.stringify(result ?? { success: true });   // return the result as JSON
            }
            catch (error) {
                return JSON.stringify({ success: false, error: error.message }); // return the error as JSON
            }
        }
    });
    return results[0].result; // take the first result
};