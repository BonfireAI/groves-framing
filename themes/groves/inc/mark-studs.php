<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/*
 * THE NINE STUDS. THIS IS THE ONLY FILE IN THIS THEME THAT TYPES THE MARK'S
 * GEOMETRY, AND THAT IS THE WHOLE REASON IT EXISTS.
 *
 * WHAT MOVED, AND WHY IT HAD TO. Until this rung the drawing appeared in
 * exactly one place, patterns/mark.php, and "the file that declares the mark
 * pattern" and "the file that types the drawing" were the same file. The hero
 * on the front page now takes the GLYPH of that same mark - these nine rects at
 * viewBox 0 0 48 48, with no wordmark - so the drawing reaches the reader
 * through TWO renders: the masthead lockup and the hero glyph.
 *
 * Two renders is the moment the geometry is at risk. THEME LAW 4 single-sources
 * anything that appears twice, and the one instruction on record about this
 * logo is that swapping the client's own mark in stays a ONE file change. Nine
 * rects typed twice makes that instruction false the day it is typed: a swap
 * would move one render and leave the other drawing the old mark, with every
 * rod in this repository green, because nothing in a theme can tell that two
 * literal copies of a drawing disagree.
 *
 * So the studs live here, alone, and both renders `require` this file. Editing
 * these nine tags necessarily moves the masthead and the hero together, because
 * there is nowhere else for either of them to read the shape from.
 *
 * THE GEOMETRY IS THE SUPPLIED FILE'S, BYTE FOR BYTE. These are the same nine
 * rects patterns/mark.php shipped before this rung, which were themselves
 * compared rect by rect against the client's supplied
 * groves-lockup-horizontal.svg on x, y, width and height. Nothing here is
 * redrawn, rounded, renamed or re-ordered. A future edit that changes any of
 * these four numbers is changing the client's mark, on every surface at once,
 * and should say so where it does it.
 *
 * WHY inc/ AND NOT patterns/. A .php file sitting in a block theme's patterns/
 * directory is not an ordinary include: WordPress walks that directory itself
 * and reads a Title and a Slug header out of every file in it, and a file with
 * neither is reported through _doing_it_wrong rather than quietly ignored. This
 * file is a geometry partial and not a pattern - it emits nine tags and no
 * block grammar at all, and on its own it is not insertable, not renderable and
 * not addressable by slug. inc/ is outside the directory WordPress scans, so
 * the partial is only ever reached the one way it is meant to be reached: by
 * the two files that draw with it.
 *
 * IT EMITS NO BLOCK GRAMMAR AND OPENS NO ELEMENT OF ITS OWN. Every caller
 * supplies its own <svg> and its own <g>, because the two renders state
 * different viewBoxes over the same shape: the lockup states 0 0 236 48 and
 * sets type beside the studs, the glyph states 0 0 48 48 and sets none. The
 * studs occupy exactly x = 0..48 and y = 2..46, which is what makes one drawing
 * the crop of the other.
 *
 * THE FILL IS NOT DECLARED HERE EITHER. It is currentColor on the callers' root
 * <svg>, which is how the masthead's full ink, the colophon's softer ink and
 * the hero's ink over a photograph all come out of one drawing with no second
 * colour declared anywhere and no literal in this file for a re-skin to miss.
 */

?>
<rect x="3" y="6" width="4.5" height="35"></rect><rect x="10.5" y="2" width="4.5" height="39"></rect><rect x="18" y="10" width="4.5" height="31"></rect><rect x="25.5" y="4" width="4.5" height="37"></rect><rect x="33" y="12" width="4.5" height="29"></rect><rect x="40.5" y="8" width="4.5" height="33"></rect><rect x="0" y="13" width="48" height="4.5"></rect><rect x="3" y="27.5" width="42" height="3.5"></rect><rect x="0" y="41" width="48" height="5"></rect>
