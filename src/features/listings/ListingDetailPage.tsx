import { Link, useParams } from "react-router";
import { useGetListingQuery } from "../../app/api";
import { CATEGORY_LABELS, formatPrice } from "../../app/labels";
import { Loading } from "../../components/ui/Loading";
import { OfferForm } from "../offers/OfferForm";
import { OfferList } from "../offers/OfferList";
import { useCurrentUser } from "../users/CurrentUserContext";
import { SellerPanel } from "./SellerPanel";
import { StatusBadge } from "./StatusBadge";
import styles from "./ListingDetailPage.module.css";

export function ListingDetailPage() {
  // El :id de la ruta /listings/:id
  const { id = "" } = useParams();
  const { user } = useCurrentUser();
  const { data: listing, isLoading, isError } = useGetListingQuery(id);

  if (isLoading) return <Loading />;

  // json-server responde 404 si no existe: RTK Query lo marca como error
  if (isError || !listing) {
    return (
      <>
        <p className="error" role="alert">
          Ese anuncio no existe.
        </p>
        <Link to="/">← Volver a los anuncios</Link>
      </>
    );
  }

  // ¿Soy yo el que vende? Se recalcula en cada render: si cambio de usuario, cambia
  const isSeller = listing.seller.id === user.id;

  return (
    <>
      <p>
        <Link to="/">← Volver a los anuncios</Link>
      </p>
      <div className={styles.layout}>
        <article className={styles.main}>
          <h1>{listing.title}</h1>
          <StatusBadge status={listing.status} />
          <span className={styles.price}>{formatPrice(listing.price)}</span>
          <p>{listing.description}</p>
          <dl className={styles.facts}>
            <div>
              <dt>Categoría</dt>
              <dd>{CATEGORY_LABELS[listing.category] ?? listing.category}</dd>
            </div>
            <div>
              <dt>Ciudad</dt>
              <dd>{listing.city}</dd>
            </div>
            <div>
              <dt>Vendedor</dt>
              <dd>{listing.seller.name}</dd>
            </div>
            <div>
              <dt>Visitas</dt>
              <dd>{listing.views}</dd>
            </div>
          </dl>
        </article>

        <aside className={styles.side}>
          {/* El vendedor gestiona su anuncio; los demás ofertan si está disponible */}
          {isSeller ? (
            <SellerPanel listing={listing} />
          ) : listing.status === "AVAILABLE" ? (
            <OfferForm listingId={listing.id} />
          ) : (
            <p className="loading">Este anuncio ya no admite ofertas.</p>
          )}
          <OfferList listingId={listing.id} />
        </aside>
      </div>
    </>
  );
}
