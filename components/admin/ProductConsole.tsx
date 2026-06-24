"use client";

import React, { useState } from "react";
import { Product, Category } from "@/types";
import { useRouter } from "next/navigation";

interface ProductConsoleProps {
  initialProducts: Product[];
  categories: Category[];
}

export default function ProductConsole({ initialProducts, categories }: ProductConsoleProps) {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form State
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [comparePrice, setComparePrice] = useState("");
  const [images, setImages] = useState("");
  const [categoryId, setCategoryId] = useState(categories[0]?.id || "");
  const [stock, setStock] = useState("");
  const [unit, setUnit] = useState("");
  const [isOrganic, setIsOrganic] = useState(false);
  const [badges, setBadges] = useState("");

  const handleEditClick = (product: Product) => {
    setEditingId(product.id);
    setName(product.name);
    setSlug(product.slug);
    setDescription(product.description);
    setPrice(product.price.toString());
    setComparePrice(product.comparePrice?.toString() || "");
    setImages(product.images);
    setCategoryId(product.categoryId);
    setStock(product.stock.toString());
    setUnit(product.unit);
    setIsOrganic(product.isOrganic);
    setBadges(product.badges);
    setShowForm(true);
    setError(null);
  };

  const handleNewClick = () => {
    setEditingId(null);
    setName("");
    setSlug("");
    setDescription("");
    setPrice("");
    setComparePrice("");
    setImages("https://images.unsplash.com/photo-1542838132-92c53300491e?q=80&w=200");
    setCategoryId(categories[0]?.id || "");
    setStock("50");
    setUnit("1pk");
    setIsOrganic(false);
    setBadges("");
    setShowForm(true);
    setError(null);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !slug || !description || !price || !categoryId || !stock || !unit) {
      setError("Please fill out all required fields.");
      return;
    }

    setLoading(true);
    setError(null);

    const payload = {
      name,
      slug,
      description,
      price: parseFloat(price),
      comparePrice: comparePrice ? parseFloat(comparePrice) : null,
      images,
      categoryId,
      stock: parseInt(stock),
      unit,
      isOrganic,
      badges,
    };

    try {
      if (editingId) {
        // Edit product
        const res = await fetch(`/api/products/${editingId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const result = await res.json();
        if (res.ok && result.success) {
          setProducts((prev) =>
            prev.map((p) => (p.id === editingId ? result.data : p))
          );
          setShowForm(false);
          router.refresh();
        } else {
          setError(result.error || "Failed to update product");
        }
      } else {
        // Create new product
        const res = await fetch("/api/products", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const result = await res.json();
        if (res.ok && result.success) {
          setProducts((prev) => [result.data, ...prev]);
          setShowForm(false);
          router.refresh();
        } else {
          setError(result.error || "Failed to create product");
        }
      }
    } catch (err: any) {
      setError(err.message || "Failed to save product details");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this product? This action is permanent!")) return;

    try {
      const res = await fetch(`/api/products/${id}`, {
        method: "DELETE",
      });

      if (res.ok) {
        setProducts((prev) => prev.filter((p) => p.id !== id));
        router.refresh();
      } else {
        const result = await res.json();
        alert(`Error: ${result.error || "Failed to delete product"}`);
      }
    } catch (err) {
      console.error("Delete product failed:", err);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-gray-100 pb-3">
        <h3 className="font-extrabold text-sm text-gray-800">Inventory Dashboard</h3>
        <button
          onClick={handleNewClick}
          className="bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs px-5 py-2.5 rounded-full shadow-sm transition-all"
        >
          + Add New Product
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleFormSubmit} className="bg-gray-50 border border-gray-200 rounded-3xl p-6 space-y-4">
          <h4 className="font-bold text-xs text-gray-700 uppercase tracking-wider">
            {editingId ? "Edit Product Details" : "Create New Product Entry"}
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">Product Name *</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full text-xs bg-white border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#007A33]"
                required
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">Slug (URL friendly) *</label>
              <input
                type="text"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                className="w-full text-xs bg-white border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#007A33]"
                required
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">Description *</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              className="w-full text-xs bg-white border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#007A33]"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">Price (£) *</label>
              <input
                type="number"
                step="0.01"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full text-xs bg-white border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#007A33]"
                required
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">Compare Price (£)</label>
              <input
                type="number"
                step="0.01"
                value={comparePrice}
                onChange={(e) => setComparePrice(e.target.value)}
                className="w-full text-xs bg-white border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#007A33]"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">Stock Level *</label>
              <input
                type="number"
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                className="w-full text-xs bg-white border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#007A33]"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">Unit (e.g. 240pk, 500g) *</label>
              <input
                type="text"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                className="w-full text-xs bg-white border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#007A33]"
                required
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">Category *</label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full text-xs bg-white border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#007A33]"
                required
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">Badges (comma separated)</label>
              <input
                type="text"
                placeholder="e.g. Rollback,New"
                value={badges}
                onChange={(e) => setBadges(e.target.value)}
                className="w-full text-xs bg-white border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#007A33]"
              />
            </div>
          </div>

          <div className="flex items-center space-x-2 pt-2">
            <input
              type="checkbox"
              id="isOrganic"
              checked={isOrganic}
              onChange={(e) => setIsOrganic(e.target.checked)}
              className="rounded border-gray-300 text-[#007A33] focus:ring-[#007A33] w-4 h-4"
            />
            <label htmlFor="isOrganic" className="text-xs font-bold text-gray-700 cursor-pointer">Is Certified Organic Product</label>
          </div>

          {error && <p className="text-xs font-bold text-red-600">{error}</p>}

          <div className="pt-2 flex space-x-3">
            <button
              type="submit"
              disabled={loading}
              className="bg-[#007A33] hover:bg-[#005e26] text-white font-extrabold text-xs px-6 py-2.5 rounded-lg shadow-sm"
            >
              {loading ? "Saving..." : "Save Product"}
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="bg-white border border-gray-200 text-gray-700 hover:bg-gray-100 font-bold text-xs px-6 py-2.5 rounded-lg"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Products table */}
      <div className="bg-white border border-gray-150 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs divide-y divide-gray-100">
            <thead className="bg-gray-50 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
              <tr>
                <th className="px-6 py-3.5">Name</th>
                <th className="px-6 py-3.5">Category</th>
                <th className="px-6 py-3.5">Price</th>
                <th className="px-6 py-3.5">Stock</th>
                <th className="px-6 py-3.5">Badges</th>
                <th className="px-6 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-gray-600">
              {products.map((product) => {
                const cat = categories.find((c) => c.id === product.categoryId);

                return (
                  <tr key={product.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-extrabold text-gray-800">{product.name}</div>
                      <div className="text-[10px] text-gray-400 mt-0.5">{product.unit}</div>
                    </td>
                    <td className="px-6 py-4 font-bold text-gray-700">{cat?.name || "Unknown"}</td>
                    <td className="px-6 py-4 font-black text-gray-800">£{product.price.toFixed(2)}</td>
                    <td className="px-6 py-4">
                      <span
                        className={`font-bold px-2 py-0.5 rounded text-[10px] ${
                          product.stock <= 0
                            ? "bg-red-50 text-red-700"
                            : product.stock <= 5
                            ? "bg-orange-50 text-orange-700"
                            : "bg-green-50 text-green-700"
                        }`}
                      >
                        {product.stock} units
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap gap-1">
                        {product.isOrganic && (
                          <span className="bg-green-50 text-[#007A33] border border-green-100 text-[9px] font-bold px-1.5 py-0.5 rounded">
                            Organic
                          </span>
                        )}
                        {product.badges.split(",").filter(Boolean).map((badge, idx) => (
                          <span
                            key={idx}
                            className="bg-gray-100 text-gray-600 border border-gray-200 text-[9px] font-bold px-1.5 py-0.5 rounded"
                          >
                            {badge}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right space-x-3.5">
                      <button
                        onClick={() => handleEditClick(product)}
                        className="font-bold text-[#007A33] hover:underline"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(product.id)}
                        className="font-bold text-red-500 hover:underline"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
