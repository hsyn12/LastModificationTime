const assert = require('node:assert/strict');
const fs = require('node:fs');
const test = require('node:test');
const vm = require('node:vm');

const contentScript = fs.readFileSync('content.js', 'utf8');
const popupScript = fs.readFileSync('popup.js', 'utf8');
const NOW = Date.parse('2024-01-03T00:00:00Z');

function getContentResponse({ documentLastModified = '', metaLastModified } = {}) {
  let listener;
  const document = {
    lastModified: documentLastModified,
    querySelector(selector) {
      assert.equal(selector, 'meta[http-equiv="last-modified" i]');
      return metaLastModified === undefined ? null : { content: metaLastModified };
    },
  };
  const chrome = {
    runtime: {
      onMessage: {
        addListener(callback) {
          listener = callback;
        },
      },
    },
  };

  vm.runInNewContext(contentScript, { chrome, document, Date });

  let response;
  const returnValue = listener(
    { action: 'getLastModified' },
    {},
    (value) => { response = value; },
  );
  assert.equal(returnValue, false);
  return response;
}

function openPopup({ response, runtimeError } = {}) {
  const elements = {
    lastModified: { textContent: 'Loading...' },
    timesAgo: { textContent: 'old relative time' },
    dynamicNotice: { textContent: 'old dynamic notice' },
  };
  let onDOMContentLoaded;
  const document = {
    addEventListener(event, callback) {
      assert.equal(event, 'DOMContentLoaded');
      onDOMContentLoaded = callback;
    },
    getElementById(id) {
      return elements[id];
    },
  };
  const chrome = {
    runtime: { lastError: runtimeError },
    tabs: {
      query(options, callback) {
        assert.equal(options.active, true);
        assert.equal(options.currentWindow, true);
        callback([{ id: 123 }]);
      },
      sendMessage(tabId, message, callback) {
        assert.equal(tabId, 123);
        assert.equal(message.action, 'getLastModified');
        callback(response);
      },
    },
  };
  class FixedDate extends Date {
    constructor(...args) {
      super(...(args.length === 0 ? [NOW] : args));
    }
  }

  vm.runInNewContext(popupScript, { chrome, document, Date: FixedDate, Number });
  onDOMContentLoaded();
  return elements;
}

test('content returns a valid document modification time', () => {
  const response = getContentResponse({ documentLastModified: '01/01/2024 00:00:00' });
  assert.equal(response.lastModified, '01/01/2024 00:00:00');
});

test('content falls back to valid metadata when the document time is invalid', () => {
  const response = getContentResponse({
    documentLastModified: 'invalid date',
    metaLastModified: '2024-01-01T00:00:00Z',
  });
  assert.equal(response.lastModified, '2024-01-01T00:00:00Z');
});

test('content returns null when neither source contains a valid date', () => {
  const response = getContentResponse({
    documentLastModified: '',
    metaLastModified: 'Not available',
  });
  assert.equal(response.lastModified, null);
});

test('popup shows a valid modification date and relative time', () => {
  const elements = openPopup({ response: { lastModified: '2024-01-01T00:00:00Z' } });
  assert.equal(elements.lastModified.textContent, new Date(NOW - 2 * 86400000).toLocaleString());
  assert.equal(elements.timesAgo.textContent, '2 days ago');
  assert.equal(elements.dynamicNotice.textContent, '');
});

test('popup suggests a dynamic page for a modification up to 5 seconds ago', () => {
  for (const elapsed of [0, 5000]) {
    const response = { lastModified: new Date(NOW - elapsed).toISOString() };
    const elements = openPopup({ response });
    assert.equal(elements.lastModified.textContent, new Date(NOW - elapsed).toLocaleString());
    assert.equal(elements.timesAgo.textContent, `${elapsed / 1000} seconds ago`);
    assert.equal(elements.dynamicNotice.textContent, 'May be dynamic');
  }
});

test('popup omits the dynamic suggestion after 5 seconds', () => {
  const response = { lastModified: new Date(NOW - 5001).toISOString() };
  const elements = openPopup({ response });
  assert.equal(elements.timesAgo.textContent, '5 seconds ago');
  assert.equal(elements.dynamicNotice.textContent, '');
});

test('popup handles missing, unavailable, empty and invalid dates consistently', () => {
  const responses = [
    undefined,
    {},
    { lastModified: null },
    { lastModified: '' },
    { lastModified: 'Not available' },
    { lastModified: 'invalid date' },
  ];

  for (const response of responses) {
    const elements = openPopup({ response });
    assert.equal(elements.lastModified.textContent, 'Not available');
    assert.equal(elements.timesAgo.textContent, '');
    assert.equal(elements.dynamicNotice.textContent, '');
  }
});

test('popup clears the relative time when the content script cannot be reached', () => {
  const elements = openPopup({ runtimeError: { message: 'No receiver' } });
  assert.equal(elements.lastModified.textContent, 'Error: Could not fetch last modified time');
  assert.equal(elements.timesAgo.textContent, '');
  assert.equal(elements.dynamicNotice.textContent, '');
});
