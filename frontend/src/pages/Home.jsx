import { useEffect, useState } from 'react';
import "../home.css";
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

export default function Home() {
  const [dishes, setDishes] = useState([]);
  const [source, setSource] = useState('loading');
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [selectedDish, setSelectedDish] = useState(null);
  const [stateFilter, setStateFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [minPrice, setMinPrice] = useState(0);
  const [maxPrice, setMaxPrice] = useState(null);
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams();
    if (stateFilter) params.set('state', stateFilter);
    if (categoryFilter) params.set('category', categoryFilter);

    setIsLoading(true);
    setLoadError('');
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
        setLoadError(error.message || 'An unexpected error occurred.');
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });

    return () => controller.abort();
  }, [stateFilter, categoryFilter]);

  useEffect(() => {
    const timer = window.setTimeout(() => setSearch(searchInput.trim().toLowerCase()), 160);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const visibleDishes = dishes.filter((dish) => {
    const matchesState = !stateFilter || dish.state?.toLowerCase() === stateFilter.toLowerCase();
    const matchesCategory = !categoryFilter || dish.category?.toLowerCase() === categoryFilter.toLowerCase();
    const matchesSearch = !search || `${dish.name} ${dish.state} ${dish.category}`.toLowerCase().includes(search);
    const matchesPrice = Number(dish.estimatedPrice) >= minPrice &&
      (maxPrice === null || Number(dish.estimatedPrice) <= maxPrice);

    return matchesState && matchesCategory && matchesSearch && matchesPrice;
  });

  const stateOptions = [...new Set([...previewDishes, ...dishes].map((dish) => dish.state).filter(Boolean))].sort();
  const categoryOptions = [...new Set([...previewDishes, ...dishes].map((dish) => dish.category).filter(Boolean))].sort();
  const priceCeiling = Math.max(
    100,
    Math.ceil(Math.max(...[...previewDishes, ...dishes].map((dish) => Number(dish.estimatedPrice) || 0)) / 100) * 100,
  );
  const selectedMaxPrice = maxPrice === null ? priceCeiling : Math.min(maxPrice, priceCeiling);
  const hasFilters = Boolean(
    stateFilter || categoryFilter || searchInput || minPrice > 0 || selectedMaxPrice < priceCeiling,
  );

  function clearFilters() {
    setStateFilter('');
    setCategoryFilter('');
    setMinPrice(0);
    setMaxPrice(null);
    setSearchInput('');
    setSearch('');
  }

  function scrollToDishes() {
    document.getElementById('dishes')?.scrollIntoView({ behavior: 'smooth' });
  }

  return (
    <div className="home-page">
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
              <div className="price-range" role="group" aria-label="Filter by price range">
                <label className="price-range__field">
                  <span>Minimum price <output>{formatPrice(minPrice)}</output></span>
                  <input
                    type="range"
                    min="0"
                    max={priceCeiling}
                    step="10"
                    value={Math.min(minPrice, selectedMaxPrice)}
                    aria-label="Minimum price"
                    onChange={(event) => setMinPrice(Math.min(Number(event.target.value), selectedMaxPrice))}
                  />
                </label>
                <label className="price-range__field">
                  <span>Maximum price <output>{formatPrice(selectedMaxPrice)}</output></span>
                  <input
                    type="range"
                    min="0"
                    max={priceCeiling}
                    step="10"
                    value={selectedMaxPrice}
                    aria-label="Maximum price"
                    onChange={(event) => setMaxPrice(Math.max(Number(event.target.value), minPrice))}
                  />
                </label>
                <div className="price-range__limits"><span>₹0</span><span>{formatPrice(priceCeiling)}</span></div>
              </div>
            </div>
          </div>

          {source === 'preview' && <div className="source-note"><Sparkles size={14} /> Preview menu <span>·</span> Connect the dish API to see your live collection.</div>}
          {loadError && <p className="load-error" role="alert">Couldn’t load live dishes ({loadError}). Showing the preview menu instead.</p>}

          <div className="results-line">
            <span>{isLoading ? 'Finding the good stuff…' : <><strong>{visibleDishes.length.toString().padStart(2, '0')}</strong> {visibleDishes.length === 1 ? 'dish' : 'dishes'} to get lost in</>}</span>
            {hasFilters && <button onClick={clearFilters}>Clear Filters <X size={13} /></button>}
          </div>

          {isLoading ? (
            <div className="dish-grid" role="status" aria-label="Loading dishes" aria-busy="true">{[1, 2, 3].map((item) => <div className="dish-skeleton" key={item}><span /><div /><i /></div>)}</div>
          ) : visibleDishes.length ? (
            <div className="dish-grid">
              {visibleDishes.map((dish, index) => <DishCard key={dish.id} dish={dish} index={index} onSelect={setSelectedDish} />)}
            </div>
          ) : (
            <div className="empty-state">
              <span className="empty-state__mark"><Search size={23} /></span>
              <h3>No dishes found</h3>
              <p>Try another place or loosen up your filters. The good stuff is out there.</p>
              <button onClick={clearFilters}>Clear Filters <ArrowRight size={16} /></button>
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
    </div>
  );
}