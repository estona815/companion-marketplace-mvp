import { registerRootComponent } from "expo";
import App from "./src/App";

function registerPwaServiceWorker() {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) {
    return;
  }

  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("/sw.js", { scope: "/" })
      .catch((error) => {
        console.warn(
          "Companion mobile service worker registration failed",
          error,
        );
      });
  });
}

registerPwaServiceWorker();
registerRootComponent(App);
