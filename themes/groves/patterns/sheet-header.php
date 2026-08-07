<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Title: Sheet header
 * Slug: groves/sheet-header
 * Categories: text
 * Description: The section head that opens the work on every trade sheet,
 * drawn one way: an eyebrow behind a short rule, the heading on solid
 * leading, and a hairline closing it.
 * Inserter: no
 */

/*
 * WHY THIS IS A PATTERN AND NOT SIX COPIES. Every trade sheet opens its work
 * section with the same three lines, and six copies of three lines is six
 * places for them to drift apart. The sheets that use it are drawn by
 * groves/service-page, which is itself one file for six pages, so this is the
 * same argument one level down.
 *
 * WHAT IT DELIBERATELY DOES NOT CARRY is anything that differs between one
 * sheet and the next. A pattern takes no arguments, so a sheet number or a
 * trade name typed in here would be right on one sheet and wrong on five.
 * Those are stated by the surface that knows them.
 */
?>
<!-- wp:group {"style":{"spacing":{"blockGap":"var:preset|spacing|20"}},"layout":{"type":"default"}} -->
<div class="wp-block-group">

<!-- wp:paragraph {"className":"sheet-eyebrow"} -->
<p class="sheet-eyebrow">The record</p>
<!-- /wp:paragraph -->

<!-- wp:heading {"level":2} -->
<h2 class="wp-block-heading">Work on the record</h2>
<!-- /wp:heading -->

<!-- wp:separator {"className":"sheet-rule"} -->
<hr class="wp-block-separator has-alpha-channel-opacity sheet-rule"/>
<!-- /wp:separator -->

</div>
<!-- /wp:group -->
