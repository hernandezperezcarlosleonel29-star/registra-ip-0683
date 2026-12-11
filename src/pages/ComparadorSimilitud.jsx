import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";

function obtenerColorSimilitud(porcentaje) {
  if (porcentaje < 40) return "#16a34a"; // Verde: menor a 40%
  if (porcentaje <= 70) return "#eab308"; // Amarillo: entre 40% y 70%
  return "#dc2626"; // Rojo: mayor a 70%
}

export default function ComparadorSimilitud() {
  const { folio } = useParams();
  const navigate = useNavigate();
  const [obraOriginal, setObraOriginal] = useState(null);
  const [similares, setSimilares] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function cargarSimilares() {
      try {
        setCargando(true);
        setError("");
        const resp = await fetch(`http://localhost:4000/obras/${folio}/similares`);
        if (!resp.ok) throw new Error("No se pudieron cargar las similitudes");
        const data = await resp.json();
        setObraOriginal(data.obraOriginal);
        setSimilares(data.similares || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setCargando(false);
      }
    }
    if (folio) cargarSimilares();
  }, [folio]);

  if (cargando) return <p style={{ padding: "2rem" }}>Cargando comparador de similitud...</p>;
  if (error) return <p style={{ padding: "2rem", color: "red" }}>Error: {error}</p>;
  if (!obraOriginal) return <p style={{ padding: "2rem" }}>No se encontró la obra.</p>;

  return (
    <section style={{ maxWidth: "1000px", margin: "2rem auto", padding: "1rem" }}>
      <h2>Comparador de similitud — {obraOriginal.folio}</h2>

      {similares.length === 0 ? (
        <p>No hay otras obras registradas para comparar.</p>
      ) : (
        similares.map((candidata) => {
          const pct = candidata.similitud ?? 0;
          const color = obtenerColorSimilitud(pct);

          return (
            <div
              key={candidata.folio}
              style={{
                border: "1px solid #ccc",
                borderRadius: "8px",
                padding: "1rem",
                marginBottom: "1.5rem",
              }}
            >
              {/* Dos tarjetas lado a lado */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "1rem",
                  marginBottom: "1rem",
                }}
              >
                <article style={{ border: "1px solid #e5e7eb", padding: "1rem", borderRadius: "6px" }}>
                  <h3>Obra original: {obraOriginal.titulo}</h3>
                  <p><strong>Folio:</strong> {obraOriginal.folio}</p>
                  <p><strong>Autor:</strong> {obraOriginal.autor}</p>
                  <p><strong>Categoría:</strong> {obraOriginal.categoria}</p>
                  <p><strong>Descripción:</strong> {obraOriginal.descripcion}</p>
                </article>

                <article style={{ border: "1px solid #e5e7eb", padding: "1rem", borderRadius: "6px" }}>
                  <h3>Coincidencia: {candidata.titulo}</h3>
                  <p><strong>Folio:</strong> {candidata.folio}</p>
                  <p><strong>Autor:</strong> {candidata.autor}</p>
                  <p><strong>Categoría:</strong> {candidata.categoria}</p>
                  <p><strong>Descripción:</strong> {candidata.descripcion}</p>
                </article>
              </div>

              {/* Barra de progreso y botón de reporte */}
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.5rem" }}>
                  <span>
                    Porcentaje de similitud: <strong style={{ color }}>{pct}%</strong>
                  </span>

                  {pct > 70 && (
                    <button
                      type="button"
                      style={{
                        backgroundColor: "#dc2626",
                        color: "white",
                        border: "none",
                        padding: "0.5rem 1rem",
                        borderRadius: "4px",
                        cursor: "pointer",
                      }}
                      onClick={() =>
                        navigate("/reportar-caso", {
                          state: { obraOriginal, obraSospechosa: candidata, similitud: pct },
                        })
                      }
                    >
                      Reportar como plagio
                    </button>
                  )}
                </div>

                <div style={{ width: "100%", height: "16px", backgroundColor: "#e5e7eb", borderRadius: "8px", overflow: "hidden" }}>
                  <div
                    style={{
                      width: `${Math.min(pct, 100)}%`,
                      height: "100%",
                      backgroundColor: color,
                      transition: "width 0.3s ease",
                    }}
                  />
                </div>
              </div>
            </div>
          );
        })
      )}

      <Link to={`/obras/${folio}`}>← Volver al detalle de la obra</Link>
    </section>
  );
}