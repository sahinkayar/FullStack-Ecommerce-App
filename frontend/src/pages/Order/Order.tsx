import { useEffect, useState } from "react";
import api from "../../api";

interface OrderItem {
  productId: number;
  productName: string;
  quantity: number;
  price: number;
  lineTotal: number;
}

interface Order {
  id: number;
  createdAt: string;
  totalPrice: number;
  items: OrderItem[];
}

const currencyFormatter = new Intl.NumberFormat("tr-TR", {
  style: "currency",
  currency: "TRY",
  maximumFractionDigits: 2,
});

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
  year: "numeric",
});

function Orders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get<Order[]>("/Order")
      .then((res) => {
        setOrders(res.data);
      })
      .catch(() => {
        setError("Unable to load your orders. Please try again.");
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const totalSpent = orders.reduce(
    (total, order) => total + order.totalPrice,
    0,
  );

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10 sm:px-6 lg:py-14">
      <div className="mx-auto max-w-4xl">
        {/* Page Header */}
        <div className="mb-8">
          <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-indigo-600">
            Your account
          </p>

          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
                My Orders
              </h1>
              <p className="mt-2 text-sm text-gray-500 sm:text-base">
                View your purchases and order details.
              </p>
            </div>

            {!loading && !error && orders.length > 0 && (
              <div className="rounded-xl border border-gray-200 bg-white px-5 py-3 shadow-sm">
                <p className="text-xs font-medium text-gray-500">Total spent</p>
                <p className="mt-1 text-xl font-bold text-gray-900">
                  {currencyFormatter.format(totalSpent)}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="space-y-4">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="animate-pulse rounded-2xl border border-gray-200 bg-white p-6"
              >
                <div className="mb-5 h-5 w-32 rounded bg-gray-200" />
                <div className="mb-3 h-4 w-2/3 rounded bg-gray-100" />
                <div className="h-4 w-1/2 rounded bg-gray-100" />
              </div>
            ))}
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div
            role="alert"
            className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center"
          >
            <p className="font-semibold text-red-800">Something went wrong</p>
            <p className="mt-2 text-sm text-red-600">{error}</p>
            <button
              onClick={() => {
                setLoading(true);
                setError("");

                api
                  .get<Order[]>("/Order")
                  .then((res) => setOrders(res.data))
                  .catch(() =>
                    setError("Unable to load your orders. Please try again."),
                  )
                  .finally(() => setLoading(false));
              }}
              className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700"
            >
              Try again
            </button>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && orders.length === 0 && (
          <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-indigo-50 text-3xl">
              🛍️
            </div>

            <h2 className="mt-5 text-xl font-bold text-gray-900">
              No orders yet
            </h2>

            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-gray-500">
              Your orders will appear here once you make your first purchase.
            </p>
          </div>
        )}

        {/* Orders List */}
        {!loading && !error && orders.length > 0 && (
          <div className="space-y-5">
            {orders.map((order) => (
              <article
                key={order.id}
                className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition hover:border-indigo-200 hover:shadow-md"
              >
                {/* Order Header */}
                <div className="flex flex-col gap-4 border-b border-gray-100 bg-gray-50/70 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-100 text-indigo-700">
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        className="h-6 w-6"
                        aria-hidden="true"
                      >
                        <path
                          d="M6 7h12l1 13H5L6 7Z"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <path
                          d="M9 9V6a3 3 0 0 1 6 0v3"
                          strokeLinecap="round"
                        />
                      </svg>
                    </div>

                    <div>
                      <p className="font-bold text-gray-900">
                        Order #{order.id}
                      </p>
                      <p className="mt-1 text-sm text-gray-500">
                        {dateFormatter.format(new Date(order.createdAt))}
                      </p>
                    </div>
                  </div>

                  <div className="sm:text-right">
                    <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
                      Order total
                    </p>
                    <p className="mt-1 text-xl font-bold text-gray-900">
                      {currencyFormatter.format(order.totalPrice)}
                    </p>
                  </div>
                </div>

                {/* Order Items */}
                <div className="px-5 py-2 sm:px-6">
                  {order.items.map((item) => (
                    <div
                      key={item.productId}
                      className="flex items-center justify-between gap-4 border-b border-gray-100 py-4 last:border-b-0"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gray-100 text-gray-500">
                          <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.6"
                            className="h-6 w-6"
                            aria-hidden="true"
                          >
                            <rect x="4" y="4" width="16" height="16" rx="2" />
                            <path d="m4 15 5-5 4 4 3-3 4 4" />
                            <circle cx="9" cy="8" r="1.2" />
                          </svg>
                        </div>

                        <div className="min-w-0">
                          <p className="truncate font-semibold text-gray-800">
                            {item.productName}
                          </p>
                          <p className="mt-1 text-sm text-gray-500">
                            Qty: {item.quantity}
                          </p>
                        </div>
                      </div>

                      <p className="shrink-0 text-sm font-semibold text-gray-900">
                        {currencyFormatter.format(item.lineTotal)}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Order Footer */}
                <div className="flex items-center justify-between border-t border-gray-100 px-5 py-4 sm:px-6">
                  <span className="text-sm text-gray-500">
                    {order.items.length}{" "}
                    {order.items.length === 1 ? "item" : "items"}
                  </span>

                  <div className="flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-sm font-medium text-emerald-700">
                    <span className="h-2 w-2 rounded-full bg-emerald-500" />
                    Order placed
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

export default Orders;
