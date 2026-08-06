<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Title: Service page
 * Slug: groves/service-page
 * Categories: text
 * Description: The one shape all six trade pages take: the trade's own name,
 * a labelled draft lede, the jobs really filed under that trade drawn from the
 * record, the designed empty state when it carries none, and the compliance
 * facts read out of the plugin's options table.
 * Inserter: no
 */

/*
 * ONE FILE, SIX PAGES, AND THAT IS THE POINT.
 *
 * Six templates that each laid out their own heading and their own plate drifted
 * apart, and a reader moving from one trade to the next watched the page jump:
 * the heading stood on one left edge on all six while the photograph stood on
 * two. A shape stated once and drawn six times cannot drift, so the whole of
 * <main> is declared here and each of the six templates is nothing but the
 * landmark group, this pattern, the closing band and the two bars.
 *
 * It is a pattern rather than a template part because core's template-part
 * renderer always emits a wrapper element, and that wrapper becomes a stray
 * child of the landmark group's own layout: an invisible box between every
 * section and the next.
 *
 * NOTHING HERE PASTES A PHOTOGRAPH. The work on a trade page is the jobs really
 * filed under that trade, read out of the record the client fills in, and a
 * withheld job is a draft, so it is excluded by the query rather than by
 * somebody remembering to leave it out. That is why this file names no image
 * file at all except the labelled empty frame: two frames on this record carry
 * identifiable crew members, the client has not approved publishing them, and a
 * frame withheld from the record while a template still pastes it in is not
 * withheld at all.
 *
 * WHERE THE CLEARED FRAMES WENT, because dropping the literal plates from these
 * six pages would otherwise have left three photographs shipped inside the
 * theme package and named by no template anywhere. The three the query loop is
 * now the only route to, the Forestville deck enclosure, the Occidental pergola
 * and the Rincon Valley siding, are carried as literal captioned plates on the
 * front page, which is the surface where the photography does the arguing and
 * the one page none of them appeared on. The other two frames the client
 * cleared were already literal there and on the crew page. The remaining two
 * are the withheld pair, and they are on no page of this site at all.
 *
 * THE TRADE IS NEVER TYPED. The heading is the page's own title, and the query
 * below is filtered by the trade term whose slug is that page's slug, looked up
 * at render time. So this file carries no trade name, cannot name the wrong one
 * on five pages out of six, and a seventh trade cannot appear here at all.
 *
 * THE LEDE IS LABELLED AND THAT IS DELIBERATE. Nobody has given us the client's
 * sentence for what any of these six trades covers. Those are facts about a
 * licensed contractor's own services, a plausible sentence in their place would
 * read as theirs, and nobody would ever think to question it. So the line
 * carries its own label until the client replaces it. The label is not a defect;
 * removing it without sourcing the words is the defect.
 *
 * WHAT IS STATED PLAINLY, WITH NO LABEL, is what this project really holds: the
 * trade's own name, the jobs filed under it with the towns the client's own
 * captions record, and the licence number, the counties and both telephone
 * numbers. Those last four are never typed here. They are rendered by the
 * groves-details block out of the plugin's options table, which is the single
 * source of truth for them, and a page that states the licence in advertising is
 * what California asks of a licensed contractor. The reader who never reaches
 * the colophon still learns who is licensed and how to reach the crew.
 */

$groves_service_slug = '';
$groves_service_page = get_queried_object();

if ( $groves_service_page instanceof WP_Post ) {
	$groves_service_slug = (string) $groves_service_page->post_name;
}

/*
 * The trade term id, resolved from the page's own slug. The six pages and the
 * six trade terms are seeded under the same six slugs by the plugin, so this is
 * a lookup and never a mapping table that could drift from either of them.
 *
 * Zero means no trade term answers to this slug, which happens when the pattern
 * is drawn somewhere that is not one of the six pages, in the editor's pattern
 * list for instance. In that case NO QUERY IS EMITTED AT ALL. A query carrying
 * an unresolved term is the one shape that must never ship: core drops a
 * taxonomy clause whose term list is empty, and the page would then confidently
 * list every job on the record under one trade's heading.
 */
$groves_trade_id = 0;

if ( '' !== $groves_service_slug && taxonomy_exists( 'trade' ) ) {
	$groves_trade_term = get_term_by( 'slug', $groves_service_slug, 'trade' );

	if ( $groves_trade_term instanceof WP_Term ) {
		$groves_trade_id = (int) $groves_trade_term->term_id;
	}
}
?>
<!-- The lede block. The eyebrow, the trade's own name and the one sentence we
     do not have yet, held together on the tight rhythm so the heading stays
     with the line it names instead of floating between two sections. The
     client's own words, when they arrive, go in the page body below, which is
     why wp:post-content is on this page at all. -->
<!-- wp:group {"style":{"spacing":{"blockGap":"var:preset|spacing|20"}},"layout":{"type":"default"}} -->
<div class="wp-block-group">

<!-- wp:paragraph {"className":"measure","fontSize":"small","textColor":"ink-soft"} -->
<p class="measure has-ink-soft-color has-text-color has-small-font-size">Service</p>
<!-- /wp:paragraph -->

<!-- wp:post-title {"level":1} /-->

<!-- wp:paragraph {"fontSize":"large","textColor":"ink-soft"} -->
<p class="has-ink-soft-color has-text-color has-large-font-size">DRAFT COPY, needs the client's sign off: one sentence naming what this trade covers, in the client's own words, is still owed.</p>
<!-- /wp:paragraph -->

</div>
<!-- /wp:group -->

<!-- The work. Every job here arrives because the client filed it under this
     trade and gave it a photograph, never because a developer edited a
     template, so this section grows on its own and a job the client has not
     published cannot appear on it. The card is the same one file the projects
     page and every trade archive draw, so a job looks the same wherever a
     reader meets it and gains a new stamped fact on the same day everywhere.

     Two columns rather than three: the page sits on the reading measure, which
     is where the prose has to be to stay readable, and three tracks on that
     measure would set each photograph narrower than the thumbnail behind it. -->
<!-- wp:group {"style":{"spacing":{"blockGap":"var:preset|spacing|30"}},"layout":{"type":"default"}} -->
<div class="wp-block-group">

<!-- wp:heading {"level":2} -->
<h2 class="wp-block-heading">Work on the record</h2>
<!-- /wp:heading -->

<?php if ( $groves_trade_id > 0 ) : ?>
<!-- wp:query {"queryId":21,"query":{"perPage":12,"pages":0,"offset":0,"postType":"project","order":"desc","orderBy":"date","author":"","search":"","exclude":[],"sticky":"","inherit":false,"taxQuery":{"trade":[<?php echo (int) $groves_trade_id; ?>]}}} -->
<div class="wp-block-query">

<!-- wp:post-template {"style":{"spacing":{"blockGap":"var:preset|spacing|40"}},"layout":{"type":"grid","columnCount":2}} -->
<!-- wp:pattern {"slug":"groves/project-card"} /-->
<!-- /wp:post-template -->

<!-- wp:query-no-results -->
<?php endif; ?>

<!-- A TRADE WITH NO PHOTOGRAPH IS A REAL STATE OF THIS SITE, NOT AN ERROR, and
     it is drawn here exactly as the trade archives already draw it, in the same
     words, off the same surface preset and the same spacing steps. Two of the
     six trades carry no frame today: one has a single photograph withheld until
     the client approves a crew member's likeness on a public record, and the
     other has none at all. Neither may borrow a frame from another trade to
     fill the hole, because a photograph of one trade's job shown as another's
     is a false statement about a licensed contractor's own work. So the slot
     keeps the labelled empty frame, which claims nothing, and the plate stands
     on the same left edge the heading above it does. -->
<!-- wp:group {"style":{"spacing":{"blockGap":"var:preset|spacing|30"}},"layout":{"type":"default"}} -->
<div class="wp-block-group">

<!-- wp:image {"sizeSlug":"large","className":"photo-plate photo-plate-placeholder"} -->
<figure class="wp-block-image size-large photo-plate photo-plate-placeholder"><img src="/wp-content/themes/groves/assets/placeholder-hero.svg" loading="lazy" decoding="async" alt="Placeholder: photo of a job on site for this trade, client photo needed"/></figure>
<!-- /wp:image -->

<!-- wp:group {"style":{"spacing":{"blockGap":"var:preset|spacing|20","padding":{"top":"var:preset|spacing|50","right":"var:preset|spacing|50","bottom":"var:preset|spacing|50","left":"var:preset|spacing|50"}}},"backgroundColor":"surface","layout":{"type":"default"}} -->
<div class="wp-block-group has-surface-background-color has-background" style="padding-top:var(--wp--preset--spacing--50);padding-right:var(--wp--preset--spacing--50);padding-bottom:var(--wp--preset--spacing--50);padding-left:var(--wp--preset--spacing--50)">

<!-- wp:paragraph {"className":"measure","fontSize":"small","textColor":"ink-soft"} -->
<p class="measure has-ink-soft-color has-text-color has-small-font-size">No photograph on the record yet</p>
<!-- /wp:paragraph -->

<!-- wp:paragraph -->
<p>Photographs are added as the client supplies them. Every job that carries one is on the <a href="/projects/">projects page</a>.</p>
<!-- /wp:paragraph -->

</div>
<!-- /wp:group -->

</div>
<!-- /wp:group -->

<?php if ( $groves_trade_id > 0 ) : ?>
<!-- /wp:query-no-results -->

</div>
<!-- /wp:query -->
<?php endif; ?>

</div>
<!-- /wp:group -->

<!-- Whatever the client writes for this trade lands here, in the page body,
     where they can change it without a developer and without a deploy. It
     renders nothing at all while the body is empty, which is what it is today
     on all six. -->
<!-- wp:post-content /-->

<!-- The regulated facts, on the page rather than only in the colophon. A reader
     who never scrolls to the foot of the page still learns who is licensed,
     which counties the crew works, and both ways to reach them. Not one of
     those values is typed in this file: they come out of the plugin's options
     table through the groves-details block, which is the single source of truth
     for them, and a second copy in a template is a second thing to forget on
     the day one of them changes.

     There is no form here and there is not going to be one. A form that quietly
     drops an enquiry costs the client the job and shows up as nothing at all,
     so the page says so out loud and hands the reader the telephone. -->
<!-- wp:group {"style":{"spacing":{"blockGap":"var:preset|spacing|20","padding":{"top":"var:preset|spacing|40","right":"var:preset|spacing|40","bottom":"var:preset|spacing|40","left":"var:preset|spacing|40"}}},"backgroundColor":"surface","layout":{"type":"default"}} -->
<div class="wp-block-group has-surface-background-color has-background" style="padding-top:var(--wp--preset--spacing--40);padding-right:var(--wp--preset--spacing--40);padding-bottom:var(--wp--preset--spacing--40);padding-left:var(--wp--preset--spacing--40)">

<!-- wp:paragraph {"className":"measure","fontSize":"small","textColor":"ink-soft"} -->
<p class="measure has-ink-soft-color has-text-color has-small-font-size">Contractor's licence and where the crew works</p>
<!-- /wp:paragraph -->

<!-- wp:groves-details/licence-details /-->

<!-- wp:paragraph -->
<p>There is no form on this site and nothing on it takes your details, so the telephone is the way in.</p>
<!-- /wp:paragraph -->

</div>
<!-- /wp:group -->
