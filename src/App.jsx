import LoadingSkeleton from "./Components/LoadingSkeleton";
import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Navbar from "./Components/Navbar";
import Footer from "./Components/Footer";
import Catalog from "./Components/Data";
import Rutas from "./Routers/Lazy";
import "./App.css";
import "./GlassControls.css";

const SeriesServers = lazy(() => import("./Components/SeriesServers"));
export default function App() {
  const {
    Home,
    Movie,
    Favorite,
    NotFound,
    MovieServer,
    Series,
    SeriesSearch,
    About,
  } = Rutas;
  return (
    <BrowserRouter>
      <Navbar />
      {!import.meta.env.VITE_API_TOKEN?.trim() && (
        <p role="alert" className="mt-5 text-center text-amber-300">
          Catálogo sin conexión.{" "}
          {import.meta.env.DEV &&
            "Configura VITE_API_TOKEN en .env.local y reinicia Vite."}
        </p>
      )}
      <Suspense fallback={<LoadingSkeleton />}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/main" element={<Home />} />
          <Route path="/search" element={<Catalog />} />
          <Route path="/series" element={<SeriesSearch />} />
          <Route path="/anime" element={<Catalog />} />
          <Route path="/movie/:id" element={<Movie />} />
          <Route path="/series/:id" element={<Series />} />
          <Route path="/movie/servers/:id" element={<MovieServer />} />
          <Route path="/series/servers/:id" element={<SeriesServers />} />
          <Route path="/favorite" element={<Favorite />} />
          <Route path="/about" element={<About />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
      <Footer />
    </BrowserRouter>
  );
}
