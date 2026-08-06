<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Title: Trade filter
 * Slug: groves/trade-filter
 * Categories: query
 * Description: Every archive the trade taxonomy holds, linked once each and
 * generated from the terms themselves. Not one name and not one slug is typed in
 * this file, so a term the client adds is linked here on the day it is seeded and
 * a term they remove stops being linked, with nobody editing a template.
 * Inserter: no
 */

/*
 * WHY THIS IS GENERATED, AND WHAT WAS WRONG WITH THE LIST IT REPLACES.
 *
 * The record page used to type its own row of archive links: one anchor per term,
 * the url spelled out, the displayed name spelled out beside it. That row was a
 * second copy of a list the plugin already owns. It could not gain a term, it
 * could not lose one, and it could not notice that a name had been respelled. A
 * client who adds a seventh kind of work to their own taxonomy would have seen it
 * on the editor screen, on the post, and nowhere on the page that is supposed to
 * be the index of their work. That is theme law 3 stated about a list instead of
 * about a job, and it fails the same way.
 *
 * So the terms are read at render, in the order the taxonomy assigned them, and
 * every url is built by the platform's own resolver rather than assembled from a
 * front and a slug. If the permalink front ever moves, these links move with it.
 *
 * ORDERED BY term_id, WHICH IS SEED ORDER. The plugin seeds its terms in the
 * order the client lists their work, and that order is the one the six pages and
 * the primary menu already present. Ordering by name here would have quietly
 * alphabetised a sequence somebody chose.
 *
 * hide_empty IS FALSE ON PURPOSE. Two of the terms carry no photograph today.
 * Dropping them would hide a kind of work this business really sells behind the
 * accident of which photographs have been supplied so far, and the archives they
 * point at are designed pages that say so plainly rather than errors.
 *
 * IT RENDERS NOTHING RATHER THAN AN EMPTY ROW. A taxonomy that is not registered
 * yet, a term query that errors, or a set of terms none of which resolves to a
 * url all end the same way: no paragraph at all. A row reading "By trade:" with
 * nothing after it is a broken page, and an empty label is worse than a missing
 * one because it looks deliberate.
 */

$groves_filter_terms = array();

if ( taxonomy_exists( 'trade' ) ) {
	$groves_filter_terms = get_terms(
		array(
			'taxonomy'   => 'trade',
			'hide_empty' => false,
			'orderby'    => 'term_id',
			'order'      => 'ASC',
		)
	);
}

if ( is_wp_error( $groves_filter_terms ) || ! is_array( $groves_filter_terms ) ) {
	$groves_filter_terms = array();
}

$groves_filter_links = array();

foreach ( $groves_filter_terms as $groves_filter_term ) {
	if ( ! $groves_filter_term instanceof WP_Term ) {
		continue;
	}

	$groves_filter_url = get_term_link( $groves_filter_term );

	if ( is_wp_error( $groves_filter_url ) ) {
		continue;
	}

	$groves_filter_links[] = sprintf(
		'<a href="%1$s">%2$s</a>',
		esc_url( $groves_filter_url ),
		esc_html( $groves_filter_term->name )
	);
}

if ( empty( $groves_filter_links ) ) {
	return;
}
?>
<!-- wp:paragraph {"className":"measure","fontSize":"small","textColor":"ink-soft"} -->
<p class="measure has-ink-soft-color has-text-color has-small-font-size">By trade: <?php echo wp_kses_post( implode( ', ', $groves_filter_links ) ); ?>.</p>
<!-- /wp:paragraph -->
