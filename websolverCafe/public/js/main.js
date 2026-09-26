// WebSolverCafe - Frontend Interactive Scripts

document.addEventListener('DOMContentLoaded', () => {
  // 1. Navbar Scroll Effect
  const header = document.querySelector('header');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 20) {
      header?.classList.add('bg-[#060F1A]/95', 'backdrop-blur-xl', 'border-b', 'border-gold-500/15', 'shadow-xl');
    } else {
      header?.classList.remove('bg-[#060F1A]/95', 'backdrop-blur-xl', 'border-b', 'border-gold-500/15', 'shadow-xl');
    }
  });

  // 2. Mobile Menu Toggle
  const mobileToggle = document.getElementById('mobileMenuToggle');
  const mobileDrawer = document.getElementById('mobileDrawer');
  if (mobileToggle && mobileDrawer) {
    mobileToggle.addEventListener('click', () => {
      mobileDrawer.classList.toggle('hidden');
    });
  }

  // 3. Services Dropdown Toggle (Desktop)
  const servicesTrigger = document.getElementById('servicesDropdownTrigger');
  const servicesMenu = document.getElementById('servicesDropdownMenu');
  if (servicesTrigger && servicesMenu) {
    let timeout;
    const showMenu = () => {
      clearTimeout(timeout);
      servicesMenu.classList.remove('hidden');
    };
    const hideMenu = () => {
      timeout = setTimeout(() => {
        servicesMenu.classList.add('hidden');
      }, 150);
    };

    servicesTrigger.addEventListener('mouseenter', showMenu);
    servicesTrigger.addEventListener('mouseleave', hideMenu);
    servicesMenu.addEventListener('mouseenter', showMenu);
    servicesMenu.addEventListener('mouseleave', hideMenu);
  }

  // 3b. Company Dropdown Toggle (Desktop)
  const companyTrigger = document.getElementById('companyDropdownTrigger');
  const companyMenu = document.getElementById('companyDropdownMenu');
  if (companyTrigger && companyMenu) {
    let timeout;
    const showMenu = () => {
      clearTimeout(timeout);
      companyMenu.classList.remove('hidden');
    };
    const hideMenu = () => {
      timeout = setTimeout(() => {
        companyMenu.classList.add('hidden');
      }, 150);
    };

    companyTrigger.addEventListener('mouseenter', showMenu);
    companyTrigger.addEventListener('mouseleave', hideMenu);
    companyMenu.addEventListener('mouseenter', showMenu);
    companyMenu.addEventListener('mouseleave', hideMenu);

    // Also support click toggle on button
    const btn = companyTrigger.querySelector('button');
    if (btn) {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        companyMenu.classList.toggle('hidden');
      });
    }

    document.addEventListener('click', (e) => {
      if (!companyTrigger.contains(e.target)) {
        companyMenu.classList.add('hidden');
      }
    });
  }

  // 4. Portfolio Filter Tabs
  const filterBtns = document.querySelectorAll('.portfolio-filter-btn');
  const projectCards = document.querySelectorAll('.portfolio-card');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => {
        b.classList.remove('btn-gold', 'shadow-md');
        b.classList.add('bg-[#060F1A]', 'text-slate-300', 'border', 'border-white/5');
      });

      btn.classList.add('btn-gold', 'shadow-md');
      btn.classList.remove('bg-[#060F1A]', 'text-slate-300', 'border', 'border-white/5');

      const cat = btn.getAttribute('data-filter');
      projectCards.forEach(card => {
        if (cat === 'all' || card.getAttribute('data-category') === cat) {
          card.style.display = 'flex';
        } else {
          card.style.display = 'none';
        }
      });
    });
  });

  // 5. Service Modal Popup Handler
  const serviceModal = document.getElementById('serviceModal');
  const modalCloseBtns = document.querySelectorAll('.close-service-modal');
  const viewDetailBtns = document.querySelectorAll('.btn-view-service-detail');

  if (serviceModal) {
    viewDetailBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const rawData = btn.getAttribute('data-service');
        if (!rawData) return;
        try {
          const service = JSON.parse(rawData);
          document.getElementById('modalServiceTitle').textContent = service.title;
          document.getElementById('modalServiceSubtitle').textContent = service.subtitle;
          document.getElementById('modalServiceDesc').textContent = service.fullDesc || service.shortDesc;
          
          // Deliverables
          const delContainer = document.getElementById('modalServiceDeliverables');
          delContainer.innerHTML = '';
          (service.deliverables || []).forEach(d => {
            const div = document.createElement('div');
            div.className = 'flex items-start gap-2 text-xs text-slate-300';
            div.innerHTML = `<svg class="w-3.5 h-3.5 text-blue-400 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7"/></svg> <span>${d}</span>`;
            delContainer.appendChild(div);
          });

          // Features
          const featContainer = document.getElementById('modalServiceFeatures');
          featContainer.innerHTML = '';
          (service.features || []).forEach(f => {
            const div = document.createElement('div');
            div.className = 'p-2.5 rounded-xl bg-[#060F1A] border border-white/5 text-xs text-slate-300 flex items-center gap-2';
            div.innerHTML = `<span class="w-1.5 h-1.5 rounded-full bg-gold-400"></span> <span>${f}</span>`;
            featContainer.appendChild(div);
          });

          // WhatsApp CTA inside modal
          const whatsappBtn = document.getElementById('modalWhatsAppBtn');
          if (whatsappBtn) {
            const num = whatsappBtn.getAttribute('data-phone') || '919999999999';
            const msg = encodeURIComponent(`Hi WebSolverCafe, I want to discuss your service: ${service.title}.`);
            whatsappBtn.href = `https://wa.me/${num}?text=${msg}`;
          }

          // Start Project inside modal
          const startBtn = document.getElementById('modalStartBtn');
          if (startBtn) {
            startBtn.onclick = () => {
              serviceModal.classList.add('hidden');
              const contactSec = document.getElementById('contact');
              if (contactSec) {
                contactSec.scrollIntoView({ behavior: 'smooth' });
                const serviceSelect = document.getElementById('contactServiceSelect');
                if (serviceSelect) serviceSelect.value = service.title;
              }
            };
          }

          serviceModal.classList.remove('hidden');
        } catch (e) {
          console.error('Error opening service modal:', e);
        }
      });
    });

    modalCloseBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        serviceModal.classList.add('hidden');
      });
    });

    serviceModal.addEventListener('click', (e) => {
      if (e.target === serviceModal) {
        serviceModal.classList.add('hidden');
      }
    });
  }

  // 6. Form Submission Handlers (Hero Form & Contact Form)
  const handleLeadSubmit = (formId, successId) => {
    const form = document.getElementById(formId);
    const successBox = document.getElementById(successId);
    if (!form || !successBox) return;

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const submitBtn = form.querySelector('button[type="submit"]');
      if (submitBtn) submitBtn.disabled = true;

      const formData = new FormData(form);
      const data = Object.fromEntries(formData.entries());

      try {
        const res = await fetch('/api/leads', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data)
        });

        if (res.ok) {
          form.classList.add('hidden');
          successBox.classList.remove('hidden');
        } else {
          alert('Submission failed. Please try again or chat on WhatsApp.');
          if (submitBtn) submitBtn.disabled = false;
        }
      } catch (err) {
        console.error(err);
        alert('Network error. Please chat with us on WhatsApp.');
        if (submitBtn) submitBtn.disabled = false;
      }
    });
  };

  handleLeadSubmit('heroLeadForm', 'heroLeadSuccess');
  handleLeadSubmit('contactLeadForm', 'contactLeadSuccess');

  // 7. Floating AI Assistant Widget
  const aiWidget = document.getElementById('aiAssistantWidget');
  const aiToggleBtn = document.getElementById('aiAssistantToggle');
  const aiChatPanel = document.getElementById('aiChatPanel');
  const aiCloseBtn = document.getElementById('aiAssistantClose');
  const aiForm = document.getElementById('aiChatForm');
  const aiInput = document.getElementById('aiChatInput');
  const aiMessages = document.getElementById('aiChatMessages');
  const quickPromptBtns = document.querySelectorAll('.ai-quick-prompt');

  if (aiToggleBtn && aiChatPanel) {
    aiToggleBtn.addEventListener('click', () => {
      aiChatPanel.classList.remove('hidden');
      aiToggleBtn.classList.add('hidden');
      aiMessages.scrollTop = aiMessages.scrollHeight;
    });

    aiCloseBtn?.addEventListener('click', () => {
      aiChatPanel.classList.add('hidden');
      aiToggleBtn.classList.remove('hidden');
    });

    const sendAiMessage = (query) => {
      if (!query.trim()) return;

      // Add user message
      const userDiv = document.createElement('div');
      userDiv.className = 'flex gap-2.5 justify-end';
      userDiv.innerHTML = `
        <div class="p-3 rounded-2xl max-w-[80%] leading-relaxed btn-gold text-[#060F1A] font-medium rounded-tr-xs">
          <p>${escapeHtml(query)}</p>
          <span class="block text-[9px] mt-1 text-black/60 text-right">Just now</span>
        </div>
      `;
      aiMessages.appendChild(userDiv);
      aiMessages.scrollTop = aiMessages.scrollHeight;

      // Typing indicator
      const typingDiv = document.createElement('div');
      typingDiv.className = 'flex items-center gap-2 text-slate-400 text-[11px] pl-8';
      typingDiv.id = 'aiTypingIndicator';
      typingDiv.innerHTML = `
        <span class="w-1.5 h-1.5 rounded-full bg-gold-400 animate-bounce"></span>
        <span class="w-1.5 h-1.5 rounded-full bg-gold-400 animate-bounce"></span>
        <span class="w-1.5 h-1.5 rounded-full bg-gold-400 animate-bounce"></span>
        <span>AI typing...</span>
      `;
      aiMessages.appendChild(typingDiv);
      aiMessages.scrollTop = aiMessages.scrollHeight;

      // Intelligent reply lookup
      setTimeout(() => {
        typingDiv.remove();
        let reply = 'Thank you for your question! We specialize in custom software, mobile apps, and AI agents. For an immediate quote or roadmap, please submit our project form above or chat directly with our technical lead on WhatsApp.';

        const lower = query.toLowerCase();
        if (lower.includes('service') || lower.includes('what do you do') || lower.includes('offer')) {
          reply = 'We specialize in 5 core digital engineering services: 1) Custom Web Development (Next.js & full-stack apps), 2) Android App Development (Native Kotlin & Play Store), 3) iOS App Development (Swift & SwiftUI), 4) AI Agents & Automation (Custom GPT-4 & RAG workflows), and 5) WordPress Websites & WooCommerce stores. Which service would you like to explore?';
        } else if (lower.includes('cost') || lower.includes('price') || lower.includes('pricing') || lower.includes('how much') || lower.includes('budget')) {
          reply = 'Our pricing is project-based and structured in transparent milestones with zero surprise fees. Typical projects range from $1,500 for focused WordPress builds to $5,000 - $15,000+ for custom mobile apps, SaaS platforms, or enterprise AI agents. You can get an instant estimate by submitting the project form above!';
        } else if (lower.includes('time') || lower.includes('timeline') || lower.includes('how long') || lower.includes('weeks')) {
          reply = 'Most projects are delivered in 2 to 8 weeks depending on scope. WordPress sites take 2-4 weeks, native mobile apps take 4-8 weeks, and custom web or AI agent solutions typically take 3-6 weeks. We follow strict bi-weekly agile sprints with live demo links every Friday!';
        } else if (lower.includes('ai') || lower.includes('agent') || lower.includes('automation') || lower.includes('gpt')) {
          reply = 'Our AI engineering team builds autonomous agents, custom RAG systems for private company documents, customer support bots, and automated workflows using OpenAI GPT-4, Claude, LangChain, and Python. They operate 24/7 to reduce overhead and boost revenue!';
        } else if (lower.includes('mobile') || lower.includes('app') || lower.includes('android') || lower.includes('ios')) {
          reply = 'We build native Android apps (Kotlin, Jetpack Compose) and native iOS apps (Swift, SwiftUI), with full Google Play Store and Apple App Store submission management, in-app payments, and push notifications.';
        }

        const botDiv = document.createElement('div');
        botDiv.className = 'flex gap-2.5 justify-start';
        botDiv.innerHTML = `
          <div class="w-6 h-6 rounded-lg bg-[#060F1A] border border-blue-500/20 text-blue-400 flex items-center justify-center shrink-0 mt-0.5">
            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="2" stroke-width="2"/><rect x="9" y="9" width="6" height="6" stroke-width="2"/></svg>
          </div>
          <div class="p-3 rounded-2xl max-w-[80%] leading-relaxed bg-[#060F1A]/90 border border-white/10 text-slate-200 rounded-tl-xs">
            <p>${escapeHtml(reply)}</p>
            <span class="block text-[9px] mt-1 text-slate-500">Just now</span>
          </div>
        `;
        aiMessages.appendChild(botDiv);
        aiMessages.scrollTop = aiMessages.scrollHeight;
      }, 500);
    };

    aiForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      const text = aiInput.value.trim();
      if (text) {
        sendAiMessage(text);
        aiInput.value = '';
      }
    });

    quickPromptBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        sendAiMessage(btn.textContent.trim());
      });
    });
  }

  // 8. Scroll to Top
  const scrollTopBtn = document.getElementById('scrollTopBtn');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 400) {
      scrollTopBtn?.classList.remove('hidden');
    } else {
      scrollTopBtn?.classList.add('hidden');
    }
  });

  scrollTopBtn?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // 9. Distinct Scroll Reveal Observer
  const revealElements = document.querySelectorAll('.scroll-reveal');
  if ('IntersectionObserver' in window && revealElements.length > 0) {
    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          
          // Trigger counter if present
          const counterEl = entry.target.querySelector('[data-counter-target]');
          if (counterEl) {
            animateCounter(counterEl);
          } else if (entry.target.hasAttribute('data-counter-target')) {
            animateCounter(entry.target);
          }

          obs.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.12,
      rootMargin: '0px 0px -40px 0px'
    });

    revealElements.forEach(el => observer.observe(el));
  } else {
    revealElements.forEach(el => el.classList.add('is-revealed'));
  }

  function animateCounter(el) {
    if (el.getAttribute('data-counted') === 'true') return;
    el.setAttribute('data-counted', 'true');
    const targetStr = el.getAttribute('data-counter-target') || el.textContent.trim();
    const numericPart = parseInt(targetStr.replace(/[^0-9]/g, ''), 10);
    const suffix = targetStr.replace(/[0-9]/g, '');
    if (isNaN(numericPart)) return;

    let start = 0;
    const duration = 1200;
    const stepTime = 20;
    const steps = duration / stepTime;
    const increment = numericPart / steps;

    const timer = setInterval(() => {
      start += increment;
      if (start >= numericPart) {
        el.textContent = numericPart + suffix;
        clearInterval(timer);
      } else {
        el.textContent = Math.floor(start) + suffix;
      }
    }, stepTime);
  }

  function escapeHtml(str) {
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
});
