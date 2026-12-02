// On first install, open the microphone permission page.
chrome.runtime.onInstalled.addListener((details) => {
    if (details.reason !== 'install') return;
    chrome.tabs.create({
        url: 'mic-permission.html',
        active: true
    });
});