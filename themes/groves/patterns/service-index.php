<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Title: Service index
 * Slug: groves/service-index
 * Categories: text
 * Description: The six trades this business sells, drawn once, in the client's
 * own spelling, each one a link to the page that answers it.
 * Inserter: no
 */

/*
 * SIX TRADES, DRAWN IN ONE FILE, the way the mark already is.
 *
 * The list used to sit inline in the front page template, which is where a
 * seventh trade gets added by somebody who never opens the six pages, and where
 * a spelling drifts from the six page titles with nothing to notice it. Drawn
 * here, the front page and the six pages are compared against one list, and a
 * change is a change to one file.
 *
 * THE SPELLING IS THE CLIENT'S AND IS NOT OURS TO CORRECT. Remodelling carries
 * the British double L because that is how a licensed contractor spells the
 * service he sells, and a site that spells his own trade two ways is a site
 * nobody proofread. The same six names, in the same spelling, are the slugs the
 * plugin seeds the trade taxonomy under and the titles the six pages carry.
 *
 * A SEVENTH ENTRY HERE WOULD BE A SERVICE THIS BUSINESS NEVER SAID IT SELLS,
 * which is the worst sentence this site can carry: a service advertised and
 * never delivered. Six entries, six routed pages, and nothing else.
 *
 * It is a pattern rather than a template part because core's template-part
 * renderer emits a wrapper element, and a wrapper around this list would sit
 * between the section heading and the cards as a stray flex child.
 *
 * The cards themselves are drawn by the service-index rules in style.css, which
 * this list keeps its class name for.
 */
?>
<!-- wp:list {"className":"service-index"} -->
<ul class="wp-block-list service-index">
<!-- wp:list-item -->
<li><a href="/framing/">Framing</a></li>
<!-- /wp:list-item -->

<!-- wp:list-item -->
<li><a href="/rough-carpentry/">Rough Carpentry</a></li>
<!-- /wp:list-item -->

<!-- wp:list-item -->
<li><a href="/remodelling/">Remodelling</a></li>
<!-- /wp:list-item -->

<!-- wp:list-item -->
<li><a href="/foundations/">Foundations</a></li>
<!-- /wp:list-item -->

<!-- wp:list-item -->
<li><a href="/grading/">Grading</a></li>
<!-- /wp:list-item -->

<!-- wp:list-item -->
<li><a href="/siding/">Siding</a></li>
<!-- /wp:list-item -->
</ul>
<!-- /wp:list -->
