<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Title: Contact call to action
 * Slug: groves/cta-contact
 * Categories: call-to-action
 * Description: A short, repeatable band inviting the reader to reach out
 * about a framing job. Used at the foot of the front page and any service
 * page that does not already end on the contact page itself.
 */
?>
<!-- The one inverted band on the site, and the only centred content on it.
     That is deliberate rather than accidental: it runs edge to edge, it is
     the last thing under the reader's thumb, and its content sits on the
     same reading measure as the prose above it so it reads as part of the
     page rather than as something pasted onto the end of it.

     The band carries three things and it is composed as two: the ask and its
     one sentence held together on the tight rhythm, then the button set off
     from them by a wider step, which style.css states. The field of cream is
     the section step rather than the bay above it, because a band this short
     on a field that deep reads as an unfinished section rather than as a
     close. -->
<!-- wp:group {"tagName":"section","className":"cta-band","style":{"spacing":{"blockGap":"var:preset|spacing|20","padding":{"top":"var:preset|spacing|60","bottom":"var:preset|spacing|60"}}},"backgroundColor":"ink","textColor":"bg","layout":{"type":"constrained"}} -->
<section class="wp-block-group cta-band has-bg-color has-ink-background-color has-text-color has-background" style="padding-top:var(--wp--preset--spacing--60);padding-bottom:var(--wp--preset--spacing--60)">

<!-- The ask states its own colour, and it has to. Inverting a band by setting
     textColor on the group only reaches what inherits colour, and a heading
     does not: theme.json gives every heading its own ink at the element
     level, which beats inheritance. So this h2 was rendering ink on ink,
     cream on cream, a contrast ratio of 1 to 1, and the band read as a bare
     sentence and a button because the sentence above them could not be seen.
     The preset class states the band's own text colour on the heading
     itself, which is the same slot the group already uses and the one
     mechanism that outranks the element rule. -->
<!-- wp:heading {"textAlign":"center","level":2,"textColor":"bg"} -->
<h2 class="wp-block-heading has-text-align-center has-bg-color has-text-color">Ready to frame the next job?</h2>
<!-- /wp:heading -->

<!-- wp:paragraph {"align":"center"} -->
<p class="has-text-align-center">Call or write with your plans and we will put together a bid.</p>
<!-- /wp:paragraph -->

<!-- wp:buttons {"layout":{"type":"flex","justifyContent":"center"}} -->
<div class="wp-block-buttons">
<!-- wp:button -->
<div class="wp-block-button"><a class="wp-block-button__link wp-element-button" href="/contact/">Get in touch</a></div>
<!-- /wp:button -->
</div>
<!-- /wp:buttons -->

</section>
<!-- /wp:group -->
