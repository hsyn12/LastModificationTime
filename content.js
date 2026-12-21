function getValidLastModified(value) {
  if (typeof value !== 'string' || value.trim() === '') {
    return null;
  }

  return Number.isNaN(Date.parse(value)) ? null : value;
}

// Listen for messages from the popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action !== 'getLastModified') {
    return false;
  }

  // Prefer the document's modification time, then check its metadata.
  const documentLastModified = getValidLastModified(document.lastModified);
  const metaLastModified = document.querySelector('meta[http-equiv="last-modified" i]');
  const lastModified = documentLastModified || getValidLastModified(metaLastModified?.content);

  sendResponse({ lastModified });
  return false;
});
