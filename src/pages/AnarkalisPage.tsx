import { useMemo, useState } from "react";
import CollectionShowcase, { type SortOption } from "../components/collections/CollectionShowcase";
import type { CollectionProduct } from "../data/collectionCatalog";
import { usePublishedProducts, getProductSlug } from "../admin/services/productService";

export default function AnarkalisPage() {
  const [sort, setSort] = useState<SortOption>("newest");
  const published = usePublishedProducts("anarkalis");
  const products = useMemo<CollectionProduct[]>(() => {
    const items = [...published].sort((a,b) => sort === "oldest"
      ? a.createdAt.localeCompare(b.createdAt)
      : sort === "featured"
        ? Number(b.featured) - Number(a.featured) || b.createdAt.localeCompare(a.createdAt)
        : b.createdAt.localeCompare(a.createdAt));
    return items.map(p => ({
      id: p.id, slug: getProductSlug(p), name: p.name, color: p.color,
      image: p.image || "/images/anarkali-collection.png",
      description: p.description, featured: p.featured,
      categories: ["anarkali"], collection: "anarkalis",
    }));
  }, [published, sort]);
  return <CollectionShowcase
    title="The Anarkali Collection"
    description="Discover graceful silhouettes, intricate craftsmanship and timeless elegance, thoughtfully selected for your most beautiful moments."
    heroImage="/images/anarkali-hero.png"
    collectionName="Anarkalis"
    products={products}
    sort={sort} onSortChange={setSort}
    editorialImage="/images/anarkali-editorial.png"
    editorialTitle="Elegance in Motion."
    editorialDescription="Thoughtfully selected for celebrations, intimate gatherings and life's unforgettable moments. Discover flowing silhouettes and beautifully detailed craftsmanship."
    appointmentTitle="Your Next Beautiful Moment Awaits."
    appointmentDescription="Visit our showroom to explore the Anarkali collection and discover the Muhurtham experience in person."
  />;
}
