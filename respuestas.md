# Respuestas — Rastro web

## Pregunta 1

**¿Por qué `changeFilter` hace una copia con `new URLSearchParams(searchParams)` en vez de cambiar `searchParams` directamente?**

Porque `searchParams` es estado (de React Router) y el estado no se cambia: se crea uno nuevo. Si hiciera `searchParams.set(...)` estaría modificando el mismo objeto que se usó en el render actual. React no se enteraría del cambio (compara referencias), así que no volvería a pintar la página, y además ese objeto lo comparten otras partes del render. Por eso hago una copia, cambio la copia y se la paso a `setSearchParams`: React Router actualiza la URL y la página se vuelve a pintar con los filtros nuevos.

## Pregunta 2

**`OfferForm` y `OfferList` son hermanos y no se pasan nada. ¿Cómo se entera la lista de que hay una oferta nueva?**

Por la caché de RTK Query y sus etiquetas (tags). `getOffers` dice que sus datos llevan la etiqueta `"Offer"` (`providesTags`) y `createOffer` dice que la invalida (`invalidatesTags`). Cuando el `POST /offers` termina bien, RTK Query marca como caducados todos los datos con la etiqueta `"Offer"` y vuelve a pedir las consultas que se están usando en pantalla, como el `GET /offers?listingId=...` de `OfferList`. Llegan los datos nuevos al store de Redux y `OfferList`, que está suscrito con `useGetOffersQuery`, se vuelve a pintar con 3 ofertas. Los dos componentes no se hablan entre ellos: se comunican a través del store.
