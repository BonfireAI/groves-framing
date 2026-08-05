<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Title: Project highlight
 * Slug: groves/project-highlight
 * Categories: text
 * Description: A single framed-job callout, one plate with its caption under
 * it. Meant to be dropped into the front page or a service page wherever one
 * finished job needs to stand alone rather than sit inside the project
 * archive loop.
 */
?>
<!-- The plate sits at the reading measure rather than in a wide band on
     purpose. The source frame is 667 pixels wide and there is no larger one,
     so this slot ships a plain src with the file's own dimensions and no
     srcset: inventing a candidate for a file that does not exist would tell
     the browser it can serve a bigger picture than we have, and stretching
     this one across a wide band would ask the browser to invent the pixels
     instead. -->
<!-- wp:group {"className":"project-highlight","style":{"spacing":{"blockGap":"var:preset|spacing|30"}},"layout":{"type":"default"}} -->
<div class="wp-block-group project-highlight">

<!-- wp:image {"sizeSlug":"large","className":"photo-plate photo-plate-wide"} -->
<figure class="wp-block-image size-large photo-plate photo-plate-wide"><img src="/wp-content/themes/groves/assets/images/home-finished-mark-west-667w.jpg" width="667" height="667" loading="lazy" decoding="async" alt="A finished two storey home in Mark West with grey green lap siding and white trim."/></figure>
<!-- /wp:image -->

<!-- wp:group {"style":{"spacing":{"blockGap":"var:preset|spacing|10"}},"layout":{"type":"default"}} -->
<div class="wp-block-group">

<!-- wp:heading {"level":3} -->
<h3 class="wp-block-heading">A finished home in Mark West</h3>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>Two storeys framed and finished, grey green lap siding and white trim.</p>
<!-- /wp:paragraph -->

</div>
<!-- /wp:group -->

</div>
<!-- /wp:group -->
