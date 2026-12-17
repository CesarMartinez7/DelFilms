import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Shuffle, Trash2, Plus, Bookmark } from "lucide-react";
import FuseButton from "../reactbits/FuseButton";
import SpecularButton from "../reactbits/SpecularButton";
import { saved, getTitle } from "../Components/Detail";
import { Poster, TypeSwitch } from "../Components/Data";
import { CardsLoading } from "../Components/LoadingSkeleton";
import { useSlides, Scene } from "../Components/Slides";
import "./Favorite.css";

function CollectionHero({ items }) {
  const available = items.filter((x) => x.item);
  const backgrounds = available.filter((x) => x.item.backdrop_path).slice(0, 8);
  const { index, root, control, stopped } = useSlides(backgrounds.length);
  const featured =
    backgrounds[index % (backgrounds.length || 1)] || available[0];
  const navigate = useNavigate();
  const movies = items.filter((x) => x.type === "movie").length;
  function surprise() {
    const x = available[Math.floor(Math.random() * available.length)];
    navigate("/" + x.type + "/" + x.id);
  }
  return (
    <section className="collectionHero" ref={root}>
      <Scene
        stopped={stopped}
        className="collectionImage"
        src={
          "https://image.tmdb.org/t/p/w1280" +
          (featured?.item.backdrop_path || "/eZ239CUp1d6OryZEBPnO2n87gMG.jpg")
        }
      />
      <div className="collectionCopy">
        <h1>Mi lista</h1>
        {items.length ? (
          <p>
            {movies} {movies === 1 ? "película" : "películas"} <span>·</span>{" "}
            {items.length - movies}{" "}
            {items.length - movies === 1 ? "serie" : "series"}
          </p>
        ) : (
          <p>
            Guarda películas y series con el botón + para encontrarlas aquí.
          </p>
        )}
        {available.length > 1 ? (
          <SpecularButton size="md" onClick={surprise}>
            <Shuffle size={17} />
            Elegir al azar
          </SpecularButton>
        ) : (
          <Link className="action primary" to="/search">
            <Plus size={18} />
            Explorar catálogo
          </Link>
        )}
      </div>
      {featured?.item.backdrop_path && (
        <div className="collectionCaption">
          {control}
          <Link to={"/" + featured.type + "/" + featured.id}>
            {featured.item.title || featured.item.name}
          </Link>
        </div>
      )}
    </section>
  );
}

export default function Favorite() {
  const [items, set] = useState(null);
  const [filter, choose] = useState("all");
  useEffect(() => {
    const controller = new AbortController();
    const entries = ["movie", "series"].flatMap((type) =>
      saved(type + "Favorite")
        .slice()
        .reverse()
        .map((id) => ({ type, id })),
    );
    Promise.all(
      entries.map(async (entry) => ({
        ...entry,
        item: await getTitle(
          (entry.type === "movie" ? "movie/" : "tv/") + entry.id,
          controller.signal,
        ).catch(() => null),
      })),
    ).then((data) => {
      if (!controller.signal.aborted) set(data);
    });
    return () => controller.abort();
  }, []);
  function save({ type, id }, restore) {
    const key = type + "Favorite";
    const data = saved(key).filter((n) => n !== id);
    if (restore) data.push(id);
    localStorage.setItem(key, JSON.stringify(data));
  }
  function finish({ type, id }) {
    set((current) => current.filter((x) => x.type !== type || x.id !== id));
  }
  function clear() {
    if (!confirm("¿Vaciar toda tu lista?")) return;
    localStorage.removeItem("movieFavorite");
    localStorage.removeItem("seriesFavorite");
    set([]);
    choose("all");
  }
  if (!items)
    return (
      <main className="wrap libraryDF">
        <div className="ghost collectionWait" />
        <CardsLoading />
      </main>
    );
  const visible = (x) =>
    filter === "all" || x.type === (filter === "tv" ? "series" : "movie");
  return (
    <main className="wrap libraryDF">
      <CollectionHero items={items} />
      {items.length > 0 && (
        <>
          <div className="collectionTools">
            <TypeSwitch type={filter} onChange={choose} />
            <button aria-label="Vaciar lista" onClick={clear}>
              <Trash2 size={16} />
              <span>Vaciar lista</span>
            </button>
          </div>
          {!items.some(visible) && (
            <p className="copy">
              Todavía no guardaste {filter === "tv" ? "series" : "películas"}.{" "}
              <Link to={filter === "tv" ? "/series" : "/search?type=movie"}>
                Explorar →
              </Link>
            </p>
          )}
          <div className="shelf">
            {items.map((x) => (
              <div
                className="savedEntry"
                key={x.type + x.id}
                hidden={!visible(x)}
              >
                {x.item ? (
                  <Poster item={x.item} type={x.type} />
                ) : (
                  <div className="missingEntry">
                    <Bookmark />
                    Título no disponible
                  </div>
                )}
                <FuseButton
                  label="Quitar"
                  doneLabel="Quitado"
                  undoLabel="Deshacer"
                  size="md"
                  radius={13}
                  undoWindow={4000}
                  fuse="timer"
                  commitOn="press"
                  pauseOnHover
                  settle="reset"
                  onCommit={() => save(x, false)}
                  onUndo={() => save(x, true)}
                  onFuseEnd={() => finish(x)}
                />
              </div>
            ))}
          </div>
        </>
      )}
      {!items.length && (
        <section className="emptyCollection">
          <h2>¿Qué te apetece ver?</h2>
          <div>
            <Link to="/search?type=movie">Películas ↗</Link>
            <Link to="/series">Series ↗</Link>
          </div>
        </section>
      )}
    </main>
  );
}
