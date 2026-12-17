import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../../api";
import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";
import ProductDetail from "../ProductDetail/ProductDetail";
import { getProductImage, type Product } from "../../utils/productImage";

interface Category {
  id: number;
  name: string;
}

const formatPrice = (price: number) =>
  new Intl.NumberFormat("tr-TR", {
    style: "currency",
    currency: "TRY",
  }).format(price);

function ProductPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { token } = useAuth();
  const { cart, addToCart } = useCart();

  const [product, setProduct] = useState<Product | null>(null);
  const [categoryName, setCategoryName] = useState<string | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [quantity, setQuantity] = useState(1);
  const [loadedId, setLoadedId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [adding, setAdding] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const loading = Boolean(id && loadedId !== id);

  useEffect(() => {
    if (!id) return;

    let cancelled = false;

    Promise.all([
      api.get<Product>(`/products/${id}`),
      api.get<Category[]>("/categories").catch(() => ({ data: [] as Category[] })),
      api.get<Product[]>("/products").catch(() => ({ data: [] as Product[] })),
    ])
      .then(([productRes, categoriesRes, allProductsRes]) => {
        if (cancelled) return;
        const found = productRes.data;
        setProduct(found);
        setError("");
        setFeedback(null);
        setQuantity(1);

        const matchedCategory = categoriesRes.data.find(
          (c) => c.id === found.categoryId,
        );
        setCategoryName(matchedCategory?.name ?? null);

        const related = allProductsRes.data
          .filter(
            (p) =>
              p.id !== found.id &&
              found.categoryId !== null &&
              p.categoryId === found.categoryId,
          )
          .slice(0, 4);
        setRelatedProducts(related);
      })
      .catch(() => {
        if (!cancelled) {
          setError("Product not found or could not be loaded.");
          setProduct(null);
        }
      })
      .finally(() => {
        if (!cancelled) setLoadedId(id);
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) {
    return (
      <main className="min-h-screen bg-gray-50 px-4 py-10 sm:px-6 lg:py-14">
        <div className="mx-auto max-w-6xl animate-pulse">
          <div className="mb-6 h-5 w-48 rounded bg-gray-200" />
          <div className="grid grid-cols-1 gap-10 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm lg:grid-cols-2 lg:p-10">
            <div className="h-96 rounded-xl bg-gray-200" />
            <div className="space-y-4">
              <div className="h-6 w-24 rounded-full bg-gray-200" />
              <div className="h-9 w-3/4 rounded bg-gray-200" />
              <div className="h-8 w-36 rounded bg-gray-200" />
              <div className="h-24 w-full rounded bg-gray-100" />
              <div className="h-12 w-full rounded-lg bg-gray-200" />
            </div>
          </div>
        </div>
      </main>
    );
  }

  if (error || !product) {
    return (
      <main className="min-h-screen bg-gray-50 px-4 py-16">
        <div className="mx-auto max-w-xl rounded-2xl border border-gray-200 bg-white p-10 text-center shadow-sm">
          <h1 className="text-2xl font-bold text-gray-900">
            Product Not Found
          </h1>
          <p className="mt-2 text-gray-500">
            {error || "The product you are looking for does not exist."}
          </p>
          <Link
            to="/"
            className="mt-6 inline-block rounded-lg bg-indigo-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            Back to Products
          </Link>
        </div>
      </main>
    );
  }

  const isSoldOut = product.stock <= 0;
  const cartItem = cart?.cartItemDtos?.find(
    (item) => item.productId === product.id,
  );
  const image = getProductImage(product.name, product.imageUrl);

  const handleDecrease = () => {
    setQuantity((prev) => Math.max(1, prev - 1));
  };

  const handleIncrease = () => {
    setQuantity((prev) => Math.min(product.stock, prev + 1));
  };

  const handleAddToCart = async () => {
    if (!token) {
      navigate("/login");
      return;
    }

    setAdding(true);
    setFeedback(null);
    try {
      await addToCart(product.id, quantity);
      setFeedback({
        type: "success",
        message: `${quantity} × ${product.name} added to your cart.`,
      });
    } catch {
      setFeedback({
        type: "error",
        message: "Could not add product to cart. Please try again.",
      });
    } finally {
      setAdding(false);
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10 sm:px-6 lg:py-14">
      <div className="mx-auto max-w-6xl">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="mb-6 flex flex-wrap items-center gap-2 text-sm text-gray-500"
        >
          <Link to="/" className="transition hover:text-indigo-600">
            Products
          </Link>
          {categoryName && (
            <>
              <span>/</span>
              <span className="text-gray-600">{categoryName}</span>
            </>
          )}
          <span>/</span>
          <span className="font-medium text-gray-900">{product.name}</span>
        </nav>

        {/* Main Detail Card */}
        <section className="grid grid-cols-1 gap-10 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm lg:grid-cols-2 lg:p-10">
          {/* Product Image */}
          <div className="overflow-hidden rounded-xl bg-gray-100">
            <img
              src={image}
              alt={product.name}
              className="h-full max-h-[480px] w-full object-cover"
            />
          </div>

          {/* Product Info */}
          <div className="flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-3">
                {categoryName && (
                  <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                    {categoryName}
                  </span>
                )}
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    isSoldOut
                      ? "bg-red-100 text-red-700"
                      : product.stock <= 5
                        ? "bg-amber-100 text-amber-800"
                        : "bg-green-100 text-green-700"
                  }`}
                >
                  {isSoldOut
                    ? "Out of Stock"
                    : product.stock <= 5
                      ? `Only ${product.stock} left in stock`
                      : `In Stock (${product.stock} available)`}
                </span>
              </div>

              <h1 className="mt-4 text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
                {product.name}
              </h1>

              <p className="mt-4 text-3xl font-bold text-indigo-600">
                {formatPrice(product.price)}
              </p>

              <div className="mt-6 border-t border-gray-100 pt-6">
                <h2 className="text-sm font-semibold uppercase tracking-wider text-gray-500">
                  Description
                </h2>
                <p className="mt-2 whitespace-pre-line text-base leading-7 text-gray-600">
                  {product.description || "No description available."}
                </p>
              </div>
            </div>

            {/* Purchase Controls */}
            <div className="mt-8 border-t border-gray-100 pt-6">
              {!isSoldOut && (
                <div className="mb-4 flex items-center gap-4">
                  <span className="text-sm font-medium text-gray-700">
                    Quantity
                  </span>
                  <div className="inline-flex items-center rounded-lg border border-gray-300 bg-white">
                    <button
                      type="button"
                      onClick={handleDecrease}
                      disabled={quantity <= 1}
                      aria-label="Decrease quantity"
                      className="cursor-pointer px-3.5 py-2 text-lg font-semibold text-gray-700 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      −
                    </button>
                    <span className="min-w-10 text-center text-sm font-semibold text-gray-900">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={handleIncrease}
                      disabled={quantity >= product.stock}
                      aria-label="Increase quantity"
                      className="cursor-pointer px-3.5 py-2 text-lg font-semibold text-gray-700 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      +
                    </button>
                  </div>
                  {cartItem && (
                    <span className="text-sm text-green-700">
                      {cartItem.quantity} already in cart
                    </span>
                  )}
                </div>
              )}

              <div className="flex flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={handleAddToCart}
                  disabled={isSoldOut || adding}
                  className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3.5 font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-gray-300"
                >
                  <span>🛒</span>
                  <span>
                    {isSoldOut
                      ? "Sold Out"
                      : adding
                        ? "Adding..."
                        : "Add to Cart"}
                  </span>
                </button>

                {cartItem && (
                  <Link
                    to="/cart"
                    className="flex items-center justify-center rounded-xl border border-gray-300 bg-white px-6 py-3.5 font-semibold text-gray-800 transition hover:bg-gray-50"
                  >
                    View Cart
                  </Link>
                )}
              </div>

              {feedback && (
                <div
                  className={`mt-4 rounded-xl px-4 py-3 text-sm font-medium ${
                    feedback.type === "success"
                      ? "bg-green-50 text-green-800"
                      : "bg-red-50 text-red-700"
                  }`}
                >
                  {feedback.message}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <section className="mt-14">
            <h2 className="mb-6 text-2xl font-bold tracking-tight text-gray-900">
              Related Products
            </h2>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {relatedProducts.map((related) => (
                <ProductDetail key={related.id} product={related} />
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}

export default ProductPage;
