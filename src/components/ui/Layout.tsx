import { Outlet } from "react-router";
import { Header } from "../layout/Header";

// La cabecera arriba y, debajo, la página de cada ruta (Outlet)
export function Layout() {
  return (
    <>
      <Header />
      <main>
        <Outlet />
      </main>
    </>
  );
}
