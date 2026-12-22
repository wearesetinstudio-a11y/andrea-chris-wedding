/// <reference types="astro/client" />

import type Lenis from 'lenis';

declare global {
	interface Window {
		__lenis?: Lenis;
		/** Temporarily disable sticky-section entrance pins while jumping to a hash. */
		__bypassSectionPins?: boolean;
	}
}

export {};
