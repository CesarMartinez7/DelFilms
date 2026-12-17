import { Link } from "react-router-dom";
import { Logo } from "./Navbar";
export default function Footer() {
  return (
    <footer className="wrap">
      <Logo />
      <small>Datos e imágenes de TMDB</small>
      <Link to="/about">Acerca de DelFilms</Link>
    </footer>
  );
}
