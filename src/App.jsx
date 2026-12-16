import { useMemo, useState } from 'react'
import { products } from './products.js'
import { useCart } from './cart-context.jsx'

const money = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2,
})

function Icon({ name, size = 18 }) {
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.7,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true,
  }

  if (name === 'bag') {
    return (
      <svg {...common}>
        <path d="M5 8h14l1 12H4L5 8Z" />
        <path d="M9 9V6a3 3 0 0 1 6 0v3" />
      </svg>
    )
  }
  if (name === 'plus') return <svg {...common}><path d="M12 5v14M5 12h14" /></svg>
  if (name === 'minus') return <svg {...common}><path d="M5 12h14" /></svg>
  if (name === 'close') return <svg {...common}><path d="m18 6-12 12M6 6l12 12" /></svg>
  if (name === 'arrow') return <svg {...common}><path d="M5 12h14m-6-6 6 6-6 6" /></svg>
  if (name === 'sparkle') {
    return <svg {...common}><path d="m12 3 1.5 6 5.5 3-5.5 2-1.5 7-2-7-5-2 5-3 2-6Z" /></svg>
  }
  return <svg {...common}><circle cx="12" cy="12" r="9" /><path d="M12 8v4l2.5 1.5" /></svg>
}

function Header({ itemCount }) {
  return (
    <>
      <div className="announcement">
        <span>Thoughtful finds, made for everyday living</span>
        <span className="announcement-right">Complimentary delivery on orders over ₹2,500</span>
      </div>
      <header className="site-header">
        <a className="wordmark" href="#top" aria-label="Goodfolk home">goodfolk<span>.</span></a>
        <nav className="main-nav" aria-label="Main navigation">
          <a className="nav-active" href="#shop">Shop all</a>
          <a href="#shop">Home</a>
          <a href="#shop">Everyday carry</a>
          <a href="#story">Our story</a>
        </nav>
        <a className="header-cart" href="#your-bag" aria-label={`Your bag, ${itemCount} items`}>
          <Icon name="bag" size={20} />
          <span>Bag</span>
          <span className="cart-count">{itemCount}</span>
        </a>
      </header>
    </>
  )
}

function ProductCard({ product, onAdd, inCart }) {
  return (
    <article className="product-card">
      <div className={`product-image ${product.color}`}>
        <img src={product.image} alt={product.name} loading="lazy" />
        {product.badge && <span className="product-badge">{product.badge}</span>}
        <button
          className={`quick-add ${inCart ? 'is-added' : ''}`}
          onClick={() => onAdd(product.id)}
          aria-label={`${inCart ? 'Add another' : 'Add'} ${product.name} to bag`}
        >
          <Icon name="plus" size={17} />
          <span>{inCart ? 'Add another' : 'Add to bag'}</span>
        </button>
      </div>
      <div className="product-info">
        <div className="product-copy">
          <p className="product-category">{product.category}</p>
          <h3>{product.name}</h3>
          <p className="product-description">{product.description}</p>
        </div>
        <span className="product-price">{money.format(product.price)}</span>
      </div>
    </article>
  )
}

function CartLine({ product, quantity, dispatch }) {
  return (
    <li className="cart-line">
      <img className="cart-line-image" src={product.image} alt="" />
      <div className="cart-line-details">
        <div className="cart-line-heading">
          <div>
            <h3>{product.name}</h3>
            <p>{money.format(product.price)}</p>
          </div>
          <button
            className="remove-button"
            onClick={() => dispatch({ type: 'remove', id: product.id })}
            aria-label={`Remove ${product.name} from bag`}
          >
            <Icon name="close" size={17} />
          </button>
        </div>
        <div className="line-bottom">
          <div className="quantity-control" aria-label={`Quantity: ${quantity}`}>
            <button
              onClick={() => dispatch({ type: 'set-quantity', id: product.id, quantity: quantity - 1 })}
              disabled={quantity <= 1}
              aria-label={`Decrease ${product.name} quantity`}
            >
              <Icon name="minus" size={14} />
            </button>
            <span>{quantity}</span>
            <button
              onClick={() => dispatch({ type: 'set-quantity', id: product.id, quantity: quantity + 1 })}
              aria-label={`Increase ${product.name} quantity`}
            >
              <Icon name="plus" size={14} />
            </button>
          </div>
          <strong>{money.format(product.price * quantity)}</strong>
        </div>
      </div>
    </li>
  )
}

function OrderSummary({ state, dispatch, cartLines, totals }) {
  const [couponInput, setCouponInput] = useState('')

  function applyCoupon(event) {
    event.preventDefault()
    dispatch({ type: 'apply-coupon', code: couponInput })
  }

  return (
    <aside className="order-card" id="your-bag">
      <div className="order-heading">
        <div>
          <p className="eyebrow">YOUR EDIT</p>
          <h2>Your bag <span>({totals.itemCount})</span></h2>
        </div>
        <Icon name="bag" size={22} />
      </div>

      {cartLines.length > 0 ? (
        <ul className="cart-items">
          {cartLines.map(({ product, quantity }) => (
            <CartLine key={product.id} product={product} quantity={quantity} dispatch={dispatch} />
          ))}
        </ul>
      ) : (
        <div className="empty-cart">
          <div className="empty-icon"><Icon name="bag" size={24} /></div>
          <h3>Your bag is taking a breather</h3>
          <p>Find something lovely to bring home.</p>
          <a href="#shop">Explore the collection <Icon name="arrow" size={15} /></a>
        </div>
      )}

      <div className="coupon-block">
        <label htmlFor="coupon-code">Have a little code?</label>
        {state.coupon ? (
          <div className="applied-coupon">
            <span><span className="coupon-check">✓</span> {state.coupon.code} <small>({state.coupon.discount}% off)</small></span>
            <button onClick={() => dispatch({ type: 'remove-coupon' })}>Remove</button>
          </div>
        ) : (
          <>
            <form className="coupon-form" onSubmit={applyCoupon}>
              <input
                id="coupon-code"
                value={couponInput}
                onChange={(event) => setCouponInput(event.target.value)}
                placeholder="Enter code"
                autoComplete="off"
                aria-describedby={state.couponError ? 'coupon-feedback' : undefined}
              />
              <button type="submit" disabled={!couponInput.trim()}>Apply</button>
            </form>
            <p className="coupon-hint" id={state.couponError ? 'coupon-feedback' : undefined}>
              {state.couponError || <>Try <button onClick={() => { setCouponInput('SAVE10'); dispatch({ type: 'apply-coupon', code: 'SAVE10' }) }}>SAVE10</button> or <button onClick={() => { setCouponInput('SAVE20'); dispatch({ type: 'apply-coupon', code: 'SAVE20' }) }}>SAVE20</button></>}
            </p>
          </>
        )}
      </div>

      <div className="totals">
        <div><span>Subtotal</span><span>{money.format(totals.subtotal)}</span></div>
        {state.coupon && <div className="discount-row"><span>Discount · {state.coupon.code}</span><span>−{money.format(totals.discount)}</span></div>}
        <div><span>GST <small>(18%)</small></span><span>{money.format(totals.gst)}</span></div>
        <div className="grand-total"><strong>Total</strong><strong>{money.format(totals.grandTotal)}</strong></div>
      </div>
      <button className="checkout-button" disabled={!cartLines.length} onClick={() => window.alert('Thanks for shopping with Goodfolk! Checkout is coming soon.')}>
        Continue to checkout <Icon name="arrow" size={17} />
      </button>
      <p className="tax-note">GST shown above · Shipping calculated at checkout</p>
      <div className="secure-note"><Icon name="sparkle" size={15} /> A little joy, delivered with care</div>
    </aside>
  )
}

export default function App() {
  const { state, dispatch } = useCart()
  const cartLines = useMemo(
    () => state.items.map((item) => ({ ...item, product: products.find((product) => product.id === item.id) })).filter((line) => line.product),
    [state.items],
  )
  const totals = useMemo(() => {
    const subtotal = cartLines.reduce((sum, line) => sum + line.product.price * line.quantity, 0)
    const discount = state.coupon ? subtotal * (state.coupon.discount / 100) : 0
    const taxableAmount = subtotal - discount
    const gst = taxableAmount * 0.18
    return {
      subtotal,
      discount,
      gst,
      grandTotal: taxableAmount + gst,
      itemCount: cartLines.reduce((sum, line) => sum + line.quantity, 0),
    }
  }, [cartLines, state.coupon])

  return (
    <div id="top">
      <Header itemCount={totals.itemCount} />
      <main className="page-shell" id="shop">
        <section className="shop-section">
          <div className="intro">
            <p className="eyebrow"><span className="intro-dot" /> THE GOODFOLK COLLECTION</p>
            <div className="intro-title-row">
              <div>
                <h1>Good things,<br /><em>well chosen.</em></h1>
                <p className="intro-description">Considered pieces for the everyday. Made with care, chosen to be kept.</p>
              </div>
              <div className="round-stamp"><span>LESS, BUT<br />LOVELIER</span><Icon name="sparkle" size={15} /></div>
            </div>
            <div className="collection-bar">
              <span>Objects with a little more meaning</span>
              <span>{products.length} pieces <span className="bar-dash">—</span> good things, all around</span>
            </div>
          </div>
          <div className="product-grid">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                inCart={state.items.some((item) => item.id === product.id)}
                onAdd={(id) => dispatch({ type: 'add', id })}
              />
            ))}
          </div>
          <div className="craft-note" id="story">
            <div className="craft-icon"><Icon name="sparkle" size={19} /></div>
            <p><strong>Good by nature.</strong> Small-batch pieces, responsibly made and picked to live with you for a long, long time.</p>
            <a href="#shop" aria-label="Explore the collection"><Icon name="arrow" size={18} /></a>
          </div>
        </section>
        <OrderSummary state={state} dispatch={dispatch} cartLines={cartLines} totals={totals} />
      </main>
      <footer className="site-footer">
        <span>goodfolk<span>.</span></span>
        <span>Thoughtfully found. Happily kept.</span>
        <span>© 2026 Goodfolk Studio</span>
      </footer>
    </div>
  )
}
