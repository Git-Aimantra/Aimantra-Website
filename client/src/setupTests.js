// jest-dom adds custom jest matchers for asserting on DOM nodes.
import "@testing-library/jest-dom";
import { TextEncoder, TextDecoder } from "util";

// React Router v7 needs these, and CRA's jsdom (Jest 27) doesn't provide them.
global.TextEncoder = global.TextEncoder || TextEncoder;
global.TextDecoder = global.TextDecoder || TextDecoder;

// jsdom doesn't implement these browser APIs that the animated components use.
class MockObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() { return []; }
}
global.IntersectionObserver = global.IntersectionObserver || MockObserver;
global.ResizeObserver = global.ResizeObserver || MockObserver;

window.scrollTo = () => {}; // jsdom only stubs this with a 'not implemented' error
Element.prototype.scrollIntoView = Element.prototype.scrollIntoView || (() => {});

window.matchMedia =
  window.matchMedia ||
  ((query) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener() {},
    removeListener() {},
    addEventListener() {},
    removeEventListener() {},
    dispatchEvent() { return false; },
  }));

// Canvas isn't implemented in jsdom (used by the constellation background).
HTMLCanvasElement.prototype.getContext = () => null;
