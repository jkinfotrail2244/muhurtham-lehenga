import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import CollectionShowcase, { type SortOption } from "../components/collections/CollectionShowcase";
import { getJewelleryCategories, type JewelleryCategory, type CollectionProduct } from "../data/collectionCatalog";
import { usePublishedProducts, getProductSlug } from "../admin/services/productService";

const categories: { key: JewelleryCategory; label: string }[] = [
  { key: "all", label: "All Jewellery" }, { key: "bridal", label: "Bridal Jewellery" },
  { key: "necklaces", label: "Necklace Sets" }, { key: "earrings", label: "Earrings" },
  { key: "bangles", label: "Bangles & Bracelets" }, { key: "maang-tikka", label: "Maang Tikka" },
  { key: "accessories", label: "Accessories" },
];
const descriptions: Record<JewelleryCategory, string> = {
  all: "Discover timeless jewellery, thoughtfully selected to complement your most beautiful moments.",
  bridal: "Exquisite pieces designed to complete your bridal look with tradition, grace and timeless elegance.",
  necklaces: "Beautifully detailed necklaces that bring refined elegance to every celebration.",
  earrings: "From delicate accents to statement pieces, discover jewellery made for your moment.",
  bangles: "Graceful finishing touches inspired by traditional craftsmanship and contemporary elegance.",
  "maang-tikka": "Intricate traditional adornments that beautifully complete your bridal ensemble.",
  accessories: "Thoughtfully selected details to complement your individual style.",
};

export default function JewelleryPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [sort, setSort] = useState<SortOption>("newest");
  const current = categories.find(c => c.key === searchParams.get("category")) || categories[0];
  const published = usePublishedProducts("jewellery");

  const products = useMemo<CollectionProduct[]>(() => {
    return [...published].sort((a,b) => sort === "oldest"
      ? a.createdAt.localeCompare(b.createdAt)
      : sort === "featured"
        ? Number(b.featured) - Number(a.featured) || b.createdAt.localeCompare(a.createdAt)
        : b.createdAt.localeCompare(a.createdAt))
      .map((p): CollectionProduct => ({
        id: p.id, slug: getProductSlug(p), name: p.name, color: p.color,
        description: p.description, image: p.image || "/images/jewellery-collection.png",
        featured: p.featured, categories: getJewelleryCategories(p.category, p.name + (/set/i.test(p.name) ? " " + p.description : "")),
        collection: "jewellery",
      })).filter(p => current.key === "all" || p.categories.includes(current.key));
  }, [published, sort, current.key]);

  return <CollectionShowcase
    title={current.key === "all" ? "Jewellery" : current.label}
    description={descriptions[current.key]}
    heroImage="/images/jewellery-hero.png"
    collectionName="Jewellery"
    products={products}
    categories={categories}
    activeCategory={current.key}
    onCategoryChange={key => {
      if (!categories.some(c => c.key === key)) return;
      setSearchParams(previous => {
        const next = new URLSearchParams(previous);
        if (key === "all") next.delete("category"); else next.set("category", key);
        return next;
      });
    }}
    sort={sort} onSortChange={setSort}
    editorialImage="/images/jewellery-collection.png"
    editorialTitle="The Art of Adornment."
    editorialDescription="An expression of heritage, individuality and timeless elegance. Discover beautifully selected jewellery to complement your Muhurtham look."
    appointmentTitle="Complete Your Beautiful Moment."
    appointmentDescription="Explore our jewellery collection in person and discover pieces that perfectly complement your outfit."
    jewellery
  />;
}
