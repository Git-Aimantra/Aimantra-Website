"use client";

const { useSyncExternalStore } = require("react");

const listeners = new Set();

function emit() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener) {
  listeners.add(listener);
  window.addEventListener("popstate", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("popstate", listener);
  };
}

function pathname() {
  return window.location.pathname || "/";
}

function usePathname() {
  return useSyncExternalStore(subscribe, pathname, () => "/");
}

function useRouter() {
  return {
    push(href) {
      window.history.pushState({}, "", href);
      emit();
    },
    replace(href) {
      window.history.replaceState({}, "", href);
      emit();
    },
    back() {
      window.history.back();
      emit();
    },
    prefetch() {},
  };
}

function useSearchParams() {
  return new URLSearchParams(window.location.search);
}

module.exports = { usePathname, useRouter, useSearchParams };
