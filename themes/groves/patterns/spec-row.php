<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Title: Specification row
 * Slug: groves/spec-row
 * Categories: query
 * Description: The stamped facts of one job on the record, read from the post
 * meta the client fills in and never typed by anyone. Drawn once here and used
 * on the project card and on the job page, so both surfaces state the same
 * facts in the same register and gain a new one on the same day.
 * Inserter: no
 */

/*
 * ONE VALUE, AND THE REASON THE OTHER TWO ARE NOT HERE.
 *
 * The project post type carries three registered meta keys and we hold data
 * for exactly one of them:
 *
 *   groves_project_town  populated on every job, from the client's own caption
 *                        for that photograph.
 *   groves_project_spec  empty. No caption on any shipped frame states a
 *                        dimension or a stage.
 *   groves_project_year  empty. Thirty four of the fifty three source posts
 *                        share one bulk backfill date, so a date on this
 *                        record would state when a photograph was uploaded and
 *                        not when the job was framed.
 *
 * A core/post-meta binding over a REGISTERED key holding the empty string
 * resolves to the empty string. It does NOT fall back to the literal text
 * sitting inside the block. So a bound block for spec or for year would ship a
 * blank line on every card and on every job page, which reads to a visitor as
 * a broken page and to the client as a fact we lost. Neither key is bound here
 * while it is empty.
 *
 * THE CLIENT OWES A DIMENSION AND A YEAR PER JOB. Both keys stay registered in
 * the plugin, the fields are already on the editor screen, and the two missing
 * paragraphs come back into this file, bound the same way as the town below,
 * on the day the values arrive. Nothing else has to change: this is the one
 * file both surfaces read their facts from.
 *
 * Neither value is ours to invent. A dimension or a year guessed at would be a
 * false statement about a real customer's home.
 *
 * The row is a wrapping flex group rather than one paragraph, because it is
 * built to hold three stamps and holds one today: the second and third land
 * beside this one and wrap on a narrow screen without a rule being written.
 * The literal inside the bound paragraph is what an editor sees before the
 * binding resolves, so it is a sentence and never a label: a line reading
 * "Town" beside a value is indistinguishable from a binding that failed.
 */
?>
<!-- wp:group {"className":"spec-row","style":{"spacing":{"blockGap":{"top":"var:preset|spacing|10","left":"var:preset|spacing|30"}}},"layout":{"type":"flex","flexWrap":"wrap"}} -->
<div class="wp-block-group spec-row">

<!-- wp:paragraph {"metadata":{"bindings":{"content":{"source":"core/post-meta","args":{"key":"groves_project_town"}}}},"className":"measure","fontSize":"small","textColor":"ink-soft"} -->
<p class="measure has-ink-soft-color has-text-color has-small-font-size">The town this job is on the record in</p>
<!-- /wp:paragraph -->

</div>
<!-- /wp:group -->
