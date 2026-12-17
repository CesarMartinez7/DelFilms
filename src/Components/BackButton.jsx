import { ArrowLeft } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";

function fallbackFor(pathname) {
  const player = pathname.match(/^\/(movie|series)\/servers\/(\d+)\/?$/);
  if (player) return "/" + player[1] + "/" + player[2];
  if (pathname.startsWith("/movie/")) return "/search?type=movie";
  if (pathname.startsWith("/series/")) return "/series";
  return "/";
}

export default function BackButton() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  function goBack() {
    // El índice de BrowserRouter empieza en cero al abrir un enlace directo.
    if (window.history.state?.idx > 0) navigate(-1);
    else navigate(fallbackFor(pathname), { replace: true });
  }
  return (
    <button
      type="button"
      className="backButton"
      aria-label="Volver"
      title="Volver"
      onClick={goBack}
    >
      <ArrowLeft size={18} aria-hidden="true" />
    </button>
  );
}
