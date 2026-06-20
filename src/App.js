import React, { useState, useEffect, useRef } from 'react';
import './App.css';
import { getPaintings } from './api';

// Полный массив данных из вашей исходной разметки
const INITIAL_ARTWORKS = [
  { id: 1, className: "card-1", title: "CASCATE DI TIVOLI", year: 1761, location: "Вилла д'Эсте, Тиволи", artist: "Жан Оноре Фрагонар", artistValue: "fragonard", locationValue: "tivoli" },
  { id: 2, className: "card-2", title: "PORTRAIT OF VINCENT VAN GOGH", year: 1886, location: "Париж, Франция", artist: "Винсент Ван Гог", artistValue: "vangogh", locationValue: "paris" },
  { id: 3, className: "card-3", title: "UNEQUAL MARRIAGE", year: 1862, location: "Третьяковская галерея", artist: "Василий Пукирев", artistValue: "pukirev", locationValue: "tretyakov" },
  { id: 4, className: "card-4", title: "THE HAPPY VIOLINIST", year: 1624, location: "Утрехт, Нидерланды", artist: "Герард ван Хонтхорст", artistValue: "honthorst", locationValue: "utrecht" },
  { id: 5, className: "card-5", title: "THE ARCADIAN", year: 1834, location: "Лувр, Париж", artist: "Никола Пуссен", artistValue: "poussin", locationValue: "louvre" },
  { id: 6, className: "card-6", title: "GOLFO DI NAPOLI", year: 1845, location: "Неаполь, Италия", artist: "Клод Жозеф Верне", artistValue: "vernet", locationValue: "naples" }
];

function App() {
  // --- СОСТОЯНИЯ (STATES) ---
  const [isDarkMode, setIsDarkMode] = useState(() => {
    return localStorage.getItem('gallery-theme') !== 'light';
  });
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [artworks, setArtworks] = useState(INITIAL_ARTWORKS);
  
  // Состояния фильтров
  const [selectedArtist, setSelectedArtist] = useState('');
  const [selectedLocation, setSelectedLocation] = useState('');
  const [yearFrom, setYearFrom] = useState('');
  const [yearTo, setYearTo] = useState('');
  
  // Активные фильтры (применяются только при нажатии на "ПОКАЗАТЬ")
  const [activeFilters, setActiveFilters] = useState({
    artist: '',
    location: '',
    yearFrom: '',
    yearTo: ''
  });

  // Состояние раскрытия секций в фильтре
  const [expandedSections, setExpandedSections] = useState({
    artist: false,
    location: false,
    years: false
  });

  // Рефы для работы с клавиатурой и свайпами
  const filterPanelRef = useRef(null);
  const touchStartX = useRef(0);

  // --- ЭФФЕКТЫ (EFFECTS) ---
  // Сохранение темы
  useEffect(() => {
    localStorage.setItem('gallery-theme', isDarkMode ? 'dark' : 'light');
  }, [isDarkMode]);

  useEffect(() => {
  const loadPaintings = async () => {
    const apiData = await getPaintings();

    if (Array.isArray(apiData) && apiData.length > 0) {
      setArtworks(apiData);
    }
  };

  loadPaintings();
}, []);

  // Закрытие фильтра по Escape
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isFilterOpen) {
        setIsFilterOpen(false);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isFilterOpen]);

  // --- ЛОГИКА ФИЛЬТРАЦИИ И ПОИСКА ---
  const filteredArtworks = artworks.filter(art => {
    
    // 1. Поиск по названию (регистронезависимый)
    const matchesSearch = art.title.toLowerCase().includes(searchQuery.toLowerCase());
    
    // 2. Фильтр по художнику
   const matchesArtist = activeFilters.artist
  ? art.artist === activeFilters.artist
  : true;
    
    // 3. Фильтр по локации
    const matchesLocation = activeFilters.location
  ? art.location === activeFilters.location
  : true;
    
    // 4. Фильтр по годам
    const fromYear = activeFilters.yearFrom ? parseInt(activeFilters.yearFrom, 10) : null;
    const toYear = activeFilters.yearTo ? parseInt(activeFilters.yearTo, 10) : null;
    
    let matchesYears = true;
    if (fromYear && art.year < fromYear) matchesYears = false;
    if (toYear && art.year > toYear) matchesYears = false;

    return matchesSearch && matchesArtist && matchesLocation && matchesYears;
  });

  const artworksPerPage = 6;

const totalPages = Math.ceil(
  filteredArtworks.length / artworksPerPage
);

const currentArtworks = filteredArtworks.slice(
  (currentPage - 1) * artworksPerPage,
  currentPage * artworksPerPage
);

const artists = [...new Set(
  artworks.map(art => art.artist)
)];

const locations = [...new Set(
  artworks.map(art => art.location)
)];



  // --- ОБРАБОТЧИКИ СОБЫТИЙ ---
  const handleApplyFilters = () => {
    // Валидация годов перед применением (из оригинального JS)
    let validatedTo = yearTo;
    if (yearFrom && yearTo && parseInt(yearFrom, 10) > parseInt(yearTo, 10)) {
      validatedTo = yearFrom;
      setYearTo(yearFrom);
    }

    setActiveFilters({
      artist: selectedArtist,
      location: selectedLocation,
      yearFrom: yearFrom,
      yearTo: validatedTo
    });
    setCurrentPage(1); // Сброс на 1 страницу
    setIsFilterOpen(false);
  };

  const handleClearFilters = () => {
    setSelectedArtist('');
    setSelectedLocation('');
    setYearFrom('');
    setYearTo('');
    setActiveFilters({ artist: '', location: '', yearFrom: '', yearTo: '' });
    setCurrentPage(1);
  };

  // Валидация ввода только цифр в инпуты года
  const handleYearKeyPress = (e) => {
    if (!/[0-9]/.test(e.key)) {
      e.preventDefault();
    }
  };

  // Свайп для закрытия панели фильтров
  const handleTouchStart = (e) => {
    touchStartX.current = e.changedTouches[0].screenX;
  };

  const handleTouchEnd = (e) => {
    const touchEndX = e.changedTouches[0].screenX;
    if (touchEndX - touchStartX.current > 100) {
      setIsFilterOpen(false);
    }
  };

  return (
    <div className={`gallery-app ${!isDarkMode ? 'light-mode' : ''}`}>
      {/* ХЕДЕР */}
      <header className="app-header">
        <div className="header-top">
          <button 
            className="theme-toggle" 
            id="themeToggle" 
            aria-label="Переключить тему оформления"
            onClick={() => setIsDarkMode(!isDarkMode)}
          >
            <div className="theme-toggle-bg"></div>
            <div className="theme-toggle-icon" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <path d="M10 2V4M10 16V18M4 10H2M6.5 6.5L5 5M13.5 13.5L15 15M18 10H16M13.5 6.5L15 5M6.5 13.5L5 15M10 6C12.2091 6 14 7.79086 14 10C14 12.2091 12.2091 14 10 14C7.79086 14 6 12.2091 6 10C6 7.79086 7.79086 6 10 6Z"
                  stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
            </div>
          </button>
        </div>
        
        <div className="header-bottom">
          <div className="search-bar">
            <div className="search-container">
              <div className="search-icon" aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path d="M7.66659 13.6666C11.3485 13.6666 14.3333 10.6818 14.3333 6.99992C14.3333 3.31802 11.3485 0.333252 7.66659 0.333252C3.98469 0.333252 0.999924 3.31802 0.999924 6.99992C0.999924 10.6818 3.98469 13.6666 7.66659 13.6666Z" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
                  <path d="M12.3333 12.3333L15 15" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
                </svg>
              </div>
              <input 
                type="text" 
                className="search-input" 
                placeholder="Поиск по галерее..." 
                aria-label="Поиск по картинам"
                value={searchQuery}
                onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
              />
            </div>
          </div>
          
          <button 
            className="filter-toggle" 
            id="filterToggle" 
            aria-label="Открыть фильтры" 
            aria-expanded={isFilterOpen}
            aria-controls="filterPanel"
            onClick={() => setIsFilterOpen(true)}
          >
            <div className="filter-toggle-bg"></div>
            <div className="filter-toggle-icon" aria-hidden="true">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M2 4H14M4 8H12M6 12H10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
            </div>
          </button>
        </div>
      </header>

      {/* ГАЛЕРЕЯ КАРТИН */}
      <div className="gallery-content">
        <div className="gallery-grid" role="region" aria-label="Галерея картин">
          {filteredArtworks.length > 0 ? (
            currentArtworks.map((art, index) => (
              <button 
               key={`${art.title}-${art.year}`}
                className={`art-card ${art.className}`} 
                aria-label={`${art.title}, ${art.year} год, ${art.artist}`}
                onClick={() => console.log(`🖼️ Открыть карточку ${index + 1}: ${art.title}`)}
              >
                
                  
  <div className="art-card-image">
  <img
    src={art.imageUrl}
    alt={art.title}
    className="painting-image"
    onError={(e) => {
      e.target.style.display = 'none';
    }}
  />
</div>

                <div className="art-card-footer"></div>
                <div className="art-card-info">
                  <div className="art-card-title">{art.title}</div>
                  <div className="art-card-year">{art.year}</div>
                </div>
                <div className="art-card-hover" aria-hidden="true">
                  <div className="art-card-location">{art.location}</div>
                  <div className="art-card-artist">{art.artist}</div>
                </div>
                <div className="art-card-accent"></div>
              </button>
            ))
          ) : (
            <div style={{ color: '#DEDEDE', gridColumn: '1/-1', textAlign: 'center', padding: '40px 0' }}>Ничего не найдено</div>
          )}
        </div>

        {/* ПАГИНАЦИЯ */}
        <nav className="pagination" aria-label="Навигация по страницам галереи">
          <button 
            className="pagination-arrow" 
            id="prevPage" 
            aria-label="Предыдущая страница"
            onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
          >
            <svg width="8" height="12" viewBox="0 0 8 12" aria-hidden="true">
              <path d="M7 1L2 6L7 11" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          </button>
         <div
  className="pagination-numbers"
  role="tablist"
  aria-label="Страницы"
>
  {Array.from(
    { length: totalPages },
    (_, i) => i + 1
  ).map((page) => (
    <button
      key={page}
      className={`pagination-page ${
        currentPage === page ? 'active' : ''
      }`}
      onClick={() => setCurrentPage(page)}
    >
      {page}
    </button>
  ))}
</div>
          <button 
            className="pagination-arrow" 
            id="nextPage" 
            aria-label="Следующая страница"
           onClick={() =>
  setCurrentPage(prev =>
    Math.min(prev + 1, totalPages)
  )
}
          >
            <svg width="8" height="12" viewBox="0 0 8 12" aria-hidden="true">
              <path d="M1 1L6 6L1 11" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          </button>
        </nav>
      </div>

      {/* ОВЕРЛЕЙ И ФИЛЬТРЫ */}
      <div 
        className={`filter-overlay ${isFilterOpen ? 'visible' : ''}`} 
        id="filterOverlay" 
        aria-hidden={!isFilterOpen}
        onClick={() => setIsFilterOpen(false)}
      ></div>

      <div 
        ref={filterPanelRef}
        className={`filter-panel ${isFilterOpen ? 'open' : ''}`} 
        id="filterPanel" 
        role="dialog" 
        aria-label="Фильтры галереи" 
        aria-modal="true"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <div className="filter-header">
          <button className="filter-close" id="filterClose" aria-label="Закрыть панель фильтров" onClick={() => setIsFilterOpen(false)}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="M2 2L14 14M14 2L2 14" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          </button>
        </div>
        <div className="filter-content">
          
          {/* Секция: Художник */}
          <div className={`filter-section ${expandedSections.artist ? 'expanded' : ''}`}>
            <div className="filter-section-header">
              <span className="filter-section-title">ХУДОЖНИК</span>
              <button className="filter-expand-btn" onClick={() => setExpandedSections(p => ({ ...p, artist: !p.artist }))}>
                {expandedSections.artist ? '−' : '+'}
              </button>
            </div>
            <div className="filter-section-content">
              <select
  className="filter-select"
  value={selectedArtist}
  onChange={(e) => setSelectedArtist(e.target.value)}
>
  <option value="">Все художники</option>

  {artists.map((artist) => (
    <option key={artist} value={artist}>
      {artist}
    </option>
  ))}
</select>
            </div>
          </div>
          
          {/* Секция: Локация */}
          <div className={`filter-section ${expandedSections.location ? 'expanded' : ''}`}>
            <div className="filter-section-header">
              <span className="filter-section-title">ЛОКАЦИЯ</span>
              <button className="filter-expand-btn" onClick={() => setExpandedSections(p => ({ ...p, location: !p.location }))}>
                {expandedSections.location ? '−' : '+'}
              </button>
            </div>
            <div className="filter-section-content">
             <select
  className="filter-select"
  value={selectedLocation}
  onChange={(e) => setSelectedLocation(e.target.value)}
>
  <option value="">Все локации</option>

  {locations.map((location) => (
    <option key={location} value={location}>
      {location}
    </option>
  ))}
</select>
            </div>
          </div>

          {/* Секция: Годы */}
          <div className={`filter-section ${expandedSections.years ? 'expanded' : ''}`}>
            <div className="filter-section-header">
              <span className="filter-section-title">ГОДЫ</span>
              <button className="filter-expand-btn" onClick={() => setExpandedSections(p => ({ ...p, years: !p.years }))}>
                {expandedSections.years ? '−' : '+'}
              </button>
            </div>
            <div className="filter-section-content">
              <div className="year-inputs">
                <input type="number" className="year-input" placeholder="От" min="1000" max="2026" value={yearFrom} onKeyPress={handleYearKeyPress} onChange={(e) => setYearFrom(e.target.value)} />
                <span className="year-separator" aria-hidden="true">—</span>
                <input type="number" className="year-input" placeholder="До" min="1000" max="2026" value={yearTo} onKeyPress={handleYearKeyPress} onChange={(e) => setYearTo(e.target.value)} />
              </div>
            </div>
          </div>

          <div className="filter-actions">
            <button className="filter-apply" onClick={handleApplyFilters}>ПОКАЗАТЬ</button>
            <button className="filter-clear" onClick={handleClearFilters}>ОЧИСТИТЬ</button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
