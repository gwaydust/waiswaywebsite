(function () {
    'use strict';

    // Mobile navigation toggle
    var navToggle = document.getElementById('nav-toggle');
    var navMenu = document.getElementById('nav-menu');
    var siteNav = document.getElementById('site-nav');

    if (navToggle && navMenu) {
        navToggle.addEventListener('click', function () {
            var isOpen = navMenu.classList.toggle('is-open');
            navToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
        });

        navMenu.querySelectorAll('a').forEach(function (link) {
            link.addEventListener('click', function () {
                navMenu.classList.remove('is-open');
                navToggle.setAttribute('aria-expanded', 'false');
            });
        });
    }

    // Sticky nav elevation on scroll
    if (siteNav) {
        var onScroll = function () {
            if (window.scrollY > 24) {
                siteNav.classList.add('is-scrolled');
            } else {
                siteNav.classList.remove('is-scrolled');
            }
        };
        window.addEventListener('scroll', onScroll, { passive: true });
        onScroll();
    }

    // Accessible portfolio modals
    var lastTrigger = null;

    function closeAllModals() {
        document.querySelectorAll('.modal-backdrop:not([hidden])').forEach(function (modal) {
            modal.setAttribute('hidden', '');
        });
        document.body.classList.remove('modal-open');
        if (lastTrigger && typeof lastTrigger.focus === 'function') {
            lastTrigger.focus();
            lastTrigger = null;
        }
    }

    document.querySelectorAll('[data-modal-target]').forEach(function (btn) {
        btn.addEventListener('click', function () {
            var targetId = btn.getAttribute('data-modal-target');
            var modal = document.getElementById(targetId);
            if (!modal) return;
            lastTrigger = btn;
            modal.removeAttribute('hidden');
            document.body.classList.add('modal-open');
            var closeBtn = modal.querySelector('.modal-close');
            if (closeBtn) closeBtn.focus();
        });
    });

    document.querySelectorAll('.modal-backdrop').forEach(function (modal) {
        modal.addEventListener('click', function (event) {
            if (event.target === modal) {
                closeAllModals();
            }
        });
    });

    document.querySelectorAll('[data-modal-close]').forEach(function (el) {
        el.addEventListener('click', function () {
            closeAllModals();
        });
    });

    document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape') {
            closeAllModals();
        }
    });

    // Click-to-copy email
    document.querySelectorAll('[data-copy-email]').forEach(function (btn) {
        btn.addEventListener('click', function () {
            var email = btn.getAttribute('data-copy-email');
            var label = btn.querySelector('.copy-label');
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(email).then(function () {
                    if (label) label.textContent = 'Copied!';
                    setTimeout(function () {
                        if (label) label.textContent = 'Copy';
                    }, 2000);
                });
            }
        });
    });

    // Contact form validation & submission
    var contactForm = document.getElementById('contactForm');
    if (contactForm) {
        var nameInput = document.getElementById('name');
        var emailInput = document.getElementById('email');
        var msgInput = document.getElementById('message');
        var statusBox = document.getElementById('form-status');

        function setError(id, msg) {
            var el = document.getElementById(id);
            if (el) el.textContent = msg || '';
        }

        function setStatus(type, html) {
            if (!statusBox) return;
            statusBox.className = 'form-status ' + (type ? 'is-' + type : '');
            statusBox.innerHTML = html;
        }

        contactForm.addEventListener('submit', function (event) {
            var nameVal = nameInput ? nameInput.value.trim() : '';
            var emailVal = emailInput ? emailInput.value.trim() : '';
            var msgVal = msgInput ? msgInput.value.trim() : '';
            var valid = true;

            setError('error-name', '');
            setError('error-email', '');
            setError('error-message', '');
            setStatus('', '');

            if (!nameVal) {
                setError('error-name', 'Please enter your name.');
                valid = false;
            }
            if (!emailVal || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
                setError('error-email', 'Please enter a valid work email address.');
                valid = false;
            }
            if (!msgVal) {
                setError('error-message', 'Please share a brief note about your inquiry.');
                valid = false;
            }

            if (!valid) {
                event.preventDefault();
                return;
            }

            var mode = contactForm.getAttribute('data-form-mode');
            if (mode === 'mailto') {
                event.preventDefault();
                var recipient = contactForm.getAttribute('data-recipient') || 'info@waisway.com';
                var subject = encodeURIComponent('Project Inquiry from ' + nameVal + ' (' + emailVal + ')');
                var body = encodeURIComponent(
                    'Name: ' + nameVal + '\nEmail: ' + emailVal + '\n\nMessage:\n' + msgVal
                );
                window.location.href = 'mailto:' + recipient + '?subject=' + subject + '&body=' + body;
                setStatus(
                    'success',
                    'Opening your email app to send to <strong>' + recipient + '</strong>. You can also copy our email address on the left.'
                );
            }
        });
    }

    // Antigravity GSAP & ScrollTrigger motion (respects reduced motion & fails gracefully)
    var prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!prefersReduced && typeof window.gsap !== 'undefined') {
        var gsap = window.gsap;
        if (typeof window.ScrollTrigger !== 'undefined') {
            gsap.registerPlugin(window.ScrollTrigger);
        }

        // Hero entrance
        var heroContent = document.querySelector('[data-animate="hero"]');
        var heroVisual = document.querySelector('[data-animate="hero-visual"]');
        if (heroContent) {
            gsap.from(heroContent, {
                y: 22,
                opacity: 0,
                duration: 0.75,
                ease: 'power3.out',
                clearProps: 'transform,opacity'
            });
        }
        if (heroVisual) {
            gsap.from(heroVisual, {
                y: 28,
                opacity: 0,
                duration: 0.85,
                delay: 0.12,
                ease: 'power3.out',
                clearProps: 'transform,opacity'
            });
        }

        // Scroll-triggered spatial float-in (never hides content at opacity: 0)
        if (typeof window.ScrollTrigger !== 'undefined') {
            document.querySelectorAll('[data-animate="reveal"]').forEach(function (el) {
                gsap.from(el, {
                    y: 20,
                    duration: 0.6,
                    ease: 'power2.out',
                    clearProps: 'transform',
                    scrollTrigger: {
                        trigger: el,
                        start: 'top 92%',
                        once: true
                    }
                });
            });

            document.querySelectorAll('[data-animate="stagger-grid"]').forEach(function (grid) {
                var items = grid.querySelectorAll('[data-animate="stagger-item"]');
                if (!items.length) return;
                gsap.from(items, {
                    y: 22,
                    scale: 0.985,
                    duration: 0.55,
                    stagger: 0.09,
                    ease: 'power2.out',
                    clearProps: 'transform',
                    scrollTrigger: {
                        trigger: grid,
                        start: 'top 90%',
                        once: true
                    }
                });
            });

            var ambient = document.querySelector('.hero-ambient');
            if (ambient) {
                gsap.to(ambient, {
                    y: 70,
                    ease: 'none',
                    scrollTrigger: {
                        trigger: '.hero',
                        start: 'top top',
                        end: 'bottom top',
                        scrub: true
                    }
                });
            }
        }
    }
})();
