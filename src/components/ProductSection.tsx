import { buildProductEmailHref } from '../data/brand';
import { PRODUCTS } from '../data/products';

export default function ProductSection() {
  return (
    <section id="products" className="products-section story-section" aria-labelledby="products-title">
      <header className="products-header">
        <p className="eyebrow">Product collection · 04</p>
        <h2 id="products-title">Three capacities. One clear standard.</h2>
      </header>
      <div className="product-list">
        {PRODUCTS.map((product) => (
          <article className={`product-row product-row-${product.layoutSide}`} key={product.id}>
            <div className="product-index">{product.index}</div>
            <div className="product-copy">
              <p className="product-short">{product.shortLabel}</p>
              <h3>{product.capacity}</h3>
              <p>{product.description}</p>
              <p className="use-context">{product.useContext}</p>
              <div className="product-actions">
                <a
                  className="button button-primary"
                  href={`https://wa.me/919908846242?text=${encodeURIComponent(`Hello Mythri Pet Industries, I would like to enquire about ${product.name}.`)}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  {product.ctaLabel}
                </a>
                <a className="text-link" href={buildProductEmailHref(product.name)}>Email enquiry</a>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
