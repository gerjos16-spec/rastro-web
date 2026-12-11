// Cómo usa los datos la web (api.ts convierte lo que llega de la API a esta forma)

export type ListingStatus = "AVAILABLE" | "RESERVED" | "SOLD";
export type OfferStatus = "PENDING" | "ACCEPTED" | "REJECTED";

// Lo que usa el listado (GET /listings)
export type ListingSummary = {
  id: string;
  title: string;
  price: number;
  category: string;
  city: string;
  status: ListingStatus;
};

// La ficha completa (GET /listings/:id): lo de arriba y más
export type Listing = ListingSummary & {
  description: string;
  publishedAt: string;
  views: number;
  seller: { id: string; name: string };
  attributes: Record<string, string | number>;
};

// Lo que espera POST /api/listings. El estado, la fecha, las visitas
// y el nombre del vendedor los pone la API
export type NewListing = {
  title: string;
  description: string;
  price: number;
  category: string;
  city: string;
  sellerId: string;
  attributes?: Record<string, string | number>;
};

export type Offer = {
  id: string;
  listingId: string;
  amount: number;
  status: OfferStatus;
  createdAt: string;
  buyer: { id: string; name: string };
};

// Lo que espera POST /api/offers. El estado, la fecha y el nombre del comprador los pone la API
export type NewOffer = {
  listingId: string;
  buyerId: string;
  amount: number;
};

// Los filtros del listado. Todos opcionales
export type ListingFilters = {
  category?: string;
  city?: string;
  maxPrice?: string;
};
