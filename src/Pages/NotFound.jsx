import { Link } from "react-router-dom";
export default function NotFound() {
  return (
    <main className="wrap page">
      <h1>404</h1>
      <p className="copy">Esta página no existe.</p>
      <Link to="/" className="action primary">
        Volver al inicio
      </Link>
    </main>
  );
}
