import { useLocation } from "react-router-dom";
import ShinyText from "../reactbits/ShinyText";
import "./LoadingSkeleton.css";

export function FilmLoader() {
  return (
    <div className="filmWait" role="status" aria-label="Abriendo reproductor">
      <div className="filmIdent" aria-hidden="true">
        <ShinyText
          text="DELFILMS"
          color="#bdbdbd"
          shineColor="#ffffff"
          speed={1.45}
          delay={0.25}
        />
        <div className="lightTrack" />
      </div>
    </div>
  );
}

export function Lines({ count = 3 }) {
  return (
    <div className="ghostLines" role="status" aria-label="Cargando información">
      {Array.from({ length: count }, (_, i) => (
        <i className="ghost" key={i} />
      ))}
    </div>
  );
}

export function CardsLoading({ row = false }) {
  return (
    <div
      className={row ? "strip ghostRow" : "shelf ghostGrid"}
      role="status"
      aria-label="Cargando títulos"
    >
      {Array.from({ length: row ? 7 : 12 }, (_, i) => (
        <div key={i} className="tile" aria-hidden="true">
          <div className="cover ghost" />
          <div className="ghost ghostTitle" />
          <div className="ghost ghostYear" />
        </div>
      ))}
    </div>
  );
}

export function PanelLoading() {
  return (
    <aside className="moviePanel panelWait">
      <div className="watchArt ghost" />
      <div className="watchCopy">
        <div className="ghost ghostHeading" />
        <Lines count={4} />
        <div className="ghost ghostButton" />
      </div>
    </aside>
  );
}

export default function LoadingSkeleton() {
  const { pathname } = useLocation();
  if (pathname.startsWith("/movie/servers/"))
    return (
      <main className="waitScreen">
        <div className="ghost ghostHeading" />
        <div className="waitLayout">
          <FilmLoader />
          <PanelLoading />
        </div>
      </main>
    );
  if (/^\/series\/(?:servers\/)?\d+/.test(pathname))
    return (
      <main className="wrap page">
        <div className="detail">
          <div className="ghost ghostPoster" />
          <div>
            <div className="ghost ghostHeading" />
            <Lines count={4} />
            <div className="ghost ghostButton" />
          </div>
        </div>
      </main>
    );
  if (
    pathname.startsWith("/movie/") ||
    pathname === "/" ||
    pathname === "/main"
  )
    return (
      <main className="waitFeature">
        <div className="wrap waitHero">
          <div>
            <div className="ghost ghostLogo" />
            <div className="ghost ghostHeading" />
            <Lines count={3} />
            <div className="ghost ghostButton" />
          </div>
        </div>
        <div className="wrap">
          <div className="ghost ghostHeading" />
          <CardsLoading row />
        </div>
      </main>
    );
  return (
    <main className="wrap page">
      <div className="ghost ghostHeading" />
      <CardsLoading />
    </main>
  );
}
