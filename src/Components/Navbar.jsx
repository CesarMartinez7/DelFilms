import ShinyText from "../reactbits/ShinyText";

import { NavLink, Link, useLocation } from "react-router-dom";
import { Search, X, Bookmark } from "lucide-react";
import { useEffect, useState } from "react";
import Finder from "./Finder";
import BackButton from "./BackButton";
import usePagePosition from "../Hooks/usePagePosition";
import { catalogType } from "../Hooks/useCatalog";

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

export default function Navbar() {
  const { pathname, search } = useLocation();
  const [open, toggle] = useState(false);
  const [scroll, setScroll] = useState(false);
  usePagePosition();
  useEffect(() => {
    toggle(false);
  }, [pathname, search]);
  useEffect(() => {
    const update = () => setScroll(window.scrollY > 35);
    update();
    window.addEventListener("scroll", update);
    return () => window.removeEventListener("scroll", update);
  }, []);
  if (/^\/(movie|series)\/servers\//.test(pathname)) return null;
  const scope = catalogType(pathname, search);
  const current = pathname === "/" || pathname === "/main" ? "home" : scope;
  const home =
    pathname === "/" || pathname === "/main" || /^\/(movie|series)\/\d+$/.test(pathname);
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
      <div
        className="finderBackdrop"
        data-open={open}
        aria-hidden="true"
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => toggle(false)}
      />
      <div className="wrap cinemaBar">
        <div className="navBrand">
          {current !== "home" && <BackButton />}
          <Logo />
        </div>
        <nav>
          {[
            ["/", "Inicio", "home"],
            ["/search?type=movie", "Películas", "movie"],
            ["/series", "Series", "tv"],
            ["/anime", "Anime", "anime"],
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
            aria-label={open ? "Cerrar búsqueda" : "Abrir búsqueda"}
            aria-expanded={open}
            onClick={() => {
              const field = document.getElementById("catalog-search");
              if (!field) return toggle(!open);
              field.scrollIntoView({ block: "center" });
              field.focus({ preventScroll: true });
              field.select();
            }}
          >
            {open ? <X /> : <Search size={22} />}
          </button>
          <NavLink to="/favorite" aria-label="Mi lista">
            <Bookmark size={19} />
            <span>Mi lista</span>
          </NavLink>
        </div>
        {open && (
          <div className="finderPopup">
            <Finder type={scope} close={() => toggle(false)} />
          </div>
        )}
      </div>
    </header>
  );
}
