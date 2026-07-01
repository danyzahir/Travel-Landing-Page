document.addEventListener('DOMContentLoaded', () => {
  // CONFIGURATION
  const WHATSAPP_NUMBER = '628123456789'; // Target WA Number (Change to user's real WA)
  
  // 1. WhatsApp Booking Redirection
  window.bookPackageViaWA = function(packageName, price) {
    const defaultMsg = `Halo Admin, saya tertarik untuk memesan paket wisata "${packageName}" (Harga: ${price}). Mohon informasi untuk ketersediaan jadwal dan tata cara pembayarannya. Terima kasih!`;
    const encodedMsg = encodeURIComponent(defaultMsg);
    const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodedMsg}`;
    window.open(waUrl, '_blank');
  };

  // 2. Mobile Navbar Toggle
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const mobileNavMenu = document.getElementById('mobile-nav-menu');

  if (mobileMenuBtn && mobileNavMenu) {
    mobileMenuBtn.addEventListener('click', () => {
      mobileNavMenu.classList.toggle('hidden');
      const isExpanded = mobileMenuBtn.getAttribute('aria-expanded') === 'true';
      mobileMenuBtn.setAttribute('aria-expanded', !isExpanded);
    });
  }

  // 3. Upcoming Trips Carousel Control
  const carouselContainer = document.querySelector('.carousel-container');
  const btnPrev = document.getElementById('carousel-prev');
  const btnNext = document.getElementById('carousel-next');

  if (carouselContainer && btnPrev && btnNext) {
    let currentIndex = 0;
    const cards = carouselContainer.querySelectorAll('.carousel-card');
    const totalCards = cards.length;
    
    function getVisibleCardsCount() {
      if (window.innerWidth >= 1024) return 3; // lg
      if (window.innerWidth >= 768) return 2;  // md
      return 1;                                // sm
    }

    function updateCarouselPosition() {
      const visibleCount = getVisibleCardsCount();
      const maxIndex = Math.max(0, totalCards - visibleCount);
      if (currentIndex > maxIndex) {
        currentIndex = maxIndex;
      }
      const cardWidth = cards[0].getBoundingClientRect().width;
      const gap = 24; // space-x-6 is 24px gap
      const offset = currentIndex * (cardWidth + gap);
      carouselContainer.style.transform = `translateX(-${offset}px)`;
      
      // Update button state visually
      btnPrev.disabled = currentIndex === 0;
      btnNext.disabled = currentIndex === maxIndex;
      
      btnPrev.classList.toggle('opacity-50', currentIndex === 0);
      btnPrev.classList.toggle('cursor-not-allowed', currentIndex === 0);
      btnNext.classList.toggle('opacity-50', currentIndex === maxIndex);
      btnNext.classList.toggle('cursor-not-allowed', currentIndex === maxIndex);
    }

    btnNext.addEventListener('click', () => {
      const visibleCount = getVisibleCardsCount();
      if (currentIndex < totalCards - visibleCount) {
        currentIndex++;
        updateCarouselPosition();
      }
    });

    btnPrev.addEventListener('click', () => {
      if (currentIndex > 0) {
        currentIndex--;
        updateCarouselPosition();
      }
    });

    // Handle resizing window to recompute layout
    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        updateCarouselPosition();
      }, 100);
    });

    // Initialize carousel state
    setTimeout(updateCarouselPosition, 100);
  }

  // 4. Interactive Map Pins Tooltips
  const mapPins = document.querySelectorAll('.map-pin');
  const tooltipContainer = document.getElementById('map-tooltip');

  if (mapPins.length > 0 && tooltipContainer) {
    mapPins.forEach(pin => {
      // Hover actions
      pin.addEventListener('mouseenter', (e) => {
        const title = pin.getAttribute('data-title');
        const desc = pin.getAttribute('data-desc');
        const pkgLink = pin.getAttribute('data-package');
        const price = pin.getAttribute('data-price');
        
        tooltipContainer.innerHTML = `
          <div class="p-3">
            <h4 class="font-bold text-slate-900 text-sm mb-1">${title}</h4>
            <p class="text-xs text-slate-600 mb-2">${desc}</p>
            <div class="flex justify-between items-center mt-2 border-t pt-2 border-slate-100">
              <span class="text-xs font-semibold text-teal-700">${price}</span>
              <button onclick="bookPackageViaWA('${title}', '${price}')" class="text-[10px] bg-orange-600 hover:bg-orange-700 text-white font-bold py-1 px-2.5 rounded transition duration-200">
                Pesan WA
              </button>
            </div>
          </div>
        `;
        
        tooltipContainer.classList.remove('hidden');
        positionTooltip(e);
      });

      pin.addEventListener('mousemove', (e) => {
        positionTooltip(e);
      });

      pin.addEventListener('mouseleave', () => {
        // Keep visible briefly, but close if moving out
        // Add a slight delay to allow hovering the tooltip itself if needed, or close instantly
        // To make it simpler and bug-free, close it on mouse leave unless hovering map area
      });
      
      pin.addEventListener('click', (e) => {
        e.stopPropagation();
        const title = pin.getAttribute('data-title');
        const price = pin.getAttribute('data-price');
        bookPackageViaWA(title, price);
      });
    });

    // Hide tooltip when clicking anywhere else
    document.addEventListener('click', () => {
      tooltipContainer.classList.add('hidden');
    });

    // Prevent closing when clicking tooltip itself
    tooltipContainer.addEventListener('click', (e) => {
      e.stopPropagation();
    });

    function positionTooltip(e) {
      const tooltipWidth = 220;
      const tooltipHeight = 120;
      
      // Get map container relative position
      const mapSection = document.getElementById('map-section');
      const rect = mapSection.getBoundingClientRect();
      
      let x = e.clientX - rect.left + 15;
      let y = e.clientY - rect.top - tooltipHeight - 10;
      
      // Bounds checking
      if (x + tooltipWidth > rect.width) {
        x = e.clientX - rect.left - tooltipWidth - 15;
      }
      if (y < 0) {
        y = e.clientY - rect.top + 20;
      }

      tooltipContainer.style.left = `${x}px`;
      tooltipContainer.style.top = `${y}px`;
    }
  }

  // 5. Quick Search Functionality
  const searchInput = document.getElementById('search-destination');
  const searchCategory = document.getElementById('search-category');
  const searchBtn = document.getElementById('search-btn');

  if (searchBtn) {
    searchBtn.addEventListener('click', () => {
      const query = (searchInput ? searchInput.value : '').toLowerCase().trim();
      const category = (searchCategory ? searchCategory.value : 'all').toLowerCase();

      // We filter our package cards on the page (in the featured & upcoming sections)
      const allCards = document.querySelectorAll('.package-card, .carousel-card');
      
      allCards.forEach(card => {
        const title = card.getAttribute('data-title').toLowerCase();
        const cardCategory = card.getAttribute('data-category').toLowerCase();
        const description = card.innerText.toLowerCase();

        const matchesQuery = query === '' || title.includes(query) || description.includes(query);
        const matchesCategory = category === 'all' || cardCategory === category;

        if (matchesQuery && matchesCategory) {
          card.classList.remove('opacity-30', 'scale-95');
          card.classList.add('opacity-100', 'scale-100');
          // Scroll slightly to the first matching package card if search triggered manually
        } else {
          card.classList.add('opacity-30', 'scale-95');
          card.classList.remove('opacity-100', 'scale-100');
        }
      });
    });

    // Reset search on empty input
    if (searchInput) {
      searchInput.addEventListener('input', () => {
        if (searchInput.value === '') {
          const allCards = document.querySelectorAll('.package-card, .carousel-card');
          allCards.forEach(card => {
            card.classList.remove('opacity-30', 'scale-95');
            card.classList.add('opacity-100', 'scale-100');
          });
        }
      });
    }
  }
});
