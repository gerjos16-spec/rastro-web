import { Link } from "react-router";
import { CATEGORY_LABELS, formatPrice } from "../../app/labels";
import type { ListingSummary } from "../../app/types";
import { StatusBadge } from "./StatusBadge";
import styles from "./ListingCard.module.css";

type ListingCardProps = {
  listing: ListingSummary;
};

// Toda la tarjeta es un enlace a la ficha del anuncio
export function ListingCard({ listing }: ListingCardProps) {
  return (
    <Link to={`/listings/${listing.id}`} className={styles.card}>
      {/* En lugar de la foto, un recuadro del color de su categoría (styles.Cars, styles.Phones...) */}
      <div className={`${styles.image} ${styles[listing.category]}`}>
        {CATEGORY_LABELS[listing.category] ?? listing.category}
      </div>
      <div className={styles.body}>
        <span className={styles.price}>{formatPrice(listing.price)}</span>
        <span className={styles.title}>{listing.title}</span>
        <div className={styles.footer}>
          <span>{listing.city}</span>
          <StatusBadge status={listing.status} />
        </div>
      </div>
    </Link>
  );
}
