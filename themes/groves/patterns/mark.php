<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Title: The mark
 * Slug: groves/mark
 * Categories: featured
 * Description: The company's mark, drawn in exactly one file. Referenced from
 * the header and from the footer, so replacing it with a different mark is a
 * one file change with no build step and no risk of the two bars disagreeing.
 */

/*
 * Three things about this drawing are load bearing and are the easy losses in
 * a swap.
 *
 * The svg states a viewBox and states neither width nor height. An svg with a
 * viewBox and neither is a replaced element at the 300 by 150 default, which
 * would put a billboard in the colophon, so style.css states the box instead,
 * once per bar, at the two sizes the mark is actually used at.
 *
 * The fill is currentColor. That is why the same drawing sits in the header's
 * full ink and in the footer's softer ink without a second colour being
 * declared anywhere, and why a re skin of the palette carries the mark with
 * it.
 *
 * The accessible name is the business name, so a screen reader learns whose
 * site this is from the mark alone, at the head of the page and again at the
 * foot of it.
 *
 * The pattern emits the wp:html block and nothing else. It is inlined into a
 * flex lockup in the header, and stray freeform content in that container is
 * a layout risk for no gain.
 */
?>
<!-- wp:html -->
<span class="groves-mark"><svg viewBox="0 0 48 48" role="img" aria-label="Groves Residential Framing" style="display:block;fill:currentColor"><rect x="3" y="6" width="4.5" height="35"></rect><rect x="10.5" y="2" width="4.5" height="39"></rect><rect x="18" y="10" width="4.5" height="31"></rect><rect x="25.5" y="4" width="4.5" height="37"></rect><rect x="33" y="12" width="4.5" height="29"></rect><rect x="40.5" y="8" width="4.5" height="33"></rect><rect x="3" y="27.5" width="42" height="3.5"></rect><rect x="0" y="13" width="48" height="4.5"></rect><rect x="0" y="41" width="48" height="5"></rect></svg></span>
<!-- /wp:html -->
