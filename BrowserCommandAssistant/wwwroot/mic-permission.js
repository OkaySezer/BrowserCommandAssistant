// This page exists only to obtain microphone permission (granting it once is enough).
// The extension popup can't request it, so we do it on a separate page.

// Ask the browser for microphone permission via getUserMedia.
navigator.mediaDevices.getUserMedia({ audio: true })
    .then(stream => {
        console.log("Microphone permission granted.");
        stream.getTracks().forEach(t => t.stop()); // stop all tracks; we only opened it to get permission
        document.getElementById("status").textContent = "Microphone permission granted. You can close this tab.";
    })
    .catch(err => {
        console.error("Microphone permission denied:", err);
        document.getElementById("status").textContent = 'Microphone permission denied. ' + err.message;
    });