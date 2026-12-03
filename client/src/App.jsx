import { useEffect, useState } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import { Link, Route, Routes, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import {
  ArrowRight,
  BusFront,
  CalendarDays,
  CircleUserRound,
  Compass,
  Headphones,
  Hotel,
  Menu,
  Plane,
  Search,
  ShieldCheck,
  Sparkles,
  TrainFront,
  Users,
  X,
} from 'lucide-react'
import { api } from './services/api'
import { translations } from './i18n'
import './App.css'

const currentYear = new Date().getFullYear()
const today = new Date().toISOString().split('T')[0]
const getInitialLanguage = () => localStorage.getItem('nathkrupa_language') || 'en'
const whatsappNumber = (import.meta.env.VITE_WHATSAPP_NUMBER || '').replace(/\D/g, '')

const navItems = [
  { label: 'Home', to: '/', key: 'home' },
  { label: 'Tour Packages', to: '/packages', key: 'packages' },
  { label: 'Domestic Tours', to: '/packages?category=domestic', key: 'domestic' },
  { label: 'International Tours', to: '/packages?category=international', key: 'international' },
  { label: 'Destinations', to: '/destinations', key: 'destinations' },
  { label: 'Bus & Transport', to: '/transport', key: 'transport' },
  { label: 'About', to: '/about', key: 'about' },
  { label: 'Contact', to: '/contact', key: 'contact' },
]

const serviceTypes = [
  { label: 'Bus', value: 'bus', icon: BusFront, note: 'Intercity & interstate' },
  { label: 'Flight', value: 'flight', icon: Plane, note: 'Domestic & international' },
  { label: 'Train', value: 'train', icon: TrainFront, note: 'Rail journeys' },
  { label: 'Hotel', value: 'hotel', icon: Hotel, note: 'Comfortable stays' },
]

function Brand() {
  return (
    <Link className="brand" to="/" aria-label="Nathkrupa Travels home">
      <img src="/logo.svg" alt="Nathkrupa Travels" />
    </Link>
  )
}

function Header() {
  const [open, setOpen] = useState(false)
  const [language, setLanguage] = useState(getInitialLanguage)
  const t = translations[language] || translations.en

  function changeLanguage(event) {
    const value = event.target.value
    setLanguage(value)
    localStorage.setItem('nathkrupa_language', value)
  }

  return (
    <header className="site-header">
      <div className="nav-shell">
        <Brand />
        <nav className={open ? 'main-nav open' : 'main-nav'} aria-label="Main navigation">
          {navItems.map((item) => (
            <Link key={item.label} to={item.to} onClick={() => setOpen(false)}>
              {item.key ? t[item.key] : item.label}
            </Link>
          ))}
          <Link className="mobile-login" to="/account/login" onClick={() => setOpen(false)}>
            <CircleUserRound size={16} /> {t.login}
          </Link>
        </nav>
        <div className="nav-actions">
          <label className="language-switcher" aria-label="Language">
            <select value={language} onChange={changeLanguage}>
              <option value="en">EN</option><option value="hi">हि</option><option value="mr">मरा</option>
            </select>
          </label>
          <Link className="login-link" to="/account/login">{t.login}</Link>
          <Link className="book-button" to="/booking">{t.book}</Link>
          <button className="menu-button" type="button" aria-label={open ? 'Close navigation' : 'Open navigation'} aria-expanded={open} onClick={() => setOpen((value) => !value)}>
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  )
}

function WhatsAppLink({ className = 'whatsapp-action', children = 'WhatsApp Enquiry' }) {
  const href = whatsappNumber ? `https://wa.me/${whatsappNumber}` : '/contact'
  if (whatsappNumber) return <a className={className} href={href} target="_blank" rel="noreferrer">{children}</a>
  return <Link className={className} to={href}>{children}</Link>
}

function SearchWidget() {
  const navigate = useNavigate()
  const [destination, setDestination] = useState('')
  const [date, setDate] = useState('')
  const [travellers, setTravellers] = useState('2')

  function submit(event) {
    event.preventDefault()
    const params = new URLSearchParams()
    if (destination.trim()) params.set('search', destination.trim())
    if (date) params.set('date', date)
    params.set('travellers', travellers)
    navigate(`/packages?${params.toString()}`)
  }

  return (
    <form className="search-widget" onSubmit={submit}>
      <label><span>Destination</span><input name="destination" value={destination} onChange={(event) => setDestination(event.target.value)} placeholder="Where would you like to go?" /></label>
      <label><span>Travel date</span><input name="date" type="date" value={date} min={today} onChange={(event) => setDate(event.target.value)} /></label>
      <label><span>Travellers</span><select name="travellers" value={travellers} onChange={(event) => setTravellers(event.target.value)}><option value="1">1 Traveller</option><option value="2">2 Travellers</option><option value="4">4 Travellers</option><option value="6">6+ Travellers</option></select></label>
      <button type="submit"><Search size={18} /> Search</button>
    </form>
  )
}

function PackageCard({ item }) {
  const destinationName = typeof item.destination === 'object' ? item.destination?.name : item.destination
  return (
    <Link className="package-card" to={`/packages/${item.slug}`}>
      <div className="package-image">
        <img src={item.coverImage || '/hero.png'} alt={item.title} loading="lazy" />
        {item.featured && <span className="featured-label">Featured</span>}
      </div>
      <div className="package-body">
        <span className="duration"><CalendarDays size={15} /> {item.durationDays} days / {item.durationNights} nights</span>
        <h3>{item.title}</h3>
        <p>{destinationName || 'Multiple destinations'}</p>
        <div className="package-price"><span>{(item.discountedPrice || item.startingPrice) > 0 ? 'Starting from' : 'Verified fare'}</span><strong>{(item.discountedPrice || item.startingPrice) > 0 ? `₹${(item.discountedPrice || item.startingPrice).toLocaleString('en-IN')}` : 'Enquiry only'}</strong></div>
      </div>
    </Link>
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

  useEffect(() => {
    document.title = 'Nathkrupa Travels | Premium Holidays & Transport'
  }, [])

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
            <WhatsAppLink />
          </div>
        </div>
        <SearchWidget />
      </section>

      <section className="section service-section">
        <div className="section-heading"><div><span className="eyebrow">Plan with ease</span><h2>Book every part of your journey</h2></div></div>
        <div className="service-grid">
          {serviceTypes.map(({ label, value, icon: Icon, note }) => (
            <Link className="service-card" key={value} to={`/transport?service=${value}`}><Icon /><div><h3>{label}</h3><p>{note}</p></div><ArrowRight /></Link>
          ))}
        </div>
      </section>

      <section className="section popular-section">
        <div className="section-heading"><div><span className="eyebrow">Explore the world</span><h2>Popular destinations</h2></div><Link to="/destinations">View all destinations <ArrowRight size={16} /></Link></div>
        <div className="destination-grid">
          {[
            ['Kerala', 'Backwaters & beaches', 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=900&q=85'],
            ['Kashmir', 'Valleys & mountain retreats', 'https://images.unsplash.com/photo-1598091383021-15ddea10925d?auto=format&fit=crop&w=900&q=85'],
            ['Dubai', 'Luxury city escapes', 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=900&q=85'],
            ['Europe', 'Iconic grand tours', 'https://images.unsplash.com/photo-1499856871958-5b9627545d1a?auto=format&fit=crop&w=900&q=85'],
          ].map(([name, caption, image]) => (
            <Link className="destination-card" to={`/packages?destination=${encodeURIComponent(name)}`} key={name}>
              <img src={image} alt={`${name} destination`} loading="lazy" /><div className="destination-shade" /><div><h3>{name}</h3><p>{caption}</p></div>
            </Link>
          ))}
        </div>
      </section>

      <section className="section package-section">
        <div className="section-heading"><div><span className="eyebrow">Curated for you</span><h2>Featured journeys</h2></div></div>
        {packagesQuery.isLoading && <div className="loading-grid"><div /><div /><div /></div>}
        {packagesQuery.isError && <div className="empty-state">Package inventory is currently unavailable. Please try again shortly.</div>}
        {!packagesQuery.isLoading && !packagesQuery.isError && packagesQuery.data?.length === 0 && <div className="empty-state">New journeys are being prepared. Check back soon.</div>}
        {packagesQuery.data?.length > 0 && <div className="package-grid">{packagesQuery.data.map((item) => <PackageCard item={item} key={item._id} />)}</div>}
      </section>

      <section className="section social-proof-section">
        <div className="section-heading"><div><span className="eyebrow">Traveller stories</span><h2>Customer testimonials</h2></div></div>
        <div className="testimonial-grid">
          <article><p>Traveller review content is shown only after approval and verification.</p><strong>Verified review required</strong></article>
          <article><p>Customer experiences can be added by the administrator from genuine feedback.</p><strong>Verified review required</strong></article>
        </div>
        <p className="review-disclaimer">Testimonials are placeholders for approved customer feedback. Replace with verified reviews before publication.</p>
      </section>

      <section className="section faq-section">
        <div className="section-heading"><div><span className="eyebrow">Helpful answers</span><h2>Frequently asked questions</h2></div></div>
        <div className="faq-grid">
          {[
            ['How do I confirm a tour?', 'Submit an enquiry with your preferred package and dates. Our team will confirm availability, inclusions and final pricing.'],
            ['Can packages be customised?', 'Yes. Tell us your traveller count, pickup location, budget and preferred activities during the enquiry.'],
            ['Are online payments available?', 'Online payment is enabled only when a payment gateway is configured and verified by the travel team.'],
          ].map(([question, answer]) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}
        </div>
      </section>

      <section className="trust-section">
        <div className="trust-copy"><span className="eyebrow">Why Nathkrupa</span><h2>Every detail, handled with care.</h2><p>From the first conversation to the final journey home, our experienced team keeps travel smooth and personal.</p></div>
        <div className="trust-grid">
          {[
            [Compass, 'Expert planning', 'Itineraries shaped around your pace and interests.'],
            [ShieldCheck, 'Reliable support', 'Clear communication and dependable assistance.'],
            [Users, 'Small or large groups', 'Carefully coordinated travel for every party size.'],
            [Headphones, 'Personal assistance', 'Friendly help before, during and after your trip.'],
          ].map(([Icon, title, copy]) => <article key={title}><Icon aria-hidden="true" /><h3>{title}</h3><p>{copy}</p></article>)}
        </div>
      </section>
    </main>
  )
}

function PageHeader({ eyebrow, title, copy }) {
  useEffect(() => {
    document.title = `${title} | Nathkrupa Travels`
  }, [title])
  return (
    <section className="page-header">
      <div><span className="eyebrow">{eyebrow}</span><h1>{title}</h1>{copy && <p>{copy}</p>}</div>
    </section>
  )
}

function PackagesPage() {
  const [params, setParams] = useSearchParams()
  const search = params.get('search') || ''
  const destination = params.get('destination') || ''
  const category = params.get('category') || ''
  const sort = params.get('sort') || ''
  const [searchDraft, setSearchDraft] = useState(search)
  const query = useQuery({
    queryKey: ['packages', search, destination, category, sort],
    queryFn: async () => {
      const { data } = await api.get('/packages', { params: { search: search || undefined, destination: destination || undefined, category: category || undefined, sort: sort || undefined, limit: 50 } })
      return data?.data || []
    },
  })

  function updateFilter(key, value) {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next)
  }

  function submit(event) {
    event.preventDefault()
    updateFilter('search', searchDraft.trim())
  }

  return (
    <main>
      <PageHeader eyebrow="Holiday collection" title="Tour Packages" copy="Find a thoughtfully planned journey for every travel style and budget." />
      <section className="catalog-section">
        <form className="catalog-filter" onSubmit={submit}>
          <label><span>Search</span><input value={searchDraft} onChange={(event) => setSearchDraft(event.target.value)} placeholder="Package or destination" /></label>
          <label><span>Destination</span><input value={destination} onChange={(event) => updateFilter('destination', event.target.value)} placeholder="All destinations" /></label>
          <label><span>Category</span><select value={category} onChange={(event) => updateFilter('category', event.target.value)}><option value="">All categories</option><option value="domestic">Domestic</option><option value="international">International</option><option value="group">Group tour</option><option value="honeymoon">Honeymoon</option></select></label>
          <label><span>Sort by</span><select value={sort} onChange={(event) => updateFilter('sort', event.target.value)}><option value="">Latest</option><option value="price_asc">Price: low to high</option></select></label>
          <button type="submit"><Search size={17} /> Search</button>
        </form>
        {query.isLoading && <div className="loading-grid"><div /><div /><div /></div>}
        {query.isError && <div className="empty-state">We could not load packages. Please try again.</div>}
        {!query.isLoading && !query.isError && query.data.length === 0 && <div className="empty-state">No packages match your search. Try another destination or category.</div>}
        {query.data?.length > 0 && <div className="package-grid">{query.data.map((item) => <PackageCard item={item} key={item._id} />)}</div>}
      </section>
    </main>
  )
}

function PackageDetail() {
  const { slug } = useParams()
  const query = useQuery({
    queryKey: ['package', slug],
    queryFn: async () => (await api.get(`/packages/${slug}`)).data.data,
  })
  useEffect(() => {
    if (query.data?.seoTitle) document.title = query.data.seoTitle
  }, [query.data])

  if (query.isLoading) return <main className="placeholder-page"><div className="loading-grid"><div /><div /><div /></div></main>
  if (query.isError) return <main className="placeholder-page"><span className="eyebrow">Package unavailable</span><h1>Package not found</h1><Link className="primary-action" to="/packages">View all packages</Link></main>
  const item = query.data
  const destinationName = typeof item.destination === 'object' ? item.destination?.name : item.destination
  return (
    <main>
      <section className="detail-hero" style={{ backgroundImage: `linear-gradient(90deg, rgba(5,25,44,.82), rgba(5,25,44,.28)), url("${item.coverImage || '/hero.png'}")` }}>
        <div><span className="eyebrow">{destinationName}</span><h1>{item.title}</h1><p><CalendarDays size={17} /> {item.durationDays} days / {item.durationNights} nights</p></div>
      </section>
      <section className="detail-layout">
        <article>
          <h2>About this journey</h2><p className="detail-description">{item.fullDescription || item.shortDescription}</p>
          <div className="detail-columns">
            <div><h3>Inclusions</h3>{item.inclusions?.length ? <ul>{item.inclusions.map((text) => <li key={text}>{text}</li>)}</ul> : <p>Contact us for inclusions.</p>}</div>
            <div><h3>Exclusions</h3>{item.exclusions?.length ? <ul>{item.exclusions.map((text) => <li key={text}>{text}</li>)}</ul> : <p>Contact us for exclusions.</p>}</div>
          </div>
          {item.itinerary?.length > 0 && <div><h2>Itinerary</h2><div className="itinerary-list">{item.itinerary.map((day) => <article key={day.day}><strong>Day {day.day}</strong><div><h3>{day.title}</h3><p>{day.description}</p></div></article>)}</div></div>}
        </article>
        <aside className="booking-card">
          <span>{(item.discountedPrice || item.startingPrice) > 0 ? 'Starting from' : 'Verified fare'}</span>
          <strong>{(item.discountedPrice || item.startingPrice) > 0 ? `₹${(item.discountedPrice || item.startingPrice).toLocaleString('en-IN')}` : 'Enquiry only'}</strong>
          {(item.discountedPrice || item.startingPrice) > 0 && <p>per person</p>}
          <Link className="primary-action" to={`/booking?package=${item.slug}`}>Request to Book</Link>
          <WhatsAppLink className="outline-action" />
        </aside>
      </section>
    </main>
  )
}

function DestinationsPage() {
  const destinations = [
    ['Kerala', 'Backwaters, beaches and hill stations', 'domestic'],
    ['Kashmir', 'Alpine valleys and scenic retreats', 'domestic'],
    ['Rajasthan', 'Palaces, forts and desert culture', 'domestic'],
    ['Dubai', 'Modern landmarks and desert adventures', 'international'],
    ['Europe', 'Classic city, countryside and river journeys', 'international'],
    ['Thailand', 'Beaches, nightlife and island escapes', 'international'],
  ]
  return (
    <main><PageHeader eyebrow="Choose a place" title="Destinations" copy="Explore popular domestic and international escapes." />
      <section className="simple-grid-section">{destinations.map(([name, copy, category]) => <Link className="text-card" to={`/packages?destination=${encodeURIComponent(name)}&category=${category}`} key={name}><Compass /><div><h2>{name}</h2><p>{copy}</p></div><ArrowRight /></Link>)}</section>
    </main>
  )
}

function EnquiryForm({ serviceType = 'custom', title = 'Send an enquiry', compact = false }) {
  const [form, setForm] = useState({ name: '', email: '', phone: '', message: '' })
  const mutation = useMutation({
    mutationFn: () => api.post('/enquiries', { ...form, serviceType, details: {} }),
    onSuccess: () => {
      toast.success('Thank you. Our travel team will contact you shortly.')
      setForm({ name: '', email: '', phone: '', message: '' })
    },
    onError: (error) => toast.error(error.response?.data?.message || 'Could not send your enquiry. Please try again.')
  })

  return (
    <form className={compact ? 'enquiry-form compact' : 'enquiry-form'} onSubmit={(event) => { event.preventDefault(); mutation.mutate() }}>
      {!compact && <h2>{title}</h2>}
      <div className="form-row">
        <label><span>Full name</span><input required minLength={2} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Your name" /></label>
        <label><span>Phone number</span><input required pattern="[0-9+() -]{8,20}" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} placeholder="Enter your phone number" /></label>
      </div>
      <label><span>Email address</span><input required type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} placeholder="you@example.com" /></label>
      <label><span>How can we help?</span><textarea required minLength={10} rows={4} value={form.message} onChange={(event) => setForm({ ...form, message: event.target.value })} placeholder="Share route, dates, travellers or travel preferences" /></label>
      <button className="primary-action" type="submit" disabled={mutation.isPending}>{mutation.isPending ? 'Sending...' : 'Send enquiry'}</button>
    </form>
  )
}

function TransportPage() {
  const [params] = useSearchParams()
  const selected = params.get('service') || 'bus'
  const vehiclesQuery = useQuery({
    queryKey: ['vehicles'],
    queryFn: async () => (await api.get('/vehicles')).data.data,
  })
  const providers = [
    { name: 'redBus', url: 'https://www.redbus.in/', description: 'Search and book intercity and interstate bus seats.' },
    { name: 'AbhiBus', url: 'https://www.abhibus.com/', description: 'Compare routes, operators and bus timings.' },
    { name: 'MakeMyTrip', url: 'https://www.makemytrip.com/bus-tickets/', description: 'Explore bus options and travel offers.' },
  ]
  return (
    <main>
      <PageHeader eyebrow="Transport services" title="Bus, Flight, Train & Hotel" copy="Compare trusted travel providers, or ask our team to arrange the journey." />
      <section className="transport-section">
        {vehiclesQuery.data?.length > 0 && (
          <div className="vehicle-section">
            <div className="section-heading"><div><span className="eyebrow">Vehicle rental</span><h2>Available vehicles</h2></div></div>
            <div className="provider-grid">
              {vehiclesQuery.data.map((vehicle) => (
                <article className="provider-card" key={vehicle._id}>
                  <div className="provider-mark"><BusFront /></div>
                  <h2>{vehicle.name}</h2>
                  <p>{vehicle.seatingCapacity} seats · {vehicle.airConditioned ? 'AC' : 'Non-AC'} · {vehicle.luggageCapacity || 'Luggage details on enquiry'}</p>
                  {vehicle.startingFare > 0 ? <strong>Starting from ₹{vehicle.startingFare.toLocaleString('en-IN')} {vehicle.fareUnit}</strong> : <strong>Fare available on enquiry</strong>}
                  <Link className="outline-action" to={`/booking?vehicle=${encodeURIComponent(vehicle.name)}`}>Enquire about this vehicle</Link>
                </article>
              ))}
            </div>
          </div>
        )}
        <div className="provider-grid">
          {providers.map((provider) => (
            <article className="provider-card" key={provider.name}>
              <div className="provider-mark"><BusFront /></div><h2>{provider.name}</h2><p>{provider.description}</p>
              <a href={provider.url} target="_blank" rel="noreferrer" className="outline-action">Visit official website <ArrowRight size={16} /></a>
            </article>
          ))}
        </div>
        <aside className="transport-enquiry"><EnquiryForm serviceType={selected} title="Arrange transport for me" /></aside>
      </section>
    </main>
  )
}

function ContactPage() {
  const address = import.meta.env.VITE_BUSINESS_ADDRESS
  const phone = import.meta.env.VITE_BUSINESS_PHONE
  const email = import.meta.env.VITE_BUSINESS_EMAIL
  return (
    <main>
      <PageHeader eyebrow="Get in touch" title="Contact Us" copy="Tell us where you want to go. We will help plan the next step." />
      <section className="contact-section">
        <aside className="contact-details">
          <h2>Travel support</h2>
          {phone && <p><strong>Phone</strong><a href={`tel:${phone.replace(/\s/g, '')}`}>{phone}</a></p>}
          {email && <p><strong>Email</strong><a href={`mailto:${email}`}>{email}</a></p>}
          {address && <p><strong>Address</strong>{address}</p>}
          {!phone && !email && !address && <p>Use the enquiry form and our team will respond with the available contact options.</p>}
        </aside>
        <EnquiryForm />
      </section>
    </main>
  )
}

function AboutPage() {
  return (
    <main>
      <PageHeader eyebrow="Our story" title="About Nathkrupa Travels" copy="Friendly guidance, thoughtful planning and dependable travel support." />
      <section className="content-section">
        <article><h2>Designed around your journey</h2><p>Nathkrupa Travels helps travellers discover domestic and international holidays, group departures and complete transport arrangements. Every itinerary is built around clear communication and practical planning.</p></article>
        <div className="content-stats"><div><strong>Personal</strong><span>Trip planning</span></div><div><strong>Flexible</strong><span>Travel options</span></div><div><strong>Reliable</strong><span>On-trip support</span></div></div>
      </section>
    </main>
  )
}

function BookingPage() {
  const [params] = useSearchParams()
  const packageSlug = params.get('package')
  const [form, setForm] = useState({ fullName: '', phone: '', email: '', travellers: '2', travelDate: '', message: '' })
  const mutation = useMutation({
    mutationFn: () => api.post('/enquiries', {
      serviceType: 'custom',
      name: form.fullName,
      phone: form.phone,
      email: form.email,
      message: form.message,
      details: { packageSlug, travellers: Number(form.travellers), travelDate: form.travelDate },
    }),
    onSuccess: () => {
      toast.success('Booking request submitted. Our team will confirm availability.')
      setForm({ fullName: '', phone: '', email: '', travellers: '2', travelDate: '', message: '' })
    },
    onError: (error) => toast.error(error.response?.data?.message || 'Could not submit the booking request.')
  })

  return (
    <main>
      <PageHeader eyebrow="Start a booking" title="Request a Booking" copy="Share your preferred package and travel details. No payment is collected on this page." />
      <section className="contact-section">
        <aside className="contact-details"><h2>Before you confirm</h2><p>Availability, final pricing and inclusions are confirmed by our travel team.</p>{packageSlug && <p><strong>Selected package</strong>{packageSlug.replaceAll('-', ' ')}</p>}<p><strong>Need faster assistance?</strong><Link to="/contact">Contact our team</Link></p></aside>
        <form className="enquiry-form" onSubmit={(event) => { event.preventDefault(); mutation.mutate() }}>
          <div className="form-row">
            <label><span>Full name</span><input required minLength={2} value={form.fullName} onChange={(event) => setForm({ ...form, fullName: event.target.value })} /></label>
            <label><span>Phone number</span><input required pattern="[0-9+ -]{8,15}" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} /></label>
          </div>
          <div className="form-row">
            <label><span>Email address</span><input required type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} /></label>
            <label><span>Preferred date</span><input type="date" min={today} value={form.travelDate} onChange={(event) => setForm({ ...form, travelDate: event.target.value })} /></label>
          </div>
          <label><span>Travellers</span><select value={form.travellers} onChange={(event) => setForm({ ...form, travellers: event.target.value })}><option value="1">1 Traveller</option><option value="2">2 Travellers</option><option value="4">4 Travellers</option><option value="6">6+ Travellers</option></select></label>
          <label><span>Additional notes</span><textarea rows={4} value={form.message} onChange={(event) => setForm({ ...form, message: event.target.value })} placeholder="Rooms, accessibility needs or special requests" /></label>
          <button className="primary-action" type="submit" disabled={mutation.isPending}>{mutation.isPending ? 'Submitting...' : 'Submit booking request'}</button>
        </form>
      </section>
    </main>
  )
}

function LoginPage() {
  const [mode, setMode] = useState('login')
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' })
  const mutation = useMutation({
    mutationFn: () => api.post(`/auth/${mode}`, mode === 'login' ? { email: form.email, password: form.password } : form),
    onSuccess: (response) => {
      localStorage.setItem('nathkrupa_token', response.data.token)
      toast.success(mode === 'login' ? 'Login successful.' : 'Your account has been created.')
    },
    onError: (error) => toast.error(error.response?.data?.message || 'Authentication failed.')
  })
  return (
    <main>
      <PageHeader eyebrow="Customer account" title={mode === 'login' ? 'Customer Login' : 'Create an Account'} />
      <section className="auth-section">
        <form className="auth-card" onSubmit={(event) => { event.preventDefault(); mutation.mutate() }}>
          {mode === 'register' && <label><span>Full name</span><input required minLength={2} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></label>}
          <label><span>Email address</span><input required type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} /></label>
          {mode === 'register' && <label><span>Phone number</span><input pattern="[0-9+ -]{8,15}" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} /></label>}
          <label><span>Password</span><input required type="password" minLength={mode === 'register' ? 10 : 1} value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} /></label>
          <button className="primary-action" type="submit" disabled={mutation.isPending}>{mutation.isPending ? 'Please wait...' : mode === 'login' ? 'Login' : 'Create account'}</button>
          <button className="text-button" type="button" onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>{mode === 'login' ? 'New customer? Create an account' : 'Already registered? Login'}</button>
        </form>
      </section>
    </main>
  )
}

function ReviewsPage() {
  return (
    <main>
      <PageHeader eyebrow="Customer feedback" title="Customer Reviews" copy="Verified feedback integration will appear once approved review sources are configured." />
      <section className="content-section"><div className="empty-state">Customer reviews are being verified and updated.</div></section>
    </main>
  )
}

function AdminPage() {
  const [credentials, setCredentials] = useState({ email: '', password: '' })
  const [authenticated, setAuthenticated] = useState(Boolean(localStorage.getItem('nathkrupa_token')))
  const [loginError, setLoginError] = useState('')
  const dashboard = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: async () => (await api.get('/admin/dashboard')).data.data,
    enabled: authenticated,
    retry: false,
  })

  async function login(event) {
    event.preventDefault()
    setLoginError('')
    try {
      const response = await api.post('/auth/login', credentials)
      if (!['Super Admin', 'Admin', 'Staff'].includes(response.data.data.role)) {
        setLoginError('This account does not have administrator access.')
        return
      }
      localStorage.setItem('nathkrupa_token', response.data.token)
      setAuthenticated(true)
    } catch (error) {
      setLoginError(error.response?.data?.message || 'Admin login failed.')
    }
  }

  function logout() {
    localStorage.removeItem('nathkrupa_token')
    setAuthenticated(false)
  }

  if (!authenticated) {
    return (
      <main><PageHeader eyebrow="Restricted area" title="Admin Login" /><section className="auth-section"><form className="auth-card" onSubmit={login}><label><span>Admin email</span><input type="email" required value={credentials.email} onChange={(event) => setCredentials({ ...credentials, email: event.target.value })} /></label><label><span>Password</span><input type="password" required value={credentials.password} onChange={(event) => setCredentials({ ...credentials, password: event.target.value })} /></label>{loginError && <div className="empty-state">{loginError}</div>}<button className="primary-action" type="submit">Secure Login</button></form></section></main>
    )
  }

  if (dashboard.isLoading) return <main className="placeholder-page"><div className="empty-state">Loading administration data...</div></main>
  if (dashboard.isError) return <main className="placeholder-page"><div className="empty-state">Your administrator session is invalid or unavailable.</div><button className="primary-action" type="button" onClick={logout}>Logout</button></main>
  const totals = dashboard.data.totals
  return (
    <main>
      <PageHeader eyebrow="Nathkrupa administration" title="Admin Dashboard" />
      <section className="catalog-section">
        <div className="admin-topbar"><span>Operations overview</span><button type="button" onClick={logout}>Logout</button></div>
        <div className="admin-stats">
          {[
            ['Packages', totals.packages], ['Destinations', totals.destinations], ['Enquiries', totals.enquiries],
            ['Bookings', totals.bookings], ['Pending', totals.pendingBookings], ['Confirmed', totals.confirmedBookings],
            ['Customers', totals.customers], ['Vehicles', totals.vehicles],
          ].map(([label, value]) => <article key={label}><strong>{value}</strong><span>{label}</span></article>)}
        </div>
        <div className="admin-lists">
          <div><h2>Recent bookings</h2>{dashboard.data.recentBookings.length ? dashboard.data.recentBookings.map((booking) => <article className="admin-list-item" key={booking._id}><strong>{booking.bookingReference}</strong><span>{booking.status}</span><span>{booking.finalAmount ? `₹${booking.finalAmount}` : 'Enquiry'}</span></article>) : <p>No bookings yet.</p>}</div>
          <div><h2>Recent enquiries</h2>{dashboard.data.recentEnquiries.length ? dashboard.data.recentEnquiries.map((enquiry) => <article className="admin-list-item" key={enquiry._id}><strong>{enquiry.name}</strong><span>{enquiry.serviceType}</span><span>{enquiry.status}</span></article>) : <p>No enquiries yet.</p>}</div>
        </div>
      </section>
    </main>
  )
}

function Footer() {
  const phone = import.meta.env.VITE_BUSINESS_PHONE
  const email = import.meta.env.VITE_BUSINESS_EMAIL
  return (
    <footer className="site-footer">
      <div className="footer-grid">
        <div><img className="footer-logo" src="/logo.svg" alt="Nathkrupa Travels" /><p>Premium holidays, group departures and thoughtful travel experiences.</p></div>
        <div><h3>Explore</h3><Link to="/packages">Tour Packages</Link><Link to="/destinations">Destinations</Link><Link to="/transport">Bus & Transport</Link></div>
        <div><h3>Company</h3><Link to="/about">About Us</Link><Link to="/contact">Contact</Link><Link to="/reviews">Reviews</Link></div>
        <div><h3>Need help?</h3>{phone && <a href={`tel:${phone.replace(/\s/g, '')}`}>{phone}</a>}{email && <a href={`mailto:${email}`}>{email}</a>}<WhatsAppLink className="footer-whatsapp" /></div>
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
        <Route path="/packages" element={<PackagesPage />} />
        <Route path="/packages/:slug" element={<PackageDetail />} />
        <Route path="/destinations" element={<DestinationsPage />} />
        <Route path="/transport" element={<TransportPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/reviews" element={<ReviewsPage />} />
        <Route path="/booking" element={<BookingPage />} />
        <Route path="/account/login" element={<LoginPage />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route path="/admin/login" element={<AdminPage />} />
        <Route path="*" element={<main className="placeholder-page"><span className="eyebrow">404 error</span><h1>Page Not Found</h1><p>The page you requested does not exist or may have moved.</p><Link className="primary-action" to="/">Return home</Link></main>} />
      </Routes>
      <Footer />
      {whatsappNumber && <a className="floating-whatsapp" href={`https://wa.me/${whatsappNumber}`} target="_blank" rel="noreferrer" aria-label="Open WhatsApp enquiry">WhatsApp</a>}
    </>
  )
}
