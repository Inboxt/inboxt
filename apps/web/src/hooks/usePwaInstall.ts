import { useSyncExternalStore } from 'react';

type InstallPromptEvent = Event & {
	prompt: () => Promise<unknown>;
};

const DOCS_URL = 'https://docs.inboxt.app/installation#mobile-and-progressive-web-app';

let promptEvent: InstallPromptEvent | null = null;
let installed = window.matchMedia('(display-mode: standalone)').matches;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((listener) => listener());

// The browser fires this once, usually before any settings screen is open, so it is
// captured as soon as this module is imported (see main.tsx).
window.addEventListener('beforeinstallprompt', (event) => {
	event.preventDefault();
	promptEvent = event as InstallPromptEvent;
	emit();
});

window.addEventListener('appinstalled', () => {
	installed = true;
	promptEvent = null;
	emit();
});

const subscribe = (listener: () => void) => {
	listeners.add(listener);
	return () => listeners.delete(listener);
};

/** Opens the browser's install dialog, or the docs where there is none (e.g. iOS, Firefox). */
const install = async () => {
	if (!promptEvent) {
		window.open(DOCS_URL, '_blank', 'noopener,noreferrer');
		return;
	}

	const event = promptEvent;
	// A captured event can only be used once.
	promptEvent = null;
	await event.prompt();
};

export const usePwaInstall = () => {
	const isInstalled = useSyncExternalStore(subscribe, () => installed);

	return { isInstalled, install };
};
