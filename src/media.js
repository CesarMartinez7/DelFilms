// Fuentes directas autorizadas por ID de TMDB. Se priorizan sobre los iframes.
// Ejemplos de claves: "movie/123": "/media/pelicula.mp4",
// "tv/456/1/2": "https://media.example.org/serie/t1/e2.m3u8".
export default {
  // Big Buck Bunny © 2008 Blender Foundation, CC BY 3.0.
  // El stream de prueba de Mux solo se usa en desarrollo.
  ...(import.meta.env.DEV && {
    "movie/10378": "https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8",
  }),
};

export const credits = {
  "movie/10378": {
    author: "© 2008 Blender Foundation",
    source: "https://peach.blender.org/about/",
    license: "CC BY 3.0",
    licenseUrl: "https://creativecommons.org/licenses/by/3.0/",
  },
};
