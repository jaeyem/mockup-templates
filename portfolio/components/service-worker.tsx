"use client";

import { useEffect } from "react";
import { toast } from "sonner";

/**
 * Registers the offline fallback (public/sw.js) in production, and says so when the connection drops
 * or comes back, so a form that won't send isn't a mystery.
 */
export function ServiceWorker() {
  useEffect(() => {
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
    const offline = () =>
      toast("You're offline", {
        id: "connection",
        description: "Anything you send will need the connection back first.",
        duration: Infinity,
      });
    const online = () => toast.success("Back online", { id: "connection", duration: 3000 });
    window.addEventListener("offline", offline);
    window.addEventListener("online", online);
    return () => {
      window.removeEventListener("offline", offline);
      window.removeEventListener("online", online);
    };
  }, []);
  return null;
}
