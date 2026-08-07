/*
 * The header condense, and nothing else.
 *
 * The class is carried on the DOCUMENT ELEMENT rather than on the bar itself.
 * It began as a workaround: a block theme used to wrap this header template
 * part in a second <header>, the declared heights were on that wrapper, and a
 * class on the inner bar cannot reach its own parent in css. The nesting is
 * gone now, the wrapper is a div that carries the stick and nothing else, and
 * both declared heights are on the bar itself, so a class on the bar would
 * work. It stays at the root anyway, because the state is about the document
 * rather than about one element: anything else that ever needs to know the
 * reader has left the top of the page reaches it from there without this file
 * learning a second selector. Every height, colour and duration is in
 * style.css and theme.json; this file owns the state and owns nothing else.
 *
 * THE THRESHOLD IS READ, NOT TYPED. It used to be `var THRESHOLD = 88;`, a
 * literal pixel measure in the one file the theme's literal scan does not
 * read, tied by a comment to a token it never actually consulted. The measure
 * is the bar's own declared rest height, --wp--custom--header--rest, so it is
 * resolved from that token at runtime: the bar condenses once the reader has
 * scrolled past the height of the bar itself, and a retune of the header in
 * theme.json carries this file with it instead of leaving it stale.
 *
 * Custom properties inherit, so the value is read off the bar (or off <body>
 * if there is no bar yet) rather than off :root, which is deliberate: which
 * selector WordPress prints its global custom properties under has changed
 * between releases, and reading from a descendant is correct under all of
 * them. The token can be declared in any unit, so it is resolved to pixels by
 * a throwaway element rather than by assuming rem and guessing the root size.
 *
 * If the token cannot be resolved the bar's own measured rest height is used
 * instead, captured once before anything is toggled. Falling back to a number
 * typed in this file is exactly the defect above, and falling back to nothing
 * would leave a masthead that never condenses.
 *
 * NOTE, and it is not a defect: condensing shortens the document, so the
 * browser moves the scroll position by exactly the height that left. That is
 * the page keeping the reader's place, and it is what a reader expects.
 */
(function () {
	var root = document.documentElement;
	var CONDENSED = 'is-condensed';
	var TOKEN = '--wp--custom--header--rest';
	var bar = document.querySelector('header');
	var host = bar || document.body || root;
	var measuredRest = bar === null ? null : bar.getBoundingClientRect().height;
	var threshold = null;
	var ticking = false;

	function resolveToPixels(value) {
		if (typeof value !== 'string' || value === '') {
			return null;
		}
		var parent = document.body || root;
		var probe = document.createElement('div');
		probe.setAttribute('aria-hidden', 'true');
		probe.style.cssText = 'position:absolute;top:0;left:-9999px;width:0;visibility:hidden;height:' + value;
		parent.appendChild(probe);
		var px = probe.getBoundingClientRect().height;
		parent.removeChild(probe);
		return px > 0 ? px : null;
	}

	function readThreshold() {
		var declared = resolveToPixels(getComputedStyle(host).getPropertyValue(TOKEN).trim());
		if (declared !== null) {
			return declared;
		}
		return measuredRest !== null && measuredRest > 0 ? measuredRest : null;
	}

	function update() {
		ticking = false;
		if (threshold === null) {
			return;
		}
		if (window.scrollY > threshold) {
			root.classList.add(CONDENSED);
		} else {
			root.classList.remove(CONDENSED);
		}
	}

	function onScroll() {
		if (ticking) {
			return;
		}
		ticking = true;
		window.requestAnimationFrame(update);
	}

	// A resize can change what the token resolves to, so it is re-read. The
	// measured fallback is NOT re-taken here: by then the bar may already be
	// condensed, and measuring the condensed bar would hand back a threshold
	// the rest state can never fall below.
	function onResize() {
		threshold = readThreshold();
		onScroll();
	}

	threshold = readThreshold();
	window.addEventListener('scroll', onScroll, { passive: true });
	window.addEventListener('resize', onResize, { passive: true });
	update();
})();
