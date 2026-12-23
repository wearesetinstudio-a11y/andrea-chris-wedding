import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

const lenis = new Lenis({
	autoRaf: true,
	// Hash links are handled below: sticky runways + the itinerary entrance pin
	// make Lenis' default element targeting stop in the wrong section.
	anchors: false,
	allowNestedScroll: true,
	// autoToggle waits for overflow transitionend (Safari needs 17.4+). On iOS that
	// often never fires after the intro lock, leaving Lenis stopped — and a stopped
	// Lenis preventDefault()s touchmove, which kills both scroll and taps.
	autoToggle: false,
	stopInertiaOnNavigate: true,
	lerp: 0.055,
	wheelMultiplier: 0.75,
	touchMultiplier: 1.1,
	// Keep native touch momentum on phones; Lenis only smooths wheel/trackpad.
	syncTouch: false,
});

window.__lenis = lenis;

const clearRootOverflowLock = () => {
	document.documentElement.style.removeProperty('overflow');
	document.body.style.removeProperty('overflow');
};

const syncStopped = () => {
	const shouldStop =
		document.documentElement.classList.contains('intro-active') ||
		document.body.classList.contains('intro-active') ||
		document.body.classList.contains('menu-open');

	if (shouldStop) {
		lenis.stop();
	} else {
		clearRootOverflowLock();
		lenis.start();
	}
};

syncStopped();

window.addEventListener('wedding:intro-finished', () => {
	// Intro unlock removes classes asynchronously with the fade; sync next frame.
	requestAnimationFrame(() => {
		lenis.resize();
		syncStopped();
	});
});

const observer = new MutationObserver(syncStopped);
observer.observe(document.documentElement, {
	attributes: true,
	attributeFilter: ['class'],
});
observer.observe(document.body, {
	attributes: true,
	attributeFilter: ['class'],
});

reduceMotion.addEventListener('change', () => {
	lenis.resize();
	syncStopped();
});

window.addEventListener('pageshow', () => {
	syncStopped();
});

const HASH_SCROLL_MS = 1150;

const closeMobileMenu = () => {
	const header = document.querySelector<HTMLElement>('[data-header]');
	const toggle = document.querySelector<HTMLButtonElement>('[data-menu-toggle]');
	const drawer = document.querySelector<HTMLElement>('[data-menu-drawer]');
	if (!header?.classList.contains('is-open')) return;

	header.classList.remove('is-open');
	document.body.classList.remove('menu-open');
	drawer?.setAttribute('aria-hidden', 'true');
	toggle?.setAttribute('aria-expanded', 'false');
	toggle?.setAttribute('aria-label', 'Abrir menú');
	document.documentElement.classList.toggle('header-hidden', header.classList.contains('is-hidden'));
};

const scrollMarginTop = (el: HTMLElement) => {
	const margin = Number.parseFloat(getComputedStyle(el).scrollMarginTop);
	return Number.isFinite(margin) ? margin : 0;
};

const targetTop = (el: HTMLElement) => {
	const current = lenis.scroll;
	return Math.max(0, current + el.getBoundingClientRect().top - scrollMarginTop(el));
};

let bypassTimer = 0;

const clearBypass = () => {
	window.__bypassSectionPins = false;
	if (bypassTimer) {
		window.clearTimeout(bypassTimer);
		bypassTimer = 0;
	}
};

const scrollToHash = (hash: string, immediate = false) => {
	const id = decodeURIComponent(hash.replace(/^#/, ''));
	if (!id) return false;

	const el = document.getElementById(id);
	if (!el) return false;

	closeMobileMenu();
	syncStopped();
	lenis.resize();

	const top = targetTop(el);
	const instant = immediate || reduceMotion.matches;

	window.__bypassSectionPins = true;
	if (bypassTimer) window.clearTimeout(bypassTimer);
	// Keep the pin off until the jump has painted; itinerary reads scroll on rAF.
	bypassTimer = window.setTimeout(clearBypass, instant ? 80 : HASH_SCROLL_MS + 450);

	lenis.scrollTo(top, {
		immediate: instant,
		duration: HASH_SCROLL_MS / 1000,
		force: true,
		onComplete: clearBypass,
	});

	return true;
};

const hashFromLink = (link: HTMLAnchorElement) => {
	const url = new URL(link.href, window.location.href);
	if (url.origin !== window.location.origin) return null;
	if (url.pathname !== window.location.pathname) return null;
	if (!url.hash || url.hash === '#') return null;
	return url.hash;
};

document.addEventListener(
	'click',
	(event) => {
		if (event.defaultPrevented || event.button !== 0) return;
		if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

		const link = (event.target as Element | null)?.closest?.('a[href]');
		if (!(link instanceof HTMLAnchorElement)) return;
		if (link.target && link.target !== '_self') return;

		const hash = hashFromLink(link);
		if (!hash || !document.getElementById(decodeURIComponent(hash.slice(1)))) return;

		event.preventDefault();
		event.stopPropagation();

		if (window.location.hash !== hash) {
			history.pushState(null, '', hash);
		}

		scrollToHash(hash, false);
	},
	true,
);

window.addEventListener('hashchange', () => {
	if (window.location.hash) scrollToHash(window.location.hash, false);
});

const scrollIfHash = (immediate: boolean) => {
	if (!window.location.hash) return;
	scrollToHash(window.location.hash, immediate);
};

if (document.body.classList.contains('intro-active')) {
	window.addEventListener(
		'wedding:intro-finished',
		() => {
			requestAnimationFrame(() => scrollIfHash(true));
		},
		{ once: true },
	);
} else {
	requestAnimationFrame(() => scrollIfHash(true));
}

export { lenis };
