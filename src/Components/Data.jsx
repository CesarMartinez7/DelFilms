import CircleButton from "./CircleButton";
import PropTypes from "prop-types";
import { CardsLoading } from "./LoadingSkeleton";
import RubberSegment from "../reactbits/RubberSegment";
import FlipCard from "../reactbits/FlipCard";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Star, ChevronRight, ChevronLeft } from "lucide-react";
import { memo, useLayoutEffect, useState } from "react";
import { useRowPosition } from "../Hooks/usePagePosition";
import useTmdbResults from "../Hooks/useTmdbResults";
import useNearViewport from "../Hooks/useNearViewport";
import Finder from "./Finder";
import useCatalog, {
  categories,
  catalogType,
  catalogUrl,
} from "../Hooks/useCatalog";
import fallback from "../assets/noImage.webp";

export const Poster = memo(function Poster({ item, type, compact = false }) {
  const name = item.title || item.name;
  const [cover, near] = useNearViewport();
  const [focused, setFocused] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const active = near || focused;
  const label = "Girar tarjeta de " + name;
  // Al tabular hacia una tarjeta fuera de pantalla, conserva el foco al activarla.
  useLayoutEffect(() => {
    if (active && document.activeElement === cover.current)
      cover.current.querySelector(".flip-card")?.focus({ preventScroll: true });
  }, [active, cover]);
  const url = "/" + type + "/" + item.id;
  const year = (item.release_date || item.first_air_date)?.slice(0, 4);
  const stop = (e) => e.stopPropagation();
  return (
    <article className="tile">
      <div
        className="cover"
        ref={cover}
        tabIndex={active ? -1 : 0}
        role={active ? undefined : "button"}
        aria-label={active ? undefined : label}
        onFocus={() => setFocused(true)}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget))
            setFocused(false);
        }}
      >
        {active && (
          <FlipCard
            ariaLabel={label}
            defaultFlipped={flipped}
            front={
              <>
                <img
                  loading="lazy"
                  decoding="async"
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
            shadow={false}
            onFlipChange={setFlipped}
          />
        )}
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
});
Poster.propTypes = {
  item: PropTypes.shape({
    id: PropTypes.number.isRequired,
    title: PropTypes.string,
    name: PropTypes.string,
    poster_path: PropTypes.string,
    release_date: PropTypes.string,
    first_air_date: PropTypes.string,
    vote_average: PropTypes.number,
    overview: PropTypes.string,
  }).isRequired,
  type: PropTypes.oneOf(["movie", "series"]).isRequired,
  compact: PropTypes.bool,
};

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
TypeSwitch.propTypes = {
  type: PropTypes.oneOf(["all", "movie", "tv"]).isRequired,
  onChange: PropTypes.func.isRequired,
};

export function Trends() {
  const [type, set] = useState("all");
  const [items, error, pending] = useTmdbResults(
    "trending/" + type + "/week?language=es-CO",
  );
  const row = useRowPosition(items.length > 0);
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
        data-scroll-row={"trends-" + type}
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

const commonGenres = [
  ["35", "Comedia"],
  ["18", "Drama"],
  ["80", "Crimen"],
  ["9648", "Misterio"],
  ["16", "Animación"],
  ["99", "Documental"],
  ["10751", "Familia"],
];
const genres = {
  movie: [
    ["28", "Acción"],
    ["12", "Aventura"],
    ["878", "Ciencia ficción"],
    ["27", "Terror"],
    ["10749", "Romance"],
    ...commonGenres,
  ],
  tv: [
    ["10759", "Acción y aventura"],
    ["10765", "Ciencia ficción y fantasía"],
    ...commonGenres,
    ["10764", "Reality"],
  ],
};

export default function Catalog() {
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  const params = new URLSearchParams(search);
  const q = params.get("q")?.trim() || "";
  const type = catalogType(pathname, search);
  const format =
    type === "anime" && ["movie", "tv"].includes(params.get("format"))
      ? params.get("format")
      : "all";
  const choices = !q && genres[type];
  const genre =
    choices && choices.find(([id]) => id === params.get("genre"))?.[0];
  const [items, error, pending] = useCatalog(type, q, { genre, format });
  const title =
    type === "all"
      ? "Explorar"
      : categories.find((c) => c.value === type).label;
  const showFormats = type === "anime";
  return (
    <main className="wrap page filmCatalog">
      <div className="catalogHead">
        <h1>{title}</h1>
        <Finder key={type + ":" + q} type={type} initial={q} format={format} />
      </div>
      {choices ? (
        <nav className="catalogGenres" aria-label="Filtrar por género">
          {[["", "Populares"], ...choices].map(([id, label]) => (
            <Link
              key={id}
              aria-current={(genre || "") === id ? "page" : undefined}
              to={catalogUrl(type, "", { genre: id })}
            >
              {label}
            </Link>
          ))}
        </nav>
      ) : (
        <div className="catalogResults">
          <h2>
            {q
              ? "Resultados para «" + q + "»"
              : type === "all"
                ? "Tendencias de la semana"
                : "Populares ahora"}
          </h2>
          {showFormats && (
            <TypeSwitch
              type={format}
              onChange={(value) =>
                navigate(catalogUrl("anime", q, { format: value }))
              }
            />
          )}
        </div>
      )}
      {error && <p role="alert">{error}</p>}
      {pending ? (
        <CardsLoading />
      ) : !items.length && !error ? (
        <div className="catalogEmpty" role="status">
          <strong>No encontramos títulos{q && " para «" + q + "»"}.</strong>
          {q && type !== "all" ? (
            <Link to={catalogUrl("all", q)}>Buscar en todo DelFilms</Link>
          ) : (
            <Link to={catalogUrl(type)}>Ver títulos populares</Link>
          )}
        </div>
      ) : (
        <div className="shelf">
          {items.map((item) => (
            <Poster
              key={(item.media_type || type) + item.id}
              item={item}
              type={(item.media_type || type) === "tv" ? "series" : "movie"}
            />
          ))}
        </div>
      )}
    </main>
  );
}
