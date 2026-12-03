import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link, Route, Routes } from 'react-router-dom'
import {
  ArrowRight,
  CalendarDays,
  ChevronDown,
  Compass,
  Headphones,
  Menu,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from 'lucide-react'
import { api } from './services/api'
import './App.css'

const currentYear = new Date().getFullYear()

const navItems = [
  { label: 'Home', to: '/' },
  { label: 'Packages', to: '/packages', dropdown: true },
  { label: 'Destinations', to: '/destinations', dropdown: true },
  { label: 'Group Tours', to: '/packages?category=group' },
  { label: 'About', to: '/about' },
  { label: 'Contact', to: '/contact' },
]

function Brand() {
  return (
    <Link className="brand" to="/" aria-label="Nathkrupa Travels home">
      <img src="/logo.svg" alt="" />
    </Link>
  )
}

function Header() {
  const [open, setOpen] = useState(false)

  return (
    <header className="site-header">
      <div className="nav-shell">
        <Brand />
        <nav className={open ? 'main-nav open' : 'main-nav'} aria-label="Main navigation">
          {navItems.map((item) => (
            <Link key={item.label} to={item.to} onClick={() => setOpen(false)}>
              {item.label}
              {item.dropdown && <ChevronDown size={14} aria-hidden="true" />}
            </Link>
          ))}
          <Link className="mobile-login" to="/account/login" onClick={() => setOpen(false)}>
            Customer Login
          </Link>
        </nav>
        <div className="nav-actions">
          <Link className="login-link" to="/account/login">Customer Login</Link>
          <Link className="book-button" to="/booking">Book Now</Link>
          <button
            className="menu-button"
            type="button"
            aria-label={open ? 'Close navigation' : 'Open navigation'}
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  )
}

function SearchWidget() {
  return (
    <form className="search-widget" onSubmit={(event) => event.preventDefault()}>
      <label>
        <span>Destination</span>
        <input name="destination" placeholder="Where would you like to go?" />
      </label>
      <label>
        <span>Travel date</span>
        <input name="date" type="date" />
      </label>
      <label>
        <span>Travellers</span>
        <select name="travellers" defaultValue="2">
          <option value="1">1 Traveller</option>
          <option value="2">2 Travellers</option>
          <option value="4">4 Travellers</option>
          <option value="6">6+ Travellers</option>
        </select>
      </label>
      <button type="submit"><Search size={18} /> Search</button>
    </form>
  )
}

function Home() {
  const packagesQuery = useQuery({
    queryKey: ['featured-packages'],
    queryFn: async () => {
      const { data } = await api.get('/packages', { params: { featured: true, limit: 6 } })
      return data?.data || []
    },
  })

  return (
    <main>
      <section className="hero">
        <div className="hero-overlay" />
        <div className="hero-content">
          <div className="hero-kicker"><Sparkles size={16} /> Journeys made memorable</div>
          <h1>Travel beyond<br /><em>the ordinary.</em></h1>
          <p>Thoughtfully designed holidays, local expertise and seamless journeys for every kind of traveller.</p>
          <div className="hero-actions">
            <Link className="primary-action" to="/packages">Explore Packages <ArrowRight size={18} /></Link>
            <a className="whatsapp-action" href="https://wa.me/" target="_blank" rel="noreferrer">
              WhatsApp Enquiry
            </a>
          </div>
        </div>
        <SearchWidget />
      </section>

      <section className="section popular-section">
        <div className="section-heading">
          <div>
            <span className="eyebrow">Explore the world</span>
            <h2>Popular destinations</h2>
          </div>
          <Link to="/destinations">View all destinations <ArrowRight size={16} /></Link>
        </div>
        <div className="destination-grid">
          {[
            ['Kerala', 'Backwaters & beaches', 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=900&q=85'],
            ['Kashmir', 'Valleys & mountain retreats', 'https://images.unsplash.com/photo-1598091383021-15ddea10925d?auto=format&fit=crop&w=900&q=85'],
            ['Dubai', 'Luxury city escapes', 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=900&q=85'],
            ['Europe', 'Iconic grand tours', 'https://images.unsplash.com/photo-1499856871958-5b9627545d1a?auto=format&fit=crop&w=900&q=85'],
          ].map(([name, caption, image]) => (
            <Link className="destination-card" to={`/packages?destination=${encodeURIComponent(name.toLowerCase())}`} key={name}>
              <img src={image} alt="" />
              <div className="destination-shade" />
              <div><h3>{name}</h3><p>{caption}</p></div>
            </Link>
          ))}
        </div>
      </section>

      <section className="section package-section">
        <div className="section-heading">
          <div>
            <span className="eyebrow">Curated for you</span>
            <h2>Featured journeys</h2>
          </div>
        </div>
        {packagesQuery.isLoading && <div className="loading-grid"><div /><div /><div /></div>}
        {packagesQuery.isError && (
          <div className="empty-state">Package inventory is currently unavailable. Please try again shortly.</div>
        )}
        {!packagesQuery.isLoading && !packagesQuery.isError && packagesQuery.data?.length === 0 && (
          <div className="empty-state">New journeys are being prepared. Check back soon.</div>
        )}
        {packagesQuery.data?.length > 0 && (
          <div className="package-grid">
            {packagesQuery.data.map((item) => (
              <Link className="package-card" to={`/packages/${item.slug}`} key={item._id}>
                <div className="package-image">
                  <img src={item.coverImage} alt={item.title} />
                  {item.featured && <span className="featured-label">Featured</span>}
                </div>
                <div className="package-body">
                  <span className="duration"><CalendarDays size={15} /> {item.durationDays} days</span>
                  <h3>{item.title}</h3>
                  <p>{item.destination?.name || item.destination}</p>
                  <div className="package-price"><span>Starting from</span><strong>₹{item.discountedPrice || item.startingPrice}</strong></div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section className="trust-section">
        <div className="trust-copy">
          <span className="eyebrow">Why Nathkrupa</span>
          <h2>Every detail, handled with care.</h2>
          <p>From the first conversation to the final flight home, our experienced team keeps your journey smooth and personal.</p>
        </div>
        <div className="trust-grid">
          {[
            [Compass, 'Expert planning', 'Itineraries shaped around your pace and interests.'],
            [ShieldCheck, 'Reliable support', 'Clear communication and dependable assistance.'],
            [Users, 'Small or large groups', 'Carefully coordinated travel for every party size.'],
            [Headphones, 'Personal assistance', 'Friendly help before, during and after your trip.'],
          ].map(([Icon, title, copy]) => (
            <article key={title}>
              <Icon aria-hidden="true" />
              <h3>{title}</h3>
              <p>{copy}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  )
}

function Placeholder({ title }) {
  return (
    <main className="placeholder-page">
      <span className="eyebrow">{title}</span>
      <h1>{title}</h1>
      <p>This section is being prepared for the next implementation stage.</p>
      <Link className="primary-action" to="/">Return home</Link>
    </main>
  )
}

function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-grid">
        <div>
          <img className="footer-logo" src="/logo.svg" alt="Nathkrupa Travels" />
          <p>Premium holidays, group departures and thoughtful travel experiences.</p>
        </div>
        <div><h3>Explore</h3><Link to="/packages">Tour Packages</Link><Link to="/destinations">Destinations</Link><Link to="/packages?category=group">Group Tours</Link></div>
        <div><h3>Company</h3><Link to="/about">About Us</Link><Link to="/contact">Contact</Link><Link to="/reviews">Reviews</Link></div>
        <div><h3>Need help?</h3><a href="tel:+919000000000">+91 90000 00000</a><a href="mailto:hello@nathkrupa.com">hello@nathkrupa.com</a></div>
      </div>
      <div className="footer-bottom"><span>© {currentYear} Nathkrupa Travels</span><span>Privacy · Terms · Cancellation</span></div>
    </footer>
  )
}

export default function App() {
  return (
    <>
      <Header />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/packages" element={<Placeholder title="Tour Packages" />} />
        <Route path="/packages/:slug" element={<Placeholder title="Tour Details" />} />
        <Route path="/destinations" element={<Placeholder title="Destinations" />} />
        <Route path="/about" element={<Placeholder title="About Nathkrupa Travels" />} />
        <Route path="/contact" element={<Placeholder title="Contact Us" />} />
        <Route path="/reviews" element={<Placeholder title="Customer Reviews" />} />
        <Route path="/booking" element={<Placeholder title="Booking" />} />
        <Route path="/account/login" element={<Placeholder title="Customer Login" />} />
        <Route path="*" element={<Placeholder title="Page Not Found" />} />
      </Routes>
      <Footer />
    </>
  )
}
