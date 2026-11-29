import type { Product } from '../../../lib/marketplace-data';
import { ProductGrid } from '../components/marketplace-components';

type HomeProductSectionProps = {
  eyebrow: string;
  title: string;
  items: Product[];
  liked: number[];
  saved: number[];
  onLike: (id: number) => void;
  onSave: (id: number) => void;
  onAdd: (id: number) => void;
  onOpen: (product: Product) => void;
  onSeeAll: () => void;
};

export function HomeProductSection({
  eyebrow,
  title,
  items,
  liked,
  saved,
  onLike,
  onSave,
  onAdd,
  onOpen,
  onSeeAll,
}: HomeProductSectionProps) {
  return (
    <section className="section home-product-section">
      <div className="section-head">
        <div>
          <p className="eyebrow">{eyebrow}</p>
          <h2>{title}</h2>
        </div>
        <button
          type="button"
          className="home-section-link"
          onClick={onSeeAll}
        >
          See all <span aria-hidden="true">→</span>
        </button>
      </div>
      <ProductGrid
        items={items}
        liked={liked}
        saved={saved}
        onLike={onLike}
        onSave={onSave}
        onAdd={onAdd}
        onOpen={onOpen}
      />
    </section>
  );
}
