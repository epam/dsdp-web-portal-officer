// Portal-specific test setup, runs after ../shared/src/setupTests.jsx (see vite.config.ts).
import { vi } from 'vitest';

// Prevent third-party libs (formiojs, etc.) from making real XHR calls in happy-dom.
// Without this, happy-dom fires real HTTP requests that fail with ECONNREFUSED noise
// on stderr — bypassing the console.error spy in the shared setup.
class NoopXHR extends EventTarget {
  static UNSENT = 0;
  static OPENED = 1;
  static HEADERS_RECEIVED = 2;
  static LOADING = 3;
  static DONE = 4;

  readyState = 0;
  status = 0;
  statusText = '';
  response = null;
  responseText = '';
  responseType = '';
  responseURL = '';
  withCredentials = false;
  timeout = 0;
  upload = new EventTarget();

  open() { this.readyState = 1; }
  send() {}
  abort() {}
  setRequestHeader() {}
  getResponseHeader() { return null; }
  getAllResponseHeaders() { return ''; }
  overrideMimeType() {}
}
vi.stubGlobal('XMLHttpRequest', NoopXHR);

// React dev mode re-throws errors through a fake DOM event so error boundaries work.
// Calling preventDefault() marks the event as handled and keeps it out of stderr.
window.addEventListener('error', (event) => { event.preventDefault(); });

// Not implemented by the DOM environment — stub it to avoid console noise
window.scrollTo = () => {};
