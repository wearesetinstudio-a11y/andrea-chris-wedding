/**
 * iOS Safari often skips window `scroll` events while a finger is moving.
 * Drive scroll-linked scenes from touch + rAF as well as the scroll event.
 */

type ScrollHandler = () => void;

const handlers = new Set<ScrollHandler>();

let started = false;
let ticking = false;
let touching = false;
let touchRaf = 0;

const flush = () => {
	ticking = false;
	handlers.forEach((handler) => handler());
};

const schedule = () => {
	if (ticking) return;
	ticking = true;
	requestAnimationFrame(flush);
};

const touchTick = () => {
	flush();
	if (touching) {
		touchRaf = requestAnimationFrame(touchTick);
		return;
	}
	touchRaf = 0;
};

const startTouchLoop = () => {
	touching = true;
	if (!touchRaf) touchRaf = requestAnimationFrame(touchTick);
};

const stopTouchLoop = () => {
	touching = false;
	schedule();
};

const bindLenis = () => {
	window.__lenis?.on('scroll', schedule);
};

const start = () => {
	if (started) return;
	started = true;

	window.addEventListener('scroll', schedule, { passive: true });
	document.addEventListener('scroll', schedule, { passive: true, capture: true });

	let lastViewportWidth = window.innerWidth;
	window.addEventListener(
		'resize',
		() => {
			if (window.innerWidth === lastViewportWidth) return;
			lastViewportWidth = window.innerWidth;
			schedule();
		},
		{ passive: true },
	);

	window.addEventListener('touchstart', startTouchLoop, { passive: true });
	window.addEventListener('touchmove', schedule, { passive: true });
	window.addEventListener('touchend', stopTouchLoop, { passive: true });
	window.addEventListener('touchcancel', stopTouchLoop, { passive: true });

	bindLenis();
	window.addEventListener('wedding:intro-finished', bindLenis);
};

export const onPageScroll = (handler: ScrollHandler) => {
	start();
	handlers.add(handler);
	return () => {
		handlers.delete(handler);
	};
};

export const isIOS = () => {
	const ua = navigator.userAgent;
	const iOSDevice = /iP(hone|ad|od)/.test(ua);
	const iPadOS = navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
	return iOSDevice || iPadOS;
};
