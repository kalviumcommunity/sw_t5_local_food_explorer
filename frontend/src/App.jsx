import { useEffect, useState } from 'react';
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  Clock3,
  Compass,
  IndianRupee,
  MapPin,
  Search,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react';

const previewDishes = [
  {
    id: 'preview-1',
    name: 'Hyderabadi Biryani',
    state: 'Telangana',
    category: 'Rice',
    description: 'Fragrant basmati rice, slow-cooked with warming spices and a little patience. Hyderabad in every spoonful.',
    estimatedPrice: 220,
    imageUrl: 'https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&w=1000&q=85',
  },
  {
    id: 'preview-2',
    name: 'Mysore Masala Dosa',
    state: 'Karnataka',
    category: 'Breakfast',
    description: 'A crisp-edged dosa with a warmly spiced potato filling and a bright red chutney tucked inside.',
    estimatedPrice: 90,
    imageUrl: 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=1000&q=85',
  },
  {
    id: 'preview-3',
    name: 'Amritsari Kulcha',
    state: 'Punjab',
    category: 'Bread',
    description: 'Golden tandoor-baked bread, stuffed with spiced potato and finished with a little butter.',
    estimatedPrice: 120,
    imageUrl: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=1000&q=85',
  },
  {
    id: 'preview-4',
    name: 'Bengali Fish Curry',
    state: 'West Bengal',
    category: 'Curry',
    description: 'A comforting Bengali fish curry with mustard, turmeric, and the unmistakable aroma of home.',
    estimatedPrice: 180,
    imageUrl: 'https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1000&q=85',
  },
  {
    id: 'preview-5',
    name: 'Gujarati Dhokla',
    state: 'Gujarat',
    category: 'Snack',
    description: 'Soft, savory gram-flour cakes with a delicate tempering of mustard seeds and curry leaves.',
    estimatedPrice: 60,
    imageUrl: 'https://images.unsplash.com/photo-1601050690117-94f5f6fa8bd7?auto=format&fit=crop&w=1000&q=85',
  },
  {
    id: 'preview-6',
    name: 'Appam & Vegetable Stew',
    state: 'Kerala',
    category: 'Breakfast',
    description: 'Lacy, tender appams made for scooping up a gently spiced coconut-milk vegetable stew.',
    estimatedPrice: 160,
    imageUrl: 'https://images.unsplash.com/photo-1567337710282-00832b415979?auto=format&fit=crop&w=1000&q=85',
  },
];

const priceBands = [
  { label: 'Any price', min: '', max: '' },
  { label: 'Under ₹100', min: '', max: '99.99' },
  { label: '₹100–200', min: '100', max: '200' },
  { label: 'Over ₹200', min: '200.01', max: '' },
];

const formatPrice = (price) => `₹${Number(price).toLocaleString('en-IN')}`;

function DishCard({ dish, index, onSelect }) {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <button className={`dish-card dish-card-${index + 1}`} onClick={() => onSelect(dish)}>
      <div className="dish-card__image-wrap">
        {dish.imageUrl && !imageFailed ? (
          <img
            className="dish-card__image"
            src={dish.imageUrl}
            alt={dish.name}
            loading="lazy"
            onError={() => setImageFailed(true)}
          />
        ) : (
          <div className="dish-card__image-placeholder" aria-label={`${dish.name} image unavailable`}>
            <span>{dish.name.split(' ').map((word) => word[0]).slice(0, 2).join('')}</span>
          </div>
        )}
        <span className="dish-card__category">{dish.category}</span>
        <span className="dish-card__arrow" aria-hidden="true"><ArrowUpRight size={17} /></span>
      </div>
      <div className="dish-card__body">
        <div className="dish-card__location"><MapPin size={13} strokeWidth={2} /> {dish.state}</div>
        <div className="dish-card__title-row">
          <h3>{dish.name}</h3>
          <span className="dish-card__price">{formatPrice(dish.estimatedPrice)}</span>
        </div>
        <p>{dish.description || `A much-loved ${dish.category.toLowerCase()} from ${dish.state}.`}</p>
      </div>
    </button>
  );
}

function DishDialog({ dish, onClose }) {
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    function closeOnEscape(event) {
      if (event.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [onClose]);

  return (
    <div className="dialog-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="dish-dialog" role="dialog" aria-modal="true" aria-labelledby="dialog-title">
        <button className="icon-button dish-dialog__close" onClick={onClose} aria-label="Close dish details">
          <X size={19} />
        </button>
        {dish.imageUrl && !imageFailed ? (
          <img className="dish-dialog__image" src={dish.imageUrl} alt={dish.name} onError={() => setImageFailed(true)} />
        ) : (
          <div className="dish-dialog__image dish-dialog__image--placeholder">{dish.name}</div>
        )}
        <div className="dish-dialog__content">
          <div className="dish-card__location"><MapPin size={14} /> {dish.state} <span className="location-divider">/</span> {dish.category}</div>
          <h2 id="dialog-title">{dish.name}</h2>
          <p>{dish.description || `A much-loved ${dish.category.toLowerCase()} from ${dish.state}.`}</p>
          <div className="dish-dialog__price"><span>Estimated street price</span><strong>{formatPrice(dish.estimatedPrice)}</strong></div>
        </div>
      </section>
    </div>
  );
}

export default function App() {
  const [dishes, setDishes] = useState([]);
  const [source, setSource] = useState('loading');
  const [selectedDish, setSelectedDish] = useState(null);
  const [stateFilter, setStateFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [priceBand, setPriceBand] = useState(priceBands[0]);
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams();
    if (stateFilter) params.set('state', stateFilter);
    if (categoryFilter) params.set('category', categoryFilter);
    if (priceBand.min) params.set('minPrice', priceBand.min);
    if (priceBand.max) params.set('maxPrice', priceBand.max);

    setSource((current) => current === 'preview' ? 'preview' : 'loading');
    fetch(`/api/dishes${params.size ? `?${params}` : ''}`, { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error('Dish service unavailable');
        const payload = await response.json();
        const rows = Array.isArray(payload) ? payload : payload.data;
        if (!Array.isArray(rows)) throw new Error('Unexpected dish response');

        setDishes(rows.map((dish) => ({
          ...dish,
          estimatedPrice: Number(dish.budget),
        })));

        setSource('live');
      })
      .catch((error) => {
        if (error.name === 'AbortError') return;
        setDishes(previewDishes);
        setSource('preview');
      });

    return () => controller.abort();
  }, [stateFilter, categoryFilter, priceBand]);

  useEffect(() => {
    const timer = window.setTimeout(() => setSearch(searchInput.trim().toLowerCase()), 160);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const visibleDishes = dishes.filter((dish) => {
    const matchesState = !stateFilter || dish.state?.toLowerCase() === stateFilter.toLowerCase();
    const matchesCategory = !categoryFilter || dish.category?.toLowerCase() === categoryFilter.toLowerCase();
    const matchesSearch = !search || `${dish.name} ${dish.state} ${dish.category}`.toLowerCase().includes(search);
    const matchesPrice =
      (!priceBand.min || Number(dish.estimatedPrice) >= Number(priceBand.min)) &&
      (!priceBand.max || Number(dish.estimatedPrice) <= Number(priceBand.max));

    return matchesState && matchesCategory && matchesSearch && matchesPrice;
  });

  const stateOptions = [...new Set([...previewDishes, ...dishes].map((dish) => dish.state).filter(Boolean))].sort();
  const categoryOptions = [...new Set([...previewDishes, ...dishes].map((dish) => dish.category).filter(Boolean))].sort();
  const hasFilters = Boolean(stateFilter || categoryFilter || searchInput || priceBand.min || priceBand.max);

  function clearFilters() {
    setStateFilter('');
    setCategoryFilter('');
    setPriceBand(priceBands[0]);
    setSearchInput('');
    setSearch('');
  }

  function scrollToDishes() {
    document.getElementById('dishes')?.scrollIntoView({ behavior: 'smooth' });
  }

  return (
    <>
      <header className="site-header">
        <a className="brand" href="#top" aria-label="Local Food Explorer home">
          <span className="brand__mark"><Compass size={21} strokeWidth={1.8} /></span>
          <span className="brand__name">local<span>food</span><i>.</i></span>
        </a>
        <nav className="header-nav" aria-label="Main navigation">
          <a className="header-nav__active" href="#dishes">Discover</a>
          <a href="#about">Our idea</a>
        </nav>
        <button className="header-cta" onClick={scrollToDishes}>Find your dish <ArrowRight size={16} /></button>
      </header>

      <main id="top">
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero__copy">
            <div className="eyebrow"><span className="eyebrow__dot" /> A little closer to local</div>
            <h1 id="hero-title">The best way<br />to know a place<br />is <em>to taste it.</em></h1>
            <p className="hero__description">A field guide to the dishes that make India feel like nowhere else. Find your next favourite, one plate at a time.</p>
            <button className="hero__button" onClick={scrollToDishes}>Explore the menu <ArrowDownRight size={18} /></button>
            <div className="hero__footnote"><Sparkles size={14} /> Real dishes. Local prices. Zero guesswork.</div>
          </div>
          <div className="hero__visual">
            <img src="https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&w=1400&q=90" alt="A richly spiced Indian biryani served with fresh herbs" />
            <div className="hero__image-shade" />
            <div className="hero-note">
              <span className="hero-note__label"><span /> TODAY'S TABLE</span>
              <span className="hero-note__dish">Hyderabadi<br />biryani</span>
              <span className="hero-note__origin">TELANGANA <i>·</i> FROM ₹220</span>
            </div>
            <div className="hero__stamp"><span>MADE FOR</span><strong>the<br />curious</strong><ArrowDownRight size={17} /></div>
            <span className="hero__image-caption">17.3850° N &nbsp; 78.4867° E</span>
          </div>
          <div className="hero__side-note"><span>FOOD IS A GOOD PLACE TO START</span><span className="hero__side-line" /></div>
        </section>

        <section className="wayfinding" aria-label="Explore by starting point">
          <span className="wayfinding__label">YOUR KIND OF CRAVING</span>
          <div className="wayfinding__links">
            {['Something crispy', 'A little spice', 'A proper meal'].map((label, index) => (
              <button key={label} onClick={() => {
                setCategoryFilter(index === 0 ? 'Snack' : index === 1 ? 'Curry' : 'Rice');
                scrollToDishes();
              }}>
                <span>0{index + 1}</span> {label} <ArrowUpRight size={15} />
              </button>
            ))}
          </div>
          <span className="wayfinding__note">No wrong turns here.</span>
        </section>

        <section className="catalog" id="dishes" aria-labelledby="catalog-title">
          <div className="catalog__topline"><span>THE DISH INDEX <i>—</i> 01 / 01</span><span>MADE TO BE WANDERED</span></div>
          <div className="catalog__heading-row">
            <div>
              <div className="eyebrow catalog__eyebrow"><span className="eyebrow__dot" /> A good place to begin</div>
              <h2 id="catalog-title">Find your <em>flavour.</em></h2>
            </div>
            <p className="catalog__intro">From street-side favourites to home-table classics, a few of India's best stories start on a plate.</p>
          </div>

          <div className="filter-toolbar">
            <label className="search-box">
              <Search size={18} />
              <input value={searchInput} onChange={(event) => setSearchInput(event.target.value)} placeholder="A dish, a place, a craving..." aria-label="Search dishes" />
              {searchInput && <button className="search-box__clear" onClick={() => setSearchInput('')} aria-label="Clear search"><X size={15} /></button>}
            </label>
            <button className={`mobile-filter-toggle ${mobileFiltersOpen ? 'is-open' : ''}`} onClick={() => setMobileFiltersOpen(!mobileFiltersOpen)}>
              <SlidersHorizontal size={17} /> Filters <ChevronDown size={15} />
            </button>
            <div className={`filter-controls ${mobileFiltersOpen ? 'filter-controls--open' : ''}`}>
              <label className="select-filter"><MapPin size={15} /><select aria-label="Filter by state" value={stateFilter} onChange={(event) => setStateFilter(event.target.value)}><option value="">Everywhere</option>{stateOptions.map((state) => <option key={state} value={state}>{state}</option>)}</select><ChevronDown size={14} /></label>
              <label className="select-filter"><span className="category-glyph">◌</span><select aria-label="Filter by category" value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)}><option value="">Any kind</option>{categoryOptions.map((category) => <option key={category} value={category}>{category}</option>)}</select><ChevronDown size={14} /></label>
              <div className="price-filter" role="group" aria-label="Filter by price">
                {priceBands.map((band) => (
                  <button key={band.label} className={priceBand.label === band.label ? 'is-selected' : ''} onClick={() => setPriceBand(band)}>{band.label}</button>
                ))}
              </div>
            </div>
          </div>

          {source === 'preview' && <div className="source-note"><Sparkles size={14} /> Preview menu <span>·</span> Connect the dish API to see your live collection.</div>}

          <div className="results-line">
            <span>{source === 'loading' ? 'Finding the good stuff…' : <><strong>{visibleDishes.length.toString().padStart(2, '0')}</strong> {visibleDishes.length === 1 ? 'dish' : 'dishes'} to get lost in</>}</span>
            {hasFilters && <button onClick={clearFilters}>Clear filters <X size={13} /></button>}
          </div>

          {source === 'loading' ? (
            <div className="dish-grid" aria-label="Loading dishes">{[1, 2, 3].map((item) => <div className="dish-skeleton" key={item}><span /><div /><i /></div>)}</div>
          ) : visibleDishes.length ? (
            <div className="dish-grid">
              {visibleDishes.map((dish, index) => <DishCard key={dish.id} dish={dish} index={index} onSelect={setSelectedDish} />)}
            </div>
          ) : (
            <div className="empty-state">
              <span className="empty-state__mark"><Search size={23} /></span>
              <h3>No dishes on this trail.</h3>
              <p>Try another place or loosen up your filters. The good stuff is out there.</p>
              <button onClick={clearFilters}>Show me everything <ArrowRight size={16} /></button>
            </div>
          )}

          <div className="catalog__endnote"><span><IndianRupee size={13} /> Prices are estimates; local menus may vary.</span><span><Check size={14} /> Always worth asking what's fresh.</span></div>
        </section>

        <section className="closing-note" id="about">
          <div className="closing-note__mark"><Compass size={23} /></div>
          <div><span className="eyebrow">A NOTE FROM THE ROAD</span><p>Every place has a flavour that stays with you. <em>Here's to finding yours.</em></p></div>
          <button onClick={scrollToDishes} aria-label="Back to the dish index"><ArrowUpRight size={19} /></button>
          <span className="closing-note__scribble">take the long way.</span>
        </section>
      </main>

      <footer className="site-footer"><a className="brand brand--footer" href="#top"><span className="brand__mark"><Compass size={18} /></span><span className="brand__name">local<span>food</span><i>.</i></span></a><span>MADE FOR THE HUNGRY-HEARTED</span><span>INDIA, WITH LOVE <span className="footer-heart">♥</span></span></footer>

      {selectedDish && <DishDialog dish={selectedDish} onClose={() => setSelectedDish(null)} />}
    </>
  );
}