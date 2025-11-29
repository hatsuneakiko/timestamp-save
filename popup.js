document.getElementById('btnSave').addEventListener('click', async () => {
    const statusDiv = document.getElementById('status');
    statusDiv.innerText = "Wait a minute...";
    statusDiv.style.color = "blue";

    // Get active tab
    let [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

    if (!tab) {
        statusDiv.innerText = "err: Tab Not found.";
        return;
    }

    // Html source
    chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: () => document.documentElement.outerHTML,
    }, (results) => {
        if (chrome.runtime.lastError || !results || !results[0]) {
            statusDiv.innerText = "err: Source Not Found:(";
            statusDiv.style.color = "red";
            return;
        }

        const htmlContent = results[0].result;
        saveFile(htmlContent, tab.url);
    });
});

function saveFile(content, url) {
    const now = new Date();
    
    // File name (example: 2023-11-29_05-30-00)
    const timeStringFile = now.toISOString().replace(/T/, '_').replace(/\..+/, '').replace(/:/g, '-');
    
    // UTC Time
    const timeLocal = now.toLocaleString();        // Local time
    const timeUTC = now.toUTCString();             // UTC time

    // Create Header for file txt
    const fileHeader = `URL: ${url}\n` +
                       `Local Time: ${timeLocal}\n` +
                       `UTC Time:   ${timeUTC}\n` +
                       `----------------------------------------\n\n`;
    
    const finalContent = fileHeader + content;

    const blob = new Blob([finalContent], { type: 'text/plain' });
    const blobUrl = URL.createObjectURL(blob);

    // export txt
    chrome.downloads.download({
        url: blobUrl,
        filename: `view-source_${timeStringFile}_UTC.txt`, // add UTC in filename
        saveAs: true 
    }, (downloadId) => {
        const statusDiv = document.getElementById('status');
        if (chrome.runtime.lastError) {
            statusDiv.innerText = "err: " + chrome.runtime.lastError.message;
            statusDiv.style.color = "red";
        } else {
            statusDiv.innerText = "export successful!";
            statusDiv.style.color = "green";
        }
    });
}