import { useMemo, useState } from "react";
import type { FormEvent } from "react";
import { Edit3, Layers, Plus, Search, Trash2, X } from "lucide-react";
import { useProducts, readProducts, getProductCollectionPath, productCollectionLabels } from "../services/productService";
import { categoryCollections, deleteCategory, normalizeCategory, saveCategory, useCategories,
  type AdminCategory, type CategoryCollection } from "../services/categoryService";
import { confirmAction, notifyError, notifySuccess } from "../services/adminAlerts";
import AdminDropdown from "../components/AdminDropdown";

const collections = categoryCollections.filter(c => c !== "Unassigned");
const displayOptions = categoryCollections.map(value => ({value, label: value}));
const filterOptions = [{value: "all", label: "All collections"}, ...displayOptions];
const empty = (collection: CategoryCollection = "Lehengas"): AdminCategory => ({id: "", name: "", collection, active: true, order: 0});
export default function CategoriesPage() {
  const registered = useCategories();
  const products = useProducts();
  const [search, setSearch] = useState("");
  const [collection, setCollection] = useState("all");
  const [draft, setDraft] = useState<AdminCategory | null>(null);
  const counts = useMemo(() => {
    const map = new Map<string, {name: string; count: number; collection: CategoryCollection}>();
    for (const product of products) {
      const name = product.category.trim();
      if (!name) continue;
      const key = normalizeCategory(name);
      const previous = map.get(key);
      const inferred = productCollectionLabels[getProductCollectionPath(product)];
      map.set(key, {name, count: (previous?.count ?? 0) + 1,
        collection: previous && previous.collection !== inferred ? "Unassigned" : inferred as CategoryCollection});
    }
    return map;
  }, [products]);
  const rows = useMemo(() => {
    const known = new Set(registered.map(row => normalizeCategory(row.name)));
    const discovered: AdminCategory[] = Array.from(counts).filter(([key]) => !known.has(key)).map(([key, row]) => ({
      id: "existing:" + key, name: row.name, collection: row.collection, active: true, order: 100,
    }));
    return [...registered, ...discovered].sort((a,b) => a.order - b.order || a.name.localeCompare(b.name));
  }, [registered, counts]);
  const count = (name: string) => counts.get(normalizeCategory(name))?.count ?? 0;
  const currentCount = (name: string) => readProducts().filter(p => normalizeCategory(p.category) === normalizeCategory(name)).length;
  const filtered = rows.filter(row => (collection === "all" || row.collection === collection) &&
    (row.name + " " + row.collection).toLowerCase().includes(search.trim().toLowerCase()));
  const groups = categoryCollections.filter(c => (collection === "all" || c === collection) &&
    (c !== "Unassigned" || filtered.some(r => r.collection === c)) &&
    (!search.trim() || filtered.some(r => r.collection === c)));
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft) return;
    try {
      const original = rows.find(row => row.id === draft.id);
      if (original && currentCount(original.name) &&
        (normalizeCategory(original.name) !== normalizeCategory(draft.name) ||
          (!original.id.startsWith("existing:") && original.collection !== "Unassigned" && original.collection !== draft.collection))) {
        throw new Error("Move the assigned products before renaming or moving this category.");
      }
      if (rows.some(row => row.id !== draft.id && normalizeCategory(row.name) === normalizeCategory(draft.name))) throw new Error("This category already exists.");
      saveCategory({...draft, id: !draft.id || draft.id.startsWith("existing:") ? crypto.randomUUID() : draft.id});
      setDraft(null);
      await notifySuccess("Category saved");
    } catch(e) { await notifyError(e); }
  }
  async function remove(row: AdminCategory) {
    if (!(await confirmAction("Delete category?", `Remove ${row.name} from the catalogue configuration?`, "Delete"))) return;
    try { deleteCategory(row.id, currentCount(row.name)); await notifySuccess("Category deleted"); }
    catch(e) { await notifyError(e); }
  }
  return <section className="mc-management">
    <header className="mc-management-heading"><div><h1>Categories</h1><p>Organise product categories by collection.</p></div>
      <button type="button" className="mc-primary-button" onClick={() => setDraft(empty())}><Plus size={18}/> Add category</button></header>
    <div className="mc-management-panel mc-category-toolbar">
      <div className="mc-management-tools"><label className="mc-management-search"><Search size={18}/><input type="search" placeholder="Search categories…" aria-label="Search categories" value={search} onChange={e => setSearch(e.target.value)}/></label>
        <AdminDropdown label="Filter by collection" value={collection} options={filterOptions} onChange={setCollection}/>
        <span className="mc-management-count">{filtered.length} categories</span></div>
    </div>
    <div className="mc-category-grid">
      {groups.map(group => {
        const items = filtered.filter(row => row.collection === group);
        return <article className="mc-management-panel mc-category-card" key={group}>
          <header><div><h2><Layers size={20}/>{group}</h2><p>{items.length} categories</p></div>
            {group !== "Unassigned" && <button className="mc-management-icon" type="button" aria-label={`Add category to ${group}`} onClick={() => setDraft(empty(group))}><Plus size={17}/></button>}
          </header>
          {items.map(row => <div className="mc-category-item" key={row.id}><div className="mc-category-item-copy">
            <strong>{row.name}</strong><small>{count(row.name)} products</small>
            <span className={`mc-config-badge ${row.active && !row.id.startsWith("existing:") ? "is-active" : ""}`}>{row.id.startsWith("existing:") ? "Unregistered" : row.active ? "Active" : "Inactive"}</span>
          </div><div className="mc-management-actions">
            <button className="mc-management-icon" type="button" aria-label={`Edit ${row.name}`} onClick={() => setDraft({...row})}><Edit3 size={16}/></button>
            {!row.id.startsWith("existing:") && <button className="mc-management-icon danger" type="button" disabled={count(row.name)>0} title={count(row.name) ? "Move assigned products first" : "Delete category"} aria-label={`Delete ${row.name}`} onClick={() => void remove(row)}><Trash2 size={16}/></button>}
          </div></div>)}
          {!items.length && <p className="mc-category-empty">No categories yet.</p>}
        </article>;
      })}
    </div>
    {!groups.length && <p className="mc-management-empty">No categories found.</p>}
    {draft && <div className="mc-config-overlay" onMouseDown={e => {if(e.target === e.currentTarget) setDraft(null);}}>
      <form className="mc-config-dialog" role="dialog" aria-modal="true" aria-labelledby="mc-category-title" onSubmit={submit} onKeyDown={e => {if(e.key === "Escape") setDraft(null);}}>
        <header><h2 id="mc-category-title">{draft.id ? "Edit category" : "Add category"}</h2><button className="mc-management-icon" type="button" aria-label="Close" onClick={() => setDraft(null)}><X size={20}/></button></header>
        <label>Category name<input autoFocus required maxLength={100} value={draft.name} onChange={e => setDraft({...draft, name: e.target.value})}/></label>
        <div className="mc-category-field"><span>Collection</span><AdminDropdown<CategoryCollection> label="Collection" value={draft.collection} options={collections.map(value=>({value,label:value}))} onChange={value => setDraft({...draft,collection:value})}/></div>
        <label>Display order<input type="number" min={0} step={1} required value={draft.order} onChange={e=>setDraft({...draft,order:Number(e.target.value)})}/></label>
        <label className="mc-config-check"><input type="checkbox" checked={draft.active} onChange={e=>setDraft({...draft,active:e.target.checked})}/> Active category</label>
        <footer><button type="button" className="mc-management-secondary" onClick={()=>setDraft(null)}>Cancel</button><button type="submit" className="mc-primary-button">Save category</button></footer>
      </form>
    </div>}
  </section>;
}
