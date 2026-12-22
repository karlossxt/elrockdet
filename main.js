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
    const radioSectionName = document.querySelector('#radioSection .radio-section-name');

    let isPlaying = false;

    function setPlayButton(playing) {
        if (!playPauseBtn) return;
        playPauseBtn.innerHTML = playing ? '<i class="fas fa-pause"></i>' : '<i class="fas fa-play"></i>';
        playPauseBtn.setAttribute('aria-label', playing ? 'Pausar radio' : 'Reproducir radio');
        playPauseBtn.setAttribute('aria-pressed', playing ? 'true' : 'false');
        if (radioPlayer) radioPlayer.classList.toggle('playing', playing);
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

    function clearAutoplayHint() {
        if (radioPlayer) radioPlayer.classList.remove('autoplay-hint');
    }

    function playRadio(fromAutoplay) {
        if (!zenoAudio) return;
        clearAutoplayHint();
        zenoAudio.load();
        const attempt = zenoAudio.play();
        if (attempt && attempt.then) {
            attempt.then(function () {
                isPlaying = true;
                setPlayButton(true);
            }).catch(function () {
                isPlaying = false;
                setPlayButton(false);
                radioClearState();
                if (fromAutoplay && radioPlayer) radioPlayer.classList.add('autoplay-hint');
            });
        }
    }

    if (playPauseBtn && zenoAudio) {
        zenoAudio.volume = volumeSlider ? parseFloat(volumeSlider.value) : 0.7;

        playPauseBtn.addEventListener('click', function () {
            if (isPlaying) {
                pauseRadio();
            } else {
                playRadio(false);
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
        var radioToggleIcon = radioToggle.querySelector('i');
        radioToggle.addEventListener('click', function () {
            var collapsed = radioPlayer.classList.toggle('collapsed');
            radioToggle.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
            radioToggle.setAttribute('aria-label', collapsed ? 'Mostrar reproductor' : 'Minimizar reproductor');
            if (radioToggleIcon) radioToggleIcon.className = collapsed ? 'fas fa-chevron-up' : 'fas fa-chevron-down';
        });
    }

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
       9. NOW PLAYING (Zeno) + SECCIÓN ACTUAL
       El EventSource se abre solo al reproducir y se
       cierra al cerrar el reproductor.
    ----------------------------------------------- */
    var SECTION_PAGES = {
        'index.html': 'Inicio',
        'musica.html': 'Música',
        'escena.html': 'Escena',
        'bytemos.html': 'Bytemos',
        'cultura.html': 'Cultura',
        'pantallas.html': 'Pantallas',
        'toyrockeando.html': 'Toy Rockeando',
        'voces-del-ruido.html': 'Voces del Ruido',
        'nosotros.html': 'Nosotros',
        'archivo.html': 'Archivo',
        'global.html': 'Global'
    };

    var SECTION_ALIASES = {
        'musica': 'Música',
        'escena': 'Escena',
        'escena nacional': 'Escena',
        'bytemos': 'Bytemos',
        'cultura': 'Cultura',
        'pantallas': 'Pantallas',
        'cine': 'Pantallas',
        'toy rockeando': 'Toy Rockeando',
        'voces del ruido': 'Voces del Ruido',
        'nosotros': 'Nosotros',
        'archivo': 'Archivo',
        'global': 'Global',
        'comics': 'Bytemos',
        'gamers': 'Bytemos',
        'videojuegos': 'Bytemos',
        'hard rock': 'Música',
        'garage rock': 'Música',
        'rock': 'Música',
        'metal': 'Música',
        'indie': 'Música',
        'gótico': 'Música',
        'gotico': 'Música',
        'acid rock': 'Música',
        'rock urbano': 'Música',
        'rap': 'Música',
        'hip hop': 'Música'
    };

    var SECTION_MONTHS = {
        'notasenero': 'Notas de enero',
        'notasfebrero': 'Notas de febrero',
        'notasmarzo': 'Notas de marzo',
        'notasabril': 'Notas de abril',
        'notasmayo': 'Notas de mayo',
        'notasjunio': 'Notas de junio',
        'notasjulio': 'Notas de julio',
        'notasagosto': 'Notas de agosto',
        'notasseptiembre': 'Notas de septiembre',
        'notasoctubre': 'Notas de octubre',
        'notasnoviembre': 'Notas de noviembre',
        'notasdiciembre': 'Notas de diciembre',
        'notas2020': 'Notas 2020',
        'notas2021': 'Notas 2021'
    };

    function normalizeSection(raw) {
        if (!raw) return '';
        var text = String(raw).split('//')[0].split('·')[0].trim();
        if (!text) return '';
        var key = text.toLowerCase();
        if (key.normalize) {
            key = key.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        }
        return SECTION_ALIASES[key] || '';
    }

    function getCurrentSection() {
        var path = window.location.pathname || '';
        try { path = decodeURIComponent(path); } catch (e) {}
        var parts = path.split('/').filter(Boolean);
        var file = (parts[parts.length - 1] || 'index.html').toLowerCase();
        if (SECTION_PAGES[file]) return SECTION_PAGES[file];

        var meta = document.querySelector('meta[property="article:section"]');
        var tag = document.querySelector('.tag-sec, .tag-cat');
        var candidates = [
            meta ? meta.getAttribute('content') : '',
            tag ? tag.textContent : ''
        ];
        for (var i = 0; i < candidates.length; i++) {
            var normalized = normalizeSection(candidates[i]);
            if (normalized) return normalized;
        }

        for (var j = 0; j < parts.length - 1; j++) {
            var folder = parts[j].toLowerCase();
            if (SECTION_MONTHS[folder]) return SECTION_MONTHS[folder];
        }
        return 'El Rock';
    }

    if (radioSectionName) {
        radioSectionName.textContent = getCurrentSection();
    }

    var nowPlayingEl = document.getElementById('radioNowPlaying');
    if (radioPlayer && !nowPlayingEl) {
        var radioContent = radioPlayer.querySelector('.radio-content');
        var radioLabel = radioPlayer.querySelector('.radio-label');
        if (radioContent && radioLabel) {
            nowPlayingEl = document.createElement('span');
            nowPlayingEl.className = 'radio-now-playing';
            nowPlayingEl.id = 'radioNowPlaying';
            nowPlayingEl.setAttribute('aria-live', 'polite');
            var radioInfo = radioLabel.parentNode && radioLabel.parentNode.classList && radioLabel.parentNode.classList.contains('radio-info')
                ? radioLabel.parentNode : radioContent;
            radioInfo.appendChild(nowPlayingEl);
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
            clearAutoplayHint();
            radioSaveState();
            startNowPlaying();
        });

        zenoAudio.addEventListener('pause', radioClearState);
        zenoAudio.addEventListener('error', function () {
            isPlaying = false;
            setPlayButton(false);
            radioClearState();
        });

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

        var AUTOPLAY_KEY = 'erd_radio_autoplay_tried';

        function isStandaloneMode() {
            try {
                if (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) return true;
                if (window.navigator.standalone === true) return true;
            } catch (e) {}
            return false;
        }

        function autoplayAlreadyTried() {
            try { return sessionStorage.getItem(AUTOPLAY_KEY) === '1'; } catch (e) { return false; }
        }

        function markAutoplayTried() {
            try { sessionStorage.setItem(AUTOPLAY_KEY, '1'); } catch (e) {}
        }

        if (shouldResume) {
            markAutoplayTried();
            playRadio(false);
        } else if (isStandaloneMode() && !autoplayAlreadyTried()) {
            // En la PWA instalada intentamos arrancar la radio al abrir.
            // Si el navegador bloquea el autoplay, el botón de play pulsa como aviso.
            markAutoplayTried();
            playRadio(true);
        }
    }

})();
