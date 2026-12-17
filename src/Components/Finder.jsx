import { useId, useRef, useState } from "react";
import PropTypes from "prop-types";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, ArrowUpLeft, Search, X } from "lucide-react";
import useCatalog, { categories, catalogUrl } from "../Hooks/useCatalog";
import Select from "./Select";
import fallback from "../assets/noImage.webp";
import "./Search.css";

const placeholders = {
  all: "Buscar en DelFilms",
  movie: "Buscar películas",
  tv: "Buscar series",
  anime: "Buscar anime",
};

Finder.propTypes = {
  initial: PropTypes.string,
  type: PropTypes.oneOf(categories.map(({ value }) => value)),
  format: PropTypes.oneOf(["all", "movie", "tv"]),
  close: PropTypes.func,
};

export default function Finder({
  initial = "",
  type = "all",
  format = "all",
  close,
}) {
  const [text, setText] = useState(initial);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [scope, setScope] = useState(type);
  const input = useRef(null);
  const list = useId();
  const navigate = useNavigate();
  const query = text.trim();
  const expanded = open && !!query;
  const [items, error, pending] = useCatalog(scope, expanded ? query : "", {
    format,
    suggest: true,
  });
  const matches = pending ? [] : items.slice(0, 5);
  const detail = (item) =>
    ((item.media_type || scope) === "tv" ? "/series/" : "/movie/") + item.id;

  function dismiss() {
    setOpen(false);
    setActive(-1);
  }
  function go(url) {
    dismiss();
    navigate(url);
    close?.();
  }
  function clear() {
    setText("");
    dismiss();
    if (initial) navigate(catalogUrl(scope, "", { format }));
    input.current.focus();
  }
  function onKey(event) {
    if (event.key === "Escape") {
      dismiss();
      close?.();
    }
    if (!query || !["ArrowDown", "ArrowUp"].includes(event.key)) return;
    event.preventDefault();
    setOpen(true);
    if (!matches.length) return;
    const next =
      event.key === "ArrowDown"
        ? (active + 1) % matches.length
        : active <= 0
          ? matches.length - 1
          : active - 1;
    setActive(next);
    document
      .getElementById(list + "-" + next)
      ?.scrollIntoView({ block: "nearest" });
  }
  return (
    <form
      className="filmFinder"
      role="search"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) dismiss();
      }}
      onSubmit={(e) => {
        e.preventDefault();
        if (!query && !initial) return input.current.focus();
        go(
          expanded && matches[active]
            ? detail(matches[active])
            : catalogUrl(scope, query, { format }),
        );
      }}
    >
      <Search className="finderGlass" size={19} aria-hidden="true" />
      <input
        id={close ? undefined : "catalog-search"}
        ref={input}
        autoFocus={!!close}
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={expanded}
        aria-controls={expanded ? list : undefined}
        aria-activedescendant={
          expanded && matches[active] ? list + "-" + active : undefined
        }
        aria-label={placeholders[scope]}
        placeholder={placeholders[scope]}
        value={text}
        autoComplete="off"
        onFocus={() => setOpen(true)}
        onClick={() => setOpen(true)}
        onKeyDown={onKey}
        onChange={(e) => {
          setText(e.target.value);
          setActive(-1);
          setOpen(true);
        }}
      />
      {text && (
        <button
          type="button"
          className="finderClear"
          onClick={clear}
          aria-label="Borrar búsqueda"
        >
          <X size={16} />
        </button>
      )}
      <div className="finderScope" onFocus={dismiss} onPointerDown={dismiss}>
        <Select
          ariaLabel="Buscar en"
          options={categories}
          value={scope}
          align="right"
          menuWidth={154}
          radius={10}
          highlightColor="#313131"
          onChange={(value) => {
            if (close) {
              setScope(value);
              requestAnimationFrame(() => input.current?.focus());
            } else go(catalogUrl(value, query));
          }}
        />
      </div>
      <button className="finderSubmit" aria-label="Buscar" type="submit">
        <ArrowRight size={19} />
      </button>
      {expanded && (
        <div className="filmMatches">
          <div id={list} role="listbox" aria-label="Sugerencias">
            {matches.map((item, i) => {
              const year = (item.release_date || item.first_air_date)?.slice(
                0,
                4,
              );
              return (
                <Link
                  key={detail(item)}
                  id={list + "-" + i}
                  to={detail(item)}
                  role="option"
                  aria-selected={i === active}
                  tabIndex={-1}
                  onClick={() => {
                    dismiss();
                    close?.();
                  }}
                >
                  <img
                    alt=""
                    src={
                      item.poster_path
                        ? "https://image.tmdb.org/t/p/w92" + item.poster_path
                        : fallback
                    }
                    onError={(e) => {
                      if (!e.currentTarget.src.endsWith(fallback))
                        e.currentTarget.src = fallback;
                    }}
                  />
                  <span>
                    <strong>{item.title || item.name}</strong>
                    <small>
                      {(item.media_type || scope) === "tv"
                        ? "Serie"
                        : "Película"}
                      {year && " · " + year}
                    </small>
                  </span>
                  <ArrowUpLeft size={17} aria-hidden="true" />
                </Link>
              );
            })}
          </div>
          {!matches.length ? (
            <p role="status">
              {pending ? "Buscando…" : error || "No se encontraron títulos."}
            </p>
          ) : (
            <button
              className="finderMore"
              type="submit"
              onClick={() => setActive(-1)}
            >
              Ver todos los resultados <ArrowRight size={16} />
            </button>
          )}
        </div>
      )}
    </form>
  );
}
