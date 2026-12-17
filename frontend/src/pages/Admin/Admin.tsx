import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import api from "../../api";
import { getProductImage, type Product } from "../../utils/productImage";

interface Category {
  id: number;
  name: string;
}

type AdminTab = "products" | "categories";

interface ProductFormState {
  name: string;
  description: string;
  price: string;
  stock: string;
  categoryId: string;
}

const EMPTY_PRODUCT_FORM: ProductFormState = {
  name: "",
  description: "",
  price: "",
  stock: "",
  categoryId: "",
};

const formatPrice = (price: number) =>
  new Intl.NumberFormat("tr-TR", {
    style: "currency",
    currency: "TRY",
  }).format(price);

function extractErrorMessage(err: unknown, fallback: string): string {
  const response = (err as { response?: { data?: unknown; status?: number } })
    ?.response;
  if (response?.status === 403) {
    return "You do not have Admin permission to perform this action.";
  }
  if (typeof response?.data === "string" && response.data.trim()) {
    return response.data;
  }
  return fallback;
}

function Admin() {
  const [activeTab, setActiveTab] = useState<AdminTab>("products");
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  // Product form state
  const [editingProductId, setEditingProductId] = useState<number | null>(null);
  const [productForm, setProductForm] =
    useState<ProductFormState>(EMPTY_PRODUCT_FORM);
  const [savingProduct, setSavingProduct] = useState(false);

  // Category form state
  const [editingCategoryId, setEditingCategoryId] = useState<number | null>(
    null,
  );
  const [categoryName, setCategoryName] = useState("");
  const [savingCategory, setSavingCategory] = useState(false);

  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const loadData = useCallback(async () => {
    try {
      const [productsRes, categoriesRes] = await Promise.all([
        api.get<Product[]>("/products"),
        api.get<Category[]>("/categories"),
      ]);
      setProducts(productsRes.data);
      setCategories(categoriesRes.data);
    } catch (err) {
      setStatusMessage({
        type: "error",
        text: extractErrorMessage(err, "Failed to load admin data."),
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const categoryMap = useMemo(() => {
    const map = new Map<number, string>();
    categories.forEach((c) => map.set(c.id, c.name));
    return map;
  }, [categories]);

  const filteredProducts = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    if (!query) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(query) ||
        p.description.toLowerCase().includes(query),
    );
  }, [products, searchTerm]);

  const lowStockCount = useMemo(
    () => products.filter((p) => p.stock <= 5).length,
    [products],
  );

  const resetProductForm = () => {
    setEditingProductId(null);
    setProductForm(EMPTY_PRODUCT_FORM);
  };

  const handleEditProduct = (product: Product) => {
    setEditingProductId(product.id);
    setProductForm({
      name: product.name,
      description: product.description,
      price: String(product.price),
      stock: String(product.stock),
      categoryId: product.categoryId !== null ? String(product.categoryId) : "",
    });
    setActiveTab("products");
    setStatusMessage(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleProductSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setStatusMessage(null);

    const parsedPrice = Number(productForm.price);
    const parsedStock = Number(productForm.stock);

    if (!productForm.name.trim() || !productForm.description.trim()) {
      setStatusMessage({
        type: "error",
        text: "Product name and description are required.",
      });
      return;
    }
    if (Number.isNaN(parsedPrice) || parsedPrice <= 0) {
      setStatusMessage({
        type: "error",
        text: "Price must be greater than 0.",
      });
      return;
    }
    if (!Number.isInteger(parsedStock) || parsedStock < 0) {
      setStatusMessage({
        type: "error",
        text: "Stock must be 0 or a positive integer.",
      });
      return;
    }

    const payload = {
      name: productForm.name.trim(),
      description: productForm.description.trim(),
      price: parsedPrice,
      stock: parsedStock,
      categoryId: productForm.categoryId
        ? Number(productForm.categoryId)
        : null,
    };

    setSavingProduct(true);
    try {
      if (editingProductId !== null) {
        await api.put(`/products/${editingProductId}`, payload);
        setStatusMessage({
          type: "success",
          text: `"${payload.name}" updated successfully.`,
        });
      } else {
        await api.post("/products", payload);
        setStatusMessage({
          type: "success",
          text: `"${payload.name}" created successfully.`,
        });
      }
      resetProductForm();
      await loadData();
    } catch (err) {
      setStatusMessage({
        type: "error",
        text: extractErrorMessage(err, "Could not save product."),
      });
    } finally {
      setSavingProduct(false);
    }
  };

  const handleDeleteProduct = async (product: Product) => {
    if (
      !window.confirm(
        `Are you sure you want to delete "${product.name}"? This cannot be undone.`,
      )
    ) {
      return;
    }

    setStatusMessage(null);
    try {
      await api.delete(`/products/${product.id}`);
      if (editingProductId === product.id) {
        resetProductForm();
      }
      setStatusMessage({
        type: "success",
        text: `"${product.name}" deleted.`,
      });
      await loadData();
    } catch (err) {
      setStatusMessage({
        type: "error",
        text: extractErrorMessage(err, "Could not delete product."),
      });
    }
  };

  const resetCategoryForm = () => {
    setEditingCategoryId(null);
    setCategoryName("");
  };

  const handleEditCategory = (category: Category) => {
    setEditingCategoryId(category.id);
    setCategoryName(category.name);
    setActiveTab("categories");
    setStatusMessage(null);
  };

  const handleCategorySubmit = async (e: FormEvent) => {
    e.preventDefault();
    setStatusMessage(null);

    const trimmed = categoryName.trim();
    if (!trimmed) {
      setStatusMessage({
        type: "error",
        text: "Category name is required.",
      });
      return;
    }

    setSavingCategory(true);
    try {
      if (editingCategoryId !== null) {
        await api.put(`/categories/${editingCategoryId}`, { name: trimmed });
        setStatusMessage({
          type: "success",
          text: `Category "${trimmed}" updated successfully.`,
        });
      } else {
        await api.post("/categories", { name: trimmed });
        setStatusMessage({
          type: "success",
          text: `Category "${trimmed}" created successfully.`,
        });
      }
      resetCategoryForm();
      await loadData();
    } catch (err) {
      setStatusMessage({
        type: "error",
        text: extractErrorMessage(err, "Could not save category."),
      });
    } finally {
      setSavingCategory(false);
    }
  };

  const handleDeleteCategory = async (category: Category) => {
    if (
      !window.confirm(
        `Are you sure you want to delete category "${category.name}"?`,
      )
    ) {
      return;
    }

    setStatusMessage(null);
    try {
      await api.delete(`/categories/${category.id}`);
      if (editingCategoryId === category.id) {
        resetCategoryForm();
      }
      setStatusMessage({
        type: "success",
        text: `Category "${category.name}" deleted.`,
      });
      await loadData();
    } catch (err) {
      setStatusMessage({
        type: "error",
        text: extractErrorMessage(
          err,
          "Could not delete category. Make sure no products depend on it.",
        ),
      });
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10 sm:px-6 lg:py-12">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="mb-1 text-sm font-semibold uppercase tracking-widest text-indigo-600">
              Management
            </p>
            <h1 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
              Admin Panel
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Manage your store catalog, stock levels, and categories.
            </p>
          </div>

          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50"
          >
            View Storefront
          </Link>
        </div>

        {/* Summary Stats */}
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
              Total Products
            </p>
            <p className="mt-2 text-3xl font-bold text-gray-900">
              {products.length}
            </p>
          </div>
          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
              Categories
            </p>
            <p className="mt-2 text-3xl font-bold text-gray-900">
              {categories.length}
            </p>
          </div>
          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
              Low / Out of Stock
            </p>
            <p
              className={`mt-2 text-3xl font-bold ${
                lowStockCount > 0 ? "text-amber-600" : "text-green-600"
              }`}
            >
              {lowStockCount}
            </p>
          </div>
        </div>

        {/* Feedback Banner */}
        {statusMessage && (
          <div
            className={`mb-6 flex items-center justify-between rounded-xl px-4 py-3 text-sm font-medium ${
              statusMessage.type === "success"
                ? "border border-green-200 bg-green-50 text-green-800"
                : "border border-red-200 bg-red-50 text-red-700"
            }`}
          >
            <span>{statusMessage.text}</span>
            <button
              type="button"
              onClick={() => setStatusMessage(null)}
              className="ml-4 cursor-pointer text-base font-bold opacity-70 hover:opacity-100"
              aria-label="Dismiss message"
            >
              ×
            </button>
          </div>
        )}

        {/* Tabs */}
        <div className="mb-6 flex gap-2 border-b border-gray-200">
          <button
            type="button"
            onClick={() => setActiveTab("products")}
            className={`cursor-pointer border-b-2 px-5 py-3 text-sm font-semibold transition ${
              activeTab === "products"
                ? "border-indigo-600 text-indigo-600"
                : "border-transparent text-gray-500 hover:text-gray-800"
            }`}
          >
            Products ({products.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("categories")}
            className={`cursor-pointer border-b-2 px-5 py-3 text-sm font-semibold transition ${
              activeTab === "categories"
                ? "border-indigo-600 text-indigo-600"
                : "border-transparent text-gray-500 hover:text-gray-800"
            }`}
          >
            Categories ({categories.length})
          </button>
        </div>

        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-20 animate-pulse rounded-2xl border border-gray-200 bg-white"
              />
            ))}
          </div>
        ) : activeTab === "products" ? (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
            {/* Product Form */}
            <section className="h-fit rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-bold text-gray-900">
                {editingProductId !== null ? "Edit Product" : "Add New Product"}
              </h2>
              <p className="mt-1 text-xs text-gray-500">
                {editingProductId !== null
                  ? `Updating product #${editingProductId}`
                  : "Fill in the details below to add a product."}
              </p>

              <form onSubmit={handleProductSubmit} className="mt-5 space-y-4">
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-gray-600">
                    Name
                  </label>
                  <input
                    type="text"
                    required
                    value={productForm.name}
                    onChange={(e) =>
                      setProductForm((prev) => ({
                        ...prev,
                        name: e.target.value,
                      }))
                    }
                    placeholder="e.g. MacBook Pro 14"
                    className="w-full rounded-xl border border-gray-300 px-3.5 py-2.5 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-gray-600">
                    Description
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={productForm.description}
                    onChange={(e) =>
                      setProductForm((prev) => ({
                        ...prev,
                        description: e.target.value,
                      }))
                    }
                    placeholder="Product features and details..."
                    className="w-full rounded-xl border border-gray-300 px-3.5 py-2.5 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-gray-600">
                      Price (TRY)
                    </label>
                    <input
                      type="number"
                      min="0.01"
                      step="0.01"
                      required
                      value={productForm.price}
                      onChange={(e) =>
                        setProductForm((prev) => ({
                          ...prev,
                          price: e.target.value,
                        }))
                      }
                      placeholder="0.00"
                      className="w-full rounded-xl border border-gray-300 px-3.5 py-2.5 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-gray-600">
                      Stock
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      required
                      value={productForm.stock}
                      onChange={(e) =>
                        setProductForm((prev) => ({
                          ...prev,
                          stock: e.target.value,
                        }))
                      }
                      placeholder="0"
                      className="w-full rounded-xl border border-gray-300 px-3.5 py-2.5 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-gray-600">
                    Category
                  </label>
                  <select
                    value={productForm.categoryId}
                    onChange={(e) =>
                      setProductForm((prev) => ({
                        ...prev,
                        categoryId: e.target.value,
                      }))
                    }
                    className="w-full rounded-xl border border-gray-300 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  >
                    <option value="">No Category</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="submit"
                    disabled={savingProduct}
                    className="flex-1 cursor-pointer rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-gray-300"
                  >
                    {savingProduct
                      ? "Saving..."
                      : editingProductId !== null
                        ? "Save Changes"
                        : "Create Product"}
                  </button>
                  {editingProductId !== null && (
                    <button
                      type="button"
                      onClick={resetProductForm}
                      className="cursor-pointer rounded-xl border border-gray-300 px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            </section>

            {/* Products List */}
            <section className="lg:col-span-2">
              <div className="mb-4 flex items-center justify-between gap-4">
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Filter products by name or description..."
                  className="w-full rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm shadow-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-gray-200 bg-gray-50 text-xs font-semibold uppercase tracking-wider text-gray-500">
                      <tr>
                        <th className="px-4 py-3.5">Product</th>
                        <th className="px-4 py-3.5">Category</th>
                        <th className="px-4 py-3.5">Price</th>
                        <th className="px-4 py-3.5">Stock</th>
                        <th className="px-4 py-3.5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {filteredProducts.length === 0 ? (
                        <tr>
                          <td
                            colSpan={5}
                            className="px-4 py-10 text-center text-gray-500"
                          >
                            No products match your search.
                          </td>
                        </tr>
                      ) : (
                        filteredProducts.map((product) => (
                          <tr
                            key={product.id}
                            className="transition hover:bg-gray-50"
                          >
                            <td className="px-4 py-3.5">
                              <div className="flex items-center gap-3">
                                <img
                                  src={getProductImage(
                                    product.name,
                                    product.imageUrl,
                                  )}
                                  alt={product.name}
                                  className="h-11 w-11 shrink-0 rounded-lg object-cover bg-gray-100"
                                />
                                <div>
                                  <Link
                                    to={`/products/${product.id}`}
                                    className="font-semibold text-gray-900 hover:text-indigo-600"
                                  >
                                    {product.name}
                                  </Link>
                                  <p className="line-clamp-1 max-w-xs text-xs text-gray-500">
                                    {product.description}
                                  </p>
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-3.5">
                              <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-700">
                                {product.categoryId !== null
                                  ? (categoryMap.get(product.categoryId) ??
                                    `#${product.categoryId}`)
                                  : "Uncategorized"}
                              </span>
                            </td>
                            <td className="px-4 py-3.5 font-semibold text-gray-900">
                              {formatPrice(product.price)}
                            </td>
                            <td className="px-4 py-3.5">
                              <span
                                className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                                  product.stock <= 0
                                    ? "bg-red-100 text-red-700"
                                    : product.stock <= 5
                                      ? "bg-amber-100 text-amber-800"
                                      : "bg-green-100 text-green-700"
                                }`}
                              >
                                {product.stock <= 0
                                  ? "Out"
                                  : product.stock}
                              </span>
                            </td>
                            <td className="px-4 py-3.5 text-right">
                              <div className="inline-flex gap-2">
                                <button
                                  type="button"
                                  onClick={() => handleEditProduct(product)}
                                  className="cursor-pointer rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-semibold text-gray-700 transition hover:bg-gray-100"
                                >
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteProduct(product)}
                                  className="cursor-pointer rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-50"
                                >
                                  Delete
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
            {/* Category Form */}
            <section className="h-fit rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-bold text-gray-900">
                {editingCategoryId !== null
                  ? "Edit Category"
                  : "Add New Category"}
              </h2>
              <p className="mt-1 text-xs text-gray-500">
                {editingCategoryId !== null
                  ? `Updating category #${editingCategoryId}`
                  : "Create a category to organize products."}
              </p>

              <form onSubmit={handleCategorySubmit} className="mt-5 space-y-4">
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-gray-600">
                    Category Name
                  </label>
                  <input
                    type="text"
                    required
                    value={categoryName}
                    onChange={(e) => setCategoryName(e.target.value)}
                    placeholder="e.g. Laptops"
                    className="w-full rounded-xl border border-gray-300 px-3.5 py-2.5 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  />
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="submit"
                    disabled={savingCategory}
                    className="flex-1 cursor-pointer rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-gray-300"
                  >
                    {savingCategory
                      ? "Saving..."
                      : editingCategoryId !== null
                        ? "Save Changes"
                        : "Create Category"}
                  </button>
                  {editingCategoryId !== null && (
                    <button
                      type="button"
                      onClick={resetCategoryForm}
                      className="cursor-pointer rounded-xl border border-gray-300 px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            </section>

            {/* Categories Table */}
            <section className="lg:col-span-2">
              <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-gray-200 bg-gray-50 text-xs font-semibold uppercase tracking-wider text-gray-500">
                    <tr>
                      <th className="px-4 py-3.5">ID</th>
                      <th className="px-4 py-3.5">Name</th>
                      <th className="px-4 py-3.5">Products</th>
                      <th className="px-4 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {categories.length === 0 ? (
                      <tr>
                        <td
                          colSpan={4}
                          className="px-4 py-10 text-center text-gray-500"
                        >
                          No categories found.
                        </td>
                      </tr>
                    ) : (
                      categories.map((cat) => {
                        const count = products.filter(
                          (p) => p.categoryId === cat.id,
                        ).length;
                        return (
                          <tr key={cat.id} className="transition hover:bg-gray-50">
                            <td className="px-4 py-3.5 text-gray-500">
                              #{cat.id}
                            </td>
                            <td className="px-4 py-3.5 font-semibold text-gray-900">
                              {cat.name}
                            </td>
                            <td className="px-4 py-3.5 text-gray-600">
                              {count}
                            </td>
                            <td className="px-4 py-3.5 text-right">
                              <div className="inline-flex gap-2">
                                <button
                                  type="button"
                                  onClick={() => handleEditCategory(cat)}
                                  className="cursor-pointer rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-semibold text-gray-700 transition hover:bg-gray-100"
                                >
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteCategory(cat)}
                                  className="cursor-pointer rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-50"
                                >
                                  Delete
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        )}
      </div>
    </main>
  );
}

export default Admin;
