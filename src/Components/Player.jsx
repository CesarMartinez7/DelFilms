import CircleButton from "./CircleButton";
import { FilmLoader } from "./LoadingSkeleton";
import { useEffect, useRef, useState } from "react";
import {
  Play,
  Pause,
  RotateCcw,
  RotateCw,
  Volume2,
  VolumeX,
  Maximize,
  Minimize,
  FolderOpen,
  Film,
  ShieldCheck,
  ShieldOff,
} from "lucide-react";
import Select from "./Select";
import media from "../media";
import "./Player.css";

function clock(n) {
  const seconds = Math.floor(n || 0);
  const parts = [Math.floor(seconds / 60) % 60, seconds % 60];
  if (seconds >= 3600) parts.unshift(Math.floor(seconds / 3600));
  return parts.map((x) => String(x).padStart(2, "0")).join(":");
}
function Video({ source, storageKey }) {
  const ref = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [error, setError] = useState("");
  const [full, setFull] = useState(false);
  useEffect(() => {
    const video = ref.current;
    let hls,
      disposed = false;
    const fail = () => {
      if (!disposed)
        setError(
          "No se pudo reproducir esta fuente. Comprueba el enlace, el formato o el acceso al vídeo.",
        );
    };
    const fullscreen = () => setFull(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", fullscreen);
    video.addEventListener("error", fail);
    if (
      /\.m3u8(?:$|[?#])/i.test(source) &&
      !video.canPlayType("application/vnd.apple.mpegurl")
    ) {
      import("hls.js")
        .then(({ default: Hls }) => {
          if (disposed) return;
          if (!Hls.isSupported()) return fail();
          hls = new Hls();
          hls.on(Hls.Events.ERROR, (_, data) => {
            if (data.fatal) fail();
          });
          hls.loadSource(source);
          hls.attachMedia(video);
        })
        .catch(fail);
    } else video.src = source;
    return () => {
      disposed = true;
      document.removeEventListener("fullscreenchange", fullscreen);
      video.removeEventListener("error", fail);
      hls?.destroy();
      video.removeAttribute("src");
      video.load();
    };
  }, [source]);
  function toggle() {
    const v = ref.current;
    if (v.paused)
      v.play().catch(() => setError("No se pudo iniciar el vídeo."));
    else v.pause();
  }
  function seek(t) {
    if (duration) ref.current.currentTime = Math.max(0, Math.min(t, duration));
  }
  function changeVolume(v) {
    ref.current.volume = v;
    ref.current.muted = v === 0;
  }
  function fullscreen() {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (ref.current.parentElement.requestFullscreen)
      ref.current.parentElement.requestFullscreen();
    else ref.current.webkitEnterFullscreen?.();
  }
  return (
    <div
      className="nativeDF"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.target !== e.currentTarget) return;
        if (e.key === " ") {
          e.preventDefault();
          toggle();
        }
        if (e.key === "ArrowLeft") seek(time - 10);
        if (e.key === "ArrowRight") seek(time + 10);
      }}
    >
      <video
        ref={ref}
        playsInline
        preload="metadata"
        onClick={toggle}
        onDoubleClick={fullscreen}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onDurationChange={(e) =>
          setDuration(
            Number.isFinite(e.target.duration) ? e.target.duration : 0,
          )
        }
        onLoadedMetadata={(e) => {
          const last = Number(localStorage.getItem(storageKey));
          if (last > 0 && last < e.target.duration - 3)
            e.target.currentTime = last;
        }}
        onTimeUpdate={(e) => {
          const t = e.target.currentTime;
          setTime(t);
          if (!e.target.ended && Number.isFinite(e.target.duration))
            localStorage.setItem(storageKey, String(Math.floor(t)));
        }}
        onEnded={() => localStorage.removeItem(storageKey)}
        onVolumeChange={(e) => setVolume(e.target.muted ? 0 : e.target.volume)}
      />
      {error ? (
        <p role="alert">{error}</p>
      ) : (
        !playing && (
          <div className="bigPlay">
            <CircleButton aria-label="Iniciar vídeo" onClick={toggle}>
              <Play fill="currentColor" />
            </CircleButton>
          </div>
        )
      )}
      <div className="transport">
        <input
          type="range"
          aria-label="Posición"
          disabled={!duration}
          min="0"
          max={duration || 1}
          step=".1"
          value={duration ? time : 0}
          onChange={(e) => seek(+e.target.value)}
        />
        <div>
          <button
            aria-label={playing ? "Pausar" : "Reproducir"}
            onClick={toggle}
          >
            {playing ? <Pause /> : <Play />}
          </button>
          <button
            aria-label="Retroceder 10 segundos"
            onClick={() => seek(time - 10)}
          >
            <RotateCcw />
          </button>
          <button
            aria-label="Avanzar 10 segundos"
            onClick={() => seek(time + 10)}
          >
            <RotateCw />
          </button>
          <span>
            {clock(time)} / {duration ? clock(duration) : "--:--"}
          </span>
          <button
            aria-label={volume ? "Silenciar" : "Activar sonido"}
            onClick={() => {
              const v = ref.current;
              if (!v.volume) v.volume = 1;
              v.muted = !!volume;
            }}
          >
            {volume ? <Volume2 /> : <VolumeX />}
          </button>
          <input
            type="range"
            aria-label="Volumen"
            min="0"
            max="1"
            step=".01"
            value={volume}
            onChange={(e) => changeVolume(+e.target.value)}
          />
          <button aria-label="Pantalla completa" onClick={fullscreen}>
            {full ? <Minimize /> : <Maximize />}
          </button>
        </div>
      </div>
    </div>
  );
}

function OwnSource({ mediaKey }) {
  const [file, setFile] = useState(null);
  const [url, setUrl] = useState(media[mediaKey] || "");
  const [invalid, setInvalid] = useState(false);
  useEffect(() => {
    if (!file) return;
    const blob = URL.createObjectURL(file);
    setUrl(blob);
    return () => URL.revokeObjectURL(blob);
  }, [file]);
  return (
    <>
      {url ? (
        <Video
          key={url}
          source={url}
          storageKey={
            "progress:" +
            mediaKey +
            ":" +
            (file ? file.name + file.size : "direct")
          }
        />
      ) : (
        <div className="emptyDF">
          <Film size={34} />
          <b>Reproductor DelFilms</b>
          <p>
            Abre un archivo de tu dispositivo o pega un enlace directo MP4, WebM
            o HLS.
          </p>
        </div>
      )}
      <div className="sourcesDF">
        <label className="action">
          <FolderOpen size={17} />
          Abrir archivo
          <input
            className="sr-only"
            type="file"
            accept="video/*"
            onChange={(e) => {
              if (e.target.files[0]) {
                setFile(e.target.files[0]);
                setInvalid(false);
              }
              e.target.value = "";
            }}
          />
        </label>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const src = e.currentTarget.elements.url.value.trim();
            if (!/^https?:\/\//i.test(src)) return setInvalid(true);
            setInvalid(false);
            setFile(null);
            setUrl(src);
          }}
        >
          <input
            name="url"
            type="url"
            required
            aria-label="Enlace de vídeo"
            placeholder="https://…/video.mp4"
          />
          <button className="action">Cargar</button>
        </form>
      </div>
      {invalid && <p role="alert">Introduce una URL HTTP o HTTPS.</p>}
    </>
  );
}

export default function Player({
  mediaKey,
  servers,
  children,
  reload = 0,
  onHostChange,
  defer = false,
  preview,
}) {
  const [choice, setChoice] = useState("");
  const [started, setStarted] = useState(!defer);
  const host = choice || (servers.frameXTV ? "frameXTV" : "VidSrc.tw");
  return (
    <div className="screenDF">
      <div className="switches">
        <Select
          ariaLabel="Servidor"
          options={[
            ...(servers.frameXTV ? ["frameXTV"] : []),
            "VidSrc.tw",
            "DelFilms",
            ...Object.keys(servers).filter(
              (name) => name !== "VidSrc.tw" && name !== "frameXTV",
            ),
          ]}
          value={host}
          onChange={(value) => {
            setChoice(value);
            onHostChange?.(value);
          }}
        />
        {children}
      </div>
      {host === "DelFilms" ? (
        <OwnSource key={mediaKey} mediaKey={mediaKey} />
      ) : !started ? (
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

function EmbedFrame({ host, src, reload }) {
  const [protectedMode, setProtectedMode] = useState(true);
  // VidSrc.tw rechaza cualquier sandbox. Nunca quitarlo automáticamente.
  if (protectedMode && host === "VidSrc.tw") {
    return (
      <div className="embedWarning">
        <strong>VidSrc.tw requiere desactivar el bloqueo</strong>
        <p>
          Prueba otro servidor o permite que este abra ventanas y redirija la
          página.
        </p>
        <button type="button" onClick={() => setProtectedMode(false)}>
          Cargar sin bloqueo
        </button>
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
            ? "Si no carga, prueba otro servidor."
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
