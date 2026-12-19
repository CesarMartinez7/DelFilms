import { Share2, Check } from "lucide-react";

import useShare from "./useShare";

export default function ShareButton({ title = "DelFilms" }) {
  const { copied, share } = useShare(title);
  return <button className="shareFilm" onClick={share} aria-label="Compartir" title="Compartir">
    {copied ? <Check size={18}/> : <Share2 size={18}/>}<span>{copied ? "Copiado" : "Compartir"}</span>
  </button>;
}
