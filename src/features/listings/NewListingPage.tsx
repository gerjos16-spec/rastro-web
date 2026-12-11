import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router";
import { z } from "zod";
import { useCreateListingMutation } from "../../app/api";
import { getErrorMessage } from "../../app/apiError";
import { CATEGORY_LABELS } from "../../app/labels";
import { useCurrentUser } from "../users/CurrentUserContext";

// Las reglas del formulario. trim() quita los espacios: "   " cuenta como vacío
const schema = z.object({
  title: z.string().trim().min(1, "Escribe un título"),
  description: z.string().trim().min(1, "Escribe una descripción"),
  // valueAsNumber: un campo vacío llega como NaN y Zod lo rechaza con este mensaje
  price: z.number({ error: "Escribe un precio" }).min(0, "El precio no puede ser negativo"),
  category: z.string().min(1, "Elige una categoría"),
  city: z.string().trim().min(1, "Escribe la ciudad"),
});

// El tipo de los datos sale del esquema: no hay que escribirlo dos veces
type FormValues = z.infer<typeof schema>;

export function NewListingPage() {
  const { user } = useCurrentUser();
  const navigate = useNavigate();
  const [createListing] = useCreateListingMutation();
  const [apiError, setApiError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  // Solo se llama si Zod da el visto bueno a todos los campos
  async function onSubmit(data: FormValues) {
    setApiError(null);
    try {
      const created = await createListing({
        ...data,
        status: "AVAILABLE",
        views: 0,
        publishedAt: new Date().toISOString(),
        seller: user,
        attributes: {},
      }).unwrap();
      navigate(`/listings/${created.id}`); // json-server le ha puesto el id
    } catch (e) {
      setApiError(getErrorMessage(e));
    }
  }

  return (
    <>
      <h1>Publicar un anuncio</h1>
      {/* noValidate: las validaciones las hace Zod, no el navegador */}
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        {apiError && (
          <p className="error" role="alert">
            {apiError}
          </p>
        )}

        <label htmlFor="title">Título</label>
        <input id="title" {...register("title")} />
        {errors.title && <p className="field-error">{errors.title.message}</p>}

        <label htmlFor="description">Descripción</label>
        <textarea id="description" rows={3} {...register("description")} />
        {errors.description && <p className="field-error">{errors.description.message}</p>}

        <label htmlFor="price">Precio (€)</label>
        <input id="price" type="number" {...register("price", { valueAsNumber: true })} />
        {errors.price && <p className="field-error">{errors.price.message}</p>}

        <label htmlFor="category">Categoría</label>
        <select id="category" defaultValue="" {...register("category")}>
          <option value="">Elige una</option>
          {Object.entries(CATEGORY_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        {errors.category && <p className="field-error">{errors.category.message}</p>}

        <label htmlFor="city">Ciudad</label>
        <input id="city" {...register("city")} />
        {errors.city && <p className="field-error">{errors.city.message}</p>}

        <p>
          Se publicará a nombre de <strong>{user.name}</strong>
        </p>

        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Publicando..." : "Publicar"}
        </button>
      </form>
    </>
  );
}
