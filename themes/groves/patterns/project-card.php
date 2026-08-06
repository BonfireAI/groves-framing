<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Title: Project card
 * Slug: groves/project-card
 * Categories: query
 * Description: One job on the record as it stands in a grid: the plate, the
 * name of the job, and the stamped facts under it. Meant to be inlined inside
 * a post-template, where it is drawn once per job and inherits the job it is
 * drawn for.
 * Inserter: no
 */

/*
 * Nothing in this card is typed by an author. The plate is the featured image,
 * the name is the post title, and the stamped line is post meta read through a
 * core binding. That is the whole point: the client adds a job by filling a
 * form, and this is what those fields look like on the page. A literal here
 * would put the client back to editing a template to publish a job, which is
 * the failure this replaces.
 *
 * ONE FILE, TWO SURFACES. This card renders on the project archive and on
 * every trade archive. It is a pattern rather than a template part because
 * core's template-part renderer always emits a wrapper element, and inside a
 * post-template that wrapper becomes a stray child of the grid: six cards and
 * six invisible boxes competing for the same tracks.
 *
 * THE CARD PAINTS NO BOX OF ITS OWN, and that is a decision rather than an
 * omission. A padded card would inset its photograph from the page's left edge
 * while the heading above the grid stayed on it, and two left edges on one
 * page is exactly the defect this rung exists to remove. The plate carries its
 * own hairline, radius and crop from the photo-plate class, which is the same
 * frame every other photograph on the site sits in, so the grid reads as a
 * wall of framed photographs rather than as a set of cards.
 *
 * The plate is requested at the large size and not the medium one: the medium
 * candidate is 300 pixels wide, the column it lands in is wider than that on
 * every desktop width, and a photograph asked to stretch past its own pixels
 * is the blurriest thing a gallery can do.
 *
 * The title takes the ink the rest of the page is set in rather than the link
 * colour. It is a heading that happens to be clickable, not a phrase of prose
 * with a link in it, and a grid of underlined blue titles reads as a list of
 * references rather than as work. The colour is the ink preset, so a reskin
 * carries it.
 */
?>
<!-- wp:group {"className":"project-card","style":{"spacing":{"blockGap":"var:preset|spacing|20"}},"layout":{"type":"default"}} -->
<div class="wp-block-group project-card">

<!-- wp:post-featured-image {"isLink":true,"sizeSlug":"large","className":"photo-plate"} /-->

<!-- wp:post-title {"level":3,"isLink":true,"style":{"elements":{"link":{"color":{"text":"var:preset|color|ink"}}}}} /-->

<!-- wp:pattern {"slug":"groves/spec-row"} /-->

</div>
<!-- /wp:group -->
