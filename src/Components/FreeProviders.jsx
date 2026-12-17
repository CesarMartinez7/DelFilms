import { Lines } from "./LoadingSkeleton";
import Select from "./Select";
import { useEffect, useState } from "react";

const countries = new Intl.DisplayNames(["es"], { type: "region" });
const token = import.meta.env.VITE_API_TOKEN;

export default function FreeProviders({ path }) {
  const [country, setCountry] = useState(
    () => localStorage.getItem("watchCountry") || "CO",
  );
  const [request, setRequest] = useState({});
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    if (!path || !token) return;
    const controller = new AbortController();
    setRequest({});
    fetch(`https://api.themoviedb.org/3/${path}/watch/providers`, {
      headers: { Authorization: `Bearer ${token}` },
      signal: controller.signal,
    })
      .then((response) => {
        if (!response.ok) throw new Error();
        return response.json();
      })
      .then(({ results }) => {
        if (!controller.signal.aborted)
          setRequest({ path, results: results || {} });
      })
      .catch(() => {
        if (!controller.signal.aborted) setRequest({ path, error: true });
      });
    return () => controller.abort();
  }, [path, retry]);

  if (!path || !token) return null;
  const region = request.results?.[country];
  const providers = [...(region?.free || []), ...(region?.ads || [])];
  const codes = [
    ...new Set([
      country,
      "CO",
      "MX",
      "ES",
      "AR",
      "PE",
      "CL",
      "US",
      ...Object.keys(request.results || {}),
    ]),
  ].sort((a, b) => countries.of(a).localeCompare(countries.of(b), "es"));

  return (
    <section className="w-full max-w-3xl rounded-xl bg-zinc-900 p-4 text-left text-white space-y-3">
      <div className="flex flex-wrap justify-between items-center gap-2">
        <h3 className="font-semibold">Dónde ver gratis</h3>
        <Select
          ariaLabel="País de reproducción"
          value={country}
          options={codes.map((code) => ({
            value: code,
            label: countries.of(code),
            tag: code,
          }))}
          onChange={(code) => {
            setCountry(code);
            localStorage.setItem("watchCountry", code);
          }}
        />
      </div>
      <div aria-live="polite" className="text-sm text-zinc-300">
        {request.path !== path ? (
          <Lines count={2} />
        ) : request.error ? (
          <p>
            No se pudo consultar TMDB.{" "}
            <button
              className="underline"
              onClick={() => setRetry((n) => n + 1)}
            >
              Reintentar
            </button>
          </p>
        ) : !providers.length ? (
          "TMDB no registra opciones gratuitas en este país."
        ) : (
          <>
            <ul className="flex flex-wrap gap-3">
              {providers.map((item, i) => (
                <li
                  key={item.provider_id + "-" + i}
                  className="flex gap-2 items-center"
                >
                  {item.logo_path && (
                    <img
                      alt=""
                      className="rounded-lg w-10"
                      src={`https://image.tmdb.org/t/p/w92${item.logo_path}`}
                    />
                  )}
                  <div>
                    {item.provider_name}
                    <div className="text-emerald-400">
                      {i < (region.free?.length || 0)
                        ? "Gratis"
                        : "Gratis con anuncios"}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            {region.link && (
              <a
                className="inline-block mt-3 underline"
                href={region.link}
                target="_blank"
                rel="noopener noreferrer"
              >
                Ver enlaces en TMDB ↗
              </a>
            )}
          </>
        )}
      </div>
      <p className="text-xs text-zinc-400">
        Disponibilidad por {path.startsWith("tv/") ? "temporada" : "película"}{" "}
        según JustWatch vía TMDB
      </p>
    </section>
  );
}
