  // Contact form -> submits to Formspree so messages actually land in your inbox.
  // Sign up free at https://formspree.io, create a form, and replace YOUR_FORM_ID in the form's action attribute above.
  const contactForm = document.getElementById('contactForm');
  const cfStatus = document.getElementById('cf-status');
  if(contactForm){
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = document.getElementById('cf-name').value;
      const email = document.getElementById('cf-email').value;
      const phone = document.getElementById('cf-phone').value;
      const message = document.getElementById('cf-message').value;
      const actionUrl = contactForm.getAttribute('action');
      const submitBtn = contactForm.querySelector('.btn-submit');

      // Formspree not configured yet -> fall back to opening a pre-filled email

      if(!actionUrl || actionUrl.includes('YOUR_FORM_ID')){
        const body = `Name: ${name}\nEmail: ${email}\nPhone: ${phone}\n\n${message}`;
        window.location.href = `mailto:sanjeevansanjeevan37@gmail.com?subject=Portfolio Contact from ${encodeURIComponent(name)}&body=${encodeURIComponent(body)}`;
        return;
      }

      submitBtn.style.opacity = '0.6';
      cfStatus.textContent = 'Sending...';
      try{
        const res = await fetch(actionUrl, {
          method: 'POST',
          headers: { 'Accept': 'application/json' },
          body: new FormData(contactForm)
        });
        if(res.ok){
          cfStatus.textContent = "Thanks! Your message is on its way — I'll get back to you soon.";
          contactForm.reset();
        } else {
          cfStatus.textContent = 'Something went wrong — please try again or email me directly.';
        }
      } catch(err){
        cfStatus.textContent = 'Network error — please try again or email me directly.';
      } finally {
        submitBtn.style.opacity = '1';
      }
    });
  }

  // Jarvis HUD cycling status readout

  const hudLabel = document.getElementById('hudLabel');
  if(hudLabel){
    const hudMessages = ['Identity verified ✓', 'Scanning biometrics...', 'Status: online', 'System nominal', 'Access granted ✓'];
    let hudIndex = 0;
    setInterval(() => {
      hudIndex = (hudIndex + 1) % hudMessages.length;
      hudLabel.style.opacity = 0;
      setTimeout(() => {
        hudLabel.textContent = hudMessages[hudIndex];
        hudLabel.style.opacity = 1;
      }, 250);
    }, 2600);
  }

  // Nav scroll state

  const nav = document.getElementById('nav');
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 30);
  });

  // Mobile burger toggle (hamburger morphs into a cross/X — no separate close icon)

  const burger = document.getElementById('burger');
  const navLinks = document.getElementById('navLinks');

  function openMobileNav(){
    navLinks.classList.add('open');
    burger.classList.add('active');
  }
  function closeMobileNav(){
    navLinks.classList.remove('open');
    burger.classList.remove('active');
  }

  burger.addEventListener('click', () => {
    navLinks.classList.contains('open') ? closeMobileNav() : openMobileNav();
  });
  document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', closeMobileNav);
  });

  // Active link highlight on scroll

  const sections = document.querySelectorAll('section[id]');
  const navItems = document.querySelectorAll('.nav-link');
  const navObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if(entry.isIntersecting){
        navItems.forEach(a => a.classList.remove('active'));
        const match = document.querySelector('.nav-link[href="#' + entry.target.id + '"]');
        if(match) match.classList.add('active');
      }
    });
  }, { threshold: 0.4 });
  sections.forEach(sec => navObserver.observe(sec));

  // Reveal on scroll
  const revealEls = document.querySelectorAll('.reveal, .reveal-stagger, .skill-card');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if(entry.isIntersecting){
        entry.target.classList.add('in');
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
  revealEls.forEach(el => revealObserver.observe(el));

  // Skill cards: idle at 0% — hovering fills the ring and counts the number up; leaving resets to 0

  const RING_CIRCUMFERENCE = 314;
  document.querySelectorAll('.skill-card').forEach(card => {
    const pctEl = card.querySelector('.skill-card-pct');
    const ringFill = card.querySelector('.ring-fill');
    const target = parseFloat(card.getAttribute('data-pct')) || 0;
    let rafId = null;

    function animateTo(value, duration){
      if(rafId) cancelAnimationFrame(rafId);
      const startValue = parseFloat(pctEl.textContent) || 0;
      let start = null;
      function step(timestamp){
        if(!start) start = timestamp;
        const progress = Math.min((timestamp - start) / duration, 1);
        const eased = value > startValue ? 1 - Math.pow(1 - progress, 3) : 1 - progress;
        const current = Math.round(startValue + (value - startValue) * eased);
        pctEl.textContent = current + '%';
        if(ringFill){
          ringFill.style.strokeDashoffset = RING_CIRCUMFERENCE - (RING_CIRCUMFERENCE * current) / 100;
        }
        if(progress < 1){
          rafId = requestAnimationFrame(step);
        }
      }
      rafId = requestAnimationFrame(step);
    }

    card.addEventListener('mouseenter', () => animateTo(target, 650));
    card.addEventListener('mouseleave', () => animateTo(0, 400));

    // Touch devices have no hover — tap reveals the percentage, then resets after a pause

    let touchResetTimer = null;
    card.addEventListener('touchstart', () => {
      if(touchResetTimer) clearTimeout(touchResetTimer);
      animateTo(target, 650);
      touchResetTimer = setTimeout(() => animateTo(0, 400), 1800);
    }, { passive: true });
  });

  // Custom cursor glow (desktop only)

  const cursorDot = document.getElementById('cursorDot');
  if(window.matchMedia('(pointer: fine)').matches){
    window.addEventListener('mousemove', (e) => {
      cursorDot.style.left = e.clientX + 'px';
      cursorDot.style.top = e.clientY + 'px';
    });
    document.querySelectorAll('a, .tag').forEach(el => {
      el.addEventListener('mouseenter', () => {
        cursorDot.style.width = '36px';
        cursorDot.style.height = '36px';
      });
      el.addEventListener('mouseleave', () => {
        cursorDot.style.width = '18px';
        cursorDot.style.height = '18px';
      });
    });
  }
