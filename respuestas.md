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
