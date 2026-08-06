<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Title: Project siblings
 * Slug: groves/project-siblings
 * Categories: query
 * Description: The two ways on from one job: the previous and next job along the
 * whole record, and up to three more jobs filed under the same kind of work.
 * Everything here is resolved at render out of the record itself, the job the
 * reader is standing on is excluded from both, and nothing is typed.
 * Inserter: no
 */

/*
 * A JOB PAGE USED TO BE A DEAD END. It carried one link, back to the record, so a
 * reader who wanted to see another photograph had to return to the index and find
 * their place in it again. This is the whole of what a visitor does on a gallery:
 * look at one job, then look at the next one.
 *
 * TWO CONTROLS, TWO DIFFERENT JOBS, AND THEY ARE NOT THE SAME LIST.
 *
 * Previous and next walk THE RECORD, in the order the record is laid in, and they
 * cross from one kind of work to another exactly as the archive does. They are
 * core's own adjacency links, so the order they walk is the order the archive
 * shows and the two can never disagree. The two jobs at the ends of the record
 * carry one control rather than two, which is what an end is; nothing here
 * invents a wrap-around, because a next link that quietly returns the reader to
 * the beginning tells them the record is longer than it is.
 *
 * The rail underneath crosses to the SAME KIND OF WORK, which is the question a
 * visitor who liked one photograph is actually asking. It is a query, not a list:
 * the term is read off the job being viewed, the job itself is excluded by id, and
 * the count is capped so a kind of work that grows to thirty jobs does not empty
 * itself onto every one of its own pages. A cap of three keeps the rail one row of
 * the same grid the archive already uses.
 *
 * NOTHING NAMES A KIND OF WORK. The term id comes from the post, so this file
 * cannot name the wrong one and cannot go stale when the client adds another.
 *
 * A JOB WHOSE KIND OF WORK HOLDS NOTHING ELSE IS A REAL STATE OF THIS RECORD, not
 * an error: two of the six published jobs are the only ones filed under their own
 * term today. The rail says so in one line rather than disappearing, because a
 * section that vanishes on some pages and not others reads as a page that failed
 * to load.
 *
 * WITHHELD WORK CANNOT REACH THIS RAIL. Both the adjacency links and the query
 * below read published posts only, and the two frames the client has not approved
 * are held at draft status by the provisioner. They are excluded by their status
 * rather than by a list of names kept somewhere else, which is the only kind of
 * exclusion that cannot be forgotten.
 */

$groves_sibling_post_id   = 0;
$groves_sibling_trade_ids = array();
$groves_sibling_object    = get_queried_object();

if ( $groves_sibling_object instanceof WP_Post && 'project' === $groves_sibling_object->post_type ) {
	$groves_sibling_post_id = (int) $groves_sibling_object->ID;
}

if ( $groves_sibling_post_id > 0 ) {
	$groves_sibling_terms = get_the_terms( $groves_sibling_post_id, 'trade' );

	if ( is_array( $groves_sibling_terms ) ) {
		foreach ( $groves_sibling_terms as $groves_sibling_term ) {
			if ( $groves_sibling_term instanceof WP_Term ) {
				$groves_sibling_trade_ids[] = (int) $groves_sibling_term->term_id;
			}
		}
	}
}

$groves_sibling_rail = ( $groves_sibling_post_id > 0 && ! empty( $groves_sibling_trade_ids ) );
?>
<!-- wp:group {"className":"project-siblings","style":{"spacing":{"blockGap":"var:preset|spacing|30"}},"layout":{"type":"flex","flexWrap":"wrap","justifyContent":"space-between"}} -->
<div class="wp-block-group project-siblings">

<!-- wp:post-navigation-link {"type":"previous","label":"Previous on the record","showTitle":true,"className":"sibling-prev"} /-->

<!-- wp:post-navigation-link {"type":"next","label":"Next on the record","showTitle":true,"className":"sibling-next"} /-->

</div>
<!-- /wp:group -->

<?php if ( $groves_sibling_rail ) : ?>
<!-- wp:group {"style":{"spacing":{"blockGap":"var:preset|spacing|30"}},"layout":{"type":"default"}} -->
<div class="wp-block-group">

<!-- wp:paragraph {"className":"measure","fontSize":"small","textColor":"ink-soft"} -->
<p class="measure has-ink-soft-color has-text-color has-small-font-size">More of the same work on the record</p>
<!-- /wp:paragraph -->

<!-- wp:query {"queryId":22,"query":{"perPage":3,"pages":0,"offset":0,"postType":"project","order":"desc","orderBy":"date","author":"","search":"","exclude":[<?php echo (int) $groves_sibling_post_id; ?>],"sticky":"","inherit":false,"taxQuery":{"trade":[<?php echo esc_html( implode( ',', array_map( 'intval', $groves_sibling_trade_ids ) ) ); ?>]}}} -->
<div class="wp-block-query">

<!-- wp:post-template {"style":{"spacing":{"blockGap":"var:preset|spacing|50"}},"layout":{"type":"grid","columnCount":3}} -->
<!-- wp:pattern {"slug":"groves/project-card"} /-->
<!-- /wp:post-template -->

<!-- wp:query-no-results -->
<!-- wp:paragraph {"className":"measure","fontSize":"small","textColor":"ink-soft"} -->
<p class="measure has-ink-soft-color has-text-color has-small-font-size">No other job of this kind carries a photograph on the record yet.</p>
<!-- /wp:paragraph -->
<!-- /wp:query-no-results -->

</div>
<!-- /wp:query -->

</div>
<!-- /wp:group -->
<?php endif; ?>
