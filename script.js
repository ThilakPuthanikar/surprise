/* =========================================================================
   A BIRTHDAY KEEPSAKE — INTERACTIVE STORYTELLING SCRIPT
   Pure Vanilla JS + GSAP 3 / ScrollTrigger + Canvas Confetti + Web Audio API
   ========================================================================= */

'use strict';

/* =========================================================================
   1. USER CUSTOMIZATION DATA
   Swap in your own image URLs (or local ./assets/*.jpg paths), titles,
   dates, and Polaroid back notes right here.
   ========================================================================= */

const GIFT_PHOTOS = [
  {
    src: 'https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&w=800&q=80',
    title: 'Golden Hour Toast',
    date: 'Chapter I',
    caption: 'To warm evenings, unhurried conversations, and laughter that lingers long after midnight.'
  },
  {
    src: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80',
    title: 'Coastline Morning',
    date: 'Summer Memory',
    caption: 'Salt air, quiet horizons, and the kind of peace you carry with you everywhere you go.'
  },
  {
    src: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=800&q=80',
    title: 'Sunday Espresso',
    date: 'Little Rituals',
    caption: 'Slow mornings at the corner table, trading stories before the city even wakes up.'
  },
  {
    src: 'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=800&q=80',
    title: 'Wildflower Table',
    date: 'Springtime',
    caption: 'Fresh stems on linen, shared plates, and celebrating every small milestone together.'
  },
  {
    src: 'https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?auto=format&fit=crop&w=800&q=80',
    title: 'First Light Ridge',
    date: 'Weekend Escape',
    caption: 'Chasing sunrise above the valley and realizing the best chapters are still ahead.'
  },
  {
    src: 'https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?auto=format&fit=crop&w=800&q=80',
    title: 'Candlelit Encore',
    date: 'Tonight',
    caption: 'Here is to another radiant year of curiosity, warmth, and unforgettable moments.'
  }
];

const POLAROID_MEMORIES = [
  {
    src: 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=700&q=80',
    title: 'Late Afternoon Walk',
    date: 'May 14',
    note: 'Still my favorite afternoon—walking with nowhere to be and laughing until our cheeks hurt.',
    signature: '— With love'
  },
  {
    src: 'https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&w=700&q=80',
    title: 'Around the Table',
    date: 'June 02',
    note: 'You always turn an ordinary dinner into everyone’s favorite memory of the month.',
    signature: '— Always grateful'
  },
  {
    src: 'https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?auto=format&fit=crop&w=700&q=80',
    title: 'Sweetest Tradition',
    date: 'August 19',
    note: 'May this year bring you as much kindness and joy as you effortlessly give to everyone around you.',
    signature: '— Cheers to you'
  },
  {
    src: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=700&q=80',
    title: 'Blue Lake Drift',
    date: 'September 08',
    note: 'Remember how calm the water was? Keep that exact stillness in your pocket all year long.',
    signature: '— For the road'
  },
  {
    src: 'https://images.unsplash.com/photo-1517457373958-b7bdd4587205?auto=format&fit=crop&w=700&q=80',
    title: 'Spark & Song',
    date: 'October 21',
    note: 'No matter how busy life gets, we will always find a reason to raise a glass together.',
    signature: '— Happy Birthday'
  },
  {
    src: 'https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=700&q=80',
    title: 'Morning Blooms',
    date: 'November 11',
    note: 'Wishing you bold adventures, gentle mornings, and every dream landing right on time.',
    signature: '— Warmest wishes'
  },
  {
    src: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=700&q=80',
    title: 'Confetti & Calm',
    date: 'Today',
    note: 'Another trip around the sun, and you somehow make every year brighter than the last.',
    signature: '— Forever cheering'
  }
];

const CONFETTI_PALETTE = ['#C89F65', '#E6CFA8', '#D4A373', '#F7F5F0', '#B87D5B'];

/* Inline editorial SVG fallback if offline or an external photo URL fails */
const FALLBACK_PHOTO_SVG =
  'data:image/svg+xml;charset=UTF-8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500">' +
      '<rect width="400" height="500" fill="#EAE4DC"/>' +
      '<circle cx="200" cy="210" r="68" fill="#DFC397" opacity="0.65"/>' +
      '<path d="M90 360 Q200 280 310 360 L310 430 L90 430 Z" fill="#C89F65" opacity="0.35"/>' +
      '<text x="200" y="468" text-anchor="middle" font-family="Georgia, serif" font-size="18" fill="#5C5650">Birthday Memory</text>' +
    '</svg>'
  );

function attachImageFallback(imgEl) {
  imgEl.addEventListener('error', () => {
    if (imgEl.dataset.fallbackApplied) return;
    imgEl.dataset.fallbackApplied = '1';
    imgEl.src = FALLBACK_PHOTO_SVG;
  });
}

function clamp(val, min, max) {
  return Math.min(Math.max(val, min), max);
}

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function announce(text) {
  const region = document.getElementById('sr-announcer');
  if (region) region.textContent = text;
}

function safeSetPointerCapture(el, pointerId) {
  if (pointerId == null) return;
  try {
    el?.setPointerCapture?.(pointerId);
  } catch {
    // Ignore when pointerId is synthetic or already released
  }
}

function safeReleasePointerCapture(el, pointerId) {
  if (pointerId == null) return;
  try {
    if (el?.hasPointerCapture?.(pointerId)) {
      el.releasePointerCapture(pointerId);
    }
  } catch {
    // Ignore if pointer capture is already inactive
  }
}

function fireTastefulConfetti(options = {}) {
  if (typeof window.confetti !== 'function' || prefersReducedMotion()) return;
  window.confetti({
    particleCount: 55,
    spread: 68,
    startVelocity: 32,
    gravity: 0.85,
    ticks: 210,
    scalar: 0.9,
    colors: CONFETTI_PALETTE,
    disableForReducedMotion: true,
    ...options
  });
}

/* =========================================================================
   2. AUDIO ENGINE (Custom MP3 + Warm Web Audio API Music-Box Fallback)
   ========================================================================= */

function createAudioEngine() {
  const audioEl = document.getElementById('bg-music');
  const toggleBtn = document.getElementById('audio-toggle');
  const labelEl = toggleBtn?.querySelector('.audio-label');

  let ctx = null;
  let masterGain = null;
  let musicGain = null;
  let sfxGain = null;
  let isUnlocked = false;
  let isMuted = true;
  let usingSynthMusic = false;
  let synthTimer = null;
  let stepIdx = 0;

  // Gentle warm "Happy Birthday" waltz in F major (frequencies in Hz)
  const MELODY_SEQUENCE = [
    { note: 261.63, dur: 0.45 }, // C4
    { note: 261.63, dur: 0.30 }, // C4
    { note: 293.66, dur: 0.70 }, // D4
    { note: 261.63, dur: 0.70 }, // C4
    { note: 349.23, dur: 0.70 }, // F4
    { note: 329.63, dur: 1.25 }, // E4

    { note: 261.63, dur: 0.45 }, // C4
    { note: 261.63, dur: 0.30 }, // C4
    { note: 293.66, dur: 0.70 }, // D4
    { note: 261.63, dur: 0.70 }, // C4
    { note: 392.00, dur: 0.70 }, // G4
    { note: 349.23, dur: 1.25 }, // F4

    { note: 261.63, dur: 0.45 }, // C4
    { note: 261.63, dur: 0.30 }, // C4
    { note: 523.25, dur: 0.70 }, // C5
    { note: 440.00, dur: 0.70 }, // A4
    { note: 349.23, dur: 0.65 }, // F4
    { note: 329.63, dur: 0.65 }, // E4
    { note: 293.66, dur: 1.10 }, // D4

    { note: 466.16, dur: 0.45 }, // Bb4
    { note: 466.16, dur: 0.30 }, // Bb4
    { note: 440.00, dur: 0.70 }, // A4
    { note: 349.23, dur: 0.70 }, // F4
    { note: 392.00, dur: 0.70 }, // G4
    { note: 349.23, dur: 1.45 }  // F4
  ];

  function ensureContext() {
    if (ctx) return ctx;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;

    ctx = new AudioCtx();
    masterGain = ctx.createGain();
    masterGain.gain.value = 0;

    // Warm low-pass filter so chimes feel velvety rather than sharp
    const warmFilter = ctx.createBiquadFilter();
    warmFilter.type = 'lowpass';
    warmFilter.frequency.value = 1850;
    warmFilter.Q.value = 0.7;

    musicGain = ctx.createGain();
    musicGain.gain.value = 0.24;

    sfxGain = ctx.createGain();
    sfxGain.gain.value = 0.42;

    musicGain.connect(warmFilter);
    sfxGain.connect(warmFilter);
    warmFilter.connect(masterGain);
    masterGain.connect(ctx.destination);
    return ctx;
  }

  function playWarmTone(freq, duration = 0.8, volume = 0.16, targetGain = musicGain, delayOffset = 0) {
    if (!ctx || isMuted) return;
    const now = ctx.currentTime + delayOffset;

    const osc = ctx.createOscillator();
    const harmonic = ctx.createOscillator();
    const env = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    harmonic.type = 'triangle';
    harmonic.frequency.setValueAtTime(freq * 2, now);

    const harmonicGain = ctx.createGain();
    harmonicGain.gain.value = 0.14;

    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(volume, now + 0.03);
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(env);
    harmonic.connect(harmonicGain);
    harmonicGain.connect(env);
    env.connect(targetGain);

    osc.start(now);
    harmonic.start(now);
    osc.stop(now + duration + 0.05);
    harmonic.stop(now + duration + 0.05);
  }

  function scheduleNextSynthNote() {
    if (!usingSynthMusic || isMuted) return;
    const item = MELODY_SEQUENCE[stepIdx % MELODY_SEQUENCE.length];
    playWarmTone(item.note, item.dur * 1.35, 0.18, musicGain, 0);

    // Subtle warm bass/pad note on phrase starts
    if (stepIdx % 6 === 0) {
      playWarmTone(item.note * 0.5, 1.8, 0.08, musicGain, 0);
    }

    stepIdx += 1;
    synthTimer = window.setTimeout(scheduleNextSynthNote, item.dur * 1000);
  }

  function startSynthFallback() {
    if (usingSynthMusic) return;
    usingSynthMusic = true;
    if (!isMuted) {
      scheduleNextSynthNote();
    }
  }

  function updateToggleUI() {
    if (!toggleBtn || !labelEl) return;
    const playing = !isMuted;
    toggleBtn.classList.toggle('is-playing', playing);
    toggleBtn.setAttribute('aria-pressed', String(playing));
    toggleBtn.setAttribute('aria-label', playing ? 'Mute background music' : 'Unmute background music');
    labelEl.textContent = playing ? 'Sound On' : 'Sound Off';
  }

  async function fadeAudioElement(targetVolume, durationMs = 1200) {
    if (!audioEl) return;
    const start = audioEl.volume;
    const diff = targetVolume - start;
    const startTime = performance.now();

    return new Promise((resolve) => {
      function tick(now) {
        const p = clamp((now - startTime) / durationMs, 0, 1);
        audioEl.volume = clamp(start + diff * p, 0, 1);
        if (p < 1) {
          requestAnimationFrame(tick);
        } else {
          resolve();
        }
      }
      requestAnimationFrame(tick);
    });
  }

  async function unlockAndPlay() {
    isUnlocked = true;
    isMuted = false;
    updateToggleUI();

    const audioCtx = ensureContext();
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }

    if (audioCtx && masterGain) {
      const now = audioCtx.currentTime;
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setValueAtTime(masterGain.gain.value, now);
      masterGain.gain.linearRampToValueAtTime(1, now + 0.8);
    }

    // Try custom MP3 first; fall back seamlessly to warm Web Audio synth if absent
    if (audioEl && !usingSynthMusic) {
      try {
        audioEl.volume = 0;
        await audioEl.play();
        fadeAudioElement(0.55, 1400);
        return;
      } catch {
        startSynthFallback();
      }
    } else if (usingSynthMusic) {
      window.clearTimeout(synthTimer);
      scheduleNextSynthNote();
    }
  }

  function toggleMute() {
    if (!isUnlocked) {
      unlockAndPlay();
      return;
    }

    isMuted = !isMuted;
    updateToggleUI();

    if (ctx && masterGain) {
      const now = ctx.currentTime;
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setValueAtTime(masterGain.gain.value, now);
      masterGain.gain.linearRampToValueAtTime(isMuted ? 0 : 1, now + 0.35);
    }

    if (!usingSynthMusic && audioEl) {
      if (isMuted) {
        audioEl.pause();
      } else {
        audioEl.play().catch(() => startSynthFallback());
      }
    } else if (usingSynthMusic) {
      window.clearTimeout(synthTimer);
      if (!isMuted) scheduleNextSynthNote();
    }
  }

  if (audioEl) {
    audioEl.addEventListener('error', () => {
      if (isUnlocked && !usingSynthMusic) {
        startSynthFallback();
      } else {
        usingSynthMusic = true;
      }
    });
  }

  toggleBtn?.addEventListener('click', toggleMute);

  return {
    unlockAndPlay,
    playCakeSwell() {
      if (!ensureContext() || isMuted) return;
      // Warm Fmaj9 celebratory swell + soft candle-blow breath
      [349.23, 440.0, 523.25, 659.25, 783.99].forEach((freq, idx) => {
        playWarmTone(freq, 1.5, 0.14, sfxGain, idx * 0.08);
      });
    },
    playGiftOpen() {
      if (!ensureContext() || isMuted) return;
      [392.0, 493.88, 587.33, 783.99].forEach((freq, idx) => {
        playWarmTone(freq, 0.9, 0.13, sfxGain, idx * 0.07);
      });
    },
    playPaperFlip() {
      if (!ensureContext() || isMuted) return;
      playWarmTone(523.25, 0.18, 0.06, sfxGain, 0);
    },
    playFinaleChord() {
      if (!ensureContext() || isMuted) return;
      [261.63, 329.63, 392.0, 523.25, 659.25].forEach((freq, idx) => {
        playWarmTone(freq, 2.1, 0.13, sfxGain, idx * 0.09);
      });
    }
  };
}

/* =========================================================================
   3. ACT 1: OPENING CURTAIN & MAGNETIC BUTTON
   ========================================================================= */

function initOpeningCurtain(audioEngine, onUnlock) {
  const beginBtn = document.getElementById('begin-btn');
  const veil = document.getElementById('curtain-veil');
  let opened = false;

  // Kinetic intro typography
  if (window.gsap) {
    const mm = window.gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      window.gsap.from('.kinetic-word', {
        yPercent: 105,
        opacity: 0,
        duration: 1.05,
        stagger: 0.14,
        ease: 'power3.out',
        delay: 0.15
      });
      window.gsap.from('.kinetic-line', {
        y: 18,
        opacity: 0,
        duration: 0.9,
        stagger: 0.12,
        ease: 'power3.out',
        delay: 0.1
      });
    });
  }

  // Tactile magnetic-hover button on desktop fine pointers
  if (beginBtn && window.matchMedia('(pointer: fine)').matches && !prefersReducedMotion()) {
    beginBtn.addEventListener('pointermove', (e) => {
      const rect = beginBtn.getBoundingClientRect();
      const relX = (e.clientX - rect.left - rect.width / 2) * 0.24;
      const relY = (e.clientY - rect.top - rect.height / 2) * 0.28;
      beginBtn.style.transform = `translate(${relX.toFixed(1)}px, ${relY.toFixed(1)}px)`;
    });
    beginBtn.addEventListener('pointerleave', () => {
      beginBtn.style.transform = '';
    });
  }

  function openCurtain() {
    if (opened) {
      document.getElementById('act-2')?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
      return;
    }
    opened = true;

    audioEngine.unlockAndPlay();
    document.body.classList.remove('is-curtain-locked');

    if (veil && window.gsap && !prefersReducedMotion()) {
      window.gsap.to(veil, {
        yPercent: -100,
        opacity: 0,
        duration: 1.05,
        ease: 'power3.inOut',
        onComplete: () => veil.classList.add('is-lifted')
      });
    } else if (veil) {
      veil.classList.add('is-lifted');
    }

    if (beginBtn) {
      const textSpan = beginBtn.querySelector('.btn-text');
      if (textSpan) textSpan.textContent = 'Continue to the Cake';
    }

    announce('Celebration begun. Scroll down to continue through the five chapters.');
    onUnlock?.();

    // Gently advance to Act 2 after curtain finishes lifting
    window.setTimeout(() => {
      document.getElementById('act-2')?.scrollIntoView({
        behavior: prefersReducedMotion() ? 'auto' : 'smooth'
      });
    }, 650);
  }

  beginBtn?.addEventListener('click', openCurtain);
}

/* =========================================================================
   4. GSAP SCROLLTRIGGER STORYTELLING & CHAPTER PROGRESS
   ========================================================================= */

function initScrollStorytelling() {
  const progressFill = document.getElementById('scroll-progress-fill');
  const dots = Array.from(document.querySelectorAll('.chapter-dot'));
  const acts = Array.from(document.querySelectorAll('.act'));

  function setActiveAct(actNumber) {
    dots.forEach((dot) => {
      const active = dot.dataset.act === String(actNumber);
      dot.classList.toggle('is-active', active);
      if (active) {
        dot.setAttribute('aria-current', 'step');
      } else {
        dot.removeAttribute('aria-current');
      }
    });
  }

  if (window.gsap && window.ScrollTrigger) {
    window.gsap.registerPlugin(window.ScrollTrigger);

    // Overall progress bar
    window.ScrollTrigger.create({
      trigger: document.body,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => {
        if (!progressFill) return;
        const isCompact = window.innerWidth <= 840;
        progressFill.style.transform = isCompact
          ? `scaleX(${self.progress.toFixed(4)})`
          : `scaleY(${self.progress.toFixed(4)})`;
      }
    });

    // Active act highlight
    acts.forEach((actEl, index) => {
      window.ScrollTrigger.create({
        trigger: actEl,
        start: 'top 52%',
        end: 'bottom 52%',
        onEnter: () => setActiveAct(index + 1),
        onEnterBack: () => setActiveAct(index + 1)
      });
    });

    // Subtle editorial reveal & parallax between acts (motion-safe only)
    const mm = window.gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      document.querySelectorAll('.act:not(.act-curtain) .section-header').forEach((header) => {
        window.gsap.from(header, {
          y: 26,
          opacity: 0,
          duration: 0.85,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: header,
            start: 'top 84%',
            once: true
          }
        });
      });

      window.gsap.from('.cake-wrapper', {
        y: 30,
        opacity: 0,
        duration: 0.9,
        ease: 'power3.out',
        scrollTrigger: { trigger: '#act-2', start: 'top 72%', once: true }
      });

      window.gsap.from('.memory-board', {
        y: 28,
        opacity: 0,
        duration: 0.9,
        ease: 'power3.out',
        scrollTrigger: { trigger: '#act-4', start: 'top 76%', once: true }
      });

      window.gsap.from('.invitation-frame', {
        y: 28,
        opacity: 0,
        duration: 0.9,
        ease: 'power3.out',
        scrollTrigger: { trigger: '#act-5', start: 'top 76%', once: true }
      });
    });
  }
}

/* =========================================================================
   5. ACT 2: INTERACTIVE CAKE CUTTING & CANDLE SMOKE
   ========================================================================= */

function initCakeCutting(audioEngine) {
  const stage = document.getElementById('cake-stage');
  const cutBtn = document.getElementById('cut-cake-btn');
  const cakeSvg = document.querySelector('.cake-svg');
  const statusEl = document.getElementById('cake-status');
  const knife = document.getElementById('cake-knife');
  const seamlessCake = document.getElementById('cake-seamless');
  const cutMainCake = document.getElementById('cake-cut-main');
  const slice = document.getElementById('cake-slice');
  const smokeGroups = document.querySelectorAll('.smoke-group');
  const smokeWisps = document.querySelectorAll('.smoke-wisp');

  let isCut = false;

  function performCakeCut() {
    if (isCut) return;
    isCut = true;

    if (cutBtn) {
      cutBtn.disabled = true;
      cutBtn.textContent = 'Wish Made & Sliced';
    }

    audioEngine.playCakeSwell();

    if (window.gsap && !prefersReducedMotion()) {
      const tl = window.gsap.timeline();

      // 1. Knife glides smoothly down through the cake
      tl.to(knife, {
        x: -22,
        y: 128,
        rotation: -6,
        duration: 0.72,
        ease: 'power2.inOut'
      })
      // 2. Swap seamless cake -> cutaway main + slice, extinguish flames & confetti
      .add(() => {
        stage?.classList.add('is-cut');
        fireTastefulConfetti({ origin: { y: 0.62 } });
      })
      .to(seamlessCake, {
        opacity: 0,
        duration: 0.04
      })
      .to([cutMainCake, slice], {
        opacity: 1,
        duration: 0.04
      }, '<')
      .to(slice, {
        x: 42,
        y: 14,
        rotation: 3.5,
        transformOrigin: 'center center',
        duration: 0.85,
        ease: 'power3.out'
      })
      .to(knife, {
        x: 34,
        y: 122,
        rotation: -14,
        duration: 0.6,
        ease: 'power2.out'
      }, '-=0.55')
      // 3. Rising wispy SVG smoke particles
      .to(smokeGroups, {
        opacity: 0.85,
        duration: 0.25
      }, '-=0.7')
      .to(smokeWisps, {
        strokeDashoffset: 0,
        y: -18,
        duration: 1.5,
        stagger: 0.08,
        ease: 'power1.out'
      }, '<')
      .to(smokeGroups, {
        opacity: 0,
        y: -14,
        duration: 1.1,
        ease: 'power1.in'
      }, '-=0.45');
    } else {
      // Reduced-motion immediate final state
      stage?.classList.add('is-cut');
      if (seamlessCake) seamlessCake.setAttribute('opacity', '0');
      if (cutMainCake) cutMainCake.setAttribute('opacity', '1');
      if (slice) {
        slice.setAttribute('opacity', '1');
        slice.setAttribute('transform', 'translate(42, 14)');
      }
      fireTastefulConfetti({ origin: { y: 0.62 } });
    }

    if (statusEl) {
      statusEl.textContent = 'The candles are out and your wish is on its way.';
    }
    announce('Cake sliced, candles blown out, and confetti released.');
  }

  cutBtn?.addEventListener('click', performCakeCut);
  cakeSvg?.addEventListener('click', performCakeCut);
}

/* =========================================================================
   6. ACT 3: 3D GIFT BOX + FLOATING PHOTO LAUNCH + NATIVE LIGHTBOX DIALOG
   ========================================================================= */

let supportsDisplayTransition;
function canTransitionDisplay() {
  if (supportsDisplayTransition !== undefined) return supportsDisplayTransition;
  if (!window.CSS?.supports?.('transition-behavior', 'allow-discrete') || !document.body) {
    return false;
  }
  const probe = document.createElement('div');
  probe.style.cssText = 'transition: display 1s allow-discrete !important; display: block;';
  document.body.appendChild(probe);
  getComputedStyle(probe).display;
  probe.style.display = 'none';
  supportsDisplayTransition = getComputedStyle(probe).display === 'block';
  probe.remove();
  return supportsDisplayTransition;
}

function supportsTopLayerExit() {
  return Boolean(window.CSS?.supports?.('overlay', 'auto') && canTransitionDisplay());
}

function initGiftBox(audioEngine) {
  const stage = document.getElementById('gift-stage');
  const scene = document.getElementById('gift-scene');
  const box = document.getElementById('gift-box-3d');
  const lid = document.getElementById('gift-lid-3d');
  const bow = document.getElementById('gift-bow');
  const openBtn = document.getElementById('open-gift-btn');
  const hintEl = document.getElementById('gift-hint');
  const photosLayer = document.getElementById('floating-photos-layer');

  const dialog = document.getElementById('photo-lightbox');
  const dialogImg = document.getElementById('lightbox-img');
  const dialogTitle = document.getElementById('lightbox-title');
  const dialogDate = document.getElementById('lightbox-date');
  const dialogCaption = document.getElementById('lightbox-caption');

  let rotX = -16;
  let rotY = -28;
  let isDragging = false;
  let dragMoved = 0;
  let lastX = 0;
  let lastY = 0;
  let isOpened = false;

  function applyBoxRotation() {
    if (!box) return;
    box.style.transform = `rotateX(${rotX.toFixed(1)}deg) rotateY(${rotY.toFixed(1)}deg)`;
  }

  // Gentle drag/hover inspection of the 3D box
  scene?.addEventListener('pointerdown', (e) => {
    isDragging = true;
    dragMoved = 0;
    lastX = e.clientX;
    lastY = e.clientY;
    safeSetPointerCapture(scene, e.pointerId);
  });

  scene?.addEventListener('pointermove', (e) => {
    if (isDragging) {
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      dragMoved += Math.hypot(dx, dy);
      lastX = e.clientX;
      lastY = e.clientY;

      rotY += dx * 0.45;
      rotX = clamp(rotX - dy * 0.35, -36, 12);
      applyBoxRotation();
    } else if (!isOpened && e.pointerType === 'mouse' && !prefersReducedMotion()) {
      const rect = scene.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      rotY = -28 + nx * 24;
      rotX = -16 - ny * 14;
      applyBoxRotation();
    }
  });

  function endBoxDrag(e) {
    if (!isDragging) return;
    isDragging = false;
    safeReleasePointerCapture(scene, e.pointerId);
    if (dragMoved < 7 && !isOpened) {
      unwrapGiftBox();
    }
  }

  scene?.addEventListener('pointerup', endBoxDrag);
  scene?.addEventListener('pointercancel', endBoxDrag);

  box?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      unwrapGiftBox();
    } else if (e.key === ' ') {
      e.preventDefault();
    }
  });
  box?.addEventListener('keyup', (e) => {
    if (e.key === ' ') unwrapGiftBox();
  });

  // Lightbox opening & closing with Modern Web Guidance top-layer exit fallback
  async function closeLightbox() {
    if (!dialog || !dialog.open) return;
    if (!supportsTopLayerExit()) {
      dialog.setAttribute('data-closing', '');
      const animations = dialog.getAnimations({ subtree: true });
      if (animations.length > 0) {
        await Promise.race([
          Promise.allSettled(animations.map((a) => a.finished)),
          new Promise((r) => setTimeout(r, 1000))
        ]);
      }
      if (!dialog.hasAttribute('data-closing')) return;
      dialog.removeAttribute('data-closing');
    }
    dialog.close();
  }

  if (dialog) {
    dialog.addEventListener('cancel', (event) => {
      event.preventDefault();
      closeLightbox();
    });

    dialog.addEventListener('close', () => {
      dialog.returnValue = '';
    });

    // Light-dismiss fallback for browsers without native closedby="any" (Safari)
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      const isOutside = (e) => {
        const r = dialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      let pressedOutside = false;
      dialog.addEventListener('pointerdown', (e) => { pressedOutside = isOutside(e); });
      dialog.addEventListener('pointerup', (e) => {
        if (pressedOutside && isOutside(e)) closeLightbox();
      });
    }

    const closeBtn = dialog.querySelector('.lightbox-close');
    closeBtn?.addEventListener('click', (e) => {
      if (!supportsTopLayerExit()) {
        e.preventDefault();
        closeLightbox();
      }
    });
  }

  function openPhotoLightbox(photo) {
    if (!dialog || !dialogImg || !dialogTitle || !dialogDate || !dialogCaption) return;
    dialogImg.src = photo.src;
    dialogImg.alt = photo.title;
    attachImageFallback(dialogImg);
    dialogDate.textContent = photo.date;
    dialogTitle.textContent = photo.title;
    dialogCaption.textContent = photo.caption;
    dialog.showModal();
  }

  // Launch floating photos along curved trajectories around the stage
  function launchFloatingPhotos() {
    if (!photosLayer || !stage) return;
    photosLayer.innerHTML = '';

    const stageRect = stage.getBoundingClientRect();
    const isNarrow = stageRect.width < 640;

    // Balanced orbital offsets (% of stage width/height) framing the box without overlapping header/box
    const targets = isNarrow
      ? [
          { x: -34, y: -32, rot: -9 },
          { x: 34, y: -30, rot: 8 },
          { x: -37, y: 2, rot: 5 },
          { x: 37, y: 4, rot: -7 },
          { x: -28, y: 33, rot: -6 },
          { x: 28, y: 34, rot: 7 }
        ]
      : [
          { x: -35, y: -27, rot: -9 },
          { x: 35,  y: -27, rot: 8 },
          { x: -41, y: 4,   rot: 5 },
          { x: 41,  y: 4,   rot: -6 },
          { x: -29, y: 33,  rot: -6 },
          { x: 29,  y: 33,  rot: 7 }
        ];

    GIFT_PHOTOS.forEach((photo, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'floating-photo-btn';
      btn.setAttribute('aria-label', `Inspect memory: ${photo.title}`);

      const img = document.createElement('img');
      img.src = photo.src;
      img.alt = photo.title;
      img.loading = 'lazy';
      attachImageFallback(img);

      const tag = document.createElement('span');
      tag.className = 'floating-photo-tag';
      tag.textContent = photo.title;

      btn.appendChild(img);
      btn.appendChild(tag);
      btn.addEventListener('click', () => openPhotoLightbox(photo));
      photosLayer.appendChild(btn);

      const t = targets[idx % targets.length];
      const destX = (stageRect.width * t.x) / 100;
      const destY = (stageRect.height * t.y) / 100;

      if (window.gsap && !prefersReducedMotion()) {
        const tl = window.gsap.timeline({ delay: 0.25 + idx * 0.09 });
        tl.to(btn, {
          opacity: 1,
          scale: 1,
          x: destX * 0.42,
          y: destY - 90,
          rotation: t.rot * 0.4,
          duration: 0.45,
          ease: 'power2.out'
        }).to(btn, {
          x: destX,
          y: destY,
          rotation: t.rot,
          duration: 0.72,
          ease: 'back.out(1.35)',
          onComplete: () => {
            btn.classList.add('is-interactive');
            // Weightless floating idle bobbing
            window.gsap.to(btn, {
              y: destY + (idx % 2 === 0 ? -9 : 9),
              rotation: t.rot + (idx % 2 === 0 ? 1.8 : -1.8),
              duration: 2.6 + idx * 0.25,
              repeat: -1,
              yoyo: true,
              ease: 'sine.inOut'
            });
          }
        });
      } else {
        btn.style.opacity = '1';
        btn.style.transform = `translate(calc(-50% + ${destX}px), calc(-50% + ${destY}px)) rotate(${t.rot}deg) scale(1)`;
        btn.classList.add('is-interactive');
      }
    });
  }

  function unwrapGiftBox() {
    if (isOpened) return;
    isOpened = true;

    box?.classList.add('is-opened');
    if (openBtn) {
      openBtn.disabled = true;
      openBtn.textContent = 'Gift Unwrapped';
    }
    if (hintEl) {
      hintEl.textContent = 'Click any floating photo to inspect it closer.';
    }

    audioEngine.playGiftOpen();

    // Gently square the box toward viewer so burst looks sculptural
    rotX = -14;
    rotY = -20;
    if (window.gsap && !prefersReducedMotion()) {
      window.gsap.to(box, {
        duration: 0.5,
        ease: 'power2.out',
        onUpdate: applyBoxRotation
      });

      const tl = window.gsap.timeline();
      tl.to(bow, {
        scale: 0.4,
        opacity: 0,
        rotationZ: 28,
        duration: 0.32,
        ease: 'power2.in'
      })
      .to(lid, {
        y: -115,
        z: -36,
        rotationX: 52,
        rotationZ: -12,
        duration: 0.78,
        ease: 'power3.out'
      }, '-=0.1')
      // Fade child faces rather than .gift-lid-3d itself so preserve-3d stays intact
      .to(lid?.querySelectorAll('.lid-face'), {
        opacity: 0,
        duration: 0.45,
        ease: 'power2.in'
      }, '-=0.42')
      .set(lid, { pointerEvents: 'none' });
    } else if (lid) {
      lid.style.display = 'none';
    }

    launchFloatingPhotos();
    fireTastefulConfetti({ particleCount: 40, spread: 58, origin: { y: 0.56 } });
    announce('Gift box opened. Six floating memory photos are now visible and selectable.');
  }

  openBtn?.addEventListener('click', unwrapGiftBox);
}

/* =========================================================================
   7. ACT 4: PHYSICS-BASED POLAROID MEMORY WALL
   ========================================================================= */

function initPolaroidWall(audioEngine) {
  const board = document.getElementById('memory-board');
  if (!board) return;

  let topZ = 10;
  const cards = [];

  // Create Polaroid DOM elements
  POLAROID_MEMORIES.forEach((item, index) => {
    const card = document.createElement('article');
    card.className = 'polaroid-card';
    card.tabIndex = 0;
    card.setAttribute('role', 'button');
    card.setAttribute('aria-pressed', 'false');
    card.setAttribute('aria-label', `${item.title}. Drag to move or press Enter to flip and read note.`);

    const inner = document.createElement('div');
    inner.className = 'polaroid-inner';

    // Front face
    const front = document.createElement('div');
    front.className = 'polaroid-face polaroid-front';

    const img = document.createElement('img');
    img.src = item.src;
    img.alt = item.title;
    img.loading = 'lazy';
    attachImageFallback(img);

    const caption = document.createElement('div');
    caption.className = 'polaroid-caption';
    caption.innerHTML = `<span>${item.title}</span><span class="polaroid-flip-cue">Flip</span>`;

    front.appendChild(img);
    front.appendChild(caption);

    // Back face (Handwritten note)
    const back = document.createElement('div');
    back.className = 'polaroid-face polaroid-back';
    back.innerHTML = `
      <span class="polaroid-back-date">${item.date}</span>
      <p class="polaroid-back-note">${item.note}</p>
      <span class="polaroid-back-sign">${item.signature}</span>
    `;

    inner.appendChild(front);
    inner.appendChild(back);
    card.appendChild(inner);
    board.appendChild(card);

    const state = {
      el: card,
      x: 0,
      y: 0,
      baseAngle: ((index % 2 === 0 ? -1 : 1) * (2.5 + (index * 1.9) % 5.5)),
      tilt: 0,
      vx: 0,
      vy: 0,
      scale: 1,
      rafId: null
    };

    cards.push(state);
    attachPolaroidPhysics(state, board, audioEngine, () => ++topZ);
  });

  function scatterCards() {
    const rect = board.getBoundingClientRect();
    const pad = 20;
    const isNarrow = rect.width < 680;

    // Aesthetic normalized anchor grid with organic jitter
    const anchors = isNarrow
      ? [
          [0.08, 0.05], [0.50, 0.07],
          [0.12, 0.34], [0.52, 0.36],
          [0.08, 0.64], [0.48, 0.66],
          [0.28, 0.48]
        ]
      : [
          [0.05, 0.09], [0.29, 0.06], [0.54, 0.08], [0.76, 0.11],
          [0.14, 0.50], [0.42, 0.47], [0.69, 0.51]
        ];

    cards.forEach((c, i) => {
      const cardW = c.el.offsetWidth || 180;
      const cardH = c.el.offsetHeight || 220;
      const maxX = Math.max(pad, rect.width - cardW - pad);
      const maxY = Math.max(pad, rect.height - cardH - pad);

      const [ax, ay] = anchors[i % anchors.length];
      c.x = clamp(ax * rect.width, pad, maxX);
      c.y = clamp(ay * rect.height, pad, maxY);
      renderCardTransform(c);
    });
  }

  scatterCards();
  window.addEventListener('resize', () => {
    const rect = board.getBoundingClientRect();
    const pad = 16;
    cards.forEach((c) => {
      const maxX = Math.max(pad, rect.width - c.el.offsetWidth - pad);
      const maxY = Math.max(pad, rect.height - c.el.offsetHeight - pad);
      c.x = clamp(c.x, pad, maxX);
      c.y = clamp(c.y, pad, maxY);
      renderCardTransform(c);
    });
  });
}

function renderCardTransform(c) {
  const angle = c.baseAngle + c.tilt;
  c.el.style.transform = `translate3d(${c.x.toFixed(1)}px, ${c.y.toFixed(1)}px, 0) rotate(${angle.toFixed(2)}deg) scale(${c.scale.toFixed(3)})`;
}

function attachPolaroidPhysics(c, board, audioEngine, nextZ) {
  let dragging = false;
  let startPointerX = 0;
  let startPointerY = 0;
  let startCardX = 0;
  let startCardY = 0;
  let prevX = 0;
  let prevY = 0;
  let prevTime = 0;
  let totalDist = 0;

  function toggleFlip() {
    const flipped = c.el.classList.toggle('is-flipped');
    c.el.setAttribute('aria-pressed', String(flipped));
    audioEngine.playPaperFlip();
  }

  function clampPosition() {
    const boardRect = board.getBoundingClientRect();
    const pad = 14;
    const maxX = Math.max(pad, boardRect.width - c.el.offsetWidth - pad);
    const maxY = Math.max(pad, boardRect.height - c.el.offsetHeight - pad);

    if (c.x < pad) { c.x = pad; c.vx *= -0.35; }
    if (c.x > maxX) { c.x = maxX; c.vx *= -0.35; }
    if (c.y < pad) { c.y = pad; c.vy *= -0.35; }
    if (c.y > maxY) { c.y = maxY; c.vy *= -0.35; }
  }

  c.el.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if (c.rafId) {
      cancelAnimationFrame(c.rafId);
      c.rafId = null;
    }

    dragging = true;
    totalDist = 0;
    startPointerX = e.clientX;
    startPointerY = e.clientY;
    startCardX = c.x;
    startCardY = c.y;
    prevX = e.clientX;
    prevY = e.clientY;
    prevTime = performance.now();
    c.vx = 0;
    c.vy = 0;
    c.scale = prefersReducedMotion() ? 1 : 1.045;
    c.el.style.zIndex = String(nextZ());
    c.el.classList.add('is-dragging');
    safeSetPointerCapture(c.el, e.pointerId);
    renderCardTransform(c);
  });

  c.el.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const now = performance.now();
    const dt = Math.max(now - prevTime, 8);

    const dxTotal = e.clientX - startPointerX;
    const dyTotal = e.clientY - startPointerY;
    totalDist = Math.hypot(dxTotal, dyTotal);

    const stepX = e.clientX - prevX;
    const stepY = e.clientY - prevY;

    // Velocity in px per frame (~16ms)
    const instVx = (stepX / dt) * 16;
    const instVy = (stepY / dt) * 16;
    c.vx = c.vx * 0.45 + instVx * 0.55;
    c.vy = c.vy * 0.45 + instVy * 0.55;

    c.x = startCardX + dxTotal;
    c.y = startCardY + dyTotal;
    clampPosition();

    // Dynamic horizontal velocity tilt
    c.tilt = prefersReducedMotion() ? 0 : clamp(c.vx * 0.65, -14, 14);
    renderCardTransform(c);

    prevX = e.clientX;
    prevY = e.clientY;
    prevTime = now;
  });

  function finishDrag(e) {
    if (!dragging) return;
    dragging = false;
    c.el.classList.remove('is-dragging');
    safeReleasePointerCapture(c.el, e.pointerId);
    c.scale = 1;

    // Distinguish click/tap (<6px travel) from drag
    if (totalDist < 6) {
      c.tilt = 0;
      renderCardTransform(c);
      toggleFlip();
      return;
    }

    if (prefersReducedMotion()) {
      c.tilt = 0;
      renderCardTransform(c);
      return;
    }

    // Smooth momentum coast + tilt settle
    function stepMomentum() {
      c.vx *= 0.91;
      c.vy *= 0.91;
      c.x += c.vx;
      c.y += c.vy;
      c.tilt *= 0.84;
      clampPosition();
      renderCardTransform(c);

      if (Math.abs(c.vx) > 0.2 || Math.abs(c.vy) > 0.2 || Math.abs(c.tilt) > 0.15) {
        c.rafId = requestAnimationFrame(stepMomentum);
      } else {
        c.tilt = 0;
        renderCardTransform(c);
        c.rafId = null;
      }
    }

    c.rafId = requestAnimationFrame(stepMomentum);
  }

  c.el.addEventListener('pointerup', finishDrag);
  c.el.addEventListener('pointercancel', finishDrag);

  // Keyboard accessibility: Enter/Space flips, Arrows nudge
  c.el.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      c.el.style.zIndex = String(nextZ());
      toggleFlip();
    } else if (e.key === ' ') {
      e.preventDefault();
    } else if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
      e.preventDefault();
      c.el.style.zIndex = String(nextZ());
      const step = 18;
      if (e.key === 'ArrowLeft') c.x -= step;
      if (e.key === 'ArrowRight') c.x += step;
      if (e.key === 'ArrowUp') c.y -= step;
      if (e.key === 'ArrowDown') c.y += step;
      clampPosition();
      renderCardTransform(c);
    }
  });

  c.el.addEventListener('keyup', (e) => {
    if (e.key === ' ') {
      c.el.style.zIndex = String(nextZ());
      toggleFlip();
    }
  });
}

/* =========================================================================
   8. ACT 5: SCRATCH-OFF SURPRISE FINALE (>55% THRESHOLD + REPLAY)
   ========================================================================= */

function initScratchFinale(audioEngine) {
  const card = document.getElementById('invitation-card');
  const canvas = document.getElementById('scratch-canvas');
  const progressLabel = document.getElementById('scratch-progress-label');
  const revealBtn = document.getElementById('reveal-foil-btn');
  const replayWrap = document.getElementById('replay-wrap');
  const replayBtn = document.getElementById('replay-btn');

  if (!card || !canvas) return;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return;

  let isCleared = false;
  let isScratching = false;
  let lastPoint = null;
  let lastCheckTime = 0;

  function paintGoldFoil() {
    const rect = card.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.round(rect.width));
    const h = Math.max(1, Math.round(rect.height));

    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = 'source-over';

    // Brushed champagne & matte gold foil gradient
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#D7BA87');
    grad.addColorStop(0.32, '#E5CEA1');
    grad.addColorStop(0.64, '#C7A064');
    grad.addColorStop(1, '#DEC28E');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle horizontal brushed metallic sheen
    for (let y = 0; y < h; y += 2) {
      ctx.fillStyle = y % 4 === 0 ? 'rgba(255, 253, 245, 0.08)' : 'rgba(120, 88, 42, 0.05)';
      ctx.fillRect(0, y, w, 1);
    }

    // Inner hairline foil border
    ctx.strokeStyle = 'rgba(255, 252, 244, 0.45)';
    ctx.lineWidth = 1;
    ctx.strokeRect(12, 12, w - 24, h - 24);

    // Subtle embossed instruction on the foil
    ctx.fillStyle = 'rgba(72, 54, 30, 0.68)';
    ctx.font = '500 13px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('SCRATCH GENTLY TO REVEAL', w / 2, h / 2 - 8);

    ctx.font = 'italic 18px "Cormorant Garamond", Georgia, serif';
    ctx.fillStyle = 'rgba(72, 54, 30, 0.58)';
    ctx.fillText('A keepsake awaits beneath', w / 2, h / 2 + 16);
  }

  function scratchBrushAt(x, y) {
    const radius = 28;
    ctx.globalCompositeOperation = 'destination-out';
    const radial = ctx.createRadialGradient(x, y, radius * 0.25, x, y, radius);
    radial.addColorStop(0, 'rgba(0, 0, 0, 1)');
    radial.addColorStop(0.7, 'rgba(0, 0, 0, 0.85)');
    radial.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = radial;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  function scratchLine(from, to) {
    const dist = Math.hypot(to.x - from.x, to.y - from.y);
    const steps = Math.max(1, Math.ceil(dist / 5));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      scratchBrushAt(from.x + (to.x - from.x) * t, from.y + (to.y - from.y) * t);
    }
  }

  function measureClearedPercentage() {
    const { width, height } = canvas;
    if (!width || !height) return 0;
    const data = ctx.getImageData(0, 0, width, height).data;
    // Sample every 12th pixel (48 bytes stride) for silky 60fps performance
    const stride = 48;
    let totalSamples = 0;
    let transparentSamples = 0;
    for (let i = 3; i < data.length; i += stride) {
      totalSamples += 1;
      if (data[i] < 40) transparentSamples += 1;
    }
    return totalSamples ? (transparentSamples / totalSamples) * 100 : 0;
  }

  function completeFinaleReveal() {
    if (isCleared) return;
    isCleared = true;
    isScratching = false;
    canvas.classList.add('is-cleared');

    if (progressLabel) progressLabel.textContent = 'Foil cleared: 100%';
    if (revealBtn) revealBtn.hidden = true;
    if (replayWrap) replayWrap.hidden = false;

    audioEngine.playFinaleChord();
    fireTastefulConfetti({
      particleCount: 70,
      spread: 85,
      origin: { y: 0.72 }
    });
    announce('Final keepsake revealed: Happy birthday once again.');
  }

  function updateScratchProgress(force = false) {
    if (isCleared) return;
    const now = performance.now();
    if (!force && now - lastCheckTime < 110) return;
    lastCheckTime = now;

    const pct = Math.round(measureClearedPercentage());
    if (progressLabel) {
      progressLabel.textContent = `Foil cleared: ${pct}%`;
    }
    if (pct > 55) {
      completeFinaleReveal();
    }
  }

  function getCanvasCoords(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: clientX - rect.left,
      y: clientY - rect.top
    };
  }

  canvas.addEventListener('pointerdown', (e) => {
    if (isCleared) return;
    isScratching = true;
    safeSetPointerCapture(canvas, e.pointerId);
    const pt = getCanvasCoords(e.clientX, e.clientY);
    lastPoint = pt;
    scratchBrushAt(pt.x, pt.y);
    updateScratchProgress();
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!isScratching || isCleared) return;
    const pt = getCanvasCoords(e.clientX, e.clientY);
    if (lastPoint) {
      scratchLine(lastPoint, pt);
    } else {
      scratchBrushAt(pt.x, pt.y);
    }
    lastPoint = pt;
    updateScratchProgress();
  });

  function stopScratching(e) {
    if (!isScratching) return;
    isScratching = false;
    lastPoint = null;
    safeReleasePointerCapture(canvas, e.pointerId);
    updateScratchProgress(true);
  }

  canvas.addEventListener('pointerup', stopScratching);
  canvas.addEventListener('pointercancel', stopScratching);

  revealBtn?.addEventListener('click', completeFinaleReveal);

  replayBtn?.addEventListener('click', () => {
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion() ? 'auto' : 'smooth'
    });
  });

  paintGoldFoil();
  const resizeObserver = new ResizeObserver(() => {
    if (!isCleared) paintGoldFoil();
  });
  resizeObserver.observe(card);
}

/* =========================================================================
   9. BOOTSTRAP
   ========================================================================= */

document.addEventListener('DOMContentLoaded', () => {
  const audioEngine = createAudioEngine();

  initOpeningCurtain(audioEngine, () => {
    if (window.ScrollTrigger) {
      window.ScrollTrigger.refresh();
    }
  });
  initScrollStorytelling();
  initCakeCutting(audioEngine);
  initGiftBox(audioEngine);
  initPolaroidWall(audioEngine);
  initScratchFinale(audioEngine);
});
