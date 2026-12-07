(function () {

  /* ---------- Меню ---------- */
  const burger = document.getElementById('burger');
  const nav = document.getElementById('nav');
  if (burger && nav) {
    burger.addEventListener('click', function () {
      nav.classList.toggle('open');
      burger.setAttribute('aria-expanded', nav.classList.contains('open') ? 'true' : 'false');
    });
    nav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        nav.classList.remove('open');
        burger.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ---------- Курсор ---------- */
  const cursor = document.getElementById('cursor');
  const cursorDot = document.getElementById('cursorDot');
  const finePointer = window.matchMedia('(pointer: fine) and (hover: hover)').matches;

  if (finePointer && cursor && cursorDot) {
    let mouseX = 0, mouseY = 0, cursorX = 0, cursorY = 0;

    document.addEventListener('mousemove', function (e) {
      mouseX = e.clientX;
      mouseY = e.clientY;
      cursorDot.style.left = mouseX + 'px';
      cursorDot.style.top = mouseY + 'px';
    });

    (function animateCursor() {
      cursorX += (mouseX - cursorX) * 0.15;
      cursorY += (mouseY - cursorY) * 0.15;
      cursor.style.left = cursorX + 'px';
      cursor.style.top = cursorY + 'px';
      requestAnimationFrame(animateCursor);
    })();

    document.addEventListener('mouseover', function (e) {
      if (e.target.closest('a, button, .gear-item, .contact-card, .partner-card, .archive-item, .schedule-row')) {
        cursor.classList.add('hover');
      }
    });

    document.addEventListener('mouseout', function (e) {
      if (e.target.closest('a, button, .gear-item, .contact-card, .partner-card, .archive-item, .schedule-row')) {
        cursor.classList.remove('hover');
      }
    });
  }

  /* ---------- Частицы ---------- */
  const canvas = document.getElementById('particles');
  if (canvas && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const ctx = canvas.getContext('2d');
    let W, H;

    function resize() {
      W = canvas.width = window.innerWidth;
      H = canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    function Particle(type) {
      this.type = type;
      this.reset();
    }

    Particle.prototype.reset = function () {
      if (this.type === 'ash') {
        this.x = Math.random() * W;
        this.y = H + 10;
        this.size = Math.random() * 1.8 + 0.4;
        this.speedY = -(Math.random() * 0.4 + 0.15);
        this.speedX = Math.random() * 0.3 - 0.15;
        this.opacity = Math.random() * 0.4 + 0.15;
        this.rotation = Math.random() * Math.PI * 2;
        this.rotSpeed = (Math.random() - 0.5) * 0.02;
        const shade = Math.floor(Math.random() * 40 + 60);
        this.color = shade + ',' + (shade - 10) + ',' + (shade - 20);
      } else {
        this.x = W / 2 + (Math.random() - 0.5) * 300;
        this.y = H;
        this.size = Math.random() * 1.5 + 0.5;
        this.speedY = -(Math.random() * 1.5 + 0.5);
        this.speedX = (Math.random() - 0.5) * 1;
        this.opacity = 1;
        this.life = 1;
        this.color = Math.random() > 0.6 ? '200,80,40' : '160,40,20';
      }
    };

    Particle.prototype.update = function () {
      this.x += this.speedX;
      this.y += this.speedY;
      if (this.type === 'ash') {
        this.speedX += (Math.random() - 0.5) * 0.02;
        this.rotation += this.rotSpeed;
        this.opacity -= 0.0015;
        if (this.y < -10 || this.opacity <= 0) this.reset();
      } else {
        this.speedY += 0.015;
        this.life -= 0.008;
        this.opacity = this.life;
        if (this.life <= 0) this.reset();
      }
    };

    Particle.prototype.draw = function () {
      ctx.save();
      ctx.globalAlpha = this.opacity;
      if (this.type === 'ash') {
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);
        ctx.fillStyle = 'rgb(' + this.color + ')';
        ctx.fillRect(-this.size, -this.size / 2, this.size * 2, this.size);
      } else {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = 'rgb(' + this.color + ')';
        ctx.shadowBlur = 8;
        ctx.shadowColor = 'rgb(' + this.color + ')';
        ctx.fill();
      }
      ctx.restore();
    };

    const particles = [];
    for (let i = 0; i < 60; i++) particles.push(new Particle('ash'));
    for (let i = 0; i < 15; i++) particles.push(new Particle('spark'));

    (function animateParticles() {
      ctx.clearRect(0, 0, W, H);
      particles.forEach(function (p) { p.update(); p.draw(); });
      requestAnimationFrame(animateParticles);
    })();
  }

  /* ---------- Звук ---------- */
  const soundBtn = document.getElementById('soundBtn');
  if (soundBtn) {
    let audioCtx = null;
    let masterGain = null;
    let isPlaying = false;

    function startAmbience() {
      if (audioCtx) return;
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      masterGain = audioCtx.createGain();
      masterGain.gain.value = 0;
      masterGain.connect(audioCtx.destination);

      const bufferSize = 2 * audioCtx.sampleRate;
      const noise = audioCtx.createBufferSource();
      const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) data[i] = (Math.random() * 2 - 1) * 0.25;
      noise.buffer = buffer;
      noise.loop = true;

      const filter = audioCtx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 300;
      filter.Q.value = 0.8;

      const lfo = audioCtx.createOscillator();
      lfo.frequency.value = 0.08;
      const lfoGain = audioCtx.createGain();
      lfoGain.gain.value = 100;
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);
      lfo.start();

      noise.connect(filter);
      filter.connect(masterGain);
      noise.start();

      masterGain.gain.linearRampToValueAtTime(0.2, audioCtx.currentTime + 2);
      isPlaying = true;
    }

    function stopAmbience() {
      if (!audioCtx) return;
      masterGain.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 0.5);
      setTimeout(function () {
        if (audioCtx) { audioCtx.close(); audioCtx = null; }
      }, 600);
      isPlaying = false;
    }

    soundBtn.addEventListener('click', function () {
      if (!isPlaying) {
        startAmbience();
        soundBtn.textContent = 'Звук вкл';
        soundBtn.setAttribute('aria-pressed', 'true');
        soundBtn.style.borderColor = 'var(--red-glow)';
        soundBtn.style.color = 'var(--bone)';
      } else {
        stopAmbience();
        soundBtn.textContent = 'Звук';
        soundBtn.setAttribute('aria-pressed', 'false');
        soundBtn.style.borderColor = '';
        soundBtn.style.color = '';
      }
    });
  }

  /* ---------- Медиа: фото и видео из папки images ---------- */
  const mediaTiles = document.querySelectorAll('[data-media]');
  if (mediaTiles.length) {
    const MEDIA_DIR = 'images/';
    const MEDIA_EXT = ['jpg', 'mp4', 'jpeg', 'png', 'webm', 'webp', 'mov', 'avif', 'gif', 'ogv'];
    const VIDEO_EXT = ['mp4', 'webm', 'mov', 'ogv'];
    const MEDIA_FILTER = 'saturate(0.75) brightness(0.8) contrast(1.05)';

    function loadImage(url) {
      return new Promise(function (resolve) {
        const img = new Image();
        img.onload = function () { resolve(img); };
        img.onerror = function () { resolve(null); };
        img.src = url;
      });
    }

    function loadVideo(url) {
      return new Promise(function (resolve) {
        const video = document.createElement('video');
        let settled = false;

        function done(result) {
          if (settled) return;
          settled = true;
          video.onloadedmetadata = null;
          video.onerror = null;
          resolve(result);
        }

        video.muted = true;
        video.loop = true;
        video.playsInline = true;
        video.setAttribute('muted', '');
        video.setAttribute('playsinline', '');
        video.preload = 'metadata';
        video.onloadedmetadata = function () { done(video); };
        video.onerror = function () { done(null); };
        setTimeout(function () { done(null); }, 8000);
        video.src = url + '#t=0.1';
        video.load();
      });
    }

    async function findMedia(num) {
      for (let i = 0; i < MEDIA_EXT.length; i++) {
        const ext = MEDIA_EXT[i];
        const url = MEDIA_DIR + num + '.' + ext;
        if (VIDEO_EXT.indexOf(ext) !== -1) {
          const video = await loadVideo(url);
          if (video) return { el: video, url: url, type: 'video' };
        } else {
          const img = await loadImage(url);
          if (img) return { el: img, url: url, type: 'photo' };
        }
      }
      return null;
    }

    function mountMedia(tile, media, num) {
      const el = media.el;
      el.style.position = 'absolute';
      el.style.left = '0';
      el.style.top = '0';
      el.style.width = '100%';
      el.style.height = '100%';
      el.style.objectFit = 'cover';
      el.style.display = 'block';
      el.style.filter = MEDIA_FILTER;
      el.style.transition = 'filter 0.5s, transform 0.8s';

      if (media.type === 'photo') {
        el.alt = 'Медиа ' + num;
      } else {
        const meta = tile.querySelector('.archive-meta');
        if (meta) {
          const tag = document.createElement('span');
          tag.className = 'archive-desc';
          tag.textContent = 'Видео';
          meta.insertBefore(tag, meta.firstChild);
        }
        tile.addEventListener('mouseenter', function () {
          const p = el.play();
          if (p && p.catch) p.catch(function () {});
        });
        tile.addEventListener('mouseleave', function () { el.pause(); });
      }

      tile.insertBefore(el, tile.firstChild);
      tile.href = media.url;
      tile.title = 'Открыть медиа ' + num;

      const placeholder = tile.querySelector('.archive-center');
      if (placeholder) placeholder.remove();

      tile.addEventListener('mouseenter', function () {
        el.style.filter = 'none';
        el.style.transform = 'scale(1.04)';
      });
      tile.addEventListener('mouseleave', function () {
        el.style.filter = MEDIA_FILTER;
        el.style.transform = 'scale(1)';
      });
    }

    mediaTiles.forEach(function (tile) {
      const num = tile.getAttribute('data-media');
      findMedia(num).then(function (media) {
        if (!media) {
          tile.removeAttribute('target');
          tile.title = 'Файл images/' + num + '.* не найден';
          return;
        }
        mountMedia(tile, media, num);
      });
    });
  }

  /* ---------- Вспышка ---------- */
  const flash = document.querySelector('.flash');
  if (flash) {
    flash.addEventListener('animationend', function () { flash.remove(); });
  }

})();