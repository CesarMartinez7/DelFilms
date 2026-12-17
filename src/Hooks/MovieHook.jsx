import { useState, useEffect, useContext } from "react";
import { useParams } from "react-router-dom";

const API_TOKEN = import.meta.env.VITE_API_TOKEN;


export default function MovieHook() {
  const opciones = {
    method: "GET",
    headers: {
      accept: "application/json",
      Authorization: `Bearer ${API_TOKEN}`,
    },
  };

  const [isLoading, setIsLoading] = useState(false)
  const { id } = useParams();
  const URL = `https://api.themoviedb.org/3/movie/${id}`;
  const [data, setData] = useState(null);
  const [movieFavorite, setMovieFavorite] = useState([]);
  useEffect(() => {
    if (!API_TOKEN) return;
    setIsLoading(true)
    fetch(URL, opciones)
      .then((res) => res.ok ? res.json() : null)
      .then((json) => {
        setData(json);
        setIsLoading(false)
      }).catch(() => { setData(null); setIsLoading(false); });
  }, [id, URL]);
  const handleAddToFavorites = () => {
    if (data?.id) {
      const movieArrayFav =
        JSON.parse(localStorage.getItem("movieFavorite")) || [];

      if (!movieArrayFav.includes(data.id)) {
        const updatedFavorites = [...movieArrayFav, data.id];

        setMovieFavorite(updatedFavorites);

        // Guardar en mi localStorage 🐒🐒🐒🐒
        localStorage.setItem("movieFavorite", JSON.stringify(updatedFavorites));
        // Cambiar proximamente a alertas o mensajes
        alert("Película añadida a favoritos.");
      } else {
        alert("Esta película ya está en favoritos.");
      }
    }
  };
  return [id, URL, data, setData, opciones,handleAddToFavorites, isLoading];
}
