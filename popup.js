// When the popup is opened
document.addEventListener('DOMContentLoaded', () => {
  // Query the active tab
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    // Send a message to the content script
    chrome.tabs.sendMessage(tabs[0].id, { action: 'getLastModified' }, (response) => {
      const lastModifiedElement = document.getElementById('lastModified');
      if (chrome.runtime.lastError) {
        lastModifiedElement.textContent = 'Error: Could not fetch last modified time';
        return;
      }

      if (response?.lastModified) {
        // Format the date nicely
        const date = new Date(response.lastModified);
        const formattedDate = date.toLocaleString();
        lastModifiedElement.textContent = formattedDate;
        const timesAgoElement = document.getElementById('timesAgo');
        const timesAgo = new Date() - date;
        timesAgoElement.textContent = formatTimeAgo(timesAgo);
      } else {
        lastModifiedElement.textContent = 'Not available';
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
