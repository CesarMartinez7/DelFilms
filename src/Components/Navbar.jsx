import StarBorder from "../reactbits/StarBorder";
import ShinyText from "../reactbits/ShinyText";

import { NavLink, Link, useLocation, useNavigate } from "react-router-dom";
import { Search, X, ArrowRight, Bookmark } from "lucide-react";
import { useEffect, useState } from "react";
import useTmdbResults from "../Hooks/useTmdbResults";

export function Logo() {
  return (
    <Link to="/" className="wordmark">
      <ShinyText
        text="DELFILMS"
        color="#bdbdbd"
        shineColor="#ffffff"
        speed={3}
        delay={5}
      />
    </Link>
  );
}

export function Finder({ initial = "", close, focus = false }) {
  const [text, setText] = useState(initial);
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const query = text.trim();
  const [results, error] = useTmdbResults(
    open && query
      ? "search/multi?language=es-CO&query=" + encodeURIComponent(query)
      : "",
    280,
  );
  function submit(event) {
    event.preventDefault();
    if (!query) return;
    navigate("/search?q=" + encodeURIComponent(query));
    setOpen(false);
    close?.();
  }
  return (
    <form
      className="finder"
      onSubmit={submit}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          setOpen(false);
          close?.();
        }
      }}
    >
      <Search size={21} />
      <input
        autoFocus={focus}
        aria-label="Buscar películas y series"
        placeholder="Buscar películas y series…"
        value={text}
        onFocus={() => setOpen(true)}
        onChange={(e) => {
          setText(e.target.value);
          setOpen(true);
        }}
      />
      <StarBorder
        className="go"
        type="submit"
        aria-label="Buscar"
        color="#fff"
        backgroundColor="#252525"
      >
        <ArrowRight size={19} />
      </StarBorder>
      {open && query && (error || results.length > 0) && (
        <div className="suggest">
          {error ||
            results.slice(0, 4).map((item) => (
              <Link
                onClick={() => {
                  setOpen(false);
                  close?.();
                }}
                key={item.media_type + item.id}
                to={
                  item.media_type === "tv"
                    ? "/series/" + item.id
                    : "/movie/" + item.id
                }
              >
                {item.title || item.name}{" "}
                <small>
                  {item.media_type === "tv" ? "Serie" : "Película"} ·
                  {(item.release_date || item.first_air_date)?.slice(0, 4)}
                </small>
              </Link>
            ))}
        </div>
      )}
    </form>
  );
}

export default function Navbar() {
  const { pathname, search } = useLocation();
  const [open, toggle] = useState(false);
  const [scroll, setScroll] = useState(false);
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    toggle(false);
  }, [pathname, search]);
  useEffect(() => {
    const update = () => setScroll(window.scrollY > 35);
    update();
    window.addEventListener("scroll", update);
    return () => window.removeEventListener("scroll", update);
  }, []);
  if (pathname.startsWith("/movie/servers/")) return null;
  const selected = new URLSearchParams(search).get("type");
  const current =
    pathname === "/search" || pathname === "/series"
      ? selected || (pathname === "/series" ? "tv" : "all")
      : pathname.startsWith("/movie/")
        ? "movie"
        : pathname.startsWith("/series/")
          ? "tv"
          : pathname === "/" || pathname === "/main"
            ? "home"
            : "";
  const home =
    pathname === "/" || pathname === "/main" || /^\/movie\/\d+$/.test(pathname);
  return (
    <header
      className={"cinemaNav " + (home ? "over " : "") + (scroll ? "solid" : "")}
      onKeyDown={(e) => {
        if (e.key === "Escape") toggle(false);
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) toggle(false);
      }}
    >
      <div className="wrap cinemaBar">
        <Logo />
        <nav>
          {[
            ["/", "Inicio", "home"],
            ["/search?type=movie", "Películas", "movie"],
            ["/series", "Series", "tv"],
          ].map(([path, label, key]) => (
            <Link
              key={path}
              className={key === current ? "active" : ""}
              aria-current={key === current ? "page" : undefined}
              to={path}
            >
              {label}
            </Link>
          ))}
        </nav>
        <div className="tools">
          <button
            aria-label="Abrir búsqueda"
            aria-expanded={open}
            onClick={() => toggle(!open)}
          >
            {open ? <X /> : <Search size={22} />}
          </button>
          <NavLink to="/favorite" aria-label="Mi lista">
            <Bookmark size={19} />
            Mi lista
          </NavLink>
        </div>
        {open && (
          <div className="popup">
            <Finder
              focus

              close={() => toggle(false)}
            />
          </div>
        )}
      </div>
    </header>
  );
}
