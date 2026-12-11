# Respuestas — Rastro web

## Pregunta 1

**¿Por qué `changeFilter` hace una copia con `new URLSearchParams(searchParams)` en vez de cambiar `searchParams` directamente?**

Porque `searchParams` es estado (de React Router) y el estado no se cambia: se crea uno nuevo. Si hiciera `searchParams.set(...)` estaría modificando el mismo objeto que se usó en el render actual. React no se enteraría del cambio (compara referencias), así que no volvería a pintar la página, y además ese objeto lo comparten otras partes del render. Por eso hago una copia, cambio la copia y se la paso a `setSearchParams`: React Router actualiza la URL y la página se vuelve a pintar con los filtros nuevos.

## Pregunta 2

**`OfferForm` y `OfferList` son hermanos y no se pasan nada. ¿Cómo se entera la lista de que hay una oferta nueva?**

Por la caché de RTK Query y sus etiquetas (tags). `getOffers` dice que sus datos llevan la etiqueta `"Offer"` (`providesTags`) y `createOffer` dice que la invalida (`invalidatesTags`). Cuando el `POST /offers` termina bien, RTK Query marca como caducados todos los datos con la etiqueta `"Offer"` y vuelve a pedir las consultas que se están usando en pantalla, como el `GET /offers?listingId=...` de `OfferList`. Llegan los datos nuevos al store de Redux y `OfferList`, que está suscrito con `useGetOffersQuery`, se vuelve a pintar con 3 ofertas. Los dos componentes no se hablan entre ellos: se comunican a través del store.

## Pregunta 3

**¿Qué cambia en la ficha? La ficha no recibe el usuario por props: ¿cómo se entera de que ha cambiado? ¿Se vuelve a pedir el anuncio a la API?**

- Cambia el panel de la derecha. Con **Luis Martín** (el vendedor) sale "Tu anuncio", con el precio y el botón rojo de borrar. Con **Ana García** sale el formulario "Hacer una oferta". La lista de ofertas sale en los dos casos.
- La ficha lee el usuario con `useCurrentUser()`, que por dentro es un `useContext`. Al cambiar el desplegable se llama a `changeUser` (el `setUserId` del `CurrentUserProvider`): cambia el estado del Provider, cambia el `value` del contexto y React vuelve a pintar todos los componentes que leen ese contexto, aunque no reciban nada por props. En ese nuevo render se vuelve a calcular `isSeller`.
- **No** se vuelve a pedir el anuncio. En la pestaña Red no sale ninguna petición nueva al cambiar de usuario. El id de la URL no ha cambiado, así que `useGetListingQuery(id)` tiene el mismo argumento y usa los datos que ya están en la caché de RTK Query. Solo cambia lo que se pinta.

## Pregunta 4

**¿Por qué hacen falta `PATCH` y `DELETE` en la lista y `Content-Type` en las cabeceras? ¿Qué petición de la web fallaría sin cada uno?**

Un `GET` o un `POST` "simples" el navegador los manda directamente. Pero si la petición usa otro método (`PATCH`, `DELETE`) o una cabecera que no es simple, como `Content-Type: application/json`, el navegador primero manda una petición `OPTIONS` (*preflight*) para preguntar si está permitido. Solo si la API contesta que ese método y esa cabecera están en la lista, manda la petición de verdad.

- Sin `PATCH`: falla **cambiar el precio** (`PATCH /api/listings/:id`).
- Sin `DELETE`: falla **borrar el anuncio** (`DELETE /api/listings/:id`).
- Sin `Content-Type`: fallan todas las que mandan un body JSON: **ofertar** (`POST /api/offers`), **publicar** (`POST /api/listings`) y también **cambiar el precio**.

## Pregunta 5

**Con tu API, entra en el Seat Ibiza y apunta las visitas. Vuelve al listado y entra otra vez. Ahora recarga. ¿Por qué al volver a la ficha no suben y al recargar sí?**

Lo que vi: 353 visitas al entrar, 353 al volver a entrar y 354 al recargar.

Mi API suma una visita en cada `GET /api/listings/:id`. Al volver a la ficha navegando dentro de la web, RTK Query ya tiene ese anuncio en su caché (guarda los datos 60 segundos después de que ningún componente los use), así que no hace la petición: la API no se entera y no suma. Al recargar, la página arranca de cero y la caché, que vive en memoria, está vacía: se hace el `GET` otra vez y la API suma una visita.

## Diario de errores (Parte 6)

La web conectada a mi API de Express en local. Primero la pestaña Red, después la consola, y un error cada vez.

| # | Qué pasaba | Qué vi en Red / consola | Causa | Cómo lo arreglé |
|---|---|---|---|---|
| 1 | El listado salía vacío | Consola: `has been blocked by CORS policy: The 'Access-Control-Allow-Origin' header has a value 'http://localhost:5173'` | La API solo deja pasar al origen de `CORS_ORIGIN` (por defecto `localhost:5173`) y yo abría la web desde otro puerto | Abrir la web desde el origen permitido o poner ese origen en `CORS_ORIGIN`. En Render, `CORS_ORIGIN` es la dirección de Netlify |
| 2 | Al abrir `/`, aviso en la consola | Consola: `Each child in a list should have a unique "key" prop` en `ListingsPage` | Mi API devuelve el id como `_id` (MongoDB) y la web usaba `listing.id`, que era `undefined` | En `api.ts`, `transformResponse` convierte `_id` en `id` en todos los endpoints |
| 3 | Al pulsar un anuncio: "Ese anuncio no existe." | Red: `GET /api/listings/undefined` → `400` `El id no tiene un formato válido` | La misma: el enlace de la tarjeta usaba `listing.id` | Arreglado con lo del error 2 |
| 4 | "Móviles hasta 200 €" enseñaba también el iPhone (380 €) | Red: `GET /api/listings?category=Phones&price:lte=200` → `200` con 3 anuncios | En mi API el filtro de precio se llama `maxPrice`; `price:lte` es de json-server y la API lo ignoraba | `params: { category, city, maxPrice }`. Quité `_sort`: la API ya ordena por `publishedAt` |
| 5 | Ficha del Seat con "Ofertas (0)" | Red: `GET /api/offers?...` → `404` `No existe la ruta GET /api/offers?...` | Mi API no tiene `GET /offers`: las ofertas de un anuncio están en `GET /api/listings/:id/offers`. Además cada oferta guarda el anuncio en `listing.id`, no en `listingId` | `getOffers` pide `/listings/${listingId}/offers` y `transformResponse` convierte `_id` → `id` y `listing.id` → `listingId` |
| 6 | Ofertar daba error en rojo | Red: `POST /api/offers` → `400` `listingId no tiene un formato válido` | Mi `POST /offers` espera `{ listingId, buyerId, amount }`. El estado, la fecha y el nombre del comprador los pone la API | `NewOffer = { listingId, buyerId, amount }` y `OfferForm` manda `buyerId: user.id` |
| 7 | Publicar daba error en rojo | Red: `POST /api/listings` → `400` `sellerId no tiene un formato válido` | Mi `POST /listings` espera `sellerId` (busca el nombre del vendedor en `users`), no el objeto `seller` | `NewListing` con `sellerId` y `NewListingPage` manda `sellerId: user.id` |
| 8 | Las visitas suben cada vez que recargo la ficha | — | No es un error: mi API hace `$inc: { views: 1 }` en cada `GET /listings/:id`. json-server no lo hacía | Nada (ver Pregunta 5) |

### Resultados con mi API en local

| Prueba | Resultado |
|---|---|
| Listado | ✅ 8 anuncios, de la mesa de roble al Samsung (Vendido) |
| Móviles hasta 200 € | ✅ Xiaomi y Samsung |
| Seat Ibiza | ✅ 6.500 €, Luis Martín, 2 ofertas |
| `/listings/abc` y `/listings/670000000000000000000099` | ✅ "Ese anuncio no existe." (`400` y `404`) |
| Sara oferta 6.100 € por el Seat | ✅ La lista pasa a 3 ofertas sin recargar |
| Publicar como Hugo | ✅ Va a su ficha y sale en el listado |
| Luis cambia el precio del Seat y Hugo borra su anuncio | ✅ Sin recargar |
| Recargar en `/listings/...` en Netlify | ✅ La ficha carga sin 404 (`public/_redirects` devuelve `index.html`) |
