import type { Product } from '../../../lib/marketplace-data';
import { money } from '../../../lib/marketplace-data';

export function SellerProductsPage({
  products,
  notify,
}: {
  products: Product[];
  notify: (message: string) => void;
}) {
  return (
    <section className="seller-products-card" aria-label="Store products">
      <div className="seller-products-table-wrap">
        <table className="seller-products-table">
          <thead>
            <tr>
              <th scope="col">Product</th>
              <th scope="col">Category</th>
              <th scope="col">Price</th>
              <th scope="col">Stock</th>
              <th scope="col">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product.id}>
                <td>
                  <div className="seller-product-name">
                    <img src={product.image} alt="" />
                    <strong>{product.title}</strong>
                  </div>
                </td>
                <td>{product.category}</td>
                <td>{money(product.price)}</td>
                <td>{product.stock}</td>
                <td>
                  <button
                    type="button"
                    className="seller-edit-button"
                    onClick={() =>
                      notify(`Editor opened for ${product.title}`)
                    }
                  >
                    <svg
                      width="17"
                      height="17"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="m4 16-.8 4.8L8 20l11-11-4-4L4 16Z" />
                      <path d="m13.5 6.5 4 4" />
                    </svg>
                    Edit
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
