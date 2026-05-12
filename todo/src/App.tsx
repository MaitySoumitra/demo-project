import React, { useEffect, useState, useMemo } from "react";
import axios from "axios";

interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  quantity: number;
}

interface ProductForm {
  id: string | number;
  name: string;
  description: string;
  price: string | number;
  quantity: string | number;
}

type SortField = keyof Product;
type SortDirection = "asc" | "desc";

// --- API Config ---
// IMPORTANT: Changed from 5173 (Vite) to 8000 (Typical Backend Port)
const api = axios.create({
  baseURL: "http://localhost:8000", 
});

export default function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [form, setForm] = useState<ProductForm>({
    id: "",
    name: "",
    description: "",
    price: "",
    quantity: "",
  });
  const [editId, setEditId] = useState<number | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState("");
  const [sortField, setSortField] = useState<SortField>("id");
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");

  // Auto-dismiss alerts
  useEffect(() => {
    if (message || error) {
      const timer = setTimeout(() => {
        setMessage("");
        setError("");
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [message, error]);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await api.get<Product[]>("/products/");
      setProducts(res.data);
      setError("");
    } catch (err) {
      setError("Failed to fetch products. Is the backend running on port 8000?");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const filteredProducts = useMemo(() => {
    let filtered = [...products];
    const q = filter.trim().toLowerCase();
    
    if (q) {
      filtered = filtered.filter(
        (p) =>
          String(p.id).includes(q) ||
          p.name?.toLowerCase().includes(q) ||
          p.description?.toLowerCase().includes(q)
      );
    }

    return filtered.sort((a, b) => {
      let aVal = a[sortField];
      let bVal = b[sortField];

      if (typeof aVal === "string") {
        aVal = aVal.toLowerCase();
        bVal = (bVal as string).toLowerCase();
      }

      if (aVal < bVal) return sortDirection === "asc" ? -1 : 1;
      if (aVal > bVal) return sortDirection === "asc" ? 1 : -1;
      return 0;
    });
  }, [products, filter, sortField, sortDirection]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const resetForm = () => {
    setForm({ id: "", name: "", description: "", price: "", quantity: "" });
    setEditId(null);
  };

  const handleEdit = (product: Product) => {
    setForm({
      id: product.id,
      name: product.name,
      description: product.description,
      price: product.price,
      quantity: product.quantity,
    });
    setEditId(product.id);
    setMessage("");
    setError("");
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    setError("");

    const payload = {
      ...form,
      id: Number(form.id),
      price: Number(form.price),
      quantity: Number(form.quantity),
    };

    try {
      if (editId) {
        await api.put(`/products/${editId}`, payload);
        setMessage("Product updated successfully");
      } else {
        await api.post("/products/", payload);
        setMessage("Product created successfully");
      }
      resetForm();
      fetchProducts();
    } catch (err: any) {
      setError(err.response?.data?.detail || "Operation failed");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Delete this product?")) return;
    setLoading(true);
    try {
      await api.delete(`/products/${id}`);
      setMessage("Product deleted successfully");
      fetchProducts();
    } catch (err) {
      setError("Delete failed");
    } finally {
      setLoading(false);
    }
  };

  const currency = (n: number | string) => Number(n || 0).toFixed(2);

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-500 to-purple-700 font-sans text-gray-900">
      <header className="flex items-center justify-between px-6 py-4 text-white">
        <div className="flex items-center gap-3">
          <span className="text-3xl drop-shadow-lg">📦</span>
          <h1 className="text-2xl font-bold tracking-tight">Telusko Trac</h1>
        </div>
        <button
          onClick={fetchProducts}
          disabled={loading}
          className="rounded-lg border border-white/40 bg-white/20 px-4 py-2 font-bold transition hover:bg-white/30 disabled:opacity-50"
        >
          {loading ? "..." : "Refresh"}
        </button>
      </header>

      <div className="container mx-auto p-6">
        <div className="mb-6 flex flex-wrap items-center gap-4">
          <div className="rounded-full border border-white/50 bg-white/90 px-4 py-2 font-semibold shadow-sm">
            Total Items: {products.length}
          </div>
          <div className="ml-auto w-full sm:w-80">
            <input
              type="text"
              placeholder="Search by id, name..."
              className="w-full rounded-xl border border-gray-200 px-4 py-2 shadow-sm focus:border-purple-500 focus:outline-none focus:ring-4 focus:ring-purple-500/20"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-5">
          {/* Form Section */}
          <div className="lg:col-span-2">
            <div className="rounded-2xl border border-white/50 bg-white/95 p-6 shadow-2xl backdrop-blur-md">
              <h2 className="mb-4 text-xl font-bold text-gray-800">
                {editId ? "Edit Product" : "Add New Product"}
              </h2>
              <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input
                  type="number"
                  name="id"
                  placeholder="ID"
                  className="rounded-lg border border-gray-200 p-3 focus:ring-2 focus:ring-purple-500 disabled:bg-gray-100"
                  value={form.id}
                  onChange={handleChange}
                  required
                  disabled={!!editId}
                />
                <input
                  type="text"
                  name="name"
                  placeholder="Name"
                  className="rounded-lg border border-gray-200 p-3 focus:ring-2 focus:ring-purple-500"
                  value={form.name}
                  onChange={handleChange}
                  required
                />
                <input
                  type="text"
                  name="description"
                  placeholder="Description"
                  className="sm:col-span-2 rounded-lg border border-gray-200 p-3 focus:ring-2 focus:ring-purple-500"
                  value={form.description}
                  onChange={handleChange}
                  required
                />
                <input
                  type="number"
                  name="price"
                  placeholder="Price"
                  step="0.01"
                  className="rounded-lg border border-gray-200 p-3 focus:ring-2 focus:ring-purple-500"
                  value={form.price}
                  onChange={handleChange}
                  required
                />
                <input
                  type="number"
                  name="quantity"
                  placeholder="Qty"
                  className="rounded-lg border border-gray-200 p-3 focus:ring-2 focus:ring-purple-500"
                  value={form.quantity}
                  onChange={handleChange}
                  required
                />
                <div className="sm:col-span-2 flex gap-2 pt-2">
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 rounded-lg bg-gradient-to-r from-indigo-500 to-purple-600 py-3 font-bold text-white shadow-lg transition hover:-translate-y-0.5 hover:shadow-purple-500/40 disabled:opacity-50"
                  >
                    {editId ? "Save Changes" : "Create Product"}
                  </button>
                  {editId && (
                    <button
                      type="button"
                      onClick={resetForm}
                      className="rounded-lg bg-gray-200 px-6 py-3 font-bold text-gray-700 transition hover:bg-gray-300"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>

              {message && <div className="mt-4 rounded-lg bg-green-500 p-3 text-white animate-pulse">{message}</div>}
              {error && <div className="mt-4 rounded-lg bg-red-500 p-3 text-white">{error}</div>}
            </div>
          </div>

          {/* Table Section */}
          <div className="lg:col-span-3">
            <div className="rounded-2xl border border-white/50 bg-white/95 p-4 shadow-2xl backdrop-blur-md">
              <h2 className="mb-4 px-2 text-xl font-bold text-gray-800">Inventory List</h2>
              
              <div className="overflow-x-auto rounded-xl bg-slate-50 shadow-inner">
                <table className="w-full text-left">
                  <thead className="bg-white/80 text-xs font-bold uppercase tracking-wider text-gray-500">
                    <tr>
                      {(["id", "name", "price", "quantity"] as SortField[]).map((field) => (
                        <th
                          key={field}
                          className="cursor-pointer px-4 py-4 hover:bg-indigo-50 transition-colors"
                          onClick={() => handleSort(field)}
                        >
                          {field} {sortField === field && (sortDirection === "asc" ? "↑" : "↓")}
                        </th>
                      ))}
                      <th className="px-4 py-4">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filteredProducts.length > 0 ? (
                      filteredProducts.map((p) => (
                        <tr key={p.id} className="group bg-white transition hover:bg-indigo-50/30">
                          <td className="px-4 py-4 font-mono text-sm text-gray-400 group-hover:border-l-4 group-hover:border-purple-500 transition-all">{p.id}</td>
                          <td className="px-4 py-4">
                            <div className="font-semibold text-gray-900">{p.name}</div>
                            <div className="max-w-[150px] truncate text-xs text-gray-500" title={p.description}>
                              {p.description}
                            </div>
                          </td>
                          <td className="px-4 py-4 font-bold text-indigo-600">${currency(p.price)}</td>
                          <td className="px-4 py-4">
                            <span className="inline-flex h-7 min-w-[40px] items-center justify-center rounded-md border border-indigo-200 bg-indigo-50 text-xs font-bold text-indigo-700">
                              {p.quantity}
                            </span>
                          </td>
                          <td className="px-4 py-4">
                            <div className="flex gap-2">
                              <button
                                onClick={() => handleEdit(p)}
                                className="rounded-md bg-blue-500 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-blue-600"
                              >
                                Edit
                              </button>
                              <button
                                onClick={() => handleDelete(p.id)}
                                className="rounded-md bg-red-500 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-red-600"
                              >
                                Del
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      // Added unique key here to prevent the React warning
                      <tr key="empty-state-row">
                        <td colSpan={5} className="py-12 text-center italic text-gray-400">
                          No products found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}