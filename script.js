// ===== FINPILOT AI — LIGHT THEME PRESENTATION ENGINE =====

document.addEventListener('DOMContentLoaded', () => {
  const slides = document.querySelectorAll('.slide');
  const totalSlides = slides.length;
  let currentSlide = 1;
  let isTransitioning = false;

  const slideCounter = document.getElementById('slideCounter');
  const indicatorsContainer = document.getElementById('slideIndicators');
  const btnPrev = document.getElementById('btnPrev');
  const btnNext = document.getElementById('btnNext');
  const btnFullscreen = document.getElementById('btnFullscreen');
  const btnDownload = document.getElementById('btnDownload');
  const progressFill = document.getElementById('progressFill');

  if (btnFullscreen) {
    btnFullscreen.addEventListener('click', () => {
      document.body.classList.add('mobile-slideshow-active');
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().then(() => {
          if (screen.orientation && screen.orientation.lock) {
            screen.orientation.lock('landscape').catch(() => {});
          }
        }).catch(() => {});
      } else {
        document.exitFullscreen().catch(() => {});
      }
    });
    document.addEventListener('fullscreenchange', () => {
      if (!document.fullscreenElement) {
        document.body.classList.remove('mobile-slideshow-active');
      }
    });
  }

  // ===== ANIMATED BACKGROUND CANVAS =====
  const canvas = document.getElementById('bgCanvas');
  const ctx = canvas.getContext('2d');
  let particles = [];
  let animFrame;

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  function createParticles() {
    particles = [];
    const count = Math.floor((canvas.width * canvas.height) / 18000);
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        radius: Math.random() * 2 + 0.5,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        opacity: Math.random() * 0.3 + 0.05,
        hue: Math.random() > 0.5 ? 0 : 8,
      });
    }
  }

  function drawParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach((p) => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = `hsla(${p.hue}, 72%, 42%, ${p.opacity})`;
      ctx.fill();

      p.x += p.vx;
      p.y += p.vy;

      if (p.x < 0) p.x = canvas.width;
      if (p.x > canvas.width) p.x = 0;
      if (p.y < 0) p.y = canvas.height;
      if (p.y > canvas.height) p.y = 0;
    });

    // Draw connections
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 120) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `hsla(0, 65%, 40%, ${0.07 * (1 - dist / 120)})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }

    animFrame = requestAnimationFrame(drawParticles);
  }

  resizeCanvas();
  createParticles();
  drawParticles();
  window.addEventListener('resize', () => {
    resizeCanvas();
    createParticles();
  });

  // ===== INITIALIZE INDICATORS =====
  for (let i = 1; i <= totalSlides; i++) {
    const dot = document.createElement('div');
    dot.className = 'slide-indicator' + (i === 1 ? ' active' : '');
    dot.dataset.slide = i;
    dot.addEventListener('click', () => goToSlide(i));
    indicatorsContainer.appendChild(dot);
  }

  // ===== SLIDE NAVIGATION =====
  function goToSlide(n) {
    if (isTransitioning || n === currentSlide || n < 1 || n > totalSlides) return;
    isTransitioning = true;

    const direction = n > currentSlide ? 'forward' : 'backward';
    const currentEl = slides[currentSlide - 1];
    const nextEl = slides[n - 1];

    currentEl.classList.remove('active');
    currentEl.style.transform = direction === 'forward' ? 'translateX(-50px)' : 'translateX(50px)';
    currentEl.style.opacity = '0';

    nextEl.style.transform = direction === 'forward' ? 'translateX(50px)' : 'translateX(-50px)';
    nextEl.style.opacity = '0';
    nextEl.style.visibility = 'visible';

    requestAnimationFrame(() => {
      setTimeout(() => {
        currentEl.style.visibility = 'hidden';
        currentEl.style.transform = '';
        currentEl.style.opacity = '';

        nextEl.classList.add('active');
        nextEl.style.transform = '';
        nextEl.style.opacity = '';

        currentSlide = n;
        updateUI();
        animateCounters();
        isTransitioning = false;
      }, 50);
    });
  }

  function nextSlide() { if (currentSlide < totalSlides) goToSlide(currentSlide + 1); }
  function prevSlide() { if (currentSlide > 1) goToSlide(currentSlide - 1); }

  function updateUI() {
    slideCounter.textContent = `${String(currentSlide).padStart(2, '0')} / ${String(totalSlides).padStart(2, '0')}`;
    progressFill.style.width = `${(currentSlide / totalSlides) * 100}%`;

    document.querySelectorAll('.slide-indicator').forEach((dot) => {
      dot.classList.toggle('active', parseInt(dot.dataset.slide) === currentSlide);
    });

    btnPrev.style.opacity = currentSlide === 1 ? '0.3' : '1';
    btnPrev.style.pointerEvents = currentSlide === 1 ? 'none' : 'auto';
    btnNext.style.opacity = currentSlide === totalSlides ? '0.3' : '1';
    btnNext.style.pointerEvents = currentSlide === totalSlides ? 'none' : 'auto';
  }

  // ===== COUNTER ANIMATIONS =====
  function animateCounters() {
    const activeSlide = slides[currentSlide - 1];
    const counters = activeSlide.querySelectorAll('[data-count]');
    counters.forEach((el) => {
      const target = parseInt(el.dataset.count);
      const duration = 1500;
      const startTime = performance.now();
      const startVal = 0;

      function tick(now) {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.round(startVal + (target - startVal) * eased);
        if (progress < 1) requestAnimationFrame(tick);
      }

      requestAnimationFrame(tick);
    });
  }

  // ===== EVENT LISTENERS =====
  btnPrev.addEventListener('click', prevSlide);
  btnNext.addEventListener('click', nextSlide);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown' || e.key === ' ') {
      e.preventDefault();
      nextSlide();
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      prevSlide();
    } else if (e.key === 'Home') {
      e.preventDefault();
      goToSlide(1);
    } else if (e.key === 'End') {
      e.preventDefault();
      goToSlide(totalSlides);
    }
  });

  // Touch support
  let touchStartX = 0;
  document.addEventListener('touchstart', (e) => { touchStartX = e.changedTouches[0].screenX; }, { passive: true });
  document.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].screenX - touchStartX;
    if (Math.abs(dx) > 50) { dx < 0 ? nextSlide() : prevSlide(); }
  }, { passive: true });

  // Wheel
  let wheelLock = null;
  document.addEventListener('wheel', (e) => {
    if (wheelLock) return;
    wheelLock = setTimeout(() => { wheelLock = null; }, 800);
    e.deltaY > 0 ? nextSlide() : prevSlide();
  }, { passive: true });

  // Initialize
  slides[0].classList.add('active');
  updateUI();
  animateCounters();

  // ===== INTERACTIVE CARD GLOW =====
  document.querySelectorAll('.ai-card, .pillar-card, .domain-card, .ux-stage, .hf-branch').forEach((el) => {
    el.addEventListener('mousemove', (e) => {
      const rect = el.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      el.style.setProperty('--mouse-x', x + '%');
      el.style.setProperty('--mouse-y', y + '%');
    });
  });

  // ===== DOWNLOAD HANDLERS =====
  const btnDownloadPpt = document.getElementById('btnDownloadPpt') || document.getElementById('btnDownload');
  const btnDownloadPdf = document.getElementById('btnDownloadPdf');

  if (btnDownloadPpt) btnDownloadPpt.addEventListener('click', generatePPT);
  if (btnDownloadPdf) btnDownloadPdf.addEventListener('click', generatePDF);

  function prepareElementForCapture(el) {
    const restores = [];

    // Temporarily fix gradient text elements to prevent html2canvas green box rectangle bug
    const gradients = el.querySelectorAll('.text-gradient, .cstat-num, .cstat-pct, .pc-val, [class*="text-gradient"]');
    gradients.forEach((g) => {
      const origBg = g.style.background;
      const origBgImg = g.style.backgroundImage;
      const origClip = g.style.webkitBackgroundClip;
      const origFill = g.style.webkitTextFillColor;
      const origColor = g.style.color;

      g.style.background = 'none';
      g.style.backgroundImage = 'none';
      g.style.webkitBackgroundClip = 'border-box';
      g.style.webkitTextFillColor = '#059669';
      g.style.color = '#059669';

      restores.push(() => {
        g.style.background = origBg;
        g.style.backgroundImage = origBgImg;
        g.style.webkitBackgroundClip = origClip;
        g.style.webkitTextFillColor = origFill;
        g.style.color = origColor;
      });
    });

    // Ensure all animated child elements are 100% visible immediately
    const anims = el.querySelectorAll('.anim-up, .anim-left, .anim-right, .anim-scale');
    anims.forEach((a) => {
      const origOpacity = a.style.opacity;
      const origTransform = a.style.transform;
      const origTransition = a.style.transition;

      a.style.opacity = '1';
      a.style.transform = 'none';
      a.style.transition = 'none';

      restores.push(() => {
        a.style.opacity = origOpacity;
        a.style.transform = origTransform;
        a.style.transition = origTransition;
      });
    });

    // Fix <img> tags so html2canvas renders them 1:1 without missing or delayed images
    const imgs = el.querySelectorAll('img');
    imgs.forEach((img) => {
      if (img.complete && img.naturalWidth > 0 && !img.src.startsWith('data:')) {
        const origSrc = img.src;
        try {
          const c = document.createElement('canvas');
          c.width = img.naturalWidth;
          c.height = img.naturalHeight;
          const ctx = c.getContext('2d');
          ctx.drawImage(img, 0, 0);
          img.src = c.toDataURL('image/png');
          restores.push(() => {
            img.src = origSrc;
          });
        } catch (e) {
          console.warn('Canvas image inline conversion skipped:', e);
        }
      }
    });

    // Fix team avatar background & text color
    const avatars = el.querySelectorAll('.team-avatar');
    avatars.forEach((av) => {
      const origBg = av.style.background;
      const origColor = av.style.color;

      av.style.background = '#059669';
      av.style.color = '#ffffff';

      restores.push(() => {
        av.style.background = origBg;
        av.style.color = origColor;
      });
    });

    return () => restores.forEach((r) => r());
  }

  async function generatePDF() {
    const btn = btnDownloadPdf || btnDownloadPpt;
    if (!window.jspdf || !window.html2canvas) {
      alert('PDF generation libraries are loading. Please try again in a few seconds.');
      return;
    }

    const origText = btn ? btn.querySelector('span').textContent : 'Download PDF';
    if (btn) {
      btn.disabled = true;
      btn.querySelector('span').textContent = 'Preparing PDF...';
    }

    document.body.classList.add('exporting-pdf');
    const origSlideIndex = currentSlide;
    const slideList = Array.from(slides);

    // Wait for fonts to be ready
    if (document.fonts) {
      try {
        await document.fonts.ready;
      } catch (e) {
        console.warn('Font readiness wait skipped:', e);
      }
    }

    // Instantly set all stat counters to final values
    document.querySelectorAll('[data-count]').forEach((el) => {
      el.textContent = el.dataset.count;
    });

    // Ensure all images are fully loaded and decoded before capture
    const allImages = Array.from(document.querySelectorAll('img'));
    await Promise.all(allImages.map((img) => {
      if (img.complete && img.naturalWidth !== 0) return Promise.resolve();
      return new Promise((res) => {
        img.onload = res;
        img.onerror = res;
      });
    }));

    try {
      const { jsPDF } = window.jspdf;
      let pdf = null;

      for (let i = 0; i < slideList.length; i++) {
        if (btn) btn.querySelector('span').textContent = `Exporting ${i + 1}/${slideList.length}...`;

        // Activate target slide in real DOM
        slideList.forEach((s) => s.classList.remove('active'));
        const activeSlide = slideList[i];
        activeSlide.classList.add('active');

        const slideInner = activeSlide.querySelector('.slide-inner') || activeSlide;

        // Micro-tick for layout settle
        await new Promise((res) => setTimeout(res, 80));

        // Prepare DOM elements for clean capture (fixes green box, avatar, animations, images)
        const restoreDom = prepareElementForCapture(slideInner);

        const canvas = await html2canvas(slideInner, {
          scale: 2,
          useCORS: true,
          allowTaint: true,
          logging: false,
          backgroundColor: '#F0EDE5',
          imageTimeout: 0
        });

        // Restore DOM elements immediately after capture
        restoreDom();

        const imgData = canvas.toDataURL('image/png');
        const imgW = canvas.width;
        const imgH = canvas.height;

        if (i === 0) {
          pdf = new jsPDF({
            orientation: imgW >= imgH ? 'landscape' : 'portrait',
            unit: 'px',
            format: [imgW, imgH],
            hotfixes: ['px_scaling']
          });
        } else {
          pdf.addPage([imgW, imgH], imgW >= imgH ? 'landscape' : 'portrait');
        }

        pdf.addImage(imgData, 'PNG', 0, 0, imgW, imgH, undefined, 'FAST');
      }

      if (btn) btn.querySelector('span').textContent = 'Saving PDF...';
      pdf.save('FinPilot_AI_Submission_Deck.pdf');

    } catch (err) {
      console.error('PDF export error:', err);
      alert('An error occurred while generating the PDF.');
    } finally {
      // Restore original active slide and presentation state
      slideList.forEach((s) => s.classList.remove('active'));
      if (slideList[origSlideIndex - 1]) {
        slideList[origSlideIndex - 1].classList.add('active');
        slideList[origSlideIndex - 1].querySelectorAll('.anim-up, .anim-left, .anim-right, .anim-scale').forEach((a) => {
          a.style.opacity = '1';
          a.style.transform = 'none';
        });
      }
      currentSlide = origSlideIndex;
      updateUI();
      animateCounters();

      document.body.classList.remove('exporting-pdf');

      if (btn) {
        btn.disabled = false;
        btn.querySelector('span').textContent = origText;
      }
    }
  }

  function generatePPT() {
    const btn = btnDownloadPpt || btnDownload;
    if (btn) {
      btn.disabled = true;
      btn.querySelector('span').textContent = 'Generating...';
    }

    try {
      const pptx = new PptxGenJS();
      pptx.defineLayout({ name: 'FP16x9', width: 13.333, height: 7.5 });
      pptx.layout = 'FP16x9';
      pptx.author = 'Team Failed Engineers';
      pptx.title = 'FinPilot AI — AI-Powered Financial Journey Copilot';
      pptx.subject = 'Agentic AI, Generative AI, FinTech, Digital Lending, Financial Inclusion';

      const C = {
        bg: 'F0EDE5', white: 'F0EDE5', card: 'F7F5EE',
        blue: '047857', blueLight: 'A7F3D0', blueBg: 'E4EFE7',
        purple: '0D9488', purpleLight: 'CCFBF1', purpleBg: 'E2F2EF',
        green: '059669', greenLight: 'D1FAE5', greenBg: 'E4EFE7',
        orange: 'D97706', orangeLight: 'FEF3C7', orangeBg: 'F9F3E3',
        red: 'EF4444', redLight: 'FEE2E2',
        textP: '1C2822', textS: '3D5A4F', textM: '6E887D',
        border: 'DED9CC',
      };
      const F = { h: 'Outfit', b: 'Inter' };

      function bg(s) { s.background = { color: C.bg }; }
      function keywords(s, text) {
        s.addText(text, { x: 0.5, y: 7.0, w: 12.3, h: 0.35, fontSize: 7, color: C.blue, fontFace: F.b, align: 'center', bold: true, letterSpacing: 1 });
      }
      function slideNum(s, num) {
        s.addShape(pptx.shapes.ROUNDED_RECTANGLE, { x: 0.5, y: 0.3, w: 0.5, h: 0.28, fill: { color: C.blueBg }, rectRadius: 0.04 });
        s.addText(num, { x: 0.5, y: 0.3, w: 0.5, h: 0.28, fontSize: 10, color: C.blue, fontFace: F.h, bold: true, align: 'center' });
      }

      // ====== SLIDE 1: COVER ======
      let s1 = pptx.addSlide(); bg(s1);
      s1.addShape(pptx.shapes.ROUNDED_RECTANGLE, { x: 0.5, y: 0.3, w: 3.6, h: 0.32, fill: { color: C.blueBg }, line: { color: C.blueLight, width: 0.5 }, rectRadius: 0.12 });
      s1.addText('Track 2 — AI-Powered Financial Journeys', { x: 0.6, y: 0.3, w: 3.4, h: 0.32, fontSize: 9, color: C.blue, fontFace: F.b, bold: true });

      s1.addText([
        { text: 'FinPilot', options: { color: C.blue, bold: true } },
        { text: ' AI', options: { color: C.textP, bold: true } },
      ], { x: 0.5, y: 1.0, w: 7.5, h: 1.1, fontSize: 48, fontFace: F.h });
      s1.addText('Your AI Copilot for Financial Journeys', { x: 0.5, y: 2.2, w: 7, h: 0.45, fontSize: 20, color: C.textS, fontFace: F.b });
      s1.addText('Turning complex financial goals into simple, guided actions using Agentic AI, Generative AI, and Intelligent Automation.', {
        x: 0.5, y: 2.8, w: 7, h: 0.5, fontSize: 13, color: C.textM, fontFace: F.b });
      s1.addText('Team  Failed Engineers', { x: 0.5, y: 3.8, w: 4, h: 0.35, fontSize: 13, color: C.textP, fontFace: F.h, bold: true });

      // Stats
      const stats = [{ n: '6', l: 'AI Agents' }, { n: '5', l: 'Core Modules' }, { n: '100%', l: 'Explainable' }];
      stats.forEach((st, i) => {
        const sx = 0.5 + i * 1.8;
        s1.addShape(pptx.shapes.ROUNDED_RECTANGLE, { x: sx, y: 4.4, w: 1.6, h: 0.9, fill: { color: C.white }, line: { color: C.border, width: 0.5 }, rectRadius: 0.08 });
        s1.addText(st.n, { x: sx, y: 4.45, w: 1.6, h: 0.5, fontSize: 24, color: C.blue, fontFace: F.h, align: 'center', bold: true });
        s1.addText(st.l, { x: sx, y: 4.95, w: 1.6, h: 0.3, fontSize: 9, color: C.textM, fontFace: F.b, align: 'center' });
      });

      // Right side flow
      const rx = 8.5;
      s1.addShape(pptx.shapes.ROUNDED_RECTANGLE, { x: rx, y: 0.5, w: 4.2, h: 5.5, fill: { color: C.white }, line: { color: C.border, width: 0.5 }, rectRadius: 0.15 });
      const fnodes = [
        { y: 0.7, text: '👤 USER', bg: C.white, line: C.border },
        { y: 1.5, text: '"I need ₹3L for my business"', bg: C.blueBg, line: C.blueLight },
        { y: 2.4, text: '🤖 FINPILOT AI', bg: C.blue, line: C.blue, textColor: C.white },
        { y: 3.4, text: 'Agentic AI Orchestrator', bg: C.purpleBg, line: C.purpleLight },
      ];
      fnodes.forEach(fn => {
        s1.addShape(pptx.shapes.ROUNDED_RECTANGLE, { x: rx + 0.3, y: fn.y, w: 3.6, h: 0.55, fill: { color: fn.bg }, line: { color: fn.line, width: 0.5 }, rectRadius: 0.08 });
        s1.addText(fn.text, { x: rx + 0.3, y: fn.y, w: 3.6, h: 0.55, fontSize: fn.text.includes('FINPILOT') ? 14 : 11, color: fn.textColor || C.textP, fontFace: F.h, align: 'center', bold: true });
      });
      ['PROFILE\nNLP', 'LOAN GUIDE\nRAG', 'ACTION PLAN\nLLM'].forEach((txt, i) => {
        s1.addShape(pptx.shapes.ROUNDED_RECTANGLE, { x: rx + 0.3 + i * 1.25, y: 4.3, w: 1.1, h: 0.8, fill: { color: C.white }, line: { color: C.border, width: 0.5 }, rectRadius: 0.06 });
        s1.addText(txt, { x: rx + 0.3 + i * 1.25, y: 4.3, w: 1.1, h: 0.8, fontSize: 8, color: C.textS, fontFace: F.h, align: 'center', bold: true });
      });

      keywords(s1, 'GENERATIVE AI · AGENTIC AI · LLM · FINTECH · DIGITAL LENDING · EXPLAINABLE AI · MULTI-AGENT SYSTEMS · NLP · RAG');

      // ====== SLIDE 2: PROBLEM ======
      let s2 = pptx.addSlide(); bg(s2); slideNum(s2, '02');
      s2.addText([
        { text: 'Financial Services Are Accessible.\n', options: { color: C.textP } },
        { text: 'Financial Journeys Aren\'t.', options: { color: C.blue } },
      ], { x: 0.5, y: 0.65, w: 12, h: 0.9, fontSize: 28, fontFace: F.h, bold: true });

      const problems = [
        'Understanding financial products & eligibility',
        'Checking eligibility & documentation requirements',
        'Understanding repayment obligations & interest',
        'Preparing documents & identity verification',
        'Completing multi-step application processes',
        'Resolving missing or inconsistent information',
      ];
      problems.forEach((p, i) => {
        const py = 1.8 + i * 0.55;
        s2.addShape(pptx.shapes.ROUNDED_RECTANGLE, { x: 0.5, y: py, w: 6.2, h: 0.45, fill: { color: C.white }, line: { color: C.border, width: 0.5 }, rectRadius: 0.06 });
        s2.addText(`${String(i + 1).padStart(2, '0')}  ${p}`, { x: 0.7, y: py, w: 5.8, h: 0.45, fontSize: 11, color: C.textS, fontFace: F.b });
      });

      // Journey with friction
      s2.addShape(pptx.shapes.ROUNDED_RECTANGLE, { x: 7.2, y: 1.6, w: 5.5, h: 4.4, fill: { color: C.white }, line: { color: C.border, width: 0.5 }, rectRadius: 0.12 });
      s2.addText('Current Customer Journey', { x: 7.2, y: 1.7, w: 5.5, h: 0.35, fontSize: 12, color: C.textP, fontFace: F.h, align: 'center', bold: true });
      const journey = ['🎯 Financial Goal', '🔍 Search & Compare', '📖 Understand Terms', '📄 Gather Documents', '📝 Apply', '📞 Follow Up'];
      const frictions = ['Confusion', 'Information Overload', 'Complexity', 'Missing Info', 'Errors'];
      journey.forEach((j, i) => {
        const jy = 2.2 + i * 0.55;
        s2.addShape(pptx.shapes.ROUNDED_RECTANGLE, { x: 8, y: jy, w: 4, h: 0.35, fill: { color: C.card }, line: { color: C.border, width: 0.5 }, rectRadius: 0.05 });
        s2.addText(j, { x: 8, y: jy, w: 4, h: 0.35, fontSize: 10, color: C.textS, fontFace: F.b, align: 'center' });
        if (i < frictions.length) {
          s2.addText(`⚠ ${frictions[i]}`, { x: 8.5, y: jy + 0.33, w: 3, h: 0.22, fontSize: 7, color: C.red, fontFace: F.b, align: 'center', bold: true });
        }
      });

      s2.addShape(pptx.shapes.ROUNDED_RECTANGLE, { x: 0.5, y: 5.5, w: 12.3, h: 0.5, fill: { color: C.orangeBg }, line: { color: C.orangeLight, width: 0.5 }, rectRadius: 0.08 });
      s2.addText('💡 The problem isn\'t the lack of financial products — it\'s the complexity between intent and action.', {
        x: 0.7, y: 5.5, w: 12, h: 0.5, fontSize: 11, color: C.textS, fontFace: F.b, align: 'center' });
      keywords(s2, 'Digital Lending · Financial Inclusion · Customer Experience · Journey Orchestration · Friction Reduction · Loan Origination · Process Automation');

      // ====== SLIDE 3: SOLUTION ======
      let s3 = pptx.addSlide(); bg(s3); slideNum(s3, '03');
      s3.addText([{ text: 'Meet ', options: { color: C.textP } }, { text: 'FinPilot AI', options: { color: C.blue } }],
        { x: 0.5, y: 0.65, w: 12, h: 0.6, fontSize: 30, fontFace: F.h, bold: true });
      s3.addText('An Agentic AI-powered financial journey copilot that converts natural-language intent into structured, personalized action using LLM orchestration, multi-agent systems, and explainable AI.', {
        x: 0.5, y: 1.3, w: 10, h: 0.5, fontSize: 12, color: C.textS, fontFace: F.b });

      const solSteps = [
        { n: '1', title: 'UNDERSTAND', desc: 'Intent + Context', tag: 'NLP · Entity Recognition', bg: C.blueBg },
        { n: '2', title: 'ANALYZE', desc: 'Profile + Rules', tag: 'Decision Support', bg: C.white },
        { n: '3', title: 'EXPLAIN', desc: 'Options + Risks', tag: 'Explainable AI', bg: C.white },
        { n: '4', title: 'ACT', desc: 'Documents + Next Steps', tag: 'Intelligent Automation', bg: C.greenBg },
      ];

      s3.addShape(pptx.shapes.ROUNDED_RECTANGLE, { x: 3.5, y: 2.0, w: 6.3, h: 0.6, fill: { color: C.blueBg }, line: { color: C.blueLight, width: 0.5 }, rectRadius: 0.08 });
      s3.addText('💬 "I need ₹3L for my business"', { x: 3.5, y: 2.0, w: 6.3, h: 0.6, fontSize: 13, color: C.blue, fontFace: F.b, align: 'center', italic: true });

      solSteps.forEach((step, i) => {
        const sy = 2.9 + i * 0.8;
        s3.addShape(pptx.shapes.ROUNDED_RECTANGLE, { x: 3.5, y: sy, w: 6.3, h: 0.6, fill: { color: step.bg }, line: { color: C.border, width: 0.5 }, rectRadius: 0.08 });
        s3.addText(`${step.n}   ${step.title}  —  ${step.desc}`, { x: 3.7, y: sy, w: 4, h: 0.6, fontSize: 12, color: C.textP, fontFace: F.h, bold: true, valign: 'middle' });
        s3.addText(step.tag, { x: 8, y: sy + 0.1, w: 1.7, h: 0.35, fontSize: 8, color: C.blue, fontFace: F.b, align: 'right' });
      });

      s3.addText('Tell → Understand → Analyze → Explain → Act', { x: 2, y: 6.3, w: 9, h: 0.35, fontSize: 13, color: C.textS, fontFace: F.h, align: 'center', bold: true });
      keywords(s3, 'Agentic AI · Conversational AI · NLP · Context-Aware AI · Personalization · Intelligent Automation · Multi-Agent Systems · RAG');

      // ====== SLIDE 4: USER EXPERIENCE ======
      let s4 = pptx.addSlide(); bg(s4); slideNum(s4, '04');
      s4.addText([{ text: 'From Financial Intent to ', options: { color: C.textP } }, { text: 'Action Plan', options: { color: C.blue } }],
        { x: 0.5, y: 0.65, w: 12, h: 0.6, fontSize: 28, fontFace: F.h, bold: true });

      const ux = [
        { n: '01', icon: '🎯', t: 'DEFINE', d: '"I need ₹3 lakh for my business."', tag: 'Intent Recognition' },
        { n: '02', icon: '💬', t: 'CONVERSE', d: 'AI asks relevant contextual questions.', tag: 'Conversational AI' },
        { n: '03', icon: '🧠', t: 'PROFILE', d: 'Creates a structured financial profile.', tag: 'Entity Extraction' },
        { n: '04', icon: '📊', t: 'ANALYZE', d: 'Evaluates against lending criteria.', tag: 'Decision Support' },
        { n: '05', icon: '📄', t: 'PREPARE', d: 'Generates docs & repayment scenarios.', tag: 'Document AI' },
        { n: '06', icon: '🚀', t: 'ACT', d: 'Produces personalized action plan.', tag: 'Action Planning' },
      ];

      ux.forEach((u, i) => {
        const ux_x = 0.5 + i * 2.1;
        s4.addShape(pptx.shapes.ROUNDED_RECTANGLE, { x: ux_x, y: 1.5, w: 1.9, h: 3.8, fill: { color: C.white }, line: { color: C.border, width: 0.5 }, rectRadius: 0.1 });
        s4.addText(u.n, { x: ux_x, y: 1.6, w: 1.9, h: 0.3, fontSize: 9, color: C.blue, fontFace: F.h, align: 'center', bold: true });
        s4.addText(u.icon, { x: ux_x, y: 2.0, w: 1.9, h: 0.5, fontSize: 26, align: 'center' });
        s4.addText(u.t, { x: ux_x, y: 2.6, w: 1.9, h: 0.3, fontSize: 12, color: C.textP, fontFace: F.h, align: 'center', bold: true });
        s4.addText(u.d, { x: ux_x + 0.1, y: 3.0, w: 1.7, h: 1.2, fontSize: 9, color: C.textS, fontFace: F.b, align: 'center', valign: 'top' });
        s4.addShape(pptx.shapes.ROUNDED_RECTANGLE, { x: ux_x + 0.2, y: 4.5, w: 1.5, h: 0.3, fill: { color: C.purpleBg }, rectRadius: 0.04 });
        s4.addText(u.tag, { x: ux_x + 0.2, y: 4.5, w: 1.5, h: 0.3, fontSize: 7, color: C.purple, fontFace: F.b, align: 'center', bold: true });
      });

      s4.addText('Goal → Context → Intelligence → Guidance → Action', { x: 2, y: 5.6, w: 9, h: 0.35, fontSize: 12, color: C.textS, fontFace: F.h, align: 'center', bold: true });
      s4.addShape(pptx.shapes.ROUNDED_RECTANGLE, { x: 0.5, y: 6.1, w: 12.3, h: 0.45, fill: { color: C.blueBg }, line: { color: C.blueLight, width: 0.5 }, rectRadius: 0.06 });
      s4.addText('ℹ️ Prototype provides decision support; final approval remains with authorized financial institutions. — Responsible AI', {
        x: 0.7, y: 6.1, w: 12, h: 0.45, fontSize: 9, color: C.textS, fontFace: F.b, align: 'center', italic: true });
      keywords(s4, 'Decision Support · Financial Profiling · Scenario Analysis · Document Intelligence · Workflow Automation · Action Planning · Responsible AI');

      // ====== SLIDE 5: CORE AI ENGINE ======
      let s5 = pptx.addSlide(); bg(s5); slideNum(s5, '05');
      s5.addText([{ text: 'The Intelligence Behind ', options: { color: C.textP } }, { text: 'FinPilot', options: { color: C.blue } }],
        { x: 0.5, y: 0.65, w: 12, h: 0.6, fontSize: 28, fontFace: F.h, bold: true });
      s5.addText('Multi-Agent AI Architecture with LLM Orchestration, Tool Calling & Explainable Outputs', {
        x: 0.5, y: 1.2, w: 12, h: 0.35, fontSize: 11, color: C.textS, fontFace: F.b });

      const layers = [
        { t: '👤 USER', bg: C.blueBg, tc: C.blue },
        { t: 'Conversational Interface', bg: C.white, tc: C.textP },
        { t: 'Intent & Entity Extraction  |  NLP · LLM · Structured Outputs', bg: C.white, tc: C.textP },
        { t: 'Financial Profile Builder  |  Context Aggregation · Validation', bg: C.white, tc: C.textP },
        { t: '⚡ AI ORCHESTRATOR  —  Agentic Workflow · Tool Calling · Multi-Agent', bg: C.blue, tc: C.white },
      ];
      layers.forEach((l, i) => {
        const ly = 1.7 + i * 0.6;
        s5.addShape(pptx.shapes.ROUNDED_RECTANGLE, { x: 3.5, y: ly, w: 6.3, h: 0.45, fill: { color: l.bg }, line: { color: l.bg === C.blue ? C.blue : C.border, width: 0.5 }, rectRadius: 0.06 });
        s5.addText(l.t, { x: 3.5, y: ly, w: 6.3, h: 0.45, fontSize: 11, color: l.tc, fontFace: F.h, align: 'center', bold: true });
      });

      ['✅ Eligibility Agent\nRule Engine', '📄 Document Agent\nDocument AI', '💰 Repayment Agent\nSimulation'].forEach((t, i) => {
        s5.addShape(pptx.shapes.ROUNDED_RECTANGLE, { x: 3.5 + i * 2.2, y: 4.7, w: 2, h: 0.8, fill: { color: C.white }, line: { color: C.border, width: 0.5 }, rectRadius: 0.08 });
        s5.addText(t, { x: 3.5 + i * 2.2, y: 4.7, w: 2, h: 0.8, fontSize: 9, color: C.textS, fontFace: F.h, align: 'center', bold: true });
      });

      s5.addShape(pptx.shapes.ROUNDED_RECTANGLE, { x: 3.5, y: 5.7, w: 6.3, h: 0.45, fill: { color: C.white }, line: { color: C.border, width: 0.5 }, rectRadius: 0.06 });
      s5.addText('Explainability & Action Planner  |  Reasoning Trace · Transparent AI', { x: 3.5, y: 5.7, w: 6.3, h: 0.45, fontSize: 11, color: C.textP, fontFace: F.h, align: 'center', bold: true });

      s5.addShape(pptx.shapes.ROUNDED_RECTANGLE, { x: 3.5, y: 6.3, w: 6.3, h: 0.45, fill: { color: C.blue }, rectRadius: 0.06 });
      s5.addText('📋 PERSONALIZED FINANCIAL PLAN', { x: 3.5, y: 6.3, w: 6.3, h: 0.45, fontSize: 12, color: C.white, fontFace: F.h, align: 'center', bold: true });

      keywords(s5, 'LLM · Multi-Agent Architecture · AI Orchestration · Tool Calling · Structured Outputs · Explainable AI · RAG · Agentic Workflow');

      // ====== SLIDE 6: WHAT AI DOES ======
      let s6 = pptx.addSlide(); bg(s6); slideNum(s6, '06');
      s6.addText([{ text: 'Beyond Chat: AI That ', options: { color: C.textP } }, { text: 'Understands, Reasons & Orchestrates', options: { color: C.blue } }],
        { x: 0.5, y: 0.65, w: 12, h: 0.6, fontSize: 26, fontFace: F.h, bold: true });

      const cards = [
        { icon: '🧠', n: '01', t: 'UNDERSTAND', s: 'NLU & Information Extraction', items: ['Financial goal identification', 'Loan amount & purpose classification', 'Income & obligations extraction', 'Repayment preference analysis'], tech: 'NLP · Entity Recognition · LLM', topC: C.blue },
        { icon: '🔍', n: '02', t: 'ANALYZE', s: 'Contextual Decision Support', items: ['Profile analysis & risk assessment', 'Configurable eligibility rules', 'Multiple repayment scenarios', 'Missing information detection'], tech: 'Decision Intelligence · Structured Outputs', topC: C.purple },
        { icon: '📄', n: '03', t: 'PREPARE', s: 'Document Intelligence', items: ['Required-document identification', 'Automated information extraction', 'Missing-document detection', 'Application summary generation'], tech: 'Document AI · Information Extraction', topC: C.green },
        { icon: '🤖', n: '04', t: 'ORCHESTRATE', s: 'Agentic Workflow Automation', items: ['Multi-agent coordination', 'Specialized tool calling', 'Adaptive next-step reasoning', 'End-to-end journey automation'], tech: 'Agentic AI · Workflow Automation', topC: C.orange },
      ];

      cards.forEach((c, i) => {
        const cx = 0.5 + i * 3.15;
        s6.addShape(pptx.shapes.ROUNDED_RECTANGLE, { x: cx, y: 1.5, w: 2.9, h: 4.5, fill: { color: C.white }, line: { color: C.border, width: 0.5 }, rectRadius: 0.1 });
        s6.addShape(pptx.shapes.RECTANGLE, { x: cx, y: 1.5, w: 2.9, h: 0.04, fill: { color: c.topC } });
        s6.addText(`${c.icon}`, { x: cx + 0.15, y: 1.65, w: 0.5, h: 0.35, fontSize: 20 });
        s6.addText(c.n, { x: cx + 2.1, y: 1.65, w: 0.6, h: 0.3, fontSize: 9, color: C.textM, fontFace: F.h, align: 'right', bold: true });
        s6.addText(c.t, { x: cx + 0.15, y: 2.1, w: 2.6, h: 0.3, fontSize: 13, color: C.textP, fontFace: F.h, bold: true });
        s6.addText(c.s, { x: cx + 0.15, y: 2.4, w: 2.6, h: 0.25, fontSize: 8, color: C.textM, fontFace: F.b });
        c.items.forEach((item, j) => {
          s6.addText(`›  ${item}`, { x: cx + 0.15, y: 2.8 + j * 0.38, w: 2.6, h: 0.35, fontSize: 9, color: C.textS, fontFace: F.b });
        });
        s6.addShape(pptx.shapes.ROUNDED_RECTANGLE, { x: cx + 0.1, y: 4.4, w: 2.7, h: 0.3, fill: { color: C.card }, rectRadius: 0.04 });
        s6.addText(c.tech, { x: cx + 0.1, y: 4.4, w: 2.7, h: 0.3, fontSize: 7, color: C.textM, fontFace: F.b, align: 'center', bold: true });
      });

      s6.addShape(pptx.shapes.ROUNDED_RECTANGLE, { x: 0.5, y: 6.2, w: 12.3, h: 0.5, fill: { color: C.purpleBg }, line: { color: C.purpleLight, width: 0.5 }, rectRadius: 0.08 });
      s6.addText('🎯 The AI moves from conversational response generation to goal-oriented agentic workflow execution.', {
        x: 0.7, y: 6.2, w: 12, h: 0.5, fontSize: 11, color: C.textS, fontFace: F.b, align: 'center' });
      keywords(s6, 'Generative AI · Reasoning · Information Extraction · Document AI · Agentic Workflow · Tool Calling · Context-Aware AI');

      // ====== SLIDE 7: DIFFERENTIATION ======
      let s7 = pptx.addSlide(); bg(s7); slideNum(s7, '07');
      s7.addText([{ text: 'Why ', options: { color: C.textP } }, { text: 'FinPilot', options: { color: C.blue } }, { text: '?', options: { color: C.textP } }],
        { x: 0.5, y: 0.65, w: 12, h: 0.6, fontSize: 30, fontFace: F.h, bold: true });

      const tRows = [
        ['Capability', 'Traditional Portal', 'FAQ Chatbot', 'FinPilot AI ✨'],
        ['Natural-language interaction', 'Limited', '✓', '✓'],
        ['Context-aware conversation', 'Limited', 'Limited', '✓'],
        ['Automated financial profile', 'Manual', '✕', '✓'],
        ['Repayment scenario simulation', 'Separate tool', '✕', '✓'],
        ['Document intelligence', 'Manual', '✕', '✓'],
        ['Personalized action plan', 'Limited', '✕', '✓'],
        ['Multi-step agentic workflow', 'Manual', '✕', '✓'],
        ['Explainable AI guidance', 'Limited', 'Limited', '✓'],
        ['AI orchestration + tool calling', '✕', '✕', '✓'],
      ];

      const tbl = tRows.map((row, ri) => row.map((cell, ci) => {
        let o = {};
        if (ri === 0) o = { bold: true, color: C.textP, fill: { color: C.card }, fontFace: F.h, fontSize: 9 };
        if (ci === 0 && ri > 0) o.align = 'left';
        if (ci === 3 && ri > 0) { o.color = C.green; o.bold = true; o.fill = { color: C.blueBg }; }
        if (ci === 3 && ri === 0) { o.fill = { color: C.blueBg }; o.color = C.blue; }
        if (cell === '✕') o.color = C.red;
        if (['Limited', 'Manual', 'Separate tool'].includes(cell)) o.color = C.orange;
        return { text: cell, options: o };
      }));

      s7.addTable(tbl, { x: 0.5, y: 1.4, w: 12.3, colW: [3.5, 2.9, 2.9, 3], rowH: 0.38, fontSize: 10, fontFace: F.b, color: C.textS, align: 'center', valign: 'middle', border: { type: 'solid', pt: 0.3, color: C.border } });

      s7.addShape(pptx.shapes.ROUNDED_RECTANGLE, { x: 0.5, y: 5.5, w: 12.3, h: 1, fill: { color: C.blue }, rectRadius: 0.1 });
      s7.addText('NOT ANOTHER CHATBOT', { x: 0.7, y: 5.55, w: 12, h: 0.3, fontSize: 9, color: 'FFFFFF88', fontFace: F.h, bold: true, letterSpacing: 2 });
      s7.addText('FinPilot is an AI journey orchestration layer between the user\'s financial intent and the actions required — powered by Agentic AI, LLM reasoning, and explainable outputs.', {
        x: 0.7, y: 5.85, w: 12, h: 0.5, fontSize: 11, color: C.white, fontFace: F.b });
      keywords(s7, 'Context-Aware AI · Journey Orchestration · Personalized Guidance · Agentic Automation · Decision Intelligence · Explainability');

      // ====== SLIDE 8: TECH & SECURITY ======
      let s8 = pptx.addSlide(); bg(s8); slideNum(s8, '08');
      s8.addText([{ text: 'Built for a Secure, Scalable ', options: { color: C.textP } }, { text: 'FinTech Environment', options: { color: C.blue } }],
        { x: 0.5, y: 0.65, w: 12, h: 0.6, fontSize: 26, fontFace: F.h, bold: true });

      // Tech Stack
      s8.addText('Technology Stack', { x: 0.5, y: 1.4, w: 6, h: 0.3, fontSize: 14, color: C.textP, fontFace: F.h, bold: true });
      s8.addShape(pptx.shapes.ROUNDED_RECTANGLE, { x: 0.5, y: 1.8, w: 6.2, h: 4.8, fill: { color: C.white }, line: { color: C.border, width: 0.5 }, rectRadius: 0.12 });
      s8.addShape(pptx.shapes.ROUNDED_RECTANGLE, { x: 0.6, y: 1.9, w: 6, h: 0.45, fill: { color: C.blue }, rectRadius: 0.06 });
      s8.addText('FINPILOT AI PLATFORM', { x: 0.6, y: 1.9, w: 6, h: 0.45, fontSize: 12, color: C.white, fontFace: F.h, align: 'center', bold: true });

      const techC = [
        { title: 'Frontend', items: ['Next.js', 'React', 'Tailwind CSS'] },
        { title: 'AI Layer', items: ['LLM', 'AI Agents', 'RAG', 'n8n Workflows'] },
        { title: 'Backend', items: ['FastAPI', 'REST APIs', 'PostgreSQL'] },
      ];
      techC.forEach((col, i) => {
        const tx = 0.7 + i * 2.1;
        s8.addText(col.title, { x: tx, y: 2.5, w: 1.9, h: 0.3, fontSize: 11, color: C.textP, fontFace: F.h, align: 'center', bold: true });
        col.items.forEach((item, j) => {
          const isBg = col.title === 'AI Layer' ? C.blueBg : C.card;
          const isC = col.title === 'AI Layer' ? C.blue : C.textS;
          s8.addShape(pptx.shapes.ROUNDED_RECTANGLE, { x: tx, y: 2.9 + j * 0.38, w: 1.9, h: 0.3, fill: { color: isBg }, rectRadius: 0.04 });
          s8.addText(item, { x: tx, y: 2.9 + j * 0.38, w: 1.9, h: 0.3, fontSize: 10, color: isC, fontFace: F.b, align: 'center', bold: col.title === 'AI Layer' });
        });
      });

      s8.addText('Data & Services: Supabase · Cloud-Native · API-First Design', { x: 0.7, y: 5.8, w: 5.8, h: 0.35, fontSize: 10, color: C.blue, fontFace: F.b, align: 'center', bold: true });

      // Trust Layer
      s8.addText('Trust & Governance Layer', { x: 7.2, y: 1.4, w: 6, h: 0.3, fontSize: 14, color: C.textP, fontFace: F.h, bold: true });
      const trust = [
        { i: '🔐', t: 'Privacy by Design — Data minimization & privacy-first' },
        { i: '🛡️', t: 'Secure Authentication — RBAC & controlled access' },
        { i: '👤', t: 'Human-in-the-Loop — Institutions retain final authority' },
        { i: '🔎', t: 'Explainability — Surface reasoning & confidence' },
        { i: '📋', t: 'Auditability — Structured journey & governance records' },
      ];
      trust.forEach((tr, i) => {
        const ty = 1.8 + i * 0.7;
        s8.addShape(pptx.shapes.ROUNDED_RECTANGLE, { x: 7.2, y: ty, w: 5.6, h: 0.55, fill: { color: C.white }, line: { color: C.border, width: 0.5 }, rectRadius: 0.06 });
        s8.addText(`${tr.i}  ${tr.t}`, { x: 7.4, y: ty, w: 5.2, h: 0.55, fontSize: 10, color: C.textS, fontFace: F.b, valign: 'middle' });
      });
      keywords(s8, 'Privacy by Design · Secure Auth · RBAC · Data Minimization · AI Governance · Human-in-the-Loop · Auditability · Cloud-Native · API-First');

      // ====== SLIDE 9: IMPACT ======
      let s9 = pptx.addSlide(); bg(s9); slideNum(s9, '09');
      s9.addText([{ text: 'Designed for Lending. Built for the ', options: { color: C.textP } }, { text: 'Broader Financial Journey.', options: { color: C.blue } }],
        { x: 0.5, y: 0.65, w: 12, h: 0.6, fontSize: 26, fontFace: F.h, bold: true });

      const doms = [
        { i: '🏦', t: 'LENDING', items: 'Loan guidance · Documentation · Repayment prep', c: C.blue },
        { i: '🛡️', t: 'INSURANCE', items: 'Policy support · Claims journey · Coverage', c: C.purple },
        { i: '💳', t: 'FINTECH', items: 'Financial assist · Payment journeys · Savings', c: C.green },
      ];
      doms.forEach((d, i) => {
        const dx = 0.5 + i * 4.2;
        s9.addShape(pptx.shapes.ROUNDED_RECTANGLE, { x: dx, y: 1.4, w: 3.9, h: 1.2, fill: { color: C.white }, line: { color: C.border, width: 0.5 }, rectRadius: 0.1 });
        s9.addShape(pptx.shapes.RECTANGLE, { x: dx, y: 1.4, w: 3.9, h: 0.04, fill: { color: d.c } });
        s9.addText(`${d.i}  ${d.t}`, { x: dx + 0.15, y: 1.5, w: 3.6, h: 0.35, fontSize: 12, color: C.textP, fontFace: F.h, bold: true });
        s9.addText(d.items, { x: dx + 0.15, y: 1.9, w: 3.6, h: 0.3, fontSize: 9, color: C.textS, fontFace: F.b });
      });

      const pils = [
        { i: '👤', t: 'CUSTOMER IMPACT', s: 'Simpler experiences', m1: '60%', m1l: 'Less cognitive load', m2: '3x', m2l: 'Faster journey' },
        { i: '🏦', t: 'INSTITUTION IMPACT', s: 'Intelligent workflows', m1: '40%', m1l: 'Fewer drop-offs', m2: '50%', m2l: 'Less manual work' },
        { i: '🌐', t: 'ECOSYSTEM IMPACT', s: 'Scalable inclusion', m1: '10+', m1l: 'Languages', m2: '100%', m2l: 'Extensible' },
      ];
      pils.forEach((p, i) => {
        const px = 0.5 + i * 4.2;
        s9.addShape(pptx.shapes.ROUNDED_RECTANGLE, { x: px, y: 2.9, w: 3.9, h: 3.2, fill: { color: C.white }, line: { color: C.border, width: 0.5 }, rectRadius: 0.1 });
        s9.addText(p.i, { x: px, y: 3.0, w: 3.9, h: 0.35, fontSize: 20, align: 'center' });
        s9.addText(p.t, { x: px, y: 3.35, w: 3.9, h: 0.25, fontSize: 11, color: C.textP, fontFace: F.h, align: 'center', bold: true });
        s9.addText(p.s, { x: px, y: 3.6, w: 3.9, h: 0.2, fontSize: 9, color: C.blue, fontFace: F.b, align: 'center' });

        // Metrics
        [{ v: p.m1, l: p.m1l, mx: px + 0.2 }, { v: p.m2, l: p.m2l, mx: px + 2 }].forEach(m => {
          s9.addShape(pptx.shapes.ROUNDED_RECTANGLE, { x: m.mx, y: 3.9, w: 1.6, h: 0.7, fill: { color: C.card }, line: { color: C.border, width: 0.3 }, rectRadius: 0.06 });
          s9.addText(m.v, { x: m.mx, y: 3.92, w: 1.6, h: 0.38, fontSize: 18, color: C.blue, fontFace: F.h, align: 'center', bold: true });
          s9.addText(m.l, { x: m.mx, y: 4.3, w: 1.6, h: 0.25, fontSize: 7, color: C.textM, fontFace: F.b, align: 'center' });
        });
      });

      s9.addShape(pptx.shapes.ROUNDED_RECTANGLE, { x: 0.5, y: 6.3, w: 12.3, h: 0.45, fill: { color: C.greenBg }, line: { color: C.greenLight, width: 0.5 }, rectRadius: 0.06 });
      s9.addText('🚀 Start with lending. Extend the intelligence layer across all financial services.', { x: 0.7, y: 6.3, w: 12, h: 0.45, fontSize: 11, color: C.textS, fontFace: F.b, align: 'center' });
      keywords(s9, 'Financial Inclusion · Operational Efficiency · Digital Transformation · Scalable AI · Customer Experience · FinTech Innovation · Personalization');

      // ====== SLIDE 10: CLOSING ======
      let s10 = pptx.addSlide(); bg(s10); slideNum(s10, '10');
      s10.addText([{ text: 'Prototype ', options: { color: C.blue } }, { text: 'Vision & Demo', options: { color: C.textP } }],
        { x: 0.5, y: 0.65, w: 12, h: 0.6, fontSize: 28, fontFace: F.h, bold: true });

      const screens = [
        { t: 'AI Financial Assistant', lines: 'FinPilot AI\n\nWhat financial goal\ncan we help with?\n\n"I need ₹3L for my\n small business."\n\n[Continue →]' },
        { t: 'Financial Profile', lines: 'Your Financial Profile\n\nGoal     Business\nAmount ₹3,00,000\nTenure  24 months\nIncome  ₹XX,XXX\n\nProfile: 82%' },
        { t: 'Repayment Intelligence', lines: 'Repayment Scenarios\n\n12 Mo  ₹27,500/mo\n24 Mo  ₹14,800/mo\n36 Mo  ₹10,600/mo\n\nCompare →' },
        { t: 'Action Plan', lines: 'Your Next Steps\n\n✓ Profile completed\n✓ Repayment reviewed\n○ Upload documents\n○ Complete application\n\n[View Docs]' },
      ];
      screens.forEach((sc, i) => {
        const scx = 0.5 + i * 3.2;
        s10.addShape(pptx.shapes.ROUNDED_RECTANGLE, { x: scx, y: 1.3, w: 2.9, h: 3, fill: { color: C.white }, line: { color: C.border, width: 0.5 }, rectRadius: 0.1 });
        s10.addShape(pptx.shapes.RECTANGLE, { x: scx, y: 1.3, w: 2.9, h: 0.3, fill: { color: C.card } });
        s10.addText(sc.t, { x: scx + 0.1, y: 1.3, w: 2.7, h: 0.3, fontSize: 8, color: C.textM, fontFace: F.b });
        s10.addText(sc.lines, { x: scx + 0.15, y: 1.7, w: 2.6, h: 2.4, fontSize: 9, color: C.textS, fontFace: 'Consolas', valign: 'top', lineSpacingMultiple: 1.05 });
      });

      s10.addText([{ text: 'FinPilot', options: { color: C.blue, bold: true } }, { text: ' AI', options: { color: C.textP, bold: true } }],
        { x: 0.5, y: 4.6, w: 12.3, h: 0.6, fontSize: 32, fontFace: F.h, align: 'center' });
      s10.addText('FinPilot AI transforms a user\'s natural-language financial goal into a personalized, explainable and agentic financial journey — from intent to actionable next steps.', {
        x: 2, y: 5.2, w: 9, h: 0.5, fontSize: 11, color: C.textS, fontFace: F.b, align: 'center', italic: true });
      s10.addText('From Financial Confusion → Financial Action', { x: 3, y: 5.7, w: 7, h: 0.35, fontSize: 15, color: C.textP, fontFace: F.h, align: 'center', bold: true });
      s10.addText('Track 2 — AI-Powered Financial Journeys  |  Team Failed Engineers', {
        x: 2, y: 6.1, w: 9, h: 0.3, fontSize: 11, color: C.textS, fontFace: F.b, align: 'center' });
      keywords(s10, 'GENERATIVE AI · AGENTIC AI · LLM · MULTI-AGENT SYSTEMS · FINTECH · DIGITAL LENDING · EXPLAINABLE AI · RESPONSIBLE AI · RAG · NLP');

      // Generate
      pptx.writeFile({ fileName: 'FinPilot_AI_Hackathon_Deck.pptx' })
        .then(() => {
          if (btn) {
            btn.disabled = false;
            btn.querySelector('span').textContent = 'Download PPT';
          }
        })
        .catch((err) => {
          console.error('PPT error:', err);
          if (btn) {
            btn.disabled = false;
            btn.querySelector('span').textContent = 'Download PPT';
          }
        });
    } catch (err) {
      console.error('PPT error:', err);
      if (btn) {
        btn.disabled = false;
        btn.querySelector('span').textContent = 'Download PPT';
      }
    }
  }
});// ===== PDF GENERATION (Vector Print-to-PDF) =====
  const btnDownloadPdf = document.getElementById('btnDownloadPdf');
  if (btnDownloadPdf) {
    btnDownloadPdf.addEventListener('click', () => {
      window.print();
    });
  }

  // ===== PPTX GENERATION (Dynamic MahaJal-AI Slides) =====
  const btnDownloadPpt = document.getElementById('btnDownloadPpt');
  if (btnDownloadPpt) {
    btnDownloadPpt.addEventListener('click', async () => {
      if (typeof PptxGenJS === 'undefined') {
        alert('PPTX library is still loading. Please try again in a moment.');
        return;
      }
      const origHtml = btnDownloadPpt.innerHTML;
      btnDownloadPpt.innerHTML = '<span>Generating PPT...</span>';
      btnDownloadPpt.disabled = true;
      try {
        const pptx = new PptxGenJS();
        pptx.layout = 'LAYOUT_16x9';
        pptx.title = 'MahaJal-AI Presentation';
        pptx.author = 'Team Failed Engineers (Group 6)';

        document.querySelectorAll('.slide').forEach((slideEl, idx) => {
          const s = pptx.addSlide();
          s.background = { color: 'FFFDF7' };
          s.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: 10, h: 0.08, fill: { color: 'B91C1C' } });

          const titleEl = slideEl.querySelector('h1, h2');
          const titleText = titleEl ? titleEl.innerText.trim() : 'MahaJal-AI';
          s.addText(titleText, {
            x: 0.5, y: 0.3, w: 9, h: 0.7,
            fontSize: idx === 0 ? 24 : 20, bold: true, color: '7F1D1D', fontFace: 'Arial'
          });

          const items = [];
          slideEl.querySelectorAll('h3, p, li').forEach(el => {
            const t = el.innerText.trim();
            if (t && t !== titleText) items.push(t);
          });
          if (items.length > 0) {
            s.addText(items.slice(0, 12).map(t => ({ text: '• ' + t + '\n', options: { fontSize: 12, color: '2B0909' } })), {
              x: 0.5, y: 1.15, w: 9, h: 4.1, valign: 'top', fontFace: 'Arial'
            });
          }
          s.addText('MahaJal-AI • Group 6 (Failed Engineers) | Slide ' + (idx + 1), {
            x: 0.5, y: 5.3, w: 9, h: 0.25, fontSize: 9, color: '7F4444', align: 'right'
          });
        });

        await pptx.writeFile({ fileName: 'MahaJal-AI_Presentation.pptx' });
      } catch (err) {
        console.error('PPT error:', err);
        alert('Error generating PPT: ' + err.message);
      } finally {
        btnDownloadPpt.innerHTML = origHtml;
        btnDownloadPpt.disabled = false;
      }
    });
  }
});
