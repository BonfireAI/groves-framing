<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Title: The mark glyph
 * Slug: groves/mark-glyph
 * Categories: featured
 * Inserter: no
 * Description: The mark's nine studs on their own, square, with no wordmark
 * beside them. Drawn from the same stud source the lockup draws from, so the
 * two renders cannot disagree, and used where the company name is already set
 * as type in the same frame.
 */

/*
 * THE GLYPH, AND WHY IT IS A SECOND PATTERN RATHER THAN THE LOCKUP AGAIN.
 *
 * THE OPERATOR ASKED FOR THIS, 2026-08-06: "I would love the logo white
 * alongside the text block in the hero card ... place a block of the white
 * frame logo. same size and then center them in the hero."
 *
 * THE WHITE IS ALREADY HERE AND IS NOT DECLARED. The drawing paints in
 * currentColor and the hero sets its type in the palette's ink over a dimmed
 * photograph, so the studs arrive in exactly the ink the heading beside them is
 * set in. No colour is declared in this file, no token was added for it, and a
 * re-skin of the palette carries the hero glyph the same way it already carries
 * the masthead lockup.
 *
 * IT IS THE GLYPH AND NEVER THE LOCKUP, and that is the one decision in this
 * file that a later edit is most likely to undo by "simplifying" it back to a
 * reference to groves/mark. The lockup carries the GROVES wordmark and the
 * RESIDENTIAL FRAMING subline as real <text> runs. Set beside an h1 that
 * already reads the company name, the frame says the name twice: once in the
 * heading a reader reads and once in the drawing a reader also reads, because a
 * wordmark drawn as type is type. The hero states the name once, in the
 * heading, and the drawing states the shape.
 *
 * THE SHAPE IS NOT REDRAWN HERE. The nine studs come from inc/mark-studs.php,
 * which is the one file in this theme that types stud geometry and is the same
 * file patterns/mark.php requires inside the lockup. That is what makes the two
 * renders one drawing: editing those nine tags moves the masthead and the hero
 * together, and there is nowhere else in the theme for either of them to read a
 * shape from. Typing the studs a second time here would satisfy every eye and
 * break the one instruction on record about this logo, that swapping the
 * client's own mark stays a ONE file change.
 *
 * THE viewBox IS THE CROP AND NOT A RESIZE. The supplied lockup is 236 by 48
 * and its nine studs occupy exactly x = 0..48, a clean square, with the type
 * runs beginning at x = 64. Stating 0 0 48 48 over the same tags therefore
 * shows the whole mark and none of the type: the glyph is the left square of
 * the lockup, not a scaled copy of it.
 *
 * NO WIDTH AND NO HEIGHT ATTRIBUTE, on purpose and for the same reason the
 * lockup states none. An svg with a viewBox and neither is a replaced element
 * at the 300 by 150 default, and a box stated here would be a measure typed
 * outside theme.json. style.css sizes .hero-lockup__mark instead, out of a
 * settings.custom token, and the drawing fills it.
 *
 * IT IS HIDDEN FROM ASSISTIVE TECHNOLOGY, which is the opposite of the lockup's
 * choice and is right in both places. The masthead's lockup is the only thing
 * in that bar naming the business, so it carries the name and the link home.
 * Here the h1 beside it says the name in text, and a drawing that repeated it
 * would make a screen reader read the company name twice in one frame - the
 * same duplication the glyph exists to avoid, in the other medium. focusable
 * ="false" keeps it out of the tab order in browsers that still put inline svg
 * there.
 *
 * The pattern emits the wp:html block and nothing else: it is inlined into a
 * flex row in the hero, and stray freeform content in that row is an extra flex
 * item nobody declared.
 */
?>
<!-- wp:html -->
<span class="hero-lockup__mark"><svg viewBox="0 0 48 48" aria-hidden="true" focusable="false" style="display:block;fill:currentColor"><g><?php require get_theme_file_path( 'inc/mark-studs.php' ); ?></g></svg></span>
<!-- /wp:html -->
