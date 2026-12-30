import { useMemo, useState } from "react";
import type { FormEvent } from "react";
import { Edit3, Plus, Search, Trash2, X } from "lucide-react";
import { useProducts } from "../services/productService";
import {
  categoryCollections, deleteCategory, normalizeCategory, saveCategory, useCategories,
  type AdminCategory, type CategoryCollection,
} from "../services/categoryService";

const empty = (): AdminCategory => ({
  id: "", name: "", collection: "Lehengas", active: true, order: 0,
});

export default function CategoriesPage() {
  const registered = useCategories();
  const products = useProducts();
  const [search, setSearch] = useState("");
  const [collection, setCollection] = useState("all");
  const [draft, setDraft] = useState<AdminCategory | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [deleteRow, setDeleteRow] = useState<AdminCategory | null>(null);

  // Use exact category labels from the original product service.
  // Unregistered labels stay visible and can be assigned to a collection.
  const counts = useMemo(() => {
    const map = new Map<string, { name: string; count: number }>();
    for (const product of products) {
      const name = (product.category || "").trim();
      if (!name) continue;
      const key = normalizeCategory(name);
      map.set(key, { name, count: (map.get(key)?.count ?? 0) + 1 });
    }
    return map;
  }, [products]);

  const rows = useMemo(() => {
    const known = new Set(registered.map(row => normalizeCategory(row.name)));
    const discovered: AdminCategory[] = Array.from(counts)
      .filter(([key]) => !known.has(key))
      .map(([key, value]) => ({
        id: "existing:" + key, name: value.name, collection: "Unassigned",
        active: true, order: 100,
      }));
    return [...registered, ...discovered].sort((a, b) =>
      a.order - b.order || a.name.localeCompare(b.name));
  }, [registered, counts]);

  const count = (name: string) => counts.get(normalizeCategory(name))?.count ?? 0;
  const filtered = rows.filter(row => (collection === "all" || row.collection === collection)
    && (row.name + " " + row.collection).toLowerCase().includes(search.trim().toLowerCase()));

  function begin(row: AdminCategory = empty()) {
    setError(""); setMessage(""); setDeleteRow(null); setDraft({ ...row });
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft) return;
    try {
      const original = rows.find(row => row.id === draft.id);
      if (original && count(original.name) &&
          normalizeCategory(original.name) !== normalizeCategory(draft.name)) {
        throw new Error("This category is assigned to products. Keep its existing name.");
      }
      if (rows.some(row => row.id !== draft.id &&
          normalizeCategory(row.name) === normalizeCategory(draft.name))) {
        throw new Error("This category already exists.");
      }
      saveCategory({
        ...draft,
        id: !draft.id || draft.id.startsWith("existing:") ? crypto.randomUUID() : draft.id,
      });
      setDraft(null); setError(""); setMessage("Category saved.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save category.");
    }
  }

  function confirmDelete() {
    if (!deleteRow) return;
    try {
      deleteCategory(deleteRow.id, count(deleteRow.name));
      setDeleteRow(null); setMessage("Category deleted."); setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to delete category.");
    }
  }

  return (
    <section className="mc-management">
      <header className="mc-management-heading">
        <div><h1>Categories</h1><p>Organise product categories by collection.</p></div>
        <button type="button" className="mc-primary-button" onClick={() => begin()}><Plus size={18} /> Add category</button>
      </header>
      <p className="mc-management-note">Category configuration is saved on this browser. Product totals below use the existing product service. Changes to category status and collection assignment do not yet modify storefront filters.</p>
      {message && <p className="mc-management-success" role="status">{message}</p>}
      {!draft && !deleteRow && error && <p className="mc-management-error" role="alert">{error}</p>}
      <div className="mc-management-panel">
        <div className="mc-management-tools">
          <label className="mc-management-search"><Search size={18} /><input type="search" placeholder="Search categories…" aria-label="Search categories" value={search} onChange={e => setSearch(e.target.value)} /></label>
          <select aria-label="Filter by collection" value={collection} onChange={e => setCollection(e.target.value)}>
            <option value="all">All collections</option>
            {categoryCollections.map(item => <option key={item}>{item}</option>)}
          </select>
          <span className="mc-management-count">{filtered.length} categories</span>
        </div>
        <div className="mc-table-scroll">
          <table className="mc-management-table">
            <thead><tr><th>Category</th><th>Collection</th><th>Products</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {filtered.map(row => (
                <tr key={row.id}>
                  <td><strong>{row.name}</strong></td><td>{row.collection}</td><td>{count(row.name)}</td>
                  <td><span className={`mc-config-badge ${row.active ? "is-active" : ""}`}>{row.id.startsWith("existing:") ? "Unregistered" : row.active ? "Active" : "Inactive"}</span></td>
                  <td><div className="mc-management-actions">
                    <button type="button" className="mc-management-icon" aria-label={`Edit ${row.name}`} onClick={() => begin(row)}><Edit3 size={16} /></button>
                    {!row.id.startsWith("existing:") && <button type="button" className="mc-management-icon danger" title={count(row.name) ? "Category has assigned products" : "Delete category"} aria-label={`Delete ${row.name}`} disabled={count(row.name) > 0} onClick={() => { setMessage(""); setError(""); setDeleteRow(row); }}><Trash2 size={16} /></button>}
                  </div></td>
                </tr>
              ))}
              {filtered.length === 0 && <tr><td colSpan={5} className="mc-management-empty">No categories found.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
      {draft && (
        <div className="mc-config-overlay" onMouseDown={e => { if (e.target === e.currentTarget) { setDraft(null); setError(""); } }}>
          <form className="mc-config-dialog" role="dialog" aria-modal="true" aria-labelledby="mc-category-title" onSubmit={submit} onKeyDown={e => { if (e.key === "Escape") { setDraft(null); setError(""); } }}>
            <header><h2 id="mc-category-title">{draft.id ? "Edit category" : "Add category"}</h2><button className="mc-management-icon" type="button" aria-label="Close" onClick={() => { setDraft(null); setError(""); }}><X size={20} /></button></header>
            <label>Category name<input autoFocus required value={draft.name} maxLength={100} onChange={e => setDraft({ ...draft, name: e.target.value })} /></label>
            <label>Collection<select value={draft.collection} onChange={e => setDraft({ ...draft, collection: e.target.value as CategoryCollection })}>{categoryCollections.map(item => <option key={item}>{item}</option>)}</select></label>
            <label>Display order<input type="number" min={0} required value={draft.order} onChange={e => setDraft({ ...draft, order: Number(e.target.value) })} /></label>
            <label className="mc-config-check"><input type="checkbox" checked={draft.active} onChange={e => setDraft({ ...draft, active: e.target.checked })} /> Active in category configuration</label>
            {error && <p className="mc-management-error" role="alert">{error}</p>}
            <footer><button type="button" className="mc-management-secondary" onClick={() => { setDraft(null); setError(""); }}>Cancel</button><button type="submit" className="mc-primary-button">Save category</button></footer>
          </form>
        </div>
      )}
      {deleteRow && (
        <div className="mc-config-overlay">
          <section className="mc-config-dialog" role="dialog" aria-modal="true" aria-labelledby="mc-delete-title" onKeyDown={e => { if (e.key === "Escape") { setDeleteRow(null); setError(""); } }}>
            <h2 id="mc-delete-title">Delete category?</h2><p>Remove {deleteRow.name} from your category configuration?</p>
            {error && <p className="mc-management-error" role="alert">{error}</p>}
            <footer><button autoFocus type="button" className="mc-management-secondary" onClick={() => { setDeleteRow(null); setError(""); }}>Cancel</button><button type="button" className="mc-primary-button" onClick={confirmDelete}>Delete category</button></footer>
          </section>
        </div>
      )}
    </section>
  );
}
