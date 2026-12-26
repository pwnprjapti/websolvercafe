// Pawan Portfolio - Frontend Interactive Scripts

document.addEventListener('DOMContentLoaded', () => {
  // 1. Mobile Menu Toggle (Top-Down Dropdown + Morphing Hamburger/X)
  const mobileToggle = document.getElementById('mobileMenuToggle');
  const mobileDrawer = document.getElementById('mobileDrawer');

  if (mobileToggle && mobileDrawer) {
    let isMenuOpen = false;

    const setMenuState = (open) => {
      isMenuOpen = open;
      mobileToggle.classList.toggle('is-active', open);
      mobileDrawer.classList.toggle('is-open', open);
      mobileToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      mobileToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    };

    mobileToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      setMenuState(!isMenuOpen);
    });

    document.querySelectorAll('.mobile-nav-link').forEach((link) => {
      link.addEventListener('click', () => setMenuState(false));
    });

    document.addEventListener('click', (e) => {
      if (isMenuOpen && !mobileDrawer.contains(e.target) && !mobileToggle.contains(e.target)) {
        setMenuState(false);
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && isMenuOpen) setMenuState(false);
    });
  }

  // 2. Scroll-Spy for Active Navbar Link
  const navLinks = document.querySelectorAll('.nav-link[data-nav]');
  const sectionIds = ['home', 'services', 'projects', 'marketplace', 'about', 'contact'];

  const updateActiveNav = () => {
    const scrollPos = window.scrollY + 120;
    let current = 'home';

    for (const id of sectionIds) {
      const el = document.getElementById(id);
      if (el && el.offsetTop <= scrollPos) {
        current = id;
      }
    }

    navLinks.forEach((link) => {
      if (link.getAttribute('data-nav') === current) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    });
  };

  updateActiveNav();
  window.addEventListener('scroll', updateActiveNav, { passive: true });

  // 3. Interactive Technical Stack Tabs
  const skillBtns = document.querySelectorAll('.skill-tab-btn');
  const skillGroups = document.querySelectorAll('.skill-group');
  skillBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-skill-tab');

      skillBtns.forEach((b) => {
        b.classList.remove('bg-blue-600', 'text-white', 'shadow-sm');
        b.classList.add('text-slate-600');
      });
      btn.classList.add('bg-blue-600', 'text-white', 'shadow-sm');
      btn.classList.remove('text-slate-600');

      skillGroups.forEach((group) => {
        if (target === 'all' || group.getAttribute('data-skill-group') === target) {
          group.style.display = 'block';
        } else {
          group.style.display = 'none';
        }
      });
    });
  });

  // 4. Portfolio Category Filter Tabs
  const filterBtns = document.querySelectorAll('.portfolio-filter-btn');
  const projectCards = document.querySelectorAll('.portfolio-card');
  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = btn.getAttribute('data-filter');

      filterBtns.forEach((b) => {
        b.classList.remove('bg-blue-600', 'text-white', 'shadow-sm');
        b.classList.add('bg-white', 'text-slate-600', 'border', 'border-slate-200');
      });
      btn.classList.add('bg-blue-600', 'text-white', 'shadow-sm');
      btn.classList.remove('bg-white', 'text-slate-600', 'border', 'border-slate-200');

      projectCards.forEach((card) => {
        if (cat === 'all' || card.getAttribute('data-category') === cat) {
          card.style.display = 'flex';
        } else {
          card.style.display = 'none';
        }
      });
    });
  });

  // 4b. Marketplace Category Filter & Search
  const mktBtns = document.querySelectorAll('.mkt-filter-btn');
  const mktCards = document.querySelectorAll('.mkt-card');
  const mktSections = document.querySelectorAll('.mkt-cat-section');
  const mktSearch = document.getElementById('marketplaceSearchInput');
  let activeMktCat = 'all';

  const applyMktFilter = () => {
    const q = (mktSearch ? mktSearch.value : '').trim().toLowerCase();
    mktCards.forEach((card) => {
      const catMatch = activeMktCat === 'all' || card.getAttribute('data-mkt-category') === activeMktCat;
      const searchAttr = card.getAttribute('data-mkt-search') || '';
      const searchMatch = !q || searchAttr.includes(q);
      card.style.display = catMatch && searchMatch ? 'flex' : 'none';
    });

    mktSections.forEach((sec) => {
      const secCat = sec.getAttribute('data-mkt-section');
      const secCatMatch = activeMktCat === 'all' || secCat === activeMktCat;
      const hasVisibleCards = Array.from(sec.querySelectorAll('.mkt-card')).some(
        (c) => c.style.display !== 'none'
      );
      sec.style.display = secCatMatch && hasVisibleCards ? '' : 'none';
    });
  };

  mktBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeMktCat = btn.getAttribute('data-mkt-filter') || 'all';

      mktBtns.forEach((b) => {
        b.classList.remove('bg-blue-600', 'text-white', 'shadow-sm');
        b.classList.add('bg-white', 'text-slate-600', 'border', 'border-slate-200');
      });
      btn.classList.add('bg-blue-600', 'text-white', 'shadow-sm');
      btn.classList.remove('bg-white', 'text-slate-600', 'border', 'border-slate-200');

      applyMktFilter();
    });
  });

  if (mktSearch) {
    mktSearch.addEventListener('input', applyMktFilter);
  }

  // 5. Contact Inquiry Form Submission
  const contactForm = document.getElementById('portfolioContactForm');
  const contactSuccess = document.getElementById('contactSuccess');
  const contactError = document.getElementById('contactError');
  const contactSubmitBtn = document.getElementById('contactSubmitBtn');
  const resetContactBtn = document.getElementById('resetContactForm');

  if (contactForm && contactSuccess) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (contactError) {
        contactError.classList.add('hidden');
        contactError.textContent = '';
      }

      const formData = new FormData(contactForm);
      const budget = String(formData.get('budget') || '').trim();
      const rawDetails = String(formData.get('businessDetails') || '').trim();
      const combinedDetails = budget ? `[Budget: ${budget}] ${rawDetails}` : rawDetails;

      const payload = {
        name: String(formData.get('name') || '').trim(),
        email: String(formData.get('email') || '').trim(),
        mobile: String(formData.get('mobile') || '').trim(),
        websiteType: String(formData.get('websiteType') || 'Custom Web Development').trim(),
        preferredContact: String(formData.get('preferredContact') || 'WhatsApp').trim(),
        businessDetails: combinedDetails,
      };

      const originalBtnHtml = contactSubmitBtn ? contactSubmitBtn.innerHTML : '';
      if (contactSubmitBtn) {
        contactSubmitBtn.disabled = true;
        contactSubmitBtn.textContent = 'Sending Inquiry...';
      }

      try {
        const res = await fetch('/api/leads', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const data = await res.json().catch(() => ({}));

        if (!res.ok) {
          throw new Error(data.error || 'Could not submit your inquiry. Please check your details and try again.');
        }

        contactForm.classList.add('hidden');
        contactSuccess.classList.remove('hidden');
        contactForm.reset();
      } catch (err) {
        if (contactError) {
          contactError.textContent = err.message || 'Network error. Please try again or reach out via WhatsApp.';
          contactError.classList.remove('hidden');
        }
      } finally {
        if (contactSubmitBtn) {
          contactSubmitBtn.disabled = false;
          contactSubmitBtn.innerHTML = originalBtnHtml;
        }
      }
    });

    if (resetContactBtn) {
      resetContactBtn.addEventListener('click', () => {
        contactSuccess.classList.add('hidden');
        if (contactError) contactError.classList.add('hidden');
        contactForm.classList.remove('hidden');
      });
    }
  }

  // 6. Hero Rotating Typography
  const heroRotatingEl = document.getElementById('heroRotatingText');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (heroRotatingEl && !prefersReducedMotion) {
    const initialPhrase = heroRotatingEl.textContent.trim();
    const phrases = Array.from(new Set([
      initialPhrase,
      'Websites, Apps & AI Systems',
      'Custom SaaS & Admin Portals',
      'AI Chatbots & Automations',
      'Android & iOS Mobile Apps'
    ].filter(Boolean)));

    let phraseIdx = 0;
    setInterval(() => {
      phraseIdx = (phraseIdx + 1) % phrases.length;
      heroRotatingEl.classList.add('is-exiting');
      setTimeout(() => {
        heroRotatingEl.textContent = phrases[phraseIdx];
        heroRotatingEl.classList.remove('is-exiting');
        heroRotatingEl.classList.add('is-entering');
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            heroRotatingEl.classList.remove('is-entering');
          });
        });
      }, 320);
    }, 3000);
  }

  // 7. Physical Card Deck Auto-Shuffle (Left-to-Right behind stack)
  const deck = document.getElementById('testimonialDeck');
  if (deck) {
    const cards = Array.from(deck.querySelectorAll('.testimonial-deck-card'));
    const total = cards.length;
    let activeIdx = 0;
    let isAnimating = false;
    let autoTimer = null;

    const syncDeckHeight = () => {
      let maxHeight = window.innerWidth < 640 ? 260 : 230;
      cards.forEach((card) => {
        const prevHeight = card.style.height;
        const prevBottom = card.style.bottom;
        card.style.height = 'auto';
        card.style.bottom = 'auto';
        maxHeight = Math.max(maxHeight, card.scrollHeight);
        card.style.height = prevHeight;
        card.style.bottom = prevBottom;
      });
      deck.style.height = `${maxHeight}px`;
    };

    const getSlotTransform = (offset) => {
      if (offset === 0) return 'translate3d(0px, 0px, 0px) scale(1)';
      if (offset === 1) return 'translate3d(12px, 8px, 0px) scale(0.97)';
      if (offset === 2) return 'translate3d(24px, 16px, 0px) scale(0.94)';
      return 'translate3d(28px, 20px, 0px) scale(0.91)';
    };

    const applyDeckPositions = () => {
      cards.forEach((card, idx) => {
        const offset = (idx - activeIdx + total) % total;
        card.style.transform = getSlotTransform(offset);
        card.style.zIndex = String(Math.max(1, 30 - offset * 10));
        card.style.opacity = offset <= 2 ? '1' : '0';
        card.style.pointerEvents = offset === 0 ? 'auto' : 'none';
      });
    };

    // Left-to-Right shuffle: front card sweeps right, tucks behind ALL cards, and lands at back
    const shuffleNext = () => {
      if (total <= 1 || isAnimating) return;
      isAnimating = true;
      const frontCard = cards[activeIdx];

      // Step 1: Front card sweeps out to the right while staying visible
      frontCard.style.zIndex = '40';
      frontCard.style.transform = 'translate3d(68%, -6px, 0px) rotate(5deg) scale(0.96)';

      // Step 2: Tuck behind all cards and advance the deck
      setTimeout(() => {
        activeIdx = (activeIdx + 1) % total;
        applyDeckPositions();
        // Keep the moved card explicitly at the very back during settle
        frontCard.style.zIndex = '1';
      }, 240);

      setTimeout(() => {
        isAnimating = false;
      }, 520);
    };

    // Manual Prev (Right-to-Left): back card sweeps out left and comes to front
    const shufflePrev = () => {
      if (total <= 1 || isAnimating) return;
      isAnimating = true;
      const backIdx = (activeIdx - 1 + total) % total;
      const backCard = cards[backIdx];

      backCard.style.opacity = '1';
      backCard.style.zIndex = '5';
      backCard.style.transform = 'translate3d(-65%, -4px, 0px) rotate(-5deg) scale(0.96)';

      setTimeout(() => {
        activeIdx = backIdx;
        applyDeckPositions();
      }, 240);

      setTimeout(() => {
        isAnimating = false;
      }, 520);
    };

    const startAutoShuffle = () => {
      if (total <= 1) return;
      stopAutoShuffle();
      autoTimer = setInterval(shuffleNext, 2500);
    };

    const stopAutoShuffle = () => {
      if (autoTimer) {
        clearInterval(autoTimer);
        autoTimer = null;
      }
    };

    syncDeckHeight();
    applyDeckPositions();
    startAutoShuffle();

    window.addEventListener('resize', syncDeckHeight);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(syncDeckHeight).catch(() => {});
    }

    deck.addEventListener('mouseenter', stopAutoShuffle);
    deck.addEventListener('mouseleave', startAutoShuffle);

    let touchStartX = 0;
    deck.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].clientX;
      stopAutoShuffle();
    }, { passive: true });

    deck.addEventListener('touchend', (e) => {
      const diffX = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(diffX) > 40) {
        if (diffX > 0) shuffleNext();
        else shufflePrev();
      }
      startAutoShuffle();
    }, { passive: true });
  }

  // 8. Scroll-Triggered Reveal Animations
  const revealEls = document.querySelectorAll('.scroll-reveal');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  // 9. Transparent Pricing Count-Up Animation on Scroll
  const pricingCounters = document.querySelectorAll('.pricing-countup[data-count-target]');
  if (pricingCounters.length > 0) {
    const animateCounter = (el) => {
      if (el.dataset.counted === 'true') return;
      el.dataset.counted = 'true';

      const target = Number(el.getAttribute('data-count-target')) || 0;
      const prefix = el.getAttribute('data-count-prefix') || '';
      const duration = 1100;
      const startTime = performance.now();

      const step = (now) => {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.round(target * eased);
        el.textContent = `${prefix}${current.toLocaleString('en-IN')}`;

        if (progress < 1) {
          requestAnimationFrame(step);
        } else {
          el.textContent = `${prefix}${target.toLocaleString('en-IN')}`;
        }
      };

      el.textContent = `${prefix}0`;
      requestAnimationFrame(step);
    };

    if ('IntersectionObserver' in window) {
      const counterObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              animateCounter(entry.target);
              counterObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.25 }
      );
      pricingCounters.forEach((el) => counterObserver.observe(el));
    } else {
      pricingCounters.forEach((el) => animateCounter(el));
    }
  }

  // 10. Marketplace Script Detail & Plan Selection (Dedicated Checkout Page or Modal)
  const scriptModal = document.getElementById('scriptDetailModal');
  const scriptCheckoutPage = document.getElementById('scriptCheckoutPage');
  const catalogDataEl = document.getElementById('marketplaceCatalogData');
  const productDataEl = document.getElementById('marketplaceProductData');
  if ((scriptModal && catalogDataEl) || (scriptCheckoutPage && productDataEl)) {
    let catalogItems = [];
    if (catalogDataEl) {
      try {
        catalogItems = JSON.parse(catalogDataEl.textContent || '[]');
      } catch {
        catalogItems = [];
      }
    }
    let singlePageItem = null;
    if (productDataEl) {
      try {
        singlePageItem = JSON.parse(productDataEl.textContent || 'null');
      } catch {
        singlePageItem = null;
      }
    }

    const closeModalBtn = document.getElementById('closeScriptModal');
    const modalCategory = document.getElementById('scriptModalCategory');
    const modalMeta = document.getElementById('scriptModalMeta');
    const modalTitle = document.getElementById('scriptModalTitle');
    const modalDesc = document.getElementById('scriptModalDesc');
    const modalFeatures = document.getElementById('scriptModalFeatures');
    const modalTags = document.getElementById('scriptModalTags');
    const price1MonthEl = document.getElementById('planPrice1Month');
    const price3MonthsEl = document.getElementById('planPrice3Months');
    const pricePermanentEl = document.getElementById('planPricePermanent');
    const payGetBtn = document.getElementById('scriptPayGetBtn');
    const payGetText = document.getElementById('scriptPayGetText');
    const buyerNameInput = document.getElementById('scriptBuyerName');
    const buyerEmailInput = document.getElementById('scriptBuyerEmail');
    const buyerPhoneInput = document.getElementById('scriptBuyerPhone');
    const buyerWhatsappInput = document.getElementById('scriptBuyerWhatsapp');
    const buyerNameError = document.getElementById('scriptBuyerNameError');
    const buyerEmailError = document.getElementById('scriptBuyerEmailError');
    const buyerPhoneError = document.getElementById('scriptBuyerPhoneError');
    const buyerWhatsappError = document.getElementById('scriptBuyerWhatsappError');
    const planOptions = Array.from(document.querySelectorAll('.script-plan-option'));
    const planRadios = Array.from(document.querySelectorAll('input[name="scriptPlan"]'));

    const buyerFields = [
      { input: buyerNameInput, errorEl: buyerNameError },
      { input: buyerEmailInput, errorEl: buyerEmailError },
      { input: buyerPhoneInput, errorEl: buyerPhoneError },
      { input: buyerWhatsappInput, errorEl: buyerWhatsappError },
    ];

    const setFieldError = (input, errorEl, message) => {
      if (!input || !errorEl) return;
      if (message) {
        errorEl.textContent = message;
        errorEl.classList.remove('hidden');
        input.classList.remove('border-slate-200');
        input.classList.add('border-red-500');
      } else {
        errorEl.textContent = '';
        errorEl.classList.add('hidden');
        input.classList.remove('border-red-500');
        input.classList.add('border-slate-200');
      }
    };

    const clearAllFieldErrors = () => {
      buyerFields.forEach(({ input, errorEl }) => setFieldError(input, errorEl, ''));
    };

    buyerFields.forEach(({ input, errorEl }) => {
      if (input) {
        input.addEventListener('input', () => setFieldError(input, errorEl, ''));
      }
    });

    let activeItem = null;
    let activePlanPrices = { '1 Month': '₹999', '3 Months': '₹2,199', 'Permanent': '₹3,999' };

    const parseNumericPrice = (priceStr) => {
      const digits = String(priceStr || '').replace(/[^0-9]/g, '');
      return Number(digits) || 999;
    };

    const formatInr = (num) => `₹${Number(num).toLocaleString('en-IN')}`;

    const updatePlanSelectionUI = () => {
      const checkedRadio = planRadios.find((r) => r.checked) || planRadios[0];
      const selectedPlan = checkedRadio ? checkedRadio.value : '1 Month';
      const selectedPrice = activePlanPrices[selectedPlan] || '';

      planOptions.forEach((label) => {
        const input = label.querySelector('input[name="scriptPlan"]');
        if (input && input.checked) {
          label.classList.remove('border', 'border-slate-200', 'bg-white');
          label.classList.add('border-2', 'border-blue-600', 'bg-blue-50/50');
        } else {
          label.classList.remove('border-2', 'border-blue-600', 'bg-blue-50/50');
          label.classList.add('border', 'border-slate-200', 'bg-white');
        }
      });

      if (payGetText) {
        payGetText.textContent = selectedPrice ? `Pay & Get • ${selectedPrice} (${selectedPlan})` : 'Pay & Get';
      }
    };

    let qrPollInterval = null;
    let qrTimerInterval = null;
    let successCloseTimer = null;
    let successCountdownInterval = null;
    let currentOrderIdValue = '';
    const orderFormWrap = document.getElementById('scriptOrderFormWrap');
    const qrPaymentView = document.getElementById('scriptQrPaymentView');
    const qrPendingHeader = document.getElementById('scriptQrPendingHeader');
    const qrImgEl = document.getElementById('scriptQrImg');
    const qrImgWrap = document.getElementById('scriptQrImageWrap');
    const qrExpireNote = document.getElementById('scriptQrExpireNote');
    const qrExpiredBox = document.getElementById('scriptQrExpiredBox');
    const qrSuccessBox = document.getElementById('scriptQrSuccessBox');
    const qrSuccessProduct = document.getElementById('scriptSuccessProduct');
    const qrSuccessPlan = document.getElementById('scriptSuccessPlan');
    const qrSuccessAmount = document.getElementById('scriptSuccessAmount');
    const qrSuccessOrderId = document.getElementById('scriptSuccessOrderId');
    const qrSuccessUtr = document.getElementById('scriptSuccessUtr');
    const qrSuccessDelivery = document.getElementById('scriptQrSuccessDelivery');
    const qrDownloadBtn = document.getElementById('scriptQrDownloadBtn');
    const qrWhatsappBtn = document.getElementById('scriptQrWhatsappBtn');
    const qrDoneBtn = document.getElementById('scriptQrDoneBtn');
    const qrRefreshBtn = document.getElementById('scriptQrRefreshBtn');
    const copyOrderIdBtn = document.getElementById('scriptCopyOrderIdBtn');
    const qrAmtEl = document.getElementById('scriptQrAmount');
    const qrOrderIdEl = document.getElementById('scriptQrOrderId');
    const qrStatusBox = document.getElementById('scriptQrStatusBox');
    const qrTimerEl = document.getElementById('scriptQrTimer');

    if (copyOrderIdBtn) {
      copyOrderIdBtn.addEventListener('click', async () => {
        if (!currentOrderIdValue) return;
        let copied = false;
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(currentOrderIdValue);
            copied = true;
          }
        } catch (_) {}
        if (!copied) {
          const ta = document.createElement('textarea');
          ta.value = currentOrderIdValue;
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          try { document.execCommand('copy'); copied = true; } catch (_) {}
          document.body.removeChild(ta);
        }
        if (copied) {
          copyOrderIdBtn.textContent = '✓';
          setTimeout(() => { copyOrderIdBtn.textContent = 'Copy'; }, 1000);
        }
      });
    }

    const showQrExpiredState = () => {
      if (qrPollInterval) { clearInterval(qrPollInterval); qrPollInterval = null; }
      if (qrTimerInterval) { clearInterval(qrTimerInterval); qrTimerInterval = null; }
      if (qrTimerEl) qrTimerEl.textContent = '00:00';
      if (qrImgWrap) qrImgWrap.classList.add('hidden');
      if (qrExpireNote) qrExpireNote.classList.add('hidden');
      if (qrImgEl) qrImgEl.src = '';
      if (qrExpiredBox) qrExpiredBox.classList.remove('hidden');
      if (qrStatusBox) {
        qrStatusBox.className = 'rounded-xl bg-red-50 border border-red-200 px-4 py-2.5 text-xs font-semibold text-red-700';
        qrStatusBox.textContent = 'Session expired. Click "Generate New QR Code" above.';
      }
    };

    const clearSuccessTimers = () => {
      if (successCloseTimer) { clearTimeout(successCloseTimer); successCloseTimer = null; }
      if (successCountdownInterval) { clearInterval(successCountdownInterval); successCountdownInterval = null; }
    };

    const resetQrState = () => {
      if (qrPollInterval) { clearInterval(qrPollInterval); qrPollInterval = null; }
      if (qrTimerInterval) { clearInterval(qrTimerInterval); qrTimerInterval = null; }
      clearSuccessTimers();
      currentOrderIdValue = '';
      if (orderFormWrap) orderFormWrap.classList.remove('hidden');
      if (qrPaymentView) qrPaymentView.classList.add('hidden');
      if (qrPendingHeader) qrPendingHeader.classList.remove('hidden');
      if (qrImgWrap) qrImgWrap.classList.remove('hidden');
      if (qrExpireNote) qrExpireNote.classList.remove('hidden');
      if (qrExpiredBox) qrExpiredBox.classList.add('hidden');
      if (qrSuccessBox) qrSuccessBox.classList.add('hidden');
      if (qrStatusBox) qrStatusBox.classList.remove('hidden');
      if (payGetBtn) { payGetBtn.disabled = false; }
      if (payGetText) { payGetText.textContent = 'Pay & Get'; }
    };

    if (qrRefreshBtn) {
      qrRefreshBtn.addEventListener('click', () => {
        if (payGetBtn) {
          payGetBtn.disabled = false;
          payGetBtn.click();
        }
      });
    }

    const openScriptModal = (item) => {
      resetQrState();
      activeItem = item;

      const has1M = Boolean(item.price && String(item.price).trim());
      const has3M = Boolean(item.price3Months && String(item.price3Months).trim());
      const hasPerm = Boolean(item.pricePermanent && String(item.pricePermanent).trim());

      activePlanPrices = {
        '1 Month': has1M ? String(item.price).trim() : '',
        '3 Months': has3M ? String(item.price3Months).trim() : '',
        'Permanent': hasPerm ? String(item.pricePermanent).trim() : '',
      };

      const planVisibility = {
        '1 Month': Boolean(activePlanPrices['1 Month']),
        '3 Months': Boolean(activePlanPrices['3 Months']),
        'Permanent': Boolean(activePlanPrices['Permanent']),
      };

      let firstVisibleRadio = null;
      planOptions.forEach((label) => {
        const input = label.querySelector('input[name="scriptPlan"]');
        const planName = input ? input.value : '';
        const isVisible = Boolean(planVisibility[planName]);
        label.classList.toggle('hidden', !isVisible);
        if (input) {
          input.disabled = !isVisible;
          if (isVisible && !firstVisibleRadio) firstVisibleRadio = input;
        }
      });

      if (modalCategory) modalCategory.textContent = item.categoryLabel || 'Script';
      if (modalMeta) modalMeta.textContent = `${item.version || 'v1.0'} • ${item.license || 'Commercial License'}`;
      if (modalTitle) modalTitle.textContent = item.title || '';
      if (modalDesc) modalDesc.textContent = item.shortDesc || '';

      if (modalFeatures) {
        modalFeatures.innerHTML = '';
        (item.features || []).forEach((feat) => {
          const li = document.createElement('li');
          li.className = 'flex items-start gap-2 text-xs text-slate-700';
          li.innerHTML = '<svg class="w-3.5 h-3.5 text-blue-600 shrink-0 mt-0.5" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M20 6 9 17l-5-5"/></svg>';
          const span = document.createElement('span');
          span.textContent = feat;
          li.appendChild(span);
          modalFeatures.appendChild(li);
        });
      }

      if (modalTags) {
        modalTags.innerHTML = '';
        (item.techTags || []).forEach((tag) => {
          const span = document.createElement('span');
          span.className = 'rounded-md bg-white border border-slate-200 px-2 py-0.5 text-[11px] font-medium text-slate-700';
          span.textContent = tag;
          modalTags.appendChild(span);
        });
      }

      if (price1MonthEl) price1MonthEl.textContent = activePlanPrices['1 Month'];
      if (price3MonthsEl) price3MonthsEl.textContent = activePlanPrices['3 Months'];
      if (pricePermanentEl) pricePermanentEl.textContent = activePlanPrices['Permanent'];

      if (firstVisibleRadio) firstVisibleRadio.checked = true;
      else if (planRadios[0]) planRadios[0].checked = true;
      clearAllFieldErrors();
      updatePlanSelectionUI();

      if (scriptModal) {
        scriptModal.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
      }
    };

    const closeScriptModal = () => {
      clearSuccessTimers();
      if (qrPollInterval) { clearInterval(qrPollInterval); qrPollInterval = null; }
      if (qrTimerInterval) { clearInterval(qrTimerInterval); qrTimerInterval = null; }
      if (scriptModal) {
        scriptModal.classList.add('hidden');
      }
      document.body.style.overflow = '';
    };

    if (singlePageItem) {
      openScriptModal(singlePageItem);
    }

    document.querySelectorAll('.mkt-open-modal').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-script-id');
        const found = catalogItems.find((x) => String(x.id) === String(id));
        if (found) openScriptModal(found);
      });
    });

    planRadios.forEach((radio) => {
      radio.addEventListener('change', updatePlanSelectionUI);
    });

    if (qrDoneBtn) {
      qrDoneBtn.addEventListener('click', () => {
        closeScriptModal();
        resetQrState();
      });
    }

    if (closeModalBtn) {
      closeModalBtn.addEventListener('click', closeScriptModal);
    }

    if (scriptModal) {
      scriptModal.addEventListener('click', (e) => {
        if (e.target === scriptModal) closeScriptModal();
      });
    }

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && scriptModal && !scriptModal.classList.contains('hidden')) {
        closeScriptModal();
      }
    });

    if (payGetBtn) {
      payGetBtn.addEventListener('click', () => {
        if (!activeItem) return;

        const name = (buyerNameInput ? buyerNameInput.value : '').trim();
        const email = (buyerEmailInput ? buyerEmailInput.value : '').trim();
        const phone = (buyerPhoneInput ? buyerPhoneInput.value : '').trim();
        const whatsapp = (buyerWhatsappInput ? buyerWhatsappInput.value : '').trim();
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        let firstInvalid = null;

        if (!name) {
          setFieldError(buyerNameInput, buyerNameError, 'This is a required field.');
          if (!firstInvalid) firstInvalid = buyerNameInput;
        } else {
          setFieldError(buyerNameInput, buyerNameError, '');
        }

        if (!email) {
          setFieldError(buyerEmailInput, buyerEmailError, 'This is a required field.');
          if (!firstInvalid) firstInvalid = buyerEmailInput;
        } else if (!emailRegex.test(email)) {
          setFieldError(buyerEmailInput, buyerEmailError, 'Please enter a valid email address.');
          if (!firstInvalid) firstInvalid = buyerEmailInput;
        } else {
          setFieldError(buyerEmailInput, buyerEmailError, '');
        }

        if (!phone) {
          setFieldError(buyerPhoneInput, buyerPhoneError, 'This is a required field.');
          if (!firstInvalid) firstInvalid = buyerPhoneInput;
        } else {
          setFieldError(buyerPhoneInput, buyerPhoneError, '');
        }

        if (!whatsapp) {
          setFieldError(buyerWhatsappInput, buyerWhatsappError, 'This is a required field.');
          if (!firstInvalid) firstInvalid = buyerWhatsappInput;
        } else {
          setFieldError(buyerWhatsappInput, buyerWhatsappError, '');
        }

        if (firstInvalid) {
          firstInvalid.focus();
          return;
        }

        const checkedRadio = planRadios.find((r) => r.checked) || planRadios[0];
        const selectedPlan = checkedRadio ? checkedRadio.value : '1 Month';
        const selectedPrice = activePlanPrices[selectedPlan] || activeItem.price;
        const waNum = payGetBtn.getAttribute('data-wa') || '';

        payGetBtn.disabled = true;
        if (payGetText) payGetText.textContent = 'Generating QR...';

        fetch('/api/orders', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            scriptId: activeItem.id || '',
            scriptTitle: activeItem.title || '',
            plan: selectedPlan,
            price: selectedPrice,
            name,
            email,
            phone,
            whatsapp,
          }),
        })
        .then((res) => res.json())
        .then((data) => {
          if (data && data.payment && data.payment.qrImage) {
            if (qrPollInterval) { clearInterval(qrPollInterval); qrPollInterval = null; }
            if (qrTimerInterval) { clearInterval(qrTimerInterval); qrTimerInterval = null; }
            currentOrderIdValue = data.payment.orderId || '';
            if (orderFormWrap) orderFormWrap.classList.add('hidden');
            if (qrPaymentView) qrPaymentView.classList.remove('hidden');
            if (qrPendingHeader) qrPendingHeader.classList.remove('hidden');
            if (qrImgWrap) qrImgWrap.classList.remove('hidden');
            if (qrExpireNote) qrExpireNote.classList.remove('hidden');
            if (qrExpiredBox) qrExpiredBox.classList.add('hidden');
            if (qrSuccessBox) qrSuccessBox.classList.add('hidden');
            if (qrStatusBox) qrStatusBox.classList.remove('hidden');
            if (qrImgEl) qrImgEl.src = data.payment.qrImage;
            if (qrAmtEl) qrAmtEl.textContent = '₹' + data.payment.amount;
            if (qrOrderIdEl) qrOrderIdEl.textContent = 'Order ID: ' + data.payment.orderId;
            if (qrStatusBox) {
              qrStatusBox.className = 'rounded-xl bg-blue-50 border border-blue-200 px-4 py-2.5 text-xs font-semibold text-blue-700';
              qrStatusBox.textContent = 'Waiting for payment confirmation...';
            }

            let secs = data.payment.expiresIn || 180;
            const updateTimerText = () => {
              const m = String(Math.floor(secs / 60)).padStart(2, '0');
              const s = String(secs % 60).padStart(2, '0');
              if (qrTimerEl) qrTimerEl.textContent = m + ':' + s;
            };
            updateTimerText();
            qrTimerInterval = setInterval(() => {
              secs--;
              if (secs <= 0) {
                showQrExpiredState();
              } else {
                updateTimerText();
              }
            }, 1000);

            qrPollInterval = setInterval(async () => {
              try {
                const stRes = await fetch('/api/orders/' + encodeURIComponent(data.payment.orderId) + '/status');
                const st = await stRes.json();
                if (st.status === 'paid' || st.status === 'delivered') {
                  clearInterval(qrPollInterval);
                  qrPollInterval = null;
                  clearInterval(qrTimerInterval);
                  qrTimerInterval = null;
                  clearSuccessTimers();

                  if (qrTimerEl) qrTimerEl.textContent = 'Verified';
                  if (qrPendingHeader) qrPendingHeader.classList.add('hidden');
                  if (qrImgWrap) qrImgWrap.classList.add('hidden');
                  if (qrExpireNote) qrExpireNote.classList.add('hidden');
                  if (qrImgEl) qrImgEl.src = '';
                  if (qrExpiredBox) qrExpiredBox.classList.add('hidden');
                  if (qrStatusBox) qrStatusBox.classList.add('hidden');

                  if (qrSuccessProduct) qrSuccessProduct.textContent = activeItem.title || 'Script';
                  if (qrSuccessPlan) qrSuccessPlan.textContent = selectedPlan;
                  if (qrSuccessAmount) qrSuccessAmount.textContent = '₹' + data.payment.amount;
                  if (qrSuccessOrderId) qrSuccessOrderId.textContent = st.orderId || data.payment.orderId;
                  if (qrSuccessUtr) qrSuccessUtr.textContent = st.utr || 'UPI';

                  const isPermanentPlan = String(selectedPlan || '').toLowerCase() === 'permanent';
                  if (qrSuccessDelivery) {
                    if (isPermanentPlan) {
                      qrSuccessDelivery.textContent = `Your Permanent license package (.zip) is being sent to ${email} (check your inbox or spam folder). You can also download it directly below.`;
                    } else {
                      qrSuccessDelivery.textContent = `Your ${selectedPlan} license is confirmed! Our team will send your access & setup instructions on WhatsApp (${whatsapp}) and Email (${email}) shortly.`;
                    }
                  }

                  if (qrDownloadBtn) {
                    if (isPermanentPlan && st.downloadUrl) {
                      qrDownloadBtn.href = st.downloadUrl;
                      qrDownloadBtn.classList.remove('hidden');
                    } else {
                      qrDownloadBtn.href = '#';
                      qrDownloadBtn.classList.add('hidden');
                    }
                  }

                  if (qrWhatsappBtn) {
                    if (waNum) {
                      const waText = `Hi Pawan, my payment is verified!\nOrder ID: ${st.orderId || data.payment.orderId}\nProduct: ${activeItem.title}\nPlan: ${selectedPlan}\nUTR: ${st.utr || 'UPI'}\nEmail: ${email}`;
                      qrWhatsappBtn.href = `https://wa.me/${waNum}?text=${encodeURIComponent(waText)}`;
                      qrWhatsappBtn.classList.remove('hidden');
                    } else {
                      qrWhatsappBtn.classList.add('hidden');
                    }
                  }

                  if (qrSuccessBox) qrSuccessBox.classList.remove('hidden');
                } else if (st.status === 'expired') {
                  showQrExpiredState();
                }
              } catch (_) {}
            }, 3000);
            return;
          }

          payGetBtn.disabled = false;
          if (payGetText) payGetText.textContent = 'Pay & Get';
          if (activeItem.buyUrl) {
            window.open(activeItem.buyUrl, '_blank', 'noopener,noreferrer');
            return;
          }
          if (waNum) {
            const msg = `Hi Pawan, I want to purchase "${activeItem.title}" (${selectedPlan} Plan - ${selectedPrice}).\nName: ${name}\nPhone: ${phone}\nWhatsApp: ${whatsapp}\nEmail: ${email}`;
            window.open(`https://wa.me/${waNum}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
            return;
          }
          window.location.href = '/#contact';
        })
        .catch(() => {
          payGetBtn.disabled = false;
          if (payGetText) payGetText.textContent = 'Pay & Get';
        });
      });
    }
  }

  // 11. Mobile Services Book-Page Flip Deck (Top-Left Corner Bend)
  const servicesDeck = document.getElementById('servicesDeck');
  if (servicesDeck) {
    const serviceCards = Array.from(servicesDeck.querySelectorAll('.service-book-card'));
    const pageCounterEl = document.getElementById('servicePageCounter');
    const totalServices = serviceCards.length;
    let activeServiceIdx = 0;
    let isFlippingService = false;

    const isMobileDeck = () => window.innerWidth < 640 && totalServices > 1;

    const syncServicesDeckLayout = () => {
      if (!isMobileDeck()) {
        servicesDeck.style.height = '';
        serviceCards.forEach((card) => {
          card.style.transform = '';
          card.style.zIndex = '';
          card.style.opacity = '';
          card.style.pointerEvents = '';
          card.classList.remove('is-flipping-left', 'is-flipping-right');
        });
        return;
      }

      let maxHeight = 290;
      serviceCards.forEach((card) => {
        const prevH = card.style.height;
        const prevB = card.style.bottom;
        card.style.height = 'auto';
        card.style.bottom = 'auto';
        maxHeight = Math.max(maxHeight, card.scrollHeight);
        card.style.height = prevH;
        card.style.bottom = prevB;
      });
      servicesDeck.style.height = `${maxHeight}px`;

      serviceCards.forEach((card, idx) => {
        const offset = (idx - activeServiceIdx + totalServices) % totalServices;
        if (offset === 0) {
          card.style.transform = 'translate3d(0px, 0px, 0px) rotate(4.5deg) scale(1)';
          card.style.zIndex = '30';
          card.style.opacity = '1';
          card.style.pointerEvents = 'auto';
        } else if (offset === 1) {
          card.style.transform = 'translate3d(0px, 0px, 0px) rotate(0deg) scale(1)';
          card.style.zIndex = '20';
          card.style.opacity = '1';
          card.style.pointerEvents = 'none';
        } else {
          card.style.transform = 'translate3d(0px, 0px, 0px) rotate(0deg) scale(1)';
          card.style.zIndex = '1';
          card.style.opacity = '0';
          card.style.pointerEvents = 'none';
        }
      });

      if (pageCounterEl) {
        pageCounterEl.textContent = `Page ${activeServiceIdx + 1} / ${totalServices}`;
      }
    };

    const flipToNextServicePage = (direction) => {
      if (!isMobileDeck() || isFlippingService) return;
      isFlippingService = true;

      if (direction === 'right') {
        // Left-to-Right swipe: bring the back/previous page forward onto the top
        const prevIdx = (activeServiceIdx - 1 + totalServices) % totalServices;
        const backCard = serviceCards[prevIdx];
        backCard.style.opacity = '1';
        backCard.style.zIndex = '45';
        backCard.classList.add('is-flipping-right');

        setTimeout(() => {
          backCard.classList.remove('is-flipping-right');
          activeServiceIdx = prevIdx;
          syncServicesDeckLayout();
          isFlippingService = false;
        }, 480);
      } else {
        // Right-to-Left swipe: flip the top page away and send it to the back
        const topCard = serviceCards[activeServiceIdx];
        topCard.classList.add('is-flipping-left');

        setTimeout(() => {
          topCard.classList.remove('is-flipping-left');
          activeServiceIdx = (activeServiceIdx + 1) % totalServices;
          syncServicesDeckLayout();
          isFlippingService = false;
        }, 480);
      }
    };

    let svcTouchStartX = 0;
    let svcTouchStartY = 0;

    servicesDeck.addEventListener('touchstart', (e) => {
      if (!isMobileDeck()) return;
      svcTouchStartX = e.changedTouches[0].clientX;
      svcTouchStartY = e.changedTouches[0].clientY;
    }, { passive: true });

    servicesDeck.addEventListener('touchend', (e) => {
      if (!isMobileDeck()) return;
      const diffX = e.changedTouches[0].clientX - svcTouchStartX;
      const diffY = e.changedTouches[0].clientY - svcTouchStartY;
      if (Math.abs(diffX) > 35 && Math.abs(diffX) > Math.abs(diffY)) {
        flipToNextServicePage(diffX > 0 ? 'right' : 'left');
      }
    }, { passive: true });

    syncServicesDeckLayout();
    window.addEventListener('resize', syncServicesDeckLayout);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(syncServicesDeckLayout).catch(() => {});
    }
  }
});
