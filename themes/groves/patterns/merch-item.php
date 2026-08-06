<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Title: Merch item
 * Slug: groves/merch-item
 * Categories: text
 * Description: One line of merchandise as a plate on the rack: what it is,
 * and the line that says how to get one. No price and no button, because
 * there is no cart on this site and a control that looks like a checkout and
 * is not one costs more trust than the page earns.
 */

/*
 * WHAT THIS CARD MAY SAY, AND WHY IT SAYS SO LITTLE.
 *
 * Two facts about the merchandise reached this project: the business sells
 * shirts and hats carrying its own mark, and they are ordered by telephone.
 * No price for any item was ever supplied, no photograph of any item was ever
 * supplied, and no list of sizes or colours was ever supplied. So this card
 * carries the two facts and then says plainly that the picture is missing,
 * which is a slot the client can fill. A borrowed shirt from a catalogue in
 * that slot would be a photograph of somebody else's product on this
 * business's own page.
 *
 * NO PRICE AND NO CONTROL THAT READS AS A CHECKOUT. Not a button, not a
 * quantity, not a form. The site stores nothing, and a rack that behaves like
 * a shop until the moment somebody presses the button is a promise this build
 * cannot keep.
 *
 * The plate paints its own field off the surface preset and takes its inset
 * off the spacing scale, so it sits in the same frame as every other plate on
 * the site. It states no colour, no size and no measure of its own: every
 * value here resolves to a preset theme.json already declares.
 */
?>
<!-- wp:group {"className":"merch-item","style":{"spacing":{"blockGap":"var:preset|spacing|10","padding":{"top":"var:preset|spacing|40","right":"var:preset|spacing|40","bottom":"var:preset|spacing|40","left":"var:preset|spacing|40"}}},"backgroundColor":"surface","layout":{"type":"default"}} -->
<div class="wp-block-group merch-item has-surface-background-color has-background" style="padding-top:var(--wp--preset--spacing--40);padding-right:var(--wp--preset--spacing--40);padding-bottom:var(--wp--preset--spacing--40);padding-left:var(--wp--preset--spacing--40)">

<!-- wp:heading {"level":3} -->
<h3 class="wp-block-heading">Shirts and hats</h3>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>Both carry the mark. Sizes and colours by telephone.</p>
<!-- /wp:paragraph -->

<!-- wp:paragraph {"className":"measure","fontSize":"small","textColor":"ink-soft"} -->
<p class="measure has-ink-soft-color has-text-color has-small-font-size">Photograph slot: none supplied yet</p>
<!-- /wp:paragraph -->

</div>
<!-- /wp:group -->
