<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Title: The mark
 * Slug: groves/mark
 * Categories: featured
 * Description: The company's horizontal lockup. Referenced from the header and
 * from the footer, and drawn from the one stud source in inc/mark-studs.php, so
 * replacing it with a different mark is a one file change with no build step
 * and no risk of the two bars, or the hero glyph, disagreeing.
 */

/*
 * THIS IS THE CLIENT'S OWN LOCKUP, not an invented one. The stud geometry is
 * byte for byte the drawing this theme already shipped: the nine rects were
 * compared against the supplied file, rect by rect, on x, y, width and height,
 * and they agree. What the supplied file adds is the wordmark and the subline
 * beside them, which is what makes this a lockup rather than a mark.
 * ONE number in the drawing is not the supplied one, the wordmark's font-size,
 * and the last section of this comment is about that and nothing else.
 *
 * THE NINE STUDS ARE NO LONGER TYPED IN THIS FILE, and that is a change worth
 * finding here rather than in a diff. They sit in inc/mark-studs.php, which
 * this file requires inside its own <g>, and the account of why lives in that
 * file's header. The short of it: the front page hero now draws the GLYPH of
 * this mark - the same nine studs at viewBox 0 0 48 48, with no wordmark beside
 * them, because a lockup set next to an h1 that already reads the company name
 * says the name twice in one frame. That makes the drawing appear in two
 * renders, and two literal copies of a drawing are two drawings the day
 * somebody edits one of them. The lockup is still what THIS file draws and it
 * is still the client's own; what it no longer does is own the shape alone.
 *
 * WHAT THIS FILE STILL OWNS is everything that makes the lockup a lockup: the
 * 236 by 48 viewBox, the two type runs, the accessible name, the link home and
 * the currentColor fill. The glyph render states none of those, which is why it
 * is a second pattern rather than an argument to this one.
 *
 * Four things about this drawing are load bearing and are the easy losses in a
 * swap.
 *
 * The svg states a viewBox and states neither width nor height. An svg with a
 * viewBox and neither is a replaced element at the 300 by 150 default, which
 * would put a billboard in the colophon, so style.css states the box instead,
 * once per bar, at the two sizes the lockup is actually used at. The box is
 * 236 by 48 rather than square, so the sheet sets a height and lets the width
 * follow the drawing.
 *
 * The fill is currentColor. That is why the same drawing sits in the header's
 * full ink and in the footer's softer ink without a second colour being
 * declared anywhere, and why a re skin of the palette carries the lockup with
 * it. The supplied file painted the group in a literal hex; that hex IS the
 * palette's ink, exactly, so nothing about the render changed when it became
 * currentColor.
 *
 * The two type runs resolve through the theme. A font-family ATTRIBUTE does
 * not resolve a custom property; an inline style declaration does, and inline
 * svg takes part in the document's own font environment, so the wordmark is
 * set in the display face the rest of the site is set in and the subline in
 * the mono face that carries every number on it. The subline's colour is the
 * one value the supplied file carries that the palette does not, so it is
 * declared in theme.json under settings.custom, which is the only place theme
 * law 1 allows a new literal to live, and referenced here.
 *
 * The accessible name is the business name, so a screen reader learns whose
 * site this is from the lockup alone, at the head of the page and again at the
 * foot of it.
 *
 * THE LOCKUP IS A LINK HOME, and it is a link HERE rather than in the bars for
 * a reason worth stating. Before the lockup existed the masthead carried
 * wp:site-title, whose anchor is what took a reader home from any page on the
 * site. The lockup replaced that block, because a bar that draws the name and
 * then types it again is saying it twice, and the anchor left with it: for one
 * rung the header shipped a bare span around a drawing and the oldest
 * affordance on the web, click the logo to get back to the front, was simply
 * gone from every page. Wrapping the drawing here restores it in the one file
 * that carries the drawing, so the header and the colophon cannot end up
 * disagreeing about whether the mark is clickable, and a mark swap inherits
 * the behaviour instead of having to remember it.
 *
 * The href is home_url( '/' ) rather than a typed slash: a site installed in a
 * subdirectory, or served from a different home than its WordPress address,
 * has a front page that is not "/" and a typed slash walks the reader out of
 * the site. The anchor carries rel="home", which is exactly what core's own
 * site-title block emits on the link in the colophon two lines away, so the
 * two ways home describe themselves the same way rather than differently. It
 * takes its accessible name from the svg's aria-label,
 * so the link announces as the business name and needs no label of its own.
 *
 * THE COLOPHON NOW HAS TWO WAYS HOME, the mark and the site title beside it,
 * and that is accepted rather than overlooked. A pattern is registered once
 * and inlined identically wherever it is referenced, so it cannot be a link in
 * one bar and a plain drawing in the other without becoming two patterns,
 * which is the single sourcing this file exists to hold. Two adjacent links to
 * the same destination is the ordinary shape of a footer that carries both a
 * logo and a name, and the alternative on offer was leaving the masthead
 * unclickable.
 *
 * style.css gives the anchor colour: inherit, and that is load bearing rather
 * than cosmetic. The drawing paints in currentColor, so an anchor left at the
 * link colour would repaint the whole lockup in the accent in both bars.
 *
 * THE WORDMARK IS THE ONE NUMBER THAT DEPARTS FROM THE SUPPLIED FILE, and it
 * is written down here rather than buried. The supplied file states font-size
 * 26 on the wordmark and 8 on the subline. The subline ships at 8, untouched.
 * The wordmark ships at 28.
 *
 * THE MECHANISM, because the value on its own explains nothing. These are SVG
 * user units, but an inline svg takes part in the document's own style
 * environment, and font-size on an svg text element is a presentation
 * attribute that computes to a CSS length: getComputedStyle reports 28px for
 * font-size="28". So the two type runs inside this drawing are read by
 * anything that walks the document measuring rendered type as though they were
 * tiers of the page's own scale, which they are not. The theme's scale renders
 * 12, 14, 17, 28, 40 and 56px, plus a viewport-clamped sheet-display tier
 * above all of those. The inherited live tier-separation contract fails any
 * two ADJACENT rendered tiers closer than 15 percent, and 26 sits 7.7 percent
 * under the 28px tier that the h3 rule and seven fontSize "large" bindings put
 * on nearly every page. At 26 the lockup therefore introduces a tier that
 * collides with one already on the page; at 28 it lands exactly ON that tier
 * and introduces no tier at all. The subline at 8 has no such problem: the
 * nearest tier above it is 12, half again as large, so it clears the same
 * separation with room and it sits under body copy rather than beside it.
 *
 * THE COST, stated rather than waved at. The bar scales the drawing to a 2rem
 * box against a 48 unit viewBox, so the wordmark reaches the reader at about
 * 18.7px instead of about 17.4px, and in the colophon at about 14px instead of
 * about 13px. The wordmark to stud proportion inside the lockup is 7.7 percent
 * heavier than the drawing the client supplied. Nothing else in the drawing
 * moves: the nine rects, the two baselines, both letter-spacings, the subline
 * and the 236 by 48 box are the supplied ones, and at 28 the wordmark still
 * ends near x=157 against a subline that runs to about x=196, so the subline
 * still sets the lockup's width and the box is not overrun.
 *
 * AND THE DISAGREEMENT IS RECORDED, not designed around. What the contract
 * reads off this drawing is the SPECIFIED number and never the size anybody
 * sees, at 26 or at 28, so the tier it is separating is not a tier a reader
 * can perceive. The honest options were a drawing 7.7 percent off the supplied
 * one, or a red on an inherited passing contract across every page the
 * masthead appears on, which is every page. Bending the drawing by an amount
 * that is 1.3px at the size it renders costs the client less than blinding the
 * type scale of the whole site, so the drawing bends and the reason is here.
 * There is a third option that is NOT taken and must not be: wrapping the text
 * in a transform so the contract reads 28 while the glyphs draw at 26. That
 * gets the gauge green while the drawing disagrees with it, which is dodging
 * the instrument, not satisfying it.
 *
 * WHOEVER SWAPS THIS FILE FOR THE CLIENT'S OWN MARK INHERITS THIS. A supplied
 * lockup whose type runs land within 15 percent of 12, 14, 17, 28, 40 or 56 px,
 * or of whatever the clamped sheet-display tier resolves to at the viewport
 * being measured, will fail the same contract the same way. Either set the run
 * ON one of those numbers, as here, or move it clear of all of them, and write
 * down in this file which of the two was done and why.
 *
 * The pattern emits the wp:html block and nothing else. It is inlined into a
 * flex bar in the header, and stray freeform content in that container is a
 * layout risk for no gain.
 */
?>
<!-- wp:html -->
<span class="groves-mark"><a href="<?php echo esc_url( home_url( '/' ) ); ?>" rel="home"><svg viewBox="0 0 236 48" role="img" aria-label="Groves Residential Framing" style="display:block;fill:currentColor"><g><?php require get_theme_file_path( 'inc/mark-studs.php' ); ?></g><text x="64" y="30" font-size="28" font-weight="600" letter-spacing="1.5" style="font-family:var(--wp--preset--font-family--display);fill:currentColor">GROVES</text><text x="64.5" y="43" font-size="8" letter-spacing="2.1" style="font-family:var(--wp--preset--font-family--mono);fill:var(--wp--custom--mark--subline)">RESIDENTIAL FRAMING</text></svg></a></span>
<!-- /wp:html -->
