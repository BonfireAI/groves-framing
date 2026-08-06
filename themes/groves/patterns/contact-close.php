<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Title: Contact close
 * Slug: groves/contact-close
 * Categories: call-to-action
 * Description: The designed ending: the ask, both telephone numbers set large
 * in the mono register, and the licence stated as a stamp. The telephone is
 * the only way in, so the numbers are the act rather than a link to a page
 * that carries them.
 * Inserter: no
 */

/*
 * WHY THIS REPLACES AN INVERTED CREAM BAND. The band it stands in for is the
 * only cream field on the site and it was drawn at the foot of thirteen
 * pages, so the loudest thing on the site was the same shape repeated. This
 * one is the page's own ground with a hairline over it, which lets the close
 * read as the end of the page rather than as a poster stapled to it.
 *
 * THE NUMBERS ARE THE CALL TO ACTION. There is no form on this site and there
 * is not going to be one: a form that quietly drops an enquiry costs the
 * client the job and shows up as nothing at all. So the close does not send
 * the reader to a page that has the numbers on it; it sets them, at the size
 * of a heading, where the reader already is.
 *
 * NOTHING HERE IS TYPED. Not the licence number, not the counties, not either
 * telephone number. All five come out of the plugin's options table through
 * the groves-details/licence-details block, which is the single source of
 * truth for them and whose own render sink says that a literal in that
 * position "would silently defeat" it. This file is new, so it had a free hand
 * and there was no reason at all to open a fourth and fifth copy of a
 * regulated credential: this pattern is meant to close every page on the site,
 * and a stale licence number here would be a stale licence number everywhere.
 *
 * WHAT THE PATTERN STILL OWNS is the reading order and the size, because the
 * block emits its paragraphs in the order a compliance sink puts them in and
 * this band wants the telephone first, at heading size. That is stated in
 * style.css under .contact-close, in one place, rather than by retyping the
 * values in the order we want them.
 *
 * The hairline over the band resolves through settings.custom.stroke.hair
 * rather than being written as 1px. It is the only border this file draws and
 * the theme already declares what a hairline is; a literal here would have
 * been the first literal pixel style value in any markup file in the theme.
 */
?>
<!-- wp:group {"tagName":"section","className":"contact-close","style":{"spacing":{"blockGap":"var:preset|spacing|20","padding":{"top":"var:preset|spacing|70","bottom":"var:preset|spacing|70"}},"border":{"top":{"color":"var:preset|color|border","width":"var(--wp--custom--stroke--hair)"}}},"layout":{"type":"constrained","contentSize":"89rem"}} -->
<section class="wp-block-group contact-close" style="border-top-color:var(--wp--preset--color--border);border-top-width:var(--wp--custom--stroke--hair);padding-top:var(--wp--preset--spacing--70);padding-bottom:var(--wp--preset--spacing--70)">

<!-- wp:paragraph {"className":"sheet-eyebrow"} -->
<p class="sheet-eyebrow">No form on this site: the telephone is the way in</p>
<!-- /wp:paragraph -->

<!-- wp:heading {"level":2} -->
<h2 class="wp-block-heading">Start with a call</h2>
<!-- /wp:heading -->

<!-- wp:paragraph {"textColor":"ink-soft"} -->
<p class="has-ink-soft-color has-text-color">Call with your plans and the crew will put together a bid.</p>
<!-- /wp:paragraph -->

<!-- Both numbers, the credential and the counties, all of them read from the
     plugin. The block is asked for every part it carries, which is what this
     band is for: it is the end of the page and the last thing a reader is
     given. -->
<!-- wp:groves-details/licence-details /-->

</section>
<!-- /wp:group -->
