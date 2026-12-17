import PropTypes from "prop-types";
import { useRowPosition } from "../Hooks/usePagePosition";
import { ChevronLeft, ChevronRight } from "lucide-react";
import CircleButton from "./CircleButton";
import { Poster } from "./Data";
import { CardsLoading } from "./LoadingSkeleton";
import useTmdbResults from "../Hooks/useTmdbResults";
import useNearViewport from "../Hooks/useNearViewport";
import "./GenreRows.css";

const genres = [
  [28, "Acción"],
  [12, "Aventura"],
  [878, "Ciencia ficción"],
  [14, "Fantasía"],
  [53, "Suspenso"],
  [35, "Comedia"],
  [27, "Terror"],
  [16, "Animación"],
  [80, "Crimen"],
  [10749, "Romance"],
  [18, "Drama"],
  [99, "Documentales"],
];

function GenreRow({ id, name }) {
  const [section, ready] = useNearViewport(true);
  const [items, error, pending] = useTmdbResults(
    ready
      ? `discover/movie?with_genres=${id}&sort_by=popularity.desc&language=es-CO&vote_count.gte=20`
      : "",
  );
  const row = useRowPosition(items.length > 0);
  return (
    <section className="genreRow" ref={section}>
      <header>
        <h2>{name}</h2>
        <div className="arrows">
          {[-1, 1].map((n) => (
            <CircleButton
              compact
              key={n}
              aria-label={n < 0 ? "Anterior " + name : "Siguiente " + name}
              onClick={() =>
                row.current?.scrollBy({
                  left: n * row.current.clientWidth * 0.8,
                  behavior: "smooth",
                })
              }
            >
              {n < 0 ? <ChevronLeft size={18} /> : <ChevronRight size={18} />}
            </CircleButton>
          ))}
        </div>
      </header>
      {!ready && (
        <div className="strip" aria-hidden="true">
          <div className="tile">
            <div className="cover" />
            <strong>&nbsp;</strong>
            <small>&nbsp;</small>
          </div>
        </div>
      )}
      {pending && <CardsLoading row />}
      {error && <p>{error}</p>}
      <div
        ref={row}
        data-scroll-row={id}
        className="strip"
        hidden={!ready || pending || !!error}
        style={!ready || pending || error ? { display: "none" } : undefined}
      >
        {items.map((item) => (
          <Poster key={item.id} item={item} type="movie" />
        ))}
      </div>
    </section>
  );
}

GenreRow.propTypes = {
  id: PropTypes.number.isRequired,
  name: PropTypes.string.isRequired,
};

export default function GenreRows() {
  return (
    <section className="genreRows" aria-label="Películas por género">
      {genres.map(([id, name]) => (
        <GenreRow key={id} id={id} name={name} />
      ))}
    </section>
  );
}
