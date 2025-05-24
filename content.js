// Listen for messages from the popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'getLastModified') {
    // Get the last modified date from the document
    const lastModified = document.lastModified;
    // If there's no last modified date, try to get it from HTTP headers
    if (!lastModified || lastModified === '') {
      // Get the last modified date from the response headers
      const lastModifiedHeader = document.querySelector('meta[http-equiv="last-modified"]');
      if (lastModifiedHeader) {
        sendResponse({ lastModified: lastModifiedHeader.content });
      } else {
        sendResponse({ lastModified: 'Not available' });
      }
    } else {
      sendResponse({ lastModified: lastModified });
    }
  }
  return true; // Required to use sendResponse asynchronously
});