# Rastro web

La web de **Rastro**, la app de compraventa de segunda mano: ver anuncios, filtrarlos, hacer ofertas, publicar un anuncio y cambiarle el precio.

Hecha con React, TypeScript, Vite, Redux Toolkit (RTK Query), React Router, React Hook Form y Zod.

## Cómo arrancarla con mi API

Con la API de Rastro (`API-RASTROS`) arrancada en `http://localhost:3000`:

```bash
npm install
cp .env.example .env   # VITE_API_URL=http://localhost:3000/api
npm run dev            # la web en http://localhost:5173
```

## Cómo arrancarla con json-server (etiqueta `v1-json-server`)

```bash
git checkout v1-json-server
npm install
echo "VITE_API_URL=http://localhost:3001" > .env
npm run api            # json-server en http://localhost:3001
npm run dev
```

Si `db.json` se llena de pruebas: `cp db.initial.json db.json`.

## Publicada

- Web (Netlify): https://rastro-gerson.netlify.app
- API (Render): https://api-rastro-gerson.onrender.com/api

## Páginas

| Ruta | Página |
|---|---|
| `/` | Anuncios, con filtros en la URL (`?category=Phones&city=Valencia&maxPrice=200`) |
| `/listings/:id` | Ficha del anuncio, sus ofertas y el formulario para ofertar (o el panel del vendedor) |
| `/listings/new` | Publicar un anuncio |
| cualquier otra | Página no encontrada |

El desplegable **"Soy..."** de la cabecera simula el login: elige el usuario actual (se guarda en `localStorage`).

## Capturas

**Listado con filtros**

![Listado con filtros](docs/01_listado_filtros.png)

**Ficha como comprador**

![Ficha como comprador](docs/02_ficha_comprador.png)

**Ficha como vendedor**

![Ficha como vendedor](docs/03_ficha_vendedor.png)

**Publicar**

![Publicar](docs/04_publicar.png)
