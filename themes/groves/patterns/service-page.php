<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Title: Service page
 * Slug: groves/service-page
 * Categories: text
 * Description: The one shape all six trade pages take: a numbered sheet mark,
 * the trade's own name, a lede marked in the source, the trade's leading frame
 * where the record holds one, the jobs really filed under that trade drawn
 * from the record, the designed empty state when it carries none, and the
 * compliance facts read out of the plugin's options table.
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
 * The one frame this file does place, the leading frame in the masthead, is no
 * exception to that: this file names no attachment and no path for it. It asks
 * the record for the trade's own published jobs, asks WordPress to render the
 * featured image the client set on one of them, and places whatever comes back.
 * If the client clears that image, nothing comes back and the masthead loses
 * the plate on the next render, with nobody editing this file.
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
 * THE LEDE IS MARKED IN THE SOURCE AND NOT ON THE SCREEN, and this is the one
 * sentence on all six sheets that this factory wrote. Nobody has given us the
 * client's sentence for what any of these six trades covers. Those are facts
 * about a licensed contractor's own services, and a plausible sentence in their
 * place would read as theirs with nobody ever thinking to question it. So the
 * line states only what this project really holds a source for, the three
 * counties and the fact that the telephone is the only way in, and it claims
 * nothing at all about what the trade covers, which is the fact nobody sourced.
 *
 * The line it replaced said out loud, in large type at the top of all six
 * sheets, that it was draft copy. That was the honest thing to print while
 * these pages were scaffolding and the wrong thing to hand the client at a
 * demo, because a page that says it is a draft is read as unfinished work. The
 * honesty did not go away: it moved into an HTML comment standing directly
 * above the line, invisible to a reader and returned by a grep for POC
 * PLACEHOLDER, so nothing this factory wrote can ever be mistaken for the
 * client's own words. Replacing the line with his sentence and deleting the
 * marker together is the close. Deleting the marker alone is not.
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

/*
 * ===========================================================================
 * THE SIX SHEETS: THE MARK, AND THE ROTATION THAT KEEPS TWO NEIGHBOURS APART.
 * ===========================================================================
 *
 * WHAT WAS WRONG. One shape drawn six times gave six sheets that opened with
 * the IDENTICAL block. A reader paging from Framing to Rough Carpentry to
 * Remodelling could not tell by looking at the top of the page that the page
 * had changed, and six sheets that open the same way are one sheet shown six
 * times. Everything BELOW the opening must agree, and still does; the opening
 * itself is the one place these pages are allowed to differ, and it was the one
 * place they did not.
 *
 * WHY A HAND WRITTEN ROTATION TABLE CANNOT FIX IT, stated here because one was
 * proposed and it does not work on this record. A table that maps sheet 1 and 4
 * to one treatment, 2 and 6 to another and 3 and 5 to a third has to fall back
 * to the typographic treatment for a trade holding no photographed job, and on
 * this record Remodelling, Foundations and Grading land next to each other with
 * one frame, none and none. Sheets three, four and five collapse into three
 * identical openings in a row. The table is not wrong about the sheets, it is
 * wrong about WHERE THE VARIATION COMES FROM: it varies a thing two of the six
 * trades cannot vary, and it breaks again the day the client publishes or
 * unpublishes a job.
 *
 * THE ORDER IS THE CLIENT'S AND IS NOT OURS TO CHANGE. The cheapest repair
 * available is to reorder the trades so the two empty ones are not adjacent,
 * and that is a decision about how a licensed contractor presents his own
 * services. It is his call, he has not made it, and it is not taken here. The
 * order this file reads is the order the record itself declares.
 *
 * SO THE ROTATION TURNS ON TWO AXES, AND ONLY ONE OF THEM IS THE RECORD'S.
 *
 *   AXIS ONE, THE RECORD. Does this trade hold a published job whose
 *   photograph really renders? If it does, the sheet opens on that frame,
 *   standing beside the trade's name, and the frame is the one the record
 *   answers with rather than one named here. If it does not, the sheet opens
 *   on the type alone and the row carries the name alone, because an empty
 *   half of a masthead is a hole rather than a composition.
 *
 *   THE QUESTION IS ASKED OF THE MARKUP AND NOT OF A DATABASE KEY, and that is
 *   the whole of why this axis can be trusted. A featured image key that
 *   points at an attachment somebody deleted is a key that exists and a
 *   photograph that does not, and a sheet that opened a column for one would
 *   draw a row with a hole in it. So the frame is BUILT first and the axis is
 *   then read off the built frame: the same string that decides whether this
 *   sheet opens on a photograph is the string the reader is shown. The two
 *   cannot disagree, because there is only one of them.
 *
 *   This axis is asked of the record on every render, so a job published
 *   tomorrow changes the sheet tomorrow with nobody editing this file. It is
 *   also the axis two of the six trades cannot use, which is exactly why it
 *   cannot be the one carrying the guarantee.
 *
 *   AXIS TWO, THE SHEET'S OWN PLACE IN THE SET. Two components, and BOTH of
 *   them move on all six sheets whatever the record holds. Every other sheet
 *   paints a ground of its own; the sheets between them stand on the page's
 *   own ground. And the trade's name is set in a column whose width alternates
 *   with that same band, on a sheet that opens on a frame and equally on a
 *   sheet that does not: where the record answers with a frame the name takes
 *   the wide column beside it on a painted sheet and the narrow one on a plain
 *   sheet, and where the record answers with nothing the name spans the whole
 *   painted band on a painted sheet and is set across two thirds of the open
 *   paper on a plain one. Four states of one width, none of them a hole, so
 *   the two trades whose record holds no photograph get the same two moving
 *   parts as the four that do. Two sheets standing next to each other
 *   therefore cannot both paint a ground and cannot both set their name at the
 *   same width. That is what makes the separation a property of the
 *   arrangement rather than a lucky fact about today's six rows, and it is why
 *   a job published or withdrawn cannot collapse it.
 *
 * A READER SEES THAT AS A RHYTHM RATHER THAN AS A RULE: the odd sheets lead
 * with the word on a painted band, the even sheets lead with the work. Two of
 * the six lead with the word because there is no work on the record to lead
 * with, and the sheet says so plainly further down rather than borrowing a
 * photograph from a trade next door.
 *
 * THE SHEET MARK. A set of drawings is numbered, and these are a set. Each
 * sheet carries S-01 to S-06 in its eyebrow as ordinary text a reader can
 * select, copy and search for, so the client can say "the fourth sheet" on the
 * telephone and mean something. It is text and not a drawn glyph, not an alt
 * attribute and not a generated-content rule, because none of those three can
 * be selected, copied or found. The number is the trade's own place in the
 * order the record declares, so it cannot drift from the navigation and cannot
 * be typed wrong on one page out of six.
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

/*
 * THE ORDER THE SHEETS ARE NUMBERED AND ALTERNATED IN, READ AND NEVER TYPED.
 *
 * The plugin already states the six trades in one place, in the client's own
 * spelling and in the order his own navigation presents them, and the seeder
 * and the activation path both read that one list. This file reads the same
 * list rather than restating it, because a second copy of an ordered list is a
 * second thing to keep in step and the day they disagree is the day one sheet
 * is numbered twice.
 *
 * The fallback is not a list either. If the plugin is not loaded, the terms
 * themselves are asked in the order they were created, which is the order the
 * seeder walked. What this file must never do is carry its own six names: that
 * would be a developer choosing the order a licensed contractor presents his
 * services in, which is the one decision this rung is not allowed to take.
 */
$groves_trade_order = array();

if ( function_exists( 'groves_details_trade_terms' ) ) {
	$groves_trade_order = array_keys( groves_details_trade_terms() );
} elseif ( taxonomy_exists( 'trade' ) ) {
	$groves_ordered_trades = get_terms(
		array(
			'taxonomy'   => 'trade',
			'hide_empty' => false,
			'orderby'    => 'term_id',
			'order'      => 'ASC',
			'fields'     => 'slugs',
		)
	);

	if ( is_array( $groves_ordered_trades ) ) {
		$groves_trade_order = $groves_ordered_trades;
	}
}

$groves_sheet_place  = array_search( $groves_service_slug, $groves_trade_order, true );
$groves_sheet_number = ( false === $groves_sheet_place ) ? 0 : ( (int) $groves_sheet_place + 1 );

/*
 * The mark, and nothing invented when there is no place to derive one from. A
 * sheet number guessed at on a surface that is not one of the six would number
 * a sheet that is not in the set, so a pattern drawn outside the six carries no
 * mark at all rather than a wrong one.
 */
$groves_sheet_mark = ( $groves_sheet_number > 0 ) ? sprintf( 'S-%02d', $groves_sheet_number ) : '';

/*
 * AXIS TWO. The band and the column width alternate over the sheet's own place
 * in the client's order, so two sheets standing next to each other differ in
 * both whatever their records hold. This is deliberately independent of the
 * record: it is the half of the rotation that a job published or withdrawn
 * cannot collapse.
 */
$groves_banded = ( $groves_sheet_number > 0 && 1 === $groves_sheet_number % 2 );

/*
 * AXIS ONE, AND THE FRAME ITSELF IS THE ANSWER.
 *
 * The trade's own published jobs are asked for, newest first, and the newest
 * one whose featured image really renders becomes the leading frame. What is
 * held below is the RENDERED MARKUP of that photograph, not a count and not an
 * id, and the axis is read off it: a sheet opens on a frame exactly when there
 * is a frame to open on. That is the whole point. A count of rows carrying the
 * featured image key is a count of KEYS: an attachment deleted out from under
 * one leaves the key in place, and a sheet trusting the count would open a
 * column beside the name and paint nothing into it. The markup cannot lie that
 * way, because it is the same markup the reader is handed.
 *
 * WHY THE QUERY STILL FILTERS ON THE KEY AND THEN WALKS. The key filter is the
 * cheap half: it stops the walk considering the published jobs that carry no
 * photograph at all, which on a growing record is most of them. The walk is the
 * honest half: it takes the first candidate that really renders, so one broken
 * attachment costs this sheet its newest frame rather than its whole masthead.
 * The window is small on purpose. If none of the newest few render, the sheet
 * opens on the type alone, which is a shape this file already draws properly
 * and states plainly, rather than an unbounded query walking a record that will
 * be much larger than today's.
 *
 * A draft is not published and so cannot answer here, which is what keeps the
 * two withheld frames out of every opening on the site without this file naming
 * either of them.
 */
$groves_frames_to_consider = 4;
$groves_leading_frame      = '';

if ( $groves_trade_id > 0 ) {
	$groves_framed_jobs = get_posts(
		array(
			'post_type'        => 'project',
			'post_status'      => 'publish',
			'posts_per_page'   => $groves_frames_to_consider,
			'orderby'          => 'date',
			'order'            => 'DESC',
			'fields'           => 'ids',
			'meta_key'         => '_thumbnail_id',
			'no_found_rows'    => true,
			'suppress_filters' => false,
			'tax_query'        => array(
				array(
					'taxonomy' => 'trade',
					'field'    => 'term_id',
					'terms'    => array( $groves_trade_id ),
				),
			),
		)
	);

	if ( is_array( $groves_framed_jobs ) ) {
		foreach ( $groves_framed_jobs as $groves_framed_job ) {
			// Trimmed and cast, because the axis below is a test on this string
			// and a filter handing back whitespace or a non string would
			// otherwise read as "there is a photograph here".
			$groves_leading_frame = trim( (string) get_the_post_thumbnail( (int) $groves_framed_job, 'large' ) );

			if ( '' !== $groves_leading_frame ) {
				break;
			}
		}
	}
}

$groves_opens_on_a_frame = ( '' !== $groves_leading_frame );

/*
 * The shapes, held as values rather than as copies of the masthead. Everything
 * a reader meets at the top of a sheet is written ONCE below; these decide what
 * it is painted on and how wide the name is set. Writing the masthead twice,
 * once banded and once plain, is how the six templates drifted apart in the
 * first place.
 *
 * THE NAME'S COLUMN IS SET IN ALL FOUR STATES, which is what makes axis two
 * really available to all six trades rather than only to the four the record
 * answers for. Read down the band and across the record:
 *
 *   painted ground, frame     the name takes the wide column, the frame the
 *                             narrow one beside it;
 *   plain ground, frame       the name takes the narrow column, the frame the
 *                             wide one beside it;
 *   painted ground, no frame  the name spans the whole painted band;
 *   plain ground, no frame    the name is set across two thirds of the open
 *                             paper, which is a masthead and not a hole,
 *                             because nothing is standing empty beside it.
 *
 * So a trade holding no photograph still alternates on BOTH components, and the
 * two sheets that hold none today are set at different widths from each other
 * as well as on different grounds.
 *
 * The column widths are carried as whole numbers and the percent sign is
 * written where it is used, which keeps a layout proportion out of the file as
 * a bare figure. It is a width, not a claim about anything.
 */
$groves_band_attribute = '';
$groves_band_padding   = '';
$groves_band_class     = '';
$groves_band_style     = '';
$groves_word_column    = $groves_opens_on_a_frame ? 38 : 66;
$groves_plate_column   = 62;

if ( $groves_banded ) {
	$groves_band_attribute = ',"backgroundColor":"surface"';
	$groves_band_padding   = ',"padding":{"top":"var:preset|spacing|50","right":"var:preset|spacing|50","bottom":"var:preset|spacing|50","left":"var:preset|spacing|50"}';
	$groves_band_class     = ' has-surface-background-color has-background';
	$groves_band_style     = ' style="padding-top:var(--wp--preset--spacing--50);padding-right:var(--wp--preset--spacing--50);padding-bottom:var(--wp--preset--spacing--50);padding-left:var(--wp--preset--spacing--50)"';
	$groves_word_column    = $groves_opens_on_a_frame ? 66 : 100;
	$groves_plate_column   = 34;
}
?>
<!-- THE MASTHEAD. The eyebrow carrying the sheet mark, the trade's own name,
     the one sentence the client still owes us, and, where the record answers with
     one, the trade's leading frame beside them. It is stated ONCE and painted
     in four states, the ground and the name's column each turning on their own
     axis, and every one of those states is decided above rather than here, so a
     reader gets a rhythm across the set and this file keeps one masthead. The
     client's own words, when they arrive, go in the page body below, which is
     why wp:post-content is on this page at all. -->
<!-- wp:group {"align":"wide"<?php echo $groves_band_attribute; ?>,"style":{"spacing":{"blockGap":"var:preset|spacing|20"<?php echo $groves_band_padding; ?>}},"layout":{"type":"default"}} -->
<div class="wp-block-group alignwide<?php echo $groves_band_class; ?>"<?php echo $groves_band_style; ?>>

<!-- The row is drawn on every sheet, because the width the trade's name is set
     at is half of the rotation and every one of the six owes a reader that
     half. What varies is what is IN the row: a sheet whose trade really holds a
     photographed job carries the name and that frame side by side; a sheet
     whose trade holds none carries the name alone, at its own width for the
     place it stands in, with nothing standing empty beside it. There is never
     an empty half, which is the shape that reads as a gap where a photograph
     was supposed to be. -->
<!-- wp:columns {"verticalAlignment":"center","style":{"spacing":{"blockGap":{"top":"var:preset|spacing|40","left":"var:preset|spacing|50"}}}} -->
<div class="wp-block-columns are-vertically-aligned-center">

<!-- wp:column {"verticalAlignment":"center","width":"<?php echo (int) $groves_word_column; ?>%","style":{"spacing":{"blockGap":"var:preset|spacing|20"}}} -->
<div class="wp-block-column is-vertically-aligned-center" style="flex-basis:<?php echo (int) $groves_word_column; ?>%">

<!-- wp:paragraph {"className":"measure","fontSize":"small","textColor":"ink-soft"} -->
<p class="measure has-ink-soft-color has-text-color has-small-font-size">Service<?php echo ( '' === $groves_sheet_mark ) ? '' : ', sheet ' . esc_html( $groves_sheet_mark ); ?></p>
<!-- /wp:paragraph -->

<!-- wp:post-title {"level":1} /-->

<!-- POC PLACEHOLDER: client copy owed -->
<!-- wp:paragraph {"fontSize":"large","textColor":"ink-soft"} -->
<p class="has-ink-soft-color has-text-color has-large-font-size">Residential work across Sonoma County, Marin County, and Napa County. What a job under this trade takes is settled on the telephone, before any bid.</p>
<!-- /wp:paragraph -->

</div>
<!-- /wp:column -->
<?php if ( $groves_opens_on_a_frame ) : ?>

<!-- The leading frame, and the record chooses it. The photograph placed here is
     the one WordPress built above out of the newest published job under this
     trade whose featured image really resolves, so it cannot be another trade's
     work, cannot be a draft, and cannot be a column drawn around nothing: this
     column is emitted only because that markup came back non empty, and the
     same string decides both. No attachment and no path is named in this file.

     One query answered both, which is also why the plate cannot drift from the
     axis: a second query asking a slightly different question is exactly how a
     masthead ends up opening a column for a job that has no photograph on it.

     It carries no link of its own: the job it belongs to is a card in the grid
     below, where a reader can click it, and a second route to the same job
     would make this plate read as a card that is missing everything a card
     carries. -->
<!-- wp:column {"verticalAlignment":"center","width":"<?php echo (int) $groves_plate_column; ?>%"} -->
<div class="wp-block-column is-vertically-aligned-center" style="flex-basis:<?php echo (int) $groves_plate_column; ?>%">

<!-- wp:image {"sizeSlug":"large","className":"photo-plate"} -->
<figure class="wp-block-image size-large photo-plate"><?php echo wp_kses_post( $groves_leading_frame ); ?></figure>
<!-- /wp:image -->

</div>
<!-- /wp:column -->
<?php endif; ?>

</div>
<!-- /wp:columns -->

</div>
<!-- /wp:group -->

<!-- The work. Every job here arrives because the client filed it under this
     trade and published it, never because a developer edited a template, so
     this section grows on its own and a job the client has not published cannot
     appear on it. The card is the same one file the projects page and every
     trade archive draw, so a job looks the same wherever a reader meets it and
     gains a new stamped fact on the same day everywhere.

     THIS QUERY ASKS FOR THE TRADE'S JOBS AND NOT FOR ITS PHOTOGRAPHS, and the
     difference from the masthead above is deliberate rather than an oversight.
     A masthead with no frame to open on has a shape of its own to fall back to,
     so it may ask for a photograph. This grid is the client's own record of
     what he built, and filtering a published job out of his trade page because
     nobody has uploaded its photograph yet would hide his work from his own
     site. Every published job under this trade is listed, and the plate on each
     card is whatever featured image that job carries.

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
