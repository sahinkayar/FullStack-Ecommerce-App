import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import { useState } from "react";
import api from "../../api";

function Cart() {
  const { cart, updateQuantity, removeFromCart, refreshCart } = useCart();
  const navigate = useNavigate();

  const [orderError, setOrderError] = useState("");
  const [ordering, setOrdering] = useState(false);
  const [removingId, setRemovingId] = useState<number | null>(null);

  if (!cart) {
    return (
      <main className="min-h-screen bg-gray-50 px-4 py-12">
        <div className="mx-auto max-w-5xl animate-pulse">
          <div className="mb-8 h-9 w-48 rounded-lg bg-gray-200" />
          <div className="h-48 rounded-2xl bg-white shadow-sm" />
        </div>
      </main>
    );
  }

  const items = cart.cartItemDtos ?? [];

  const formatPrice = (price: number) =>
    new Intl.NumberFormat("tr-TR", {
      style: "currency",
      currency: "TRY",
    }).format(price);

  const handleOrder = async () => {
    setOrdering(true);
    setOrderError("");

    try {
      await api.post("/Order");
      await refreshCart();
      navigate("/orders");
    } catch (err: unknown) {
      const error = err as {
        response?: { data?: unknown };
      };

      const message = error.response?.data;

      setOrderError(
        typeof message === "string"
          ? message
          : "Unable to place your order. Please try again.",
      );
    } finally {
      setOrdering(false);
    }
  };

  const handleRemove = async (productId: number) => {
    setRemovingId(productId);

    try {
      await removeFromCart(productId);
    } catch {
      setOrderError("Unable to remove this item. Please try again.");
    } finally {
      setRemovingId(null);
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10 sm:px-6 lg:py-14">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8">
          <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-indigo-600">
            Your shopping
          </p>

          <h1 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
            Shopping Cart
          </h1>

          <p className="mt-2 text-gray-500">
            Review your items before placing your order.
          </p>
        </div>

        {items.length === 0 ? (
          <section className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center shadow-sm">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                className="h-10 w-10"
                aria-hidden="true"
              >
                <path
                  d="M3 3h2l2.4 11.5a2 2 0 0 0 2 1.5h7.9a2 2 0 0 0 2-1.6L21 8H6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="10" cy="20" r="1" />
                <circle cx="18" cy="20" r="1" />
              </svg>
            </div>

            <h2 className="mt-5 text-xl font-bold text-gray-900">
              Your cart is empty
            </h2>

            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-gray-500">
              Looks like you haven't added anything to your cart yet. Explore
              our products and find something you like.
            </p>

            <Link
              to="/"
              className="mt-6 inline-flex items-center justify-center rounded-xl bg-indigo-600 px-6 py-3 font-semibold text-white transition hover:bg-indigo-700"
            >
              Continue Shopping
            </Link>
          </section>
        ) : (
          <div className="grid items-start gap-6 lg:grid-cols-[1fr_320px]">
            <section className="min-w-0">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-lg font-bold text-gray-900">Cart Items</h2>
                <span className="rounded-full bg-indigo-50 px-3 py-1 text-sm font-medium text-indigo-700">
                  {items.length} {items.length === 1 ? "item" : "items"}
                </span>
              </div>

              <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
                <div className="divide-y divide-gray-100">
                  {items.map((item) => (
                    <article
                      key={item.productId}
                      className="p-4 transition hover:bg-gray-50/70 sm:p-5"
                    >
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex min-w-0 items-center gap-4">
                          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-gray-100 text-gray-400">
                            <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-gray-100">
                              {item.imageUrl ? (
                                <img
                                  src={item.imageUrl}
                                  alt={item.productName}
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <div className="flex h-full w-full items-center justify-center text-gray-400">
                                  <span className="text-xs">No image</span>
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="min-w-0">
                            <h3 className="break-words font-semibold text-gray-900">
                              {item.productName}
                            </h3>
                            <p className="mt-1 text-sm text-gray-500">
                              {formatPrice(item.price)} each
                            </p>

                            <button
                              onClick={() => handleRemove(item.productId)}
                              disabled={removingId === item.productId}
                              className="mt-2 text-sm font-medium text-red-500 transition hover:text-red-700 disabled:opacity-50 cursor-pointer"
                            >
                              {removingId === item.productId
                                ? "Removing..."
                                : "Remove"}
                            </button>
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-4 sm:justify-end">
                          <div className="flex items-center rounded-xl border border-gray-200">
                            <button
                              aria-label={`Decrease ${item.productName} quantity`}
                              disabled={item.quantity <= 1}
                              onClick={() =>
                                updateQuantity(
                                  item.productId,
                                  item.quantity - 1,
                                )
                              }
                              className="flex h-9 w-9 items-center justify-center rounded-l-xl text-lg text-gray-600 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-30"
                            >
                              −
                            </button>

                            <span className="min-w-9 text-center text-sm font-semibold text-gray-900">
                              {item.quantity}
                            </span>

                            <button
                              aria-label={`Increase ${item.productName} quantity`}
                              disabled={item.quantity >= 100}
                              onClick={() =>
                                updateQuantity(
                                  item.productId,
                                  item.quantity + 1,
                                )
                              }
                              className="flex h-9 w-9 items-center justify-center rounded-r-xl text-lg text-gray-600 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-30"
                            >
                              +
                            </button>
                          </div>

                          <p className="min-w-24 text-right font-bold text-gray-900">
                            {formatPrice(item.lineTotal)}
                          </p>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </div>

              <Link
                to="/"
                className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 transition hover:text-indigo-800"
              >
                <span aria-hidden="true">←</span>
                Continue Shopping
              </Link>
            </section>

            <aside className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6 lg:sticky lg:top-6">
              <h2 className="text-lg font-bold text-gray-900">Order Summary</h2>

              <div className="mt-6 space-y-4">
                <div className="flex justify-between gap-4 text-sm text-gray-500">
                  <span>Subtotal</span>
                  <span className="font-medium text-gray-800">
                    {formatPrice(cart.totalPrice)}
                  </span>
                </div>

                <div className="flex justify-between gap-4 text-sm text-gray-500">
                  <span>Shipping</span>
                  <span className="font-medium text-emerald-600">
                    Calculated at checkout
                  </span>
                </div>

                <div className="border-t border-gray-100 pt-4">
                  <div className="flex items-center justify-between gap-4">
                    <span className="font-semibold text-gray-900">Total</span>
                    <span className="text-2xl font-bold tracking-tight text-gray-900">
                      {formatPrice(cart.totalPrice)}
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-gray-400">
                    Final amount is subject to server-side validation.
                  </p>
                </div>
              </div>

              {orderError && (
                <div
                  role="alert"
                  className="mt-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                >
                  {orderError}
                </div>
              )}

              <button
                onClick={handleOrder}
                disabled={ordering || items.length === 0}
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3.5 font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-gray-300 disabled:shadow-none"
              >
                {ordering ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                    Placing Order...
                  </>
                ) : (
                  <>
                    <span className="cursor-pointer"> Complete Order </span>

                    <span aria-hidden="true">→</span>
                  </>
                )}
              </button>

              <div className="mt-4 flex items-center justify-center gap-2 text-xs text-gray-400">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  className="h-4 w-4"
                  aria-hidden="true"
                >
                  <rect x="5" y="10" width="14" height="11" rx="2" />
                  <path d="M8 10V7a4 4 0 0 1 8 0v3" />
                </svg>
                Your order is processed securely
              </div>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}

export default Cart;
