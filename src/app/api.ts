import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type { Listing, ListingFilters, ListingSummary, NewListing, NewOffer, Offer } from "./types";

// MongoDB llama al id "_id" y la web usa "id": lo convertimos al recibir los datos
type WithMongoId<T> = Omit<T, "id"> & { _id: string };

function withId<T extends { id: string }>({ _id, ...rest }: WithMongoId<T>): T {
  return { ...rest, id: _id } as unknown as T;
}

// Las ofertas de la API guardan el anuncio en listing: { id, title, price }, no en listingId
type ApiOffer = Omit<Offer, "id" | "listingId"> & { _id: string; listing: { id: string } };

function toOffer({ _id, listing, ...rest }: ApiOffer): Offer {
  return { ...rest, id: _id, listingId: listing.id };
}

export const api = createApi({
  reducerPath: "api",
  baseQuery: fetchBaseQuery({ baseUrl: import.meta.env.VITE_API_URL }),
  tagTypes: ["Listing", "Offer"],
  endpoints: (builder) => ({
    // GET /listings?category=Cars&city=Valencia&maxPrice=500
    // (la API ya los devuelve del más nuevo al más viejo)
    getListings: builder.query<ListingSummary[], ListingFilters>({
      query: ({ category, city, maxPrice }) => ({
        url: "/listings",
        // params: RTK Query monta el ?category=...&city=... (y se salta los que son undefined)
        params: { category, city, maxPrice },
      }),
      transformResponse: (docs: WithMongoId<ListingSummary>[]) => docs.map(withId),
      // Estos datos llevan la etiqueta "Listing": cuando algo la invalide, se vuelven a pedir
      providesTags: ["Listing"],
    }),
    // GET /listings/:id (la API suma una visita en cada petición)
    getListing: builder.query<Listing, string>({
      query: (id) => `/listings/${id}`,
      transformResponse: (doc: WithMongoId<Listing>) => withId(doc),
      providesTags: ["Listing"],
    }),
    // GET /listings/:id/offers (la API ya las devuelve de la más nueva a la más vieja)
    getOffers: builder.query<Offer[], string>({
      query: (listingId) => `/listings/${listingId}/offers`,
      transformResponse: (docs: ApiOffer[]) => docs.map(toOffer),
      providesTags: ["Offer"],
    }),
    // POST /offers. Al invalidar "Offer", las listas de ofertas en pantalla se vuelven a pedir solas
    createOffer: builder.mutation<Offer, NewOffer>({
      query: (offer) => ({ url: "/offers", method: "POST", body: offer }),
      transformResponse: (doc: ApiOffer) => toOffer(doc),
      invalidatesTags: ["Offer"],
    }),
    // POST /listings. Al invalidar "Listing", el listado se vuelve a pedir y sale el anuncio nuevo
    createListing: builder.mutation<Listing, NewListing>({
      query: (listing) => ({ url: "/listings", method: "POST", body: listing }),
      transformResponse: (doc: WithMongoId<Listing>) => withId(doc),
      invalidatesTags: ["Listing"],
    }),
    // PATCH /listings/:id  (solo el precio)
    updatePrice: builder.mutation<Listing, { id: string; price: number }>({
      query: ({ id, price }) => ({ url: `/listings/${id}`, method: "PATCH", body: { price } }),
      transformResponse: (doc: WithMongoId<Listing>) => withId(doc),
      // La ficha y el listado llevan "Listing": se vuelven a pedir con el precio nuevo
      invalidatesTags: ["Listing"],
    }),
    // DELETE /listings/:id. La API responde 204 sin body: void
    deleteListing: builder.mutation<void, string>({
      query: (id) => ({ url: `/listings/${id}`, method: "DELETE" }),
      invalidatesTags: ["Listing"],
    }),
  }),
});

export const {
  useGetListingsQuery,
  useGetListingQuery,
  useGetOffersQuery,
  useCreateOfferMutation,
  useCreateListingMutation,
  useUpdatePriceMutation,
  useDeleteListingMutation,
} = api;
