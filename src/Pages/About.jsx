export default function About() {
  return (
    <main className="wrap page">
      <h1>Acerca de DelFilms</h1>
      <p className="copy">
        Explora películas y series y crea tu propia lista. Tus favoritos se
        guardan en este navegador.
      </p>
      <h2>Catálogo y disponibilidad</h2>
      <p className="copy">
        Los datos y pósteres provienen de{" "}
        <a href="https://www.themoviedb.org/">TMDB</a>. Este producto utiliza la
        API de TMDB y no cuenta con el respaldo ni la certificación de TMDB. La
        información sobre disponibilidad por país proviene de JustWatch a través
        de TMDB.
      </p>
      <h2>Reproducción</h2>
      <p className="copy">
        Los reproductores dependen de servicios externos. La disponibilidad, el
        idioma y los subtítulos pueden variar según el título y el país.
      </p>
      <h2>Tecnología</h2>
      <p className="copy">
        React, Vite, Tailwind CSS, Lucide y{" "}
        <a href="https://reactbits.dev/components/spotlight-card">
          Spotlight Card de React Bits
        </a>
        .
      </p>
    </main>
  );
}
