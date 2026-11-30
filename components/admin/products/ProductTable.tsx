import type { AdminProduct } from "@/types/admin-product";

interface ProductTableProps {
  products: AdminProduct[];
}

export default function ProductTable({
  products,
}: ProductTableProps) {
  return (
    <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white">

      <table className="w-full text-left text-sm">

        <thead className="bg-gray-50 text-gray-600">
          <tr>
            <th className="p-4">ID</th>
            <th className="p-4">Product</th>
            <th className="p-4">Category</th>
            <th className="p-4">Price</th>
            <th className="p-4">Stock</th>
            <th className="p-4">Status</th>
            <th className="p-4">Actions</th>
          </tr>
        </thead>

        <tbody className="text-gray-700">

          {products.map((product) => (
            <tr
              key={product.id}
              className="border-t border-gray-200 hover:bg-gray-50"
            >
              <td className="p-4">
                {product.id}
              </td>

              <td className="p-4 font-medium">
                {product.name}
              </td>

              <td className="p-4">
                {product.category}
              </td>

              <td className="p-4">
                ৳{product.price.toFixed(2)}
              </td>

              <td className="p-4">
                {product.stock}
              </td>

              <td className="p-4">
                <span
                  className={`rounded-full px-3 py-1 text-xs font-medium ${
                    product.isActive
                      ? "bg-green-100 text-green-700"
                      : "bg-gray-100 text-gray-600"
                  }`}
                >
                  {product.isActive
                    ? "Active"
                    : "Inactive"}
                </span>
              </td>

              <td className="p-4">
                <div className="flex gap-3">

                  <button
                    type="button"
                    disabled
                    className="text-blue-600 disabled:opacity-50"
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    disabled
                    className="text-red-600 disabled:opacity-50"
                  >
                    Delete
                  </button>

                </div>
              </td>

            </tr>
          ))}

          {products.length === 0 && (
            <tr>
              <td
                colSpan={7}
                className="p-8 text-center text-gray-500"
              >
                No products found.
              </td>
            </tr>
          )}

        </tbody>

      </table>

    </div>
  );
}