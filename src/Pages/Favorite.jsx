import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Shuffle, Trash2, Plus, Bookmark } from "lucide-react";
import HoldButton from "../reactbits/HoldButton";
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
  function remove({ type, id }) {
    const key = type + "Favorite";
    localStorage.setItem(key, JSON.stringify(saved(key).filter((n) => n !== id)));
    set((current) => current.filter((x) => x.type !== type || x.id !== id));
  }
  function clear() {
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
            <HoldButton icon={<Trash2 size={16} />} doneLabel="Lista vacía" onHold={clear}>
              Vaciar toda la lista · 2 s
            </HoldButton>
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
                <HoldButton
                  ariaLabel={`Eliminar ${x.item?.title || x.item?.name || "título"} de Mi lista`}
                  onHold={() => remove(x)}
                >
                  Eliminar · 2 s
                </HoldButton>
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
