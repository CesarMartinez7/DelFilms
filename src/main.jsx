import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import { Analytics } from "@vercel/analytics/react";

// La etiqueta de verificación de AdSense no carga publicidad por sí sola.
if (import.meta.env.VITE_ENABLE_ADSENSE === "true") {
  const client = document.querySelector(
    'meta[name="google-adsense-account"]',
  )?.content;
  if (client) {
    const script = document.createElement("script");
    script.async = true;
    script.crossOrigin = "anonymous";
    script.src =
      "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=" +
      encodeURIComponent(client);
    document.head.appendChild(script);
  }
}

const root = createRoot(document.getElementById("root"));

root.render(<App />);
