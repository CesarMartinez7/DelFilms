import { FilmLoader } from "./LoadingSkeleton";
import { useEffect, useRef, useState } from "react";
import { Play, ShieldCheck, ShieldOff, X } from "lucide-react";
import Select from "./Select";
import "./Player.css";
import { updateHistory } from "../watchHistory";

const unsandboxedHosts = new Set(["VidSrc.cc", "VidSrc.sh", "VidSrc.to"]);

export default function Player({
  mediaKey,
  title,
  art,
  servers,
  children,
  reload = 0,
  defer = false,
  preview,
}) {
  const [choice, setChoice] = useState(null);
  const [started, setStarted] = useState(!defer);
  const options = Object.keys(servers);
  const requested = new URLSearchParams(location.search).get("host");
  const host = choice ?? (options.includes(requested) ? requested : options[0]);
  const screen = useRef(null);
  useEffect(() => {
    if (!started) return;
    const frame = screen.current?.querySelector("iframe");
    function remember() {
      const active = document.activeElement;
      if (active?.tagName === "IFRAME" && screen.current?.contains(active)) {
        updateHistory(mediaKey, { title: title || mediaKey, art, host });
      }
    }
    if (frame && frame === document.activeElement) remember();
    let timer;
    const checkFocus = () => { timer = setTimeout(remember, 0); };
    window.addEventListener("blur", checkFocus);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("blur", checkFocus);
    };
  }, [started, host, mediaKey, title, art]);

  return (
    <div className="screenDF" ref={screen}>
      <div className="switches">
        <Select
          ariaLabel="Servidor"
          options={options}
          value={host}
          onChange={setChoice}
        />
        {children}
      </div>
      {started && <AdBlockNotice />}
      {!started ? (
        <button
          className="episodePreview"
          type="button"
          onClick={() => setStarted(true)}
        >
          {preview && (
            <img
              src={"https://image.tmdb.org/t/p/w780" + preview}
              alt=""
              loading="lazy"
            />
          )}
          <span>
            <Play size={17} fill="currentColor" /> Cargar episodio
          </span>
        </button>
      ) : (
        <EmbedFrame
          key={servers[host]}
          host={host}
          src={servers[host]}
          reload={reload}
        />
      )}
    </div>
  );
}

function AdBlockNotice() {
  const [dismissed, setDismissed] = useState(() => {
    try {
      return sessionStorage.getItem("df:adNotice") === "hidden";
    } catch {
      return false;
    }
  });

  function dismiss() {
    setDismissed(true);
    try {
      sessionStorage.setItem("df:adNotice", "hidden");
    } catch {
      // El aviso también se puede cerrar con el almacenamiento desactivado.
    }
  }

  if (dismissed) return null;
  return (
    <aside className="adBlockNotice">
      <ShieldCheck size={20} aria-hidden="true" />
      <p>
        Este servidor puede mostrar anuncios. Te recomendamos instalar un{" "}
        <strong>bloqueador de anuncios</strong> desde la tienda oficial de tu navegador.
      </p>
      <button type="button" onClick={dismiss} aria-label="Cerrar recomendación">
        <X size={18} />
      </button>
    </aside>
  );
}

function EmbedFrame({ host, src, reload }) {
  const [protectedMode, setProtectedMode] = useState(() => !unsandboxedHosts.has(host));
  const [tryProtected, setTryProtected] = useState(false);
  if (protectedMode && (host === "VidSrc.tw" || (host === "frameXTV" && !tryProtected))) {
    return (
      <div className="embedWarning">
        <strong>{host} puede rechazar el modo protegido</strong>
        <p>
          Sin protección, el servidor puede abrir pestañas y redirigir la página.
          También puedes elegir otro servidor arriba.
        </p>
        <button type="button" onClick={() => setProtectedMode(false)}>
          Cargar sin protección
        </button>
        {host === "frameXTV" && (
          <button type="button" onClick={() => setTryProtected(true)}>
            Probar con protección
          </button>
        )}
      </div>
    );
  }
  return (
    <div className="externalPlayer">
      <PlayerFrame
        key={reload + ":" + protectedMode}
        host={host}
        src={src}
        protectedMode={protectedMode}
      />
      <div className="embedProtection">
        <button
          type="button"
          role="switch"
          aria-checked={protectedMode}
          onClick={() => setProtectedMode(!protectedMode)}
        >
          {protectedMode ? <ShieldCheck size={16} /> : <ShieldOff size={16} />}
          Bloquear ventanas emergentes
          <span aria-hidden="true" />
        </button>
        <small>
          {protectedMode
            ? "Si aparece «iframe sandbox», cambia de servidor o desactiva el bloqueo para recargar sin protección."
            : "Este servidor puede abrir pestañas y redirigir la página."}
        </small>
      </div>
    </div>
  );
}

function PlayerFrame({ host, src, protectedMode }) {
  const [waiting, setWaiting] = useState(true);
  useEffect(() => {
    if (!waiting) return;
    const timer = setTimeout(() => setWaiting(false), 10000);
    return () => clearTimeout(timer);
  }, [waiting]);
  return (
    <div className="embedStage">
      <iframe
        onLoad={() => setWaiting(false)}
        title={host}
        sandbox={
          protectedMode
            ? "allow-scripts allow-same-origin allow-presentation"
            : undefined
        }
        src={src}
        allowFullScreen
        allow="autoplay; picture-in-picture; encrypted-media"
        referrerPolicy="strict-origin-when-cross-origin"
      />
      {waiting && <FilmLoader />}
    </div>
  );
}
