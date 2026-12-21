// When the popup is opened
document.addEventListener('DOMContentLoaded', () => {
  // Query the active tab
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    // Send a message to the content script
    chrome.tabs.sendMessage(tabs[0].id, { action: 'getLastModified' }, (response) => {
      const lastModifiedElement = document.getElementById('lastModified');
      const timesAgoElement = document.getElementById('timesAgo');
      const dynamicNoticeElement = document.getElementById('dynamicNotice');
      timesAgoElement.textContent = '';
      dynamicNoticeElement.textContent = '';

      if (chrome.runtime.lastError) {
        lastModifiedElement.textContent = 'Error: Could not fetch last modified time';
        return;
      }

      const lastModified = response?.lastModified;
      const date = typeof lastModified === 'string' && lastModified.trim() !== ''
        ? new Date(lastModified)
        : null;

      if (!date || !Number.isFinite(date.getTime())) {
        lastModifiedElement.textContent = 'Not available';
        return;
      }

      lastModifiedElement.textContent = date.toLocaleString();
      const timesAgo = new Date() - date;
      timesAgoElement.textContent = formatTimeAgo(timesAgo);
      if (timesAgo >= 0 && timesAgo <= 5000) {
        dynamicNoticeElement.textContent = 'May be dynamic';
      }
    });
  });
});


function formatTimeAgo(time) {
  const seconds = Math.floor(time / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  const months = Math.floor(days / 30);
  const years = Math.floor(days / 365);

  if (years > 0) {
    return `${years} years ago`;
  } else if (months > 0) {
    return `${months} months ago`;
  } else if (days > 0) {
    return `${days} days ago`;
  } else if (hours > 0) {
    return `${hours} hours ago`;
  } else if (minutes > 0) {
    return `${minutes} minutes ago`;
  } else {
    return `${seconds} seconds ago`;
  }
}
