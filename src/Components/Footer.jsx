import { Link } from "react-router-dom";
import { ArrowUpRight, CodeXml } from "lucide-react";
import { Logo } from "./Navbar";
import "./Footer.css";

const profile = "https://github.com/CesarMartinez7";
const repo = profile + "/DelFilms";

function External({ href, children }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children}
      <ArrowUpRight size={14} aria-hidden="true" />
    </a>
  );
}

export default function Footer() {
  return (
    <footer className="wrap filmFooter">
      <div className="footerColumns">
        <div className="footerAuthor">
          <Logo />
          <p>Desarrollado por <strong>César Martínez</strong></p>
          <External href={profile}>
            <CodeXml size={17} aria-hidden="true" /> @CesarMartinez7
          </External>
        </div>
        <nav aria-label="Proyecto DelFilms">
          <h3>El proyecto</h3>
          <Link to="/about">Acerca de DelFilms</Link>
          <External href={repo}>Código en GitHub</External>
          <External href={repo + "/issues"}>Reportar un problema</External>
        </nav>
        <nav aria-label="Herramientas de código abierto">
          <h3>Hecho con código abierto</h3>
          <External href="https://react.dev/">React</External>
          <External href="https://vite.dev/">Vite</External>
          <External href="https://tailwindcss.com/">Tailwind CSS</External>
        </nav>
      </div>
      <div className="footerCredits">
        <span>© {new Date().getFullYear()} César Martínez</span>
        <External href="https://www.themoviedb.org/">Datos e imágenes de TMDB</External>
      </div>
    </footer>
  );
}
