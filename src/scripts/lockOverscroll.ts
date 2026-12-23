/**
 * iOS rubber-band / pull-to-refresh reveals empty space above the fixed header.
 * Block the downward drag only while the page is already at the top.
 */

const isScrollableY = (node: Element) => {
	const style = getComputedStyle(node);
	const overflowY = style.overflowY;
	if (overflowY !== 'auto' && overflowY !== 'scroll') return false;
	return node.scrollHeight > node.clientHeight + 1;
};

const touchStartedInNestedScroller = (target: EventTarget | null) => {
	let node = target instanceof Element ? target : null;
	while (node && node !== document.body && node !== document.documentElement) {
		if (isScrollableY(node) && node.scrollTop > 0) return true;
		node = node.parentElement;
	}
	return false;
};

let startX = 0;
let startY = 0;
let tracking = false;
let nestedScroller = false;

window.addEventListener(
	'touchstart',
	(event) => {
		if (event.touches.length !== 1) {
			tracking = false;
			return;
		}
		const touch = event.touches[0];
		if (!touch) return;
		startX = touch.clientX;
		startY = touch.clientY;
		nestedScroller = touchStartedInNestedScroller(event.target);
		tracking = true;
	},
	{ passive: true },
);

window.addEventListener(
	'touchmove',
	(event) => {
		if (!tracking || nestedScroller || event.touches.length !== 1) return;
		if (document.body.classList.contains('intro-active')) return;
		if (window.scrollY > 0) return;

		const touch = event.touches[0];
		if (!touch) return;

		const dx = touch.clientX - startX;
		const dy = touch.clientY - startY;
		if (dy <= 0 || Math.abs(dy) < Math.abs(dx)) return;

		event.preventDefault();
	},
	{ passive: false },
);

window.addEventListener(
	'touchend',
	() => {
		tracking = false;
	},
	{ passive: true },
);

window.addEventListener(
	'touchcancel',
	() => {
		tracking = false;
	},
	{ passive: true },
);
