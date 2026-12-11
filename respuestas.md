# Respuestas — Rastro web

## Pregunta 1

**¿Por qué `changeFilter` hace una copia con `new URLSearchParams(searchParams)` en vez de cambiar `searchParams` directamente?**

Porque `searchParams` es estado (de React Router) y el estado no se cambia: se crea uno nuevo. Si hiciera `searchParams.set(...)` estaría modificando el mismo objeto que se usó en el render actual. React no se enteraría del cambio (compara referencias), así que no volvería a pintar la página, y además ese objeto lo comparten otras partes del render. Por eso hago una copia, cambio la copia y se la paso a `setSearchParams`: React Router actualiza la URL y la página se vuelve a pintar con los filtros nuevos.
