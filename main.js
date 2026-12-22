/* ============================================
   EL ROCK DE TODOS LOS DÍAS — main.js
   Radio Player + Scroll Reveal + Playlist Rotation + Menú
   ============================================ */

(function () {
    'use strict';

    /* -----------------------------------------------
       1. MENÚ MÓVIL (hamburguesa)
    ----------------------------------------------- */
    const burger = document.getElementById('burger');
    const menu = document.getElementById('menu');

    if (burger && menu) {
        const burgerIcon = burger.querySelector('i');

        function toggleMenu(force) {
            const isOpen = force !== undefined ? force : !menu.classList.contains('active');
            menu.classList.toggle('active', isOpen);
            document.body.classList.toggle('menu-open', isOpen);
            burger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
            burger.setAttribute('aria-label', isOpen ? 'Cerrar menú' : 'Abrir menú');
            if (burgerIcon) burgerIcon.className = isOpen ? 'fas fa-times' : 'fas fa-bars';
        }

        burger.addEventListener('click', function (e) {
            e.preventDefault();
            e.stopPropagation();
            toggleMenu();
        });

        menu.querySelectorAll('a').forEach(function (link) {
            link.addEventListener('click', function () { toggleMenu(false); });
        });

        document.addEventListener('click', function (e) {
            if (menu.classList.contains('active') && !menu.contains(e.target) && !burger.contains(e.target)) {
                toggleMenu(false);
            }
        });

        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && menu.classList.contains('active')) {
                toggleMenu(false);
                burger.focus();
            }
        });

        window.addEventListener('resize', function () {
            if (window.innerWidth > 768 && menu.classList.contains('active')) {
                toggleMenu(false);
            }
        });

        // Si la página se restaura desde caché, el menú nunca debe quedar abierto.
        window.addEventListener('pageshow', function () {
            toggleMenu(false);
        });
    }

    /* -----------------------------------------------
       2. ZENO RADIO PLAYER
    ----------------------------------------------- */
    const radioPlayer = document.getElementById('radioPlayer');
    const zenoAudio = document.getElementById('zenoAudio');
    const playPauseBtn = document.getElementById('playPauseBtn');
    const volumeSlider = document.getElementById('volumeSlider');
    const radioClose = document.getElementById('radioClose');
    const radioToggle = document.getElementById('radioToggle');

    let isPlaying = false;
    let lastScrollY = 0;

    function setPlayButton(playing) {
        if (!playPauseBtn) return;
        playPauseBtn.innerHTML = playing ? '<i class="fas fa-pause"></i>' : '<i class="fas fa-play"></i>';
        playPauseBtn.setAttribute('aria-label', playing ? 'Pausar radio' : 'Reproducir radio');
    }

    function pauseRadio() {
        if (!zenoAudio) return;
        zenoAudio.pause();
        isPlaying = false;
        setPlayButton(false);
        radioClearState();
    }

    // Permite pausar la radio desde otros scripts (p. ej. al abrir una nota)
    window.erdPauseRadio = function () {
        if (zenoAudio && !zenoAudio.paused) pauseRadio();
    };

    if (playPauseBtn && zenoAudio) {
        zenoAudio.volume = volumeSlider ? parseFloat(volumeSlider.value) : 0.7;

        playPauseBtn.addEventListener('click', function () {
            if (isPlaying) {
                pauseRadio();
            } else {
                zenoAudio.load();
                const attempt = zenoAudio.play();
                if (attempt && attempt.then) {
                    attempt.then(function () {
                        isPlaying = true;
                        setPlayButton(true);
                    }).catch(function () {
                        isPlaying = false;
                        setPlayButton(false);
                    });
                }
            }
        });

        if (volumeSlider) {
            volumeSlider.addEventListener('input', function () {
                zenoAudio.volume = parseFloat(this.value);
            });
        }
    }

    if (radioClose && radioPlayer) {
        radioClose.addEventListener('click', function () {
            radioPlayer.classList.add('hidden');
            radioPlayer.classList.remove('player-hidden');
            pauseRadio();
            stopNowPlaying();
        });
    }

    if (radioToggle && radioPlayer) {
        radioToggle.addEventListener('click', function () {
            radioPlayer.classList.toggle('collapsed');
        });
    }

    window.addEventListener('scroll', function () {
        if (!radioPlayer || radioPlayer.classList.contains('hidden')) return;
        const currentScrollY = window.scrollY;
        // No esconder el reproductor mientras la radio está sonando
        if (!isPlaying && currentScrollY > lastScrollY && currentScrollY > 100) {
            radioPlayer.classList.add('player-hidden');
        } else {
            radioPlayer.classList.remove('player-hidden');
        }
        lastScrollY = currentScrollY;
    }, { passive: true });

    /* -----------------------------------------------
       3. SCROLL REVEAL
    ----------------------------------------------- */
    const revealObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (entry.isIntersecting) {
                entry.target.classList.add('revealed');
                revealObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

    document.querySelectorAll('.reveal').forEach(function (el) {
        revealObserver.observe(el);
    });

    /* -----------------------------------------------
       4. PLAYLIST ROTATION (Spotify)
    ----------------------------------------------- */
    const playlists = [
        '153Gvei76OaDP0kMY75GQz',
        '63s4yzQv0fj8S2M5wzxqsl',
        '3bQ3tGi83EdE3eKRWCDi0P',
        '2d9fxhY8UL99jqkeRKyyjL',
        '2r39dbe9CWYhtpunIlFi2l',
        '2OWOGwxthxFvAuTnzcSaK2',
        '67ZQP9hbxurJaFav2ORplH'
    ];

    const playlistEmbeds = document.querySelectorAll('.playlist-embed');
    if (playlistEmbeds.length > 0) {
        const now = new Date();
        const startOfYear = new Date(now.getFullYear(), 0, 0);
        const diff = now - startOfYear;
        const oneWeek = 1000 * 60 * 60 * 24 * 7;
        const weekNumber = Math.floor(diff / oneWeek);
        const playlistIndex = weekNumber % playlists.length;
        const selectedPlaylist = playlists[playlistIndex];

        playlistEmbeds.forEach(function (embed) {
            embed.src = 'https://open.spotify.com/embed/playlist/' + selectedPlaylist + '?utm_source=generator&theme=0';
        });
    }

    /* -----------------------------------------------
       5. SMOOTH SCROLL FOR ANCHORS
    ----------------------------------------------- */
    document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
        anchor.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            if (!href || href === '#' || href.length < 2) return;

            let target = null;
            try {
                target = document.querySelector(href);
            } catch (err) {
                target = null;
            }

            if (target) {
                e.preventDefault();
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });

    /* -----------------------------------------------
       6. CERRAR NOTA
       Vuelve atrás si el visitante llegó desde otra
       página del sitio; si no, va al fallback.
   ----------------------------------------------- */
    window.cerrarNota = function (fallback) {
        var cameFromSite = false;
        if (document.referrer) {
            try {
                cameFromSite = new URL(document.referrer).hostname === window.location.hostname;
            } catch (e) {
                cameFromSite = false;
            }
        }
        if (cameFromSite && window.history.length > 1) {
            window.history.back();
        } else {
            window.location.href = fallback || 'index.html';
        }
    };

    /* -----------------------------------------------
       7. VISITOR COUNTER (CounterAPI)
   ----------------------------------------------- */
    var viewCounterEl = document.getElementById('view-counter');
    if (viewCounterEl && typeof Counter !== 'undefined') {
        var counter = new Counter({ workspace: 'elrockdetodoslosdias' });
        var pageName = window.location.pathname.replace(/\.html$/, '').replace(/\//g, '-') || 'home';

        counter.up(pageName)
            .then(function (result) {
                viewCounterEl.textContent = result.value;
            })
            .catch(function () {
                viewCounterEl.textContent = '--';
            });
    }

    /* -----------------------------------------------
       8. LIKES DE NOTAS (Supabase)
       Solo se carga en páginas que tienen el botón.
    ----------------------------------------------- */
    var mainTag = document.querySelector('script[src*="main.js"]');
    if (mainTag && document.querySelector('.btn-cerrar')) {
        var likesScript = document.createElement('script');
        likesScript.src = new URL('likes.js', mainTag.src).href;
        likesScript.defer = true;
        document.head.appendChild(likesScript);
    }

    /* -----------------------------------------------
       9. NOW PLAYING (Zeno)
       El EventSource se abre solo al reproducir y se
       cierra al cerrar el reproductor.
    ----------------------------------------------- */
    var nowPlayingEl = null;
    if (radioPlayer) {
        var radioContent = radioPlayer.querySelector('.radio-content');
        var radioLabel = radioPlayer.querySelector('.radio-label');
        if (radioContent && radioLabel && !radioPlayer.querySelector('.radio-now-playing')) {
            nowPlayingEl = document.createElement('span');
            nowPlayingEl.className = 'radio-now-playing';
            nowPlayingEl.id = 'radioNowPlaying';
            radioContent.insertBefore(nowPlayingEl, radioLabel.nextSibling);
        }
    }

    var zenoSSE = null;

    function startNowPlaying() {
        if (!nowPlayingEl || zenoSSE || typeof EventSource === 'undefined') return;
        try {
            zenoSSE = new EventSource('https://api.zeno.fm/mounts/metadata/subscribe/suqqst6xaq8uv');
            zenoSSE.addEventListener('message', function (ev) {
                try {
                    var d = JSON.parse(ev.data);
                    var artist = d.artist || d.artist_name || '';
                    var track = d.title || d.track || d.song || d.streamTitle || '';
                    if (artist || track) {
                        nowPlayingEl.textContent = artist ? artist + ' \u2014 ' + track : track;
                        nowPlayingEl.style.display = 'inline-block';
                    }
                } catch (e) {}
            });
        } catch (e) {
            zenoSSE = null;
        }
    }

    function stopNowPlaying() {
        if (zenoSSE) {
            zenoSSE.close();
            zenoSSE = null;
        }
        if (nowPlayingEl) {
            nowPlayingEl.style.display = 'none';
            nowPlayingEl.textContent = '';
        }
    }

    /* -----------------------------------------------
       10. RADIO CONTINUA ENTRE PÁGINAS
       Usa sessionStorage + pagehide para no escribir
       al disco cada segundo.
    ----------------------------------------------- */
    var RADIO_STATE_KEY = 'erd_radio_state';

    function radioSaveState() {
        try {
            sessionStorage.setItem(RADIO_STATE_KEY, JSON.stringify({
                playing: true,
                vol: zenoAudio ? zenoAudio.volume : 0.7,
                t: Date.now()
            }));
        } catch (e) {}
    }

    function radioClearState() {
        try { sessionStorage.removeItem(RADIO_STATE_KEY); } catch (e) {}
    }

    if (zenoAudio && playPauseBtn) {
        zenoAudio.addEventListener('playing', function () {
            isPlaying = true;
            setPlayButton(true);
            radioSaveState();
            startNowPlaying();
        });

        zenoAudio.addEventListener('pause', radioClearState);
        zenoAudio.addEventListener('error', radioClearState);

        window.addEventListener('pagehide', function () {
            if (isPlaying) radioSaveState();
        });

        var shouldResume = false;
        try {
            var rawState = sessionStorage.getItem(RADIO_STATE_KEY);
            if (rawState) {
                var prevState = JSON.parse(rawState);
                if (prevState && prevState.playing && prevState.t &&
                    (Date.now() - prevState.t) < 5000) {
                    shouldResume = true;
                    if (typeof prevState.vol === 'number') {
                        zenoAudio.volume = prevState.vol;
                        if (volumeSlider) volumeSlider.value = String(prevState.vol);
                    }
                }
            }
        } catch (e) {}

        if (shouldResume) {
            zenoAudio.load();
            var resumeAttempt = zenoAudio.play();
            if (resumeAttempt && resumeAttempt.then) {
                resumeAttempt.then(function () {
                    isPlaying = true;
                    setPlayButton(true);
                }).catch(function () {
                    isPlaying = false;
                    setPlayButton(false);
                    radioClearState();
                });
            }
        }
    }

})();
