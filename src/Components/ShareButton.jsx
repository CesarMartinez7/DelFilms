import { useState } from "react";
import { Share2, Check } from "lucide-react";

export default function ShareButton({ title = "DelFilms" }) {
  const [copied, setCopied] = useState(false);
  async function share() {
    const data = { title, text: "Mira " + title + " en DelFilms", url: location.href };
    try {
      if (navigator.share) await navigator.share(data);
      else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(data.url);
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
      }
    } catch (error) {
      if (error.name !== "AbortError") {
        try {
          if (!navigator.clipboard?.writeText) throw new Error("clipboard unavailable");
          await navigator.clipboard.writeText(data.url); setCopied(true);
        }
        catch { window.prompt("Copia el enlace", data.url); }
      }
    }
  }
  return <button className="shareFilm" onClick={share} aria-label="Compartir" title="Compartir">
    {copied ? <Check size={18}/> : <Share2 size={18}/>}<span>{copied ? "Copiado" : "Compartir"}</span>
  </button>;
}
