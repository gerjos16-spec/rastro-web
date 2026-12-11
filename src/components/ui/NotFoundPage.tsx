import { Link } from "react-router";

export function NotFoundPage() {
  return (
    <>
      <h1>Página no encontrada</h1>
      <p>Esa dirección no existe.</p>
      <Link to="/">Volver a los anuncios</Link>
    </>
  );
}
