document.addEventListener('DOMContentLoaded', () => {
  const slides = document.querySelectorAll('.slide');
  const navBtns = document.querySelectorAll('.nav-btn');
  const dots = document.querySelectorAll('.dot');
  const pageIndicator = document.getElementById('pageIndicator');
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  const menuToggle = document.getElementById('menuToggle');
  const navLinks = document.getElementById('navLinks');
  const contactForm = document.getElementById('contactForm');
  const formStatus = document.getElementById('formStatus');

  let currentIndex = 0;
  let scrollLocked = false;

  // === BAGIAN 1: NAVIGASI SLIDE ===
  window.goToSlide = function (index) {
    if (index < 0 || index >= slides.length || index === currentIndex) return;

    slides.item(currentIndex).classList.remove('active');
    if (navBtns.item(currentIndex)) navBtns.item(currentIndex).classList.remove('active');
    if (dots.item(currentIndex)) dots.item(currentIndex).classList.remove('active');

    currentIndex = index;

    slides.item(currentIndex).classList.add('active');
    if (navBtns.item(currentIndex)) navBtns.item(currentIndex).classList.add('active');
    if (dots.item(currentIndex)) dots.item(currentIndex).classList.add('active');

    if (pageIndicator) {
      pageIndicator.textContent = `0${currentIndex + 1} / 0${slides.length}`;
    }
    if (navLinks) navLinks.classList.remove('open');
  };

  navBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      goToSlide(Number(btn.getAttribute('data-slide')));
    });
  });

  dots.forEach((dot) => {
    dot.addEventListener('click', () => {
      goToSlide(Number(dot.getAttribute('data-slide')));
    });
  });

  if (prevBtn) prevBtn.addEventListener('click', () => goToSlide(currentIndex - 1));
  if (nextBtn) nextBtn.addEventListener('click', () => goToSlide(currentIndex + 1));

  // Scroll Wheel & Keyboard
  window.addEventListener('wheel', (e) => {
    if (scrollLocked || Math.abs(e.deltaY) < 25) return;
    scrollLocked = true;
    if (e.deltaY > 0) goToSlide(currentIndex + 1);
    else goToSlide(currentIndex - 1);
    setTimeout(() => { scrollLocked = false; }, 600);
  });

  window.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') goToSlide(currentIndex + 1);
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') goToSlide(currentIndex - 1);
  });

  // Geser Layar / Swipe (Pen & Jari)
  let touchStartX = 0;
  window.addEventListener('touchstart', (e) => {
    if (e.changedTouches.length > 0) {
      touchStartX = e.changedTouches.item(0).screenX;
    }
  }, { passive: true });

  window.addEventListener('touchend', (e) => {
    if (e.changedTouches.length > 0) {
      const diff = touchStartX - e.changedTouches.item(0).screenX;
      if (Math.abs(diff) > 50) {
        if (diff > 0) goToSlide(currentIndex + 1);
        else goToSlide(currentIndex - 1);
      }
    }
  }, { passive: true });

  // Menu Mobile
  if (menuToggle && navLinks) {
    menuToggle.addEventListener('click', () => {
      navLinks.classList.toggle('open');
    });
  }

  // Form Contact
  if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const nama = document.getElementById('visitorName').value.trim();
      const email = document.getElementById('visitorEmail').value.trim();
      const pesan = document.getElementById('visitorMessage').value.trim();

      if (nama && email && pesan) {
        formStatus.textContent = "Mengirim sinyal...";

        try {
          const response = await fetch(contactForm.action, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Accept': 'application/json'
            },
            body: JSON.stringify({
              nama: nama,
              email: email,
              pesan: pesan
            })
          });

          if (response.ok) {
            formStatus.textContent = `[SINYAL TERKIRIM] Halo ${nama}, pesanmu sudah tercatat!`;
            contactForm.reset();
          } else {
            formStatus.textContent = "[GAGAL] Sinyal terputus, coba lagi nanti ya.";
          }
        } catch (error) {
          formStatus.textContent = "[ERROR] Tidak ada koneksi internet.";
        }
      }
    });
  }

  // === BAGIAN 2: BACKGROUND MATA NGIKUTIN PEN, KELABANG & GLITCH ===
  const canvas = document.getElementById('creepyBg');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);

    window.addEventListener('resize', () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    });

    const pointer = { x: w / 2, y: h / 2, active: false };
    let idleTimer = null;

    function trackPointer(e) {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
      clearTimeout(idleTimer);
      idleTimer = setTimeout(() => { pointer.active = false; }, 1500);
    }

    window.addEventListener('pointermove', trackPointer);
    window.addEventListener('pointerdown', trackPointer);

    const eyes = Array.from({ length: 8 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 22 + Math.random() * 24,
      angle: Math.random() * Math.PI * 2,
      speed: (Math.random() * 0.05 + 0.02) * (Math.random() < 0.5 ? 1 : -1)
    }));

    const centipedes = Array.from({ length: 3 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      angle: Math.random() * Math.PI * 2,
      speed: 1.8 + Math.random() * 1.2,
      segments: Array.from({ length: 18 }, () => ({ x: 0, y: 0 }))
    }));

    let tick = 0;

    function animateBg() {
      tick += 0.05;
      ctx.fillStyle = 'rgba(12, 8, 18, 0.25)';
      ctx.fillRect(0, 0, w, h);

           // === GAMBAR BOLA MATA 3D BERURAT (REALISTIS) ===
      eyes.forEach((eye) => {
        if (pointer.active) {
          const targetAngle = Math.atan2(pointer.y - eye.y, pointer.x - eye.x);
          eye.angle += (targetAngle - eye.angle) * 0.25;
        } else {
          eye.angle += eye.speed;
        }

        ctx.save();
        ctx.translate(eye.x, eye.y);

        // 1. Bola mata 3D dengan pencahayaan melengkung (sklera)
        const scleraGrad = ctx.createRadialGradient(
          -eye.r * 0.3, -eye.r * 0.3, eye.r * 0.1,
          0, 0, eye.r
        );
        scleraGrad.addColorStop(0, '#ffffff');
        scleraGrad.addColorStop(0.65, '#e8dfd8');
        scleraGrad.addColorStop(0.9, '#b89f9a');
        scleraGrad.addColorStop(1, '#4a2c31');

        ctx.beginPath();
        ctx.arc(0, 0, eye.r, 0, Math.PI * 2);
        ctx.fillStyle = scleraGrad;
        ctx.fill();

        // Potong area gambar agar urat & iris tidak keluar dari bola mata
        ctx.clip();

        // 2. Pembuluh darah merah tipis bercabang di sklera
        ctx.strokeStyle = 'rgba(190, 35, 45, 0.45)';
        ctx.lineWidth = 1;
        for (let v = 0; v < 8; v++) {
          const vAngle = (v * Math.PI) / 4 + 0.3;
          ctx.beginPath();
          ctx.moveTo(Math.cos(vAngle) * eye.r, Math.sin(vAngle) * eye.r);
          ctx.quadraticCurveTo(
            Math.cos(vAngle + 0.2) * (eye.r * 0.65),
            Math.sin(vAngle + 0.2) * (eye.r * 0.65),
            Math.cos(vAngle - 0.1) * (eye.r * 0.38),
            Math.sin(vAngle - 0.1) * (eye.r * 0.38)
          );
          ctx.stroke();
        }

        // 3. Posisi Iris & Pupil (bergerak 3D mengikuti sudut)
        const ix = Math.cos(eye.angle) * (eye.r * 0.38);
        const iy = Math.sin(eye.angle) * (eye.r * 0.38);
        const irisR = eye.r * 0.48;

        // Iris biru-abu berserat dengan ring gelap di pinggir
        const irisGrad = ctx.createRadialGradient(ix, iy, irisR * 0.2, ix, iy, irisR);
        irisGrad.addColorStop(0, '#8b7d5b');
        irisGrad.addColorStop(0.55, '#526b75');
        irisGrad.addColorStop(0.88, '#263238');
        irisGrad.addColorStop(1, '#111619');

        ctx.beginPath();
        ctx.arc(ix, iy, irisR, 0, Math.PI * 2);
        ctx.fillStyle = irisGrad;
        ctx.fill();

        // Tekstur serat halus di dalam iris
        ctx.strokeStyle = 'rgba(180, 200, 210, 0.28)';
        ctx.lineWidth = 0.8;
        for (let s = 0; s < 16; s++) {
          const sa = (s * Math.PI * 2) / 16;
          ctx.beginPath();
          ctx.moveTo(ix + Math.cos(sa) * (irisR * 0.38), iy + Math.sin(sa) * (irisR * 0.38));
          ctx.lineTo(ix + Math.cos(sa) * (irisR * 0.9), iy + Math.sin(sa) * (irisR * 0.9));
          ctx.stroke();
        }

        // 4. Pupil hitam pekat
        ctx.beginPath();
        ctx.arc(ix, iy, irisR * 0.42, 0, Math.PI * 2);
        ctx.fillStyle = '#050407';
        ctx.fill();

        // 5. Kilau cahaya 3D mengilap (specular highlight)
        ctx.beginPath();
        ctx.ellipse(
          ix - irisR * 0.32,
          iy - irisR * 0.32,
          irisR * 0.22,
          irisR * 0.14,
          -Math.PI / 4,
          0,
          Math.PI * 2
        );
        ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
        ctx.fill();

        ctx.restore();
      });

      // === GAMBAR KELABANG 3D REALISTIS ===
      centipedes.forEach((c) => {
        c.angle += Math.sin(tick + c.x * 0.01) * 0.08 + (Math.random() - 0.5) * 0.12;
        c.x += Math.cos(c.angle) * c.speed;
        c.y += Math.sin(c.angle) * c.speed;

        if (c.x < -70) c.x = w + 70;
        if (c.x > w + 70) c.x = -70;
        if (c.y < -70) c.y = h + 70;
        if (c.y > h + 70) c.y = -70;

        let leadX = c.x;
        let leadY = c.y;
        const totalSegs = c.segments.length;

        c.segments.forEach((seg, idx) => {
          const dx = leadX - seg.x;
          const dy = leadY - seg.y;
          const dist = Math.hypot(dx, dy);
          const segAngle = Math.atan2(dy, dx);

          if (dist > 11) {
            seg.x = leadX - Math.cos(segAngle) * 11;
            seg.y = leadY - Math.sin(segAngle) * 11;
          }

          const perp = segAngle + Math.PI / 2;
          const legWave = Math.sin(tick * 4.5 + idx * 0.9) * 7;

          // 1. Antena panjang di kepala (segmen 0)
          if (idx === 0) {
            ctx.strokeStyle = '#7a1c14';
            ctx.lineWidth = 2;
            [-0.45, 0.45].forEach((side) => {
              const antAngle = segAngle + side + Math.sin(tick * 3 + side) * 0.15;
              ctx.beginPath();
              ctx.moveTo(seg.x, seg.y);
              ctx.quadraticCurveTo(
                seg.x + Math.cos(antAngle + side * 0.4) * 24,
                seg.y + Math.sin(antAngle + side * 0.4) * 24,
                seg.x + Math.cos(antAngle) * 44,
                seg.y + Math.sin(antAngle) * 44
              );
              ctx.stroke();
            });
          }

          // 2. Capit ekor merah di segmen terakhir
          if (idx === totalSegs - 1) {
            ctx.strokeStyle = '#9e2618';
            ctx.lineWidth = 3;
            [-0.35, 0.35].forEach((side) => {
              const tailAngle = segAngle + Math.PI + side;
              ctx.beginPath();
              ctx.moveTo(seg.x, seg.y);
              ctx.lineTo(
                seg.x + Math.cos(tailAngle) * 24,
                seg.y + Math.sin(tailAngle) * 24
              );
              ctx.stroke();
            });
          } else {
            // 3. Sepasang kaki beruas cokelat-kemerahan yang melengkung
            ctx.strokeStyle = '#4a2518';
            ctx.lineWidth = 1.8;
            [-1, 1].forEach((dir) => {
              const kneeX = seg.x + Math.cos(perp) * 12 * dir + Math.cos(segAngle) * legWave * dir;
              const kneeY = seg.y + Math.sin(perp) * 12 * dir + Math.sin(segAngle) * legWave * dir;
              const footX = kneeX + Math.cos(perp - 0.4 * dir) * 9 * dir;
              const footY = kneeY + Math.sin(perp - 0.4 * dir) * 9 * dir;

              ctx.beginPath();
              ctx.moveTo(seg.x, seg.y);
              ctx.lineTo(kneeX, kneeY);
              ctx.lineTo(footX, footY);
              ctx.stroke();
            });
          }

          // 4. Segmen Cangkang 3D (Kepala & Ekor Merah Bata, Badan Cokelat Belang Hitam)
          ctx.save();
          ctx.translate(seg.x, seg.y);
          ctx.rotate(segAngle);

          const segW = idx === 0 ? 11 : 10 - idx * 0.12;
          const segH = idx === 0 ? 9 : 8.5 - idx * 0.1;

          // Bayangan 3D jatuh ke bawah
          ctx.shadowColor = 'rgba(0, 0, 0, 0.75)';
          ctx.shadowBlur = 6;
          ctx.shadowOffsetY = 4;

          const shellGrad = ctx.createLinearGradient(0, -segH, 0, segH);
          if (idx === 0 || idx === totalSegs - 1) {
            shellGrad.addColorStop(0, '#d94e34');
            shellGrad.addColorStop(0.5, '#96281b');
            shellGrad.addColorStop(1, '#3b0d08');
          } else {
            shellGrad.addColorStop(0, '#c49a6c');
            shellGrad.addColorStop(0.5, '#7a5230');
            shellGrad.addColorStop(1, '#26160c');
          }

          ctx.beginPath();
          ctx.roundRect(-segW * 0.6, -segH * 0.65, segW * 1.2, segH * 1.3, 4);
          ctx.fillStyle = shellGrad;
          ctx.fill();

          // Dua bercak gelap simetris di punggung (khas ilustrasi)
          if (idx > 0 && idx < totalSegs - 1) {
            ctx.shadowBlur = 0;
            ctx.shadowOffsetY = 0;
            ctx.fillStyle = 'rgba(20, 12, 8, 0.65)';
            ctx.fillRect(-segW * 0.35, -segH * 0.45, segW * 0.7, segH * 0.32);
            ctx.fillRect(-segW * 0.35, segH * 0.13, segW * 0.7, segH * 0.32);
          }

          ctx.restore();

          leadX = seg.x;
          leadY = seg.y;
        });
      });

            // === HEAVY GLITCH (BANYAK & EKSTREM) ===
      // 1. Geser irisan layar (screen tearing / slice shift)
      if (Math.random() < 0.45) {
        const sliceCount = 3 + Math.floor(Math.random() * 6);
        for (let i = 0; i < sliceCount; i++) {
          const sy = Math.random() * h;
          const sh = 5 + Math.random() * 35;
          const shiftX = (Math.random() - 0.5) * 55;
          ctx.drawImage(canvas, 0, sy, w, sh, shiftX, sy, w, sh);
        }
      }

      // 2. Blok warna glitch RGB & pastel neon acak
      const glitchBars = 4 + Math.floor(Math.random() * 8);
      for (let i = 0; i < glitchBars; i++) {
        if (Math.random() < 0.65) {
          const gx = Math.random() * w;
          const gy = Math.random() * h;
          const gw = 40 + Math.random() * 320;
          const gh = 2 + Math.random() * 14;
          const colors = [
            'rgba(255, 65, 110, 0.45)',
            'rgba(100, 255, 218, 0.4)',
            'rgba(199, 125, 255, 0.45)',
            'rgba(255, 255, 255, 0.35)'
          ];
          ctx.fillStyle = colors[Math.floor(Math.random() * colors.length)];
          ctx.fillRect(gx, gy, gw, gh);
        }
      }

      // 3. Noise titik-titik statis TV rusak
      for (let i = 0; i < 35; i++) {
        ctx.fillStyle = Math.random() < 0.5 ? 'rgba(255,117,143,0.5)' : 'rgba(0, 0, 0, 0.5)';
        ctx.fillRect(Math.random() * w, Math.random() * h, 3, 2);
      }


      requestAnimationFrame(animateBg);
    }

    animateBg();
  }
    // === PEMUTAR SUARA KAKEGURUI (AUDIO ONLY) ===
  const bgMusic = document.getElementById('bgMusic');
  const musicToggleBtn = document.getElementById('musicToggleBtn');

  if (bgMusic && musicToggleBtn) {
    bgMusic.volume = 0.6;
    musicToggleBtn.addEventListener('click', () => {
      if (bgMusic.paused) {
        bgMusic.play();
        musicToggleBtn.classList.add('playing');
        musicToggleBtn.innerHTML = '<i class="fas fa-volume-up"></i> BGM: ON';
      } else {
        bgMusic.pause();
        musicToggleBtn.classList.remove('playing');
        musicToggleBtn.innerHTML = '<i class="fas fa-volume-mute"></i> BGM: OFF';
      }
    });
  }
   // === TIMER STIKER CAUTION (60 DETIK + GANTI LAGU OTOMATIS) ===
  const cautionOverlay = document.getElementById('idleCautionOverlay');
  const cautionMusic = document.getElementById('cautionMusic');
  let slideStayTimer = null;
  let wasMainMusicPlaying = false;

  function resetSlideTimer() {
    if (!cautionOverlay) return;

    // Jika stiker sedang tampil lalu ditutup: matikan lagu Caution & lanjutkan lagu utama
    if (cautionOverlay.classList.contains('show')) {
      cautionOverlay.classList.remove('show');
      if (cautionMusic) {
        cautionMusic.pause();
        cautionMusic.currentTime = 0;
      }
      if (wasMainMusicPlaying && typeof bgMusic !== 'undefined' && bgMusic) {
        bgMusic.play().catch(() => {});
      }
    }

    clearTimeout(slideStayTimer);
    // 60000 ms = 60 detik sesuai pengaturan terakhirmu
    slideStayTimer = setTimeout(() => {
      cautionOverlay.classList.add('show');

      // Jeda lagu utama jika sedang menyala, lalu putar sound glitch Caution
      if (typeof bgMusic !== 'undefined' && bgMusic && !bgMusic.paused) {
        wasMainMusicPlaying = true;
        bgMusic.pause();
      } else {
        wasMainMusicPlaying = false;
      }

      if (cautionMusic) {
        cautionMusic.volume = 0.75;
        cautionMusic.play().catch(() => {});
      }
    }, 60000);
  }

  if (cautionOverlay) {
    // Mulai hitung saat halaman pertama kali dibuka
    resetSlideTimer();

    // Tutup stiker & ulangi timer kalau layar/stiker diklik
    cautionOverlay.addEventListener('click', resetSlideTimer);

    // Ulangi timer setiap kali pindah slide
    const originalGoToSlide = window.goToSlide;
    window.goToSlide = function (index) {
      originalGoToSlide(index);
      resetSlideTimer();
    };
  }
    // === MINI AVATAR CHIBI JAYKAR (LIRIK, JALAN KIRI-KANAN & MANJAT ATAS-BAWAH) ===
  const miniAvatar = document.getElementById('miniAvatar');
  const avatarBubble = document.getElementById('avatarBubble');
  const pupilL = document.getElementById('pupilL');
  const pupilR = document.getElementById('pupilR');

  if (miniAvatar && pupilL && pupilR) {
    const floorY = () => window.innerHeight - 155;
    let avatarX = 40;
    let avatarY = floorY();
    let targetX = 40;
    let targetY = floorY();
    let bubbleTimeout = null;

    const chatLines = [
      'Namaku Jaykar.',
      'Aku Komandan Pasukan 1.',
      'Kalau pen-mu ke atas, aku ikut manjat!',
      'Jangan melamun terlalu lama di sini...',
      'Mataku selalu mengikuti arah pen-mu.',
      'Hati-hati dengan kelabang di belakang.'
    ];

    function showAvatarChat(customText) {
      if (!avatarBubble) return;
      const text = customText || chatLines[Math.floor(Math.random() * chatLines.length)];
      avatarBubble.textContent = text;
      avatarBubble.classList.add('show');
      miniAvatar.classList.add('waving');

      clearTimeout(bubbleTimeout);
      bubbleTimeout = setTimeout(() => {
        avatarBubble.classList.remove('show');
        miniAvatar.classList.remove('waving');
      }, 3400);
    }

    setTimeout(() => showAvatarChat('Tempat dudukmu ada di sebelah Raja Iblis.'), 1800);

    miniAvatar.addEventListener('click', (e) => {
      e.stopPropagation();
      showAvatarChat();
    });

        window.addEventListener('pointermove', (e) => {
      const rect = miniAvatar.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;

      // Bola mata biru es tetap melirik ke arah pen
      const angle = Math.atan2(e.clientY - centerY, e.clientX - centerX);
      const offsetX = Math.cos(angle) * 3.0;
      const offsetY = Math.sin(angle) * 2.2;

      pupilL.setAttribute('cx', 52 + offsetX);
      pupilL.setAttribute('cy', 65 + offsetY);
      pupilR.setAttribute('cx', 88 + offsetX);
      pupilR.setAttribute('cy', 65 + offsetY);

      // Jaga jarak aman di samping pen agar tidak menghalangi tombol
      const safeSideOffset = e.clientX > window.innerWidth / 2 ? -115 : 45;
      const maxX = window.innerWidth - 110;
      targetX = Math.max(15, Math.min(maxX, e.clientX + safeSideOffset));

      // Target posisi Y (ikut memanjat pelan jika pen di atas)
      const ground = floorY();
      if (e.clientY < ground - 40) {
        targetY = Math.max(85, e.clientY + 15);
      } else {
        targetY = ground;
      }
    });

    window.addEventListener('resize', () => {
      targetY = floorY();
    });

    function updateAvatarMove() {
      const diffX = targetX - avatarX;
      const diffY = targetY - avatarY;
      const isMovingX = Math.abs(diffX) > 4;
      const isMovingY = Math.abs(diffY) > 4;
      const isHighUp = avatarY < floorY() - 25;

      // Kecepatan diperlambat (0.012) supaya gerakannya santai & tidak menabrak pen
      if (isMovingX) {
        avatarX += diffX * 0.012;
        miniAvatar.style.left = `${avatarX}px`;
      }

      if (isMovingY) {
        avatarY += diffY * 0.012;
        miniAvatar.style.top = `${avatarY}px`;
      }

      if (isHighUp) {
        miniAvatar.classList.add('climbing');
        miniAvatar.classList.remove('walking');
      } else {
        miniAvatar.classList.remove('climbing');
        miniAvatar.classList.toggle('walking', isMovingX);
      }

      requestAnimationFrame(updateAvatarMove);
    }

    updateAvatarMove();
  }
});
