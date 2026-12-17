import CircleButton from "./CircleButton";
import { CardsLoading } from "./LoadingSkeleton";
import RubberSegment from "../reactbits/RubberSegment";
import FlipCard from "../reactbits/FlipCard";
import { Link, useSearchParams } from "react-router-dom";
import { Star, ChevronRight, ChevronLeft } from "lucide-react";
import { useState, useRef } from "react";
import useTmdbResults from "../Hooks/useTmdbResults";
import { Finder } from "./Navbar";
import fallback from "../assets/noImage.webp";

export function Poster({ item, type, compact = false }) {
  const name = item.title || item.name;

  const [flipped, setFlipped] = useState(false);
  const url = "/" + type + "/" + item.id;
  const year = (item.release_date || item.first_air_date)?.slice(0, 4);
  const stop = (e) => e.stopPropagation();
  return (
    <article className="tile">
      <div className="cover">
        <FlipCard
          ariaLabel={"Girar tarjeta de " + name}
          front={
            <>
              <img
                loading="lazy"
                draggable={false}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
                src={
                  item.poster_path
                    ? "https://image.tmdb.org/t/p/w342" + item.poster_path
                    : fallback
                }
                alt={name}
                onError={(e) => {
                  if (!e.currentTarget.src.endsWith(fallback))
                    e.currentTarget.src = fallback;
                }}
              />
              {item.vote_average > 0 && (
                <span className="rating">
                  <Star size={13} fill="currentColor" />
                  {item.vote_average.toFixed(1)}
                </span>
              )}
            </>
          }
          back={
            <div className="reverse">
              <h3>{name}</h3>
              <small>
                {year} · {type === "movie" ? "Película" : "Serie"}
              </small>
              <p>
                {item.overview || "Consulta la ficha para ver más detalles."}
              </p>
              <div
                onPointerDown={stop}
                onPointerUp={stop}
                onKeyDown={stop}
                onClick={stop}
              >
                <Link
                  tabIndex={flipped ? 0 : -1}
                  to={
                    type === "movie"
                      ? "/movie/servers/" + item.id
                      : url + "#episodios"
                  }
                >
                  {type === "movie" ? "Reproducir" : "Ver serie"}
                </Link>
                <Link tabIndex={flipped ? 0 : -1} to={url}>
                  Ver ficha
                </Link>
              </div>
            </div>
          }
          axis="y"
          flipOnClick
          draggable
          dragDistance={0}
          tilt
          tiltMax={12}
          glare
          glareOpacity={0.22}
          hoverScale={1.03}
          perspective={1100}
          stiffness={170}
          damping={20}
          width={300}
          height={400}
          radius={22}
          background="#1c1c1e"
          color="#f5f5f5"
          shadow
          shadowColor="#000000"
          shadowOpacity={0.45}
          onFlipChange={setFlipped}
        />
      </div>
      {!compact && (
        <>
          <Link to={url}>
            <strong>{name}</strong>
          </Link>
          <small>
            {type === "series" ? "Serie" : "Película"}
            {year && " · " + year}
          </small>
        </>
      )}
    </article>
  );
}
export function TypeSwitch({ type, onChange }) {
  return (
    <RubberSegment
      aria-label="Tipo de contenido"
      items={[
        { value: "all", label: "Todo" },
        { value: "movie", label: "Películas" },
        { value: "tv", label: "Series" },
      ]}
      value={type}
      onChange={onChange}
      trackColor="#1c1c1e"
      thumbColor="#fafafa"
      textColor="#fafafa"
      activeTextColor="#18181b"
      size="md"
      radius={13}
      inset={4}
      equalSlots
      stretch={100}
      squash={3}
      speed={1}
      glide={75}
      draggable
      disabled={false}
    />
  );
}
export function Trends() {
  const [type, set] = useState("all");
  const row = useRef();
  const [items, error, pending] = useTmdbResults(
    "trending/" + type + "/week?language=es-CO",
  );
  return (
    <section className="trends">
      <div className="line">
        <h2>Tendencias de la semana</h2>
        <TypeSwitch
          type={type}
          onChange={(value) => {
            set(value);
            row.current.scrollLeft = 0;
          }}
        />
        <div className="arrows">
          {[
            [-1, ChevronLeft],
            [1, ChevronRight],
          ].map(([n, Icon]) => (
            <CircleButton
              compact
              key={n}
              aria-label={n < 0 ? "Anterior" : "Siguiente"}
              onClick={() =>
                row.current.scrollBy({
                  left: n * row.current.clientWidth * 0.83,
                  behavior: "smooth",
                })
              }
            >
              <Icon size={19} />
            </CircleButton>
          ))}
        </div>
      </div>
      {error}
      {pending && <CardsLoading row />}
      <div
        className="strip"
        ref={row}
        hidden={pending}
        style={pending ? { display: "none" } : undefined}
      >
        {items.map((item) => (
          <Poster
            key={(item.media_type || type) + item.id}
            item={item}
            type={(item.media_type || type) === "tv" ? "series" : "movie"}
          />
        ))}
      </div>
    </section>
  );
}

export default function Catalog({ series = false }) {
  const [params, setParams] = useSearchParams();
  const q = params.get("q")?.trim() || "";
  const type = ["movie", "tv", "all"].includes(params.get("type"))
    ? params.get("type")
    : series
      ? "tv"
      : "all";
  const [items, error, pending] = useTmdbResults(
    (q
      ? "search/" +
        (type === "all" ? "multi" : type) +
        "?query=" +
        encodeURIComponent(q) +
        "&"
      : type === "all"
        ? "trending/all/week?"
        : type + "/popular?") + "language=es-CO",
  );
  return (
    <main className="wrap page">
      <div className="catalogTitle">
        <h1>
          {q
            ? "Búsqueda"
            : type === "all"
              ? "Explorar"
              : type === "movie"
                ? "Películas"
                : "Series"}
        </h1>
        <Finder key={q} initial={q} />
      </div>
      <div className="filterTitle">
        <h2>{q ? "Resultados para «" + q + "»" : "Populares ahora"}</h2>
        <TypeSwitch
          type={type}
          onChange={(value) =>
            setParams({ ...Object.fromEntries(params), type: value })
          }
        />
      </div>
      {error ||
        (pending ? (
          <CardsLoading />
        ) : !items.length ? (
          "No hay resultados."
        ) : null)}
      <div className="shelf">
        {items.map((item) => (
          <Poster
            key={(item.media_type || type) + item.id}
            item={item}
            type={(item.media_type || type) === "tv" ? "series" : "movie"}
          />
        ))}
      </div>
    </main>
  );
}
