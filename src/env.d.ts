/// <reference types="astro/client" />

import type Lenis from 'lenis';

declare global {
	interface Window {
		__lenis?: Lenis;
		/** Temporarily disable sticky-section entrance pins (e.g. while jumping to #rsvp). */
		__bypassSectionPins?: boolean;
	}
}

export {};
