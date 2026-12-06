"use client";

// components/PwaRegister.js
//
// Registers the service worker (public/sw.js) in production only: in
// development a service worker would serve stale files and hide changes.
import { useEffect } from "react";

export default function PwaRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {});
  }, []);

  return null;
}
