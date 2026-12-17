import { useEffect, useState } from "react";
import api from "../../api";
import ProductDetail from "../ProductDetail/ProductDetail";
import { useSearchParams } from "react-router-dom";
import type { Product } from "../../utils/productImage";
interface ProductsProps {
  selectedCategoryId: number | null;
}

function Products({ selectedCategoryId }: ProductsProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [searchParams] = useSearchParams();
  const searchTerm = searchParams.get("search") ?? "";
  const [loading, setLoading] = useState(true);
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), 3000);
    api
      .get<Product[]>("/products")
      .then((res) => setProducts(res.data))
      .finally(() => {
        clearTimeout(timer);
        setLoading(false);
        setSlow(false);
      });
  }, []);

  const filteredProducts = products.filter((p) => {
    const matchesCategory =
      selectedCategoryId === null || p.categoryId === selectedCategoryId;

    const matchesSearch = p.name
      .toLowerCase()
      .includes(searchTerm.trim().toLowerCase());

    return matchesCategory && matchesSearch;
  });
  return (
    <div className="min-h-screen w-full bg-gray-50  py-10">
      <div className="mx-auto mb-8 max-w-7xl ">
        <h1 className="text-3xl font-bold tracking-tight text-gray-900">
          Products
        </h1>

        <p className="mt-2 text-sm text-gray-500">
          Discover and find your favorite products.
        </p>
      </div>
      {loading && (
        <div className="mx-auto mb-6 max-w-7xl rounded-xl border border-blue-200 bg-blue-50 p-4 text-center text-blue-800">
          <p className="font-semibold">Loading products...</p>
          {slow && (
            <p className="mt-1 text-sm">
              The server is waking up (free hosting). This can take up to a
              minute on the first visit, please be patient.
            </p>
          )}
        </div>
      )}
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 cursor-pointer">
        {filteredProducts.map((p) => (
          <ProductDetail product={p} key={p.id} />
        ))}
      </div>

      {products.length === 0 && (
        <p className="py-12 text-center text-gray-500">No products found.</p>
      )}
    </div>
  );
}

export default Products;
