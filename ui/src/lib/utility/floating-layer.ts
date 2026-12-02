let layer: HTMLElement | null = null;

/**
 * Where tooltips are drawn: one element at the end of `<body>`, kept for good. A child added to or
 * taken from `<body>` itself makes WebKit restyle the whole page.
 */
export function floatingLayer(): HTMLElement {
	if (!layer?.isConnected) {
		layer = document.createElement('div');
		layer.style.display = 'contents';
		document.body.appendChild(layer);
	}
	return layer;
}
