import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

const lenis = new Lenis({
	autoRaf: true,
	anchors: true,
	allowNestedScroll: true,
	autoToggle: true,
	stopInertiaOnNavigate: true,
	lerp: 0.055,
	wheelMultiplier: 0.75,
	touchMultiplier: 1.1,
	// Keep native touch momentum on phones; Lenis only smooths wheel/trackpad.
	syncTouch: false,
});

window.__lenis = lenis;

const syncStopped = () => {
	const shouldStop =
		reduceMotion.matches ||
		document.documentElement.classList.contains('intro-active') ||
		document.body.classList.contains('intro-active') ||
		document.body.classList.contains('menu-open');

	if (shouldStop) {
		lenis.stop();
	} else {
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

reduceMotion.addEventListener('change', syncStopped);

export { lenis };
