<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Title: Trust band
 * Slug: groves/trust-band
 * Categories: text
 * Description: The facts this project actually holds, set as a typographic
 * strip on the inverted field: a numeral over a letterspaced label, four
 * cells, hairline dividers.
 * Inserter: no
 */

/*
 * EVERY CELL IS A FACT THIS REPOSITORY ALREADY CARRIES, and that is the whole
 * design constraint. No badge, no icon, no rating, no percentage, and nothing
 * a reader could take for a measurement nobody made:
 *
 *   the licence number   is the client's own, seeded into the plugin's option
 *                        table and stated in both bars already;
 *   three counties       are the client's own words for where the crew works;
 *   six trades           is the length of the list this business sells, drawn
 *                        from the one file that states it;
 *   thirty years         is the client's own claim about time in the trade,
 *                        already on the record, and it is stated as time in
 *                        the trade and NEVER fused to the licence. The licence
 *                        is recent; the trade experience is not; a line that
 *                        welds the two says something neither of them says.
 *
 * The two are deliberately put at opposite ends of the strip so no reader ever
 * meets them as one sentence.
 *
 * The band paints ink and takes bg for its text, so every run on it states its
 * own colour: setting textColor on the group only reaches what inherits
 * colour, and a heading does not, because theme.json gives every heading its
 * own ink at the element level and an element rule beats inheritance.
 */
?>
<!-- wp:group {"align":"full","className":"trust-band","backgroundColor":"ink","textColor":"bg","layout":{"type":"constrained","contentSize":"89rem"}} -->
<div class="wp-block-group alignfull trust-band has-bg-color has-ink-background-color has-text-color has-background">

<!-- wp:columns {"style":{"spacing":{"blockGap":{"left":"0"}}}} -->
<div class="wp-block-columns">

<!-- wp:column {"className":"titleblock-cell","style":{"spacing":{"padding":{"top":"var:preset|spacing|50","right":"var:preset|spacing|50","bottom":"var:preset|spacing|50","left":"var:preset|spacing|50"}}}} -->
<div class="wp-block-column titleblock-cell" style="padding-top:var(--wp--preset--spacing--50);padding-right:var(--wp--preset--spacing--50);padding-bottom:var(--wp--preset--spacing--50);padding-left:var(--wp--preset--spacing--50)">
<!-- wp:heading {"level":3,"textColor":"bg","fontSize":"x-large"} -->
<h3 class="wp-block-heading has-bg-color has-text-color has-x-large-font-size">#1052930</h3>
<!-- /wp:heading -->
<!-- wp:paragraph {"className":"cell-label"} -->
<p class="cell-label">CSLB licence</p>
<!-- /wp:paragraph -->
</div>
<!-- /wp:column -->

<!-- wp:column {"className":"titleblock-cell","style":{"spacing":{"padding":{"top":"var:preset|spacing|50","right":"var:preset|spacing|50","bottom":"var:preset|spacing|50","left":"var:preset|spacing|50"}}}} -->
<div class="wp-block-column titleblock-cell" style="padding-top:var(--wp--preset--spacing--50);padding-right:var(--wp--preset--spacing--50);padding-bottom:var(--wp--preset--spacing--50);padding-left:var(--wp--preset--spacing--50)">
<!-- wp:heading {"level":3,"textColor":"bg","fontSize":"x-large"} -->
<h3 class="wp-block-heading has-bg-color has-text-color has-x-large-font-size">3</h3>
<!-- /wp:heading -->
<!-- wp:paragraph {"className":"cell-label"} -->
<p class="cell-label">Counties worked: Sonoma, Marin, Napa</p>
<!-- /wp:paragraph -->
</div>
<!-- /wp:column -->

<!-- wp:column {"className":"titleblock-cell","style":{"spacing":{"padding":{"top":"var:preset|spacing|50","right":"var:preset|spacing|50","bottom":"var:preset|spacing|50","left":"var:preset|spacing|50"}}}} -->
<div class="wp-block-column titleblock-cell" style="padding-top:var(--wp--preset--spacing--50);padding-right:var(--wp--preset--spacing--50);padding-bottom:var(--wp--preset--spacing--50);padding-left:var(--wp--preset--spacing--50)">
<!-- wp:heading {"level":3,"textColor":"bg","fontSize":"x-large"} -->
<h3 class="wp-block-heading has-bg-color has-text-color has-x-large-font-size">6</h3>
<!-- /wp:heading -->
<!-- wp:paragraph {"className":"cell-label"} -->
<p class="cell-label">Trades on the list</p>
<!-- /wp:paragraph -->
</div>
<!-- /wp:column -->

<!-- wp:column {"className":"titleblock-cell","style":{"spacing":{"padding":{"top":"var:preset|spacing|50","right":"var:preset|spacing|50","bottom":"var:preset|spacing|50","left":"var:preset|spacing|50"}}}} -->
<div class="wp-block-column titleblock-cell" style="padding-top:var(--wp--preset--spacing--50);padding-right:var(--wp--preset--spacing--50);padding-bottom:var(--wp--preset--spacing--50);padding-left:var(--wp--preset--spacing--50)">
<!-- wp:heading {"level":3,"textColor":"bg","fontSize":"x-large"} -->
<h3 class="wp-block-heading has-bg-color has-text-color has-x-large-font-size">30</h3>
<!-- /wp:heading -->
<!-- wp:paragraph {"className":"cell-label"} -->
<p class="cell-label">Years in the trade</p>
<!-- /wp:paragraph -->
</div>
<!-- /wp:column -->

</div>
<!-- /wp:columns -->

</div>
<!-- /wp:group -->
