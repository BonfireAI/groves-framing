<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Title: Project highlight
 * Slug: groves/project-highlight
 * Categories: text
 * Description: A single framed-job callout, image beside a short caption.
 * Meant to be dropped into the front page or a service page wherever one
 * finished job needs to stand alone rather than sit inside the project
 * archive loop.
 */
?>
<!-- wp:columns {"style":{"spacing":{"blockGap":{"top":"var:preset|spacing|40","left":"var:preset|spacing|40"}}}} -->
<div class="wp-block-columns">

<!-- wp:column -->
<div class="wp-block-column">
<!-- wp:image {"sizeSlug":"large"} -->
<figure class="wp-block-image size-large"><img src="/wp-content/themes/groves/assets/placeholder-hero.svg" alt="Placeholder: photo of this finished job, client photo needed"/></figure>
<!-- /wp:image -->
</div>
<!-- /wp:column -->

<!-- wp:column -->
<div class="wp-block-column">
<!-- wp:heading {"level":3} -->
<h3 class="wp-block-heading">Job name</h3>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>A short line on scope, town, and what made the framing work worth a photo.</p>
<!-- /wp:paragraph -->
</div>
<!-- /wp:column -->

</div>
<!-- /wp:columns -->
