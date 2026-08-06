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

/*
 * THE STAMP ROW, AND THE TWO SLOTS THAT WERE MISSING FROM IT.
 *
 * The post type registers three meta keys and puts all three on the editor
 * screen. Until this rung only one of them, the town, had anywhere on this card
 * to render: the other two were named in prose inside groves/spec-row and
 * nowhere else. A field a client can type into and save, whose value then
 * appears on no page of their own site, is a field that lies to them. So both
 * keys are given a real slot here.
 *
 * NEITHER SLOT INVENTS A VALUE, and neither is filled by this rung. No caption
 * on any supplied frame states a dimension or a stage, and most of the source
 * posts share one bulk upload date, so a year taken off a post date would
 * record when a photograph was filed rather than when the job was built. Both
 * would be false statements about a real customer's home. The keys stay empty
 * until the client supplies them, and this file only decides where they land.
 *
 * BOTH BOUND BLOCKS ARE EMITTED ON EVERY CARD, UNCONDITIONALLY, AND THAT IS THE
 * WHOLE MECHANISM. A slot that a PHP condition in this file can withhold is not
 * a slot: it is markup that exists in a source file and reaches no page, which
 * is the same thing to a client as the field that lied. So there is no
 * condition here. Both paragraphs are in the block tree of every card, on every
 * surface that draws this pattern, on every request.
 *
 * WHAT KEEPS THAT FROM SHIPPING BLANK LINES. A core/post-meta binding over a
 * registered key holding the empty string resolves to the empty string; it does
 * NOT fall back to the literal sitting inside the block. Two unconditional
 * bindings would therefore paint two empty line boxes under every photograph on
 * the record, and that is answered in plugins/groves-details/project-fields.php
 * on the render_block filter, which drops a block bound to one of the plugin's
 * own project keys when the value for THAT BLOCK'S OWN post is empty.
 *
 * The reason it is answered there and not with a condition here is the one thing
 * the earlier cuts of this card got wrong, so it is stated plainly. A pattern
 * file is PHP, and how many times that PHP runs for one page is the platform's
 * business: recent WordPress resolves a pattern into the template's block tree
 * BEFORE the tree renders, which is once for the whole template and before the
 * post-template loop has iterated a single job. This repository has no PHP and
 * no core checkout, so nothing in it can settle that question. A per-job
 * question asked in this file would be answered by whichever post was global at
 * resolution time and that one answer applied to every card in the grid, and a
 * record-wide question asked here would be answered correctly and still withhold
 * the slot from every card until some other job elsewhere on the record happened
 * to carry a value. This file now asks NOTHING. It carries no PHP but the guard
 * at the top, so there is nothing in it for the wrong post to answer and nothing
 * that can hold a slot back, whichever cadence the platform uses.
 *
 * AND IT IS WHAT MAKES THE GUARD MEASURABLE. Because both blocks are in the tree
 * on every card, the filter runs over them on every card of every archive on
 * every request, and the rendered stamp census in
 * tests-live/record-surfaces.test.mjs is the executed contract over it: if the
 * guard stopped dropping, six cards would each paint two blank stamps and that
 * rod would go red on the next run. The same rod covers the guard's other branch
 * from the other side, because the town paragraph inside groves/spec-row is a
 * binding over one of the same three keys and is the stamp that census counts:
 * a guard that dropped a FILLED field would take the town off all six cards.
 *
 * WHY THE ROW IS WRAPPED RATHER THAN EDITED. groves/spec-row is the one file
 * both this card and the job page read their stamped facts from, and the town
 * stamp is stated there once. Restating it here to sit the two new stamps
 * beside it would have made a second copy of a bound block, which is the drift
 * this theme's fourth law exists to stop. So the shared row is drawn where it
 * always was, and the two owed stamps stand beside it inside one wrapping flex
 * row: one row of stamps to a reader, one source for the town, and any value
 * the client later supplies lands in the same row as the town rather than
 * somewhere below it.
 *
 * THE RESIDUAL THAT BUYS, owned rather than discovered. The wrapper carries the
 * same class as the row it wraps, so every card on the site carries a .spec-row
 * inside a .spec-row. That is the price of a single-sourced row that is frozen
 * shut: the stamps of one row cannot all be children of one element while half
 * of them are stated in a file this rung may not edit. It is bounded and it is
 * the right way round. The OUTER element is the row a reader sees and the row a
 * stamp census measures, because it is the first .spec-row in the card and it
 * holds every stamp on it: the frozen row, which contributes the town, and the
 * two new paragraphs beside it. The inner one holds the town alone. Both are
 * flex rows, so a census that counts a row's children counts one stamp per
 * filled field either way, and the nesting ends the day groves/spec-row is
 * unfrozen and the two stamps move into it, at which point this wrapper comes
 * out of the card with them.
 *
 * The wrapper carries the row's spacing because it IS the row: the frozen row
 * inside it holds a single stamp and so generates no gap of its own, and the
 * space between the town and the new stamps is the wrapper's own and is applied
 * once. An empty flex group with no painted children costs no height, so on the
 * day a job carries no value at all the guard drops both paragraphs, the
 * wrapper collapses to nothing, and the card is exactly what it was.
 *
 * THE JOB PAGE DOES NOT GAIN THESE TWO SLOTS IN THIS RUNG, and that asymmetry is
 * deliberate rather than forgotten. Its stamp row is groves/spec-row drawn on its
 * own, and giving it the same pair means either editing that file, which is
 * frozen, or standing a third file between it and the template, which is outside
 * what this rung is allowed to add. The card is the surface the client sees a
 * filled field appear on first; the job page follows the day the frozen row is
 * unfrozen and the two stamps come back into it.
 */
?>
<!-- wp:group {"className":"project-card","style":{"spacing":{"blockGap":"var:preset|spacing|20"}},"layout":{"type":"default"}} -->
<div class="wp-block-group project-card">

<!-- wp:post-featured-image {"isLink":true,"sizeSlug":"large","className":"photo-plate"} /-->

<!-- wp:post-title {"level":3,"isLink":true,"style":{"elements":{"link":{"color":{"text":"var:preset|color|ink"}}}}} /-->

<!-- wp:group {"className":"spec-row","style":{"spacing":{"blockGap":{"top":"var:preset|spacing|10","left":"var:preset|spacing|30"}}},"layout":{"type":"flex","flexWrap":"wrap"}} -->
<div class="wp-block-group spec-row">

<!-- wp:pattern {"slug":"groves/spec-row"} /-->

<!-- wp:paragraph {"metadata":{"bindings":{"content":{"source":"core/post-meta","args":{"key":"groves_project_spec"}}}},"className":"measure","fontSize":"small","textColor":"ink-soft"} -->
<p class="measure has-ink-soft-color has-text-color has-small-font-size">The dimension and the stage this job is on the record at</p>
<!-- /wp:paragraph -->

<!-- wp:paragraph {"metadata":{"bindings":{"content":{"source":"core/post-meta","args":{"key":"groves_project_year"}}}},"className":"measure","fontSize":"small","textColor":"ink-soft"} -->
<p class="measure has-ink-soft-color has-text-color has-small-font-size">The year the client records this job in</p>
<!-- /wp:paragraph -->

</div>
<!-- /wp:group -->

</div>
<!-- /wp:group -->
