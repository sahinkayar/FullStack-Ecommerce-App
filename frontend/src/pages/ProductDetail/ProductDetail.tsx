import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";
import { getProductImage, type Product } from "../../utils/productImage";

interface ProductDetailProps {
  product: Product;
}
function ProductDetail({ product }: ProductDetailProps) {
  const { token } = useAuth();
  const { cart, addToCart } = useCart();
  const navigate = useNavigate();
  const isSoldOut = product.stock <= 0;
  const isInCart = Boolean(
    cart?.cartItemDtos?.some((item) => item.productId === product.id),
  );
  const image = getProductImage(product.name, product.imageUrl);

  const handleAdd = async () => {
    if (!token) {
      navigate("/login");
      return;
    }
    try {
      await addToCart(product.id);
    } catch {
      alert("Could not add product to cart. Please try again.");
    }
  };
  return (
    <div className="group flex h-full flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl">
      <Link to={`/products/${product.id}`} className="block h-56 overflow-hidden bg-gray-100">
        <img
          src={image}
          alt={product.name}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          loading="lazy"
        />
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <Link
          to={`/products/${product.id}`}
          className="text-lg font-bold text-gray-900 transition hover:text-indigo-600"
        >
          {product.name}
        </Link>

        <p className="mt-2 line-clamp-2 min-h-12 text-sm leading-6 text-gray-500">
          {product.description}
        </p>

        <div className="mt-4 flex items-center justify-between gap-2">
          <span className="text-xl font-bold text-gray-900">
            {product.price.toLocaleString("tr-TR")} TL
          </span>

          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${
              product.stock > 0
                ? "bg-green-100 text-green-700"
                : "bg-red-100 text-red-700"
            }`}
          >
            {product.stock > 0 ? "In Stock" : "Out of Stock"}
          </span>
        </div>

        <button
          type="button"
          onClick={handleAdd}
          disabled={isSoldOut}
          className={`mt-5 flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg px-4 py-3 font-semibold text-white transition disabled:cursor-not-allowed disabled:bg-gray-300 ${
            isInCart
              ? "bg-green-600 hover:bg-green-700"
              : "bg-blue-600 hover:bg-blue-700"
          }`}
        >
          <span>🛒</span>
          <span>
            {isSoldOut
              ? "Sold Out"
              : isInCart
                ? "Item is in Cart"
                : "Add to Cart"}
          </span>
        </button>
      </div>
    </div>
  );
}

export default ProductDetail;
