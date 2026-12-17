import CircleButton from "./CircleButton";
import { useSlides, Scene } from "./Slides";
import PlayButton from "./PlayButton";
import { Link } from "react-router-dom";
import { ArrowUpRight, Heart, Film, Tv } from "lucide-react";
import { useEffect, useState } from "react";
import { Info, Plus, Check, ChevronLeft, ChevronRight } from "lucide-react";
import { saved } from "./Detail";
import { Poster, Trends } from "./Data";
import SpotlightCard from "./SpotlightCard";
import LogoLoop from "../reactbits/LogoLoop";
import BlurText from "../reactbits/BlurText";
import AnimatedContent from "../reactbits/AnimatedContent";
import first from "../Mock/marque1.json";
import second from "../Mock/marque2.json";

function reel(collection, order) {
  return order.map((i) => {
    const movie = collection.results[i];
    return {
      node: <Poster item={movie} type="movie" compact />,
    };
  });
}
const reels = [
  reel(first, [0, 15, 3, 7, 18, 6, 16, 4, 8]),
  reel(second, [14, 1, 17, 2, 10, 15, 18, 19, 9]),
];

const selection = [
  [
    693134,
    "Dune: Parte dos",
    "eZ239CUp1d6OryZEBPnO2n87gMG",
    "fRTIOPWDHS2fgfcYJTsQlHsO1Z3",
    "2024",
    "2 h 47 min",
    "Ciencia ficción",
    "Paul Atreides se une a Chani y a los Fremen para vengar a su familia. En el desierto de Arrakis, una profecía amenaza con cambiar su destino.",
  ],
  [
    414906,
    "Batman",
    "rvtdN5XkWAfGX6xDuPL6yYS2seK",
    "y4qPUApGYo3LqdrgB9RZ6cr66hb",
    "2022",
    "2 h 56 min",
    "Suspenso",
    "Un asesino deja un rastro de acertijos en Gotham. Para descifrarlos, Batman tendrá que enfrentarse a los secretos de su propia familia.",
  ],
  [
    157336,
    "Interestelar",
    "8sNiAPPYU14PUepFNeSNGUTiHW",
    "4Hu4w5p0mwL2Wvyk3gqu2JRDGHl",
    "2014",
    "2 h 49 min",
    "Ciencia ficción",
    "Con la Tierra al borde del colapso, un piloto deja atrás a sus hijos para buscar un nuevo hogar al otro lado de un agujero de gusano.",
  ],
  [
    569094,
    "Spider-Man: A través del Spider-Verso",
    "kVd3a9YeLGkoeR50jGEXM6EqseS",
    "kFV7w6AfJogA5io4UyhGD4eNgyJ",
    "2023",
    "2 h 20 min",
    "Animación",
    "Miles Morales cruza el multiverso con Gwen Stacy y descubre que los demás Spider-Man tienen un plan que podría costarle todo lo que ama.",
  ],
];
function Billboard() {
  const {
    index,
    select: set,
    root,
    control,
    stopped,
  } = useSlides(selection.length);
  const [list, update] = useState(() => saved("movieFavorite"));
  const [id, title, back, logo, year, duration, genre, summary] =
    selection[index];
  useEffect(() => {
    if (stopped) return;
    const timer = setTimeout(() => {
      const next = selection[(index + 1) % selection.length];
      const base = "https://image.tmdb.org/t/p/";
      new Image().src = base + "original/" + next[2] + ".jpg";
      new Image().src = base + "w500/" + next[3] + ".png";
    }, 3500);
    return () => clearTimeout(timer);
  }, [index, stopped]);
  const liked = list.includes(id);
  const label = liked ? "Quitar de mi lista" : "Añadir a mi lista";
  function toggle() {
    const next = liked ? list.filter((n) => n !== id) : [...list, id];
    localStorage.setItem("movieFavorite", JSON.stringify(next));
    update(next);
  }
  return (
    <section ref={root} className="billboard" aria-label="Películas destacadas">
      <Scene
        stopped={stopped}
        className="scene"
        src={"https://image.tmdb.org/t/p/original/" + back + ".jpg"}
      />
      <div className="wrap heroBody">
        <div className="featureCopy" key={id}>
          <h1>
            <img
              className="filmLogo"
              src={"https://image.tmdb.org/t/p/w500/" + logo + ".png"}
              alt={title}
            />
          </h1>
          <div className="specs">
            <span>{year}</span>
            <span>{duration}</span>
            <span>{genre}</span>
          </div>
          <BlurText
            className="synopsis"
            text={summary}
            delay={8}
            distance={5}
            stepDuration={0.16}
          />
          <div className="heroLinks">
            <PlayButton id={id} />
            <Link className="more" to={"/movie/" + id}>
              <Info size={20} />
              Más información
            </Link>
            <CircleButton aria-label={label} onClick={toggle}>
              {liked ? <Check /> : <Plus />}
            </CircleButton>
          </div>
        </div>
        <div className="pager">
          {control}
          <button
            aria-label="Destacada anterior"
            onClick={() =>
              set((index + selection.length - 1) % selection.length)
            }
          >
            <ChevronLeft />
          </button>
          {selection.map(([key, name], i) => (
            <button
              key={key}
              className="dash"
              aria-label={name}
              aria-pressed={i === index}
              onClick={() => set(i)}
            />
          ))}
          <button
            aria-label="Siguiente destacada"
            onClick={() => set((index + 1) % selection.length)}
          >
            <ChevronRight />
          </button>
        </div>
      </div>
    </section>
  );
}

export default function Main() {
  return (
    <main>
      <Billboard />
      <div className="wrap homeRows">
        <Trends />
        <section className="curated">
          <h2>Selección de DelFilms</h2>
          <div className="reels">
            {reels.map((logos, i) => (
              <LogoLoop
                key={i}
                logos={logos}
                ariaLabel={"Selección de películas " + (i + 1)}
                direction={i ? "right" : "left"}
                speed={i ? 21 : 25}
                gap={17}
                logoHeight={210}
                draggable={false}
                pauseOnHover
                fadeOutWidth={0.09}
              />
            ))}
          </div>
        </section>

        <AnimatedContent distance={20} duration={0.6}>
          <div className="features">
            {[
              ["Películas", "/search?type=movie", Film],
              ["Series", "/series", Tv],
              ["Mi lista", "/favorite", Heart],
            ].map(([name, to, Icon]) => (
              <SpotlightCard key={to} spotlightColor="#fff">
                <Link to={to}>
                  <Icon />
                  {name}
                  <ArrowUpRight />
                </Link>
              </SpotlightCard>
            ))}
          </div>
        </AnimatedContent>
      </div>
    </main>
  );
}
