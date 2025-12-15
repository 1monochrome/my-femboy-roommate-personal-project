(() => {
  const $ = (s, ctx = document) => ctx.querySelector(s);
  const $$ = (s, ctx = document) => Array.from(ctx.querySelectorAll(s));

  // ⭐️ NEW: Function to set the initial icon based on current theme
  const initializeTheme = () => {
    const isDark = document.documentElement.classList.contains("soft-theme");
    const icon = isDark ? '☀️' : '🌙';
    $$('.theme-toggle').forEach(el => el.textContent = icon);
  };
  
  document.addEventListener("DOMContentLoaded", () => {
    const yearEl = $("#year");
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    // Load saved theme preference
    const savedTheme = localStorage.getItem('theme-preference');
    if (savedTheme === 'soft-theme') {
      document.documentElement.classList.add('soft-theme');
    }
    
    // ⭐️ Call initial theme setup
    initializeTheme(); 
  });

  // ⭐️ THEME TOGGLE (Unified Logic for Header and Footer Buttons)
  const toggleTheme = (btn) => {
      document.documentElement.classList.toggle("soft-theme");
      const isDark = document.documentElement.classList.contains("soft-theme");
      
      // Save preference to localStorage
      localStorage.setItem('theme-preference', isDark ? 'soft-theme' : 'light-theme');

      // Animation
      btn.animate(
          [{ transform: "rotate(0)" }, { transform: "rotate(25deg)" }, { transform: "rotate(0)" }],
          { duration: 300 }
      );

      // Update icon based on theme
      initializeTheme(); 
  };

  $$(".theme-toggle").forEach(themeToggle => {
      themeToggle.addEventListener("click", () => toggleTheme(themeToggle));
  });
  

  // SLIDER
  const slider = $("#scene-slider");
  const prevBtn = $(".slider-btn.prev");
  const nextBtn = $(".slider-btn.next");

  if (slider) {
    const slide = slider.querySelector(".slide");
    const gap = parseInt(getComputedStyle(slider).gap || 24, 10);
    
    // ⭐️ NEW: Function to check scroll position and update button state (Disable/Enable)
    const updateSliderButtons = () => {
        if (!prevBtn || !nextBtn) return;
        
        // Disable 'Previous' button if scrolled all the way to the left
        prevBtn.disabled = slider.scrollLeft <= 0;
        
        // Disable 'Next' button if scrolled all the way to the right (use -1 for tolerance)
        const maxScroll = slider.scrollWidth - slider.clientWidth;
        nextBtn.disabled = slider.scrollLeft >= maxScroll - 1; 
    };

    const scrollBySlide = (dir = 1) => {
      // Use requestAnimationFrame to ensure we read the latest scroll state before scrolling
      requestAnimationFrame(() => {
        const slideWidth = slide.getBoundingClientRect().width + gap;
        slider.scrollBy({ left: slideWidth * dir, behavior: "smooth" });
      });
      // Call updateSliderButtons immediately and again after smooth scroll
      setTimeout(updateSliderButtons, 350); 
    };

    prevBtn.addEventListener("click", () => scrollBySlide(-1));
    nextBtn.addEventListener("click", () => scrollBySlide(1));

    // ⭐️ NEW: Listen for scroll and resize events
    slider.addEventListener('scroll', updateSliderButtons);
    window.addEventListener('resize', updateSliderButtons); 

    // ⭐️ Initial check
    updateSliderButtons(); 
  }

  // ⭐️ SCROLL ANIMATION (Intersection Observer)
  const revealEls = $$(".animate-up, .animate-scale");

  if ("IntersectionObserver" in window) {
    const observerOptions = {
      root: null,
      rootMargin: "0px",
      threshold: 0.1 // Trigger when 10% of the element is visible
    };

    const obs = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          observer.unobserve(entry.target); // Stop observing once visible
        }
      });
    }, observerOptions);

    revealEls.forEach(el => obs.observe(el));
  } else {
    // Fallback: show everything if IntersectionObserver is not supported
    revealEls.forEach(el => el.classList.add("in-view"));
  }

  // BOOKMARK BUTTON
  $$(".add-bookmark").forEach(btn => {
    btn.addEventListener("click", () => {
      const original = btn.textContent;
      btn.textContent = "✓ Saved";
      btn.classList.add("saved");
      setTimeout(() => {
        btn.textContent = original;
        btn.classList.remove("saved");
      }, 900);
    });
  });

  // QUICK PREVIEW (Modal)
  const modal = $("#story-modal");
  const closeModalBtn = $("#close-modal");

  $$(".quick").forEach(b => {
    b.addEventListener("click", (e) => {
      const card = e.target.closest(".card") || e.target.closest(".room-card") || e.target.closest(".featured-card");
      let title = "Scene Preview";
      
      if (card) {
        // Try to find h3/h2 in card-body/featured-content first, or h3 directly in .room-meta
        const titleElement = card.querySelector(".card-body h3") || card.querySelector(".room-meta h3") || card.querySelector(".featured-content h2");
        title = titleElement ? titleElement.textContent : title;
      }

      $("#modal-title").textContent = title;
      
      if (modal && modal.showModal) {
        modal.showModal();
      } else {
        // Fallback for older browsers
        alert("Showing preview for: " + title);
      }
    });
  });

  if (closeModalBtn) {
    closeModalBtn.addEventListener('click', () => {
      if (modal && modal.close) {
        modal.close();
      }
    });
  }

})();