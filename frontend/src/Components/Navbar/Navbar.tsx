import { Link, NavLink, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { MdLogout } from "react-icons/md";
import { FaClipboardList, FaShoppingCart, FaUserShield } from "react-icons/fa";

function Navbar() {
  const { token, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const searchTerm = searchParams.get("search") ?? "";

  const handleSearch = (value: string) => {
    if (value.trim()) {
      setSearchParams({ search: value });
    } else {
      setSearchParams({});
    }
  };
  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `rounded-lg px-4 py-2 text-sm font-medium transition ${
      isActive
        ? "bg-white/20 text-white"
        : "text-white/90 hover:bg-white/10 hover:text-white"
    }`;
  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="sticky top-0 z-50 bg-blue-400 shadow-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3">
        <Link
          to="/"
          className="text-2xl font-extrabold tracking-wide text-white"
        >
          E<span className="text-blue-100">Commerce</span>
        </Link>
        <div className="mx-6 hidden max-w-xl flex-1 md:block">
          <div className="relative">
            <svg
              className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <circle cx="11" cy="11" r="7" />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="m16 16 4 4"
              />
            </svg>

            <input
              type="text"
              value={searchTerm}
              onChange={(e) => handleSearch(e.target.value)}
              onFocus={() => {
                if (window.location.pathname !== "/") {
                  navigate("/");
                }
              }}
              placeholder="Search products..."
              className="w-full rounded-xl border border-white/30 bg-white px-4 py-3 pl-12 text-sm text-gray-800 shadow-sm outline-none transition placeholder:text-gray-400 focus:border-white focus:ring-4 focus:ring-white/20"
            />

            {searchTerm && (
              <button
                type="button"
                onClick={() => handleSearch("")}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-lg text-gray-400 hover:text-gray-700 cursor-pointer transition"
              >
                ×
              </button>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          {!token ? (
            <>
              <NavLink to="/login" className={linkClass}>
                Login
              </NavLink>

              <Link
                to="/signup"
                className="rounded-lg bg-white px-4 py-2 text-sm font-semibold text-blue-500 shadow-sm transition hover:bg-red-50"
              >
                Sign Up
              </Link>
            </>
          ) : (
            <div className="flex items-center gap-2 ">
              {" "}
              {isAdmin && (
                <Link
                  to="/admin"
                  className="flex items-center gap-2 rounded-lg bg-amber-400/90 px-4 py-2 font-semibold text-gray-900 shadow-sm transition hover:bg-amber-300 active:scale-95"
                >
                  Admin <FaUserShield />
                </Link>
              )}
              <Link
                to="/cart"
                className="flex items-center gap-2 rounded-lg bg-white/10 px-5 py-2 font-semibold text-white transition hover:bg-white hover:text-blue-500 active:scale-95"
              >
                Cart <FaShoppingCart />
              </Link>
              <Link
                to="/orders"
                className="flex items-center gap-2 rounded-lg bg-white/10 px-5 py-2 font-semibold text-white transition hover:bg-white hover:text-green-500 active:scale-95"
              >
                Orders <FaClipboardList />
              </Link>
              <Link
                to="/login"
                onClick={handleLogout}
                className="flex items-center gap-2 rounded-lg bg-white/10 px-5 py-2 font-semibold text-white transition hover:bg-white hover:text-red-500 active:scale-95"
              >
                Logout <MdLogout />
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
