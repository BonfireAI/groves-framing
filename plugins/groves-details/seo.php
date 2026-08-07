<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * The SEO and AEO spine: the document title, the meta description, the
 * canonical link, the Open Graph and Twitter properties, and the robots
 * directive that holds this site back until launch.
 *
 * IT LIVES IN THE PLUGIN, NOT THE THEME. Presentation is the theme's job;
 * content types, the compliance record and everything a crawler or an answer
 * engine reads are the plugin's. A site that changes its look does not change
 * what it says about itself, and a theme swap must not silently take the
 * canonical and the description with it.
 *
 * NOTHING HERE IS TYPED. Every title, description and url is BUILT at run time
 * from the installation itself: the site name and the home url the install
 * carries, the service counties the settings screen writes into the options
 * table, the post's own title and record, or the term's own name. There is no
 * domain, no business name, no county and no trade anywhere in this file, so
 * the same code serves the next contractor without an edit, and it is correct
 * on this box today and at whatever address this site is finally served from.
 *
 * ONE FUNCTION READS THE OUTSIDE WORLD. groves_seo_sources() is the only place
 * that touches the options table, the site name or the home url. Everything
 * downstream takes what it needs as a parameter, which is what makes the
 * derivation exercisable against two invented option sets in memory rather
 * than only against whatever this one database happens to hold.
 */

// ---------------------------------------------------------------------------
// THE DECLARED RULES. Three named constants, each declared exactly once, so
// that this file, the static rod and the live rod all measure one number and
// one marker rather than three copies of them that drift apart.
// ---------------------------------------------------------------------------

/**
 * The meta description budget, in characters, INCLUDING the ellipsis. Set at
 * the width the major engines render before they cut a description themselves,
 * so the rule that fires is this one and not theirs.
 */
const GROVES_SEO_DESCRIPTION_MAX_CHARS = 160;

/**
 * The marker a cut description ends on, so a reader can tell a deliberate
 * truncation from a sentence that happened to stop there.
 */
const GROVES_SEO_DESCRIPTION_ELLIPSIS = '…';

/**
 * LAUNCH: this is the one line. Change false to true in the same commit that
 * changes PINNED_ROBOTS_DIRECTIVE in tests-live/seo-surface.test.mjs, and the
 * whole scaffolding below starts inviting search engines in. Until then every
 * route serves noindex on purpose: the domain is not yet the client's, and a
 * site indexed before it is theirs is a site inviting an engine to record
 * somebody else's content under this name.
 */
const GROVES_SEO_INDEXABLE = false;

// ---------------------------------------------------------------------------
// THE ONE READER OF THE OUTSIDE WORLD.
// ---------------------------------------------------------------------------

/**
 * Collects every value the spine derives from the installation.
 *
 * This is the only function in this file permitted to call get_option(),
 * get_bloginfo() or home_url(). A derivation that reaches for the options
 * table from inside itself can only ever be observed against the one option
 * set this box happens to hold, so nobody could prove it moves when the option
 * moves, which is the entire claim this plugin makes about being liftable.
 *
 * @return array{business:string,tagline:string,counties:array<int,string>,home:string}
 */
function groves_seo_sources(): array {
	$counties = get_option( 'groves_details_counties', array() );

	if ( ! is_array( $counties ) ) {
		$counties = array();
	}

	// The name and the tagline are read back as the plain sentences the page
	// itself serves, entities and all decoded, so a business name carrying an
	// apostrophe reads the same in the title as it does in the masthead.
	return array(
		'business' => groves_seo_plain_text( (string) get_bloginfo( 'name' ) ),
		'tagline'  => groves_seo_plain_text( (string) get_bloginfo( 'description' ) ),
		'counties' => array_values( array_map( 'strval', $counties ) ),
		'home'     => (string) home_url( '/' ),
	);
}

// ---------------------------------------------------------------------------
// THE PURE DERIVATIONS. Each one takes its sources as parameters and reads
// nothing else: no options table, no current post, no installation. That is
// what makes them exercisable, and it is what lets a reader see at a glance
// which value produced which segment.
// ---------------------------------------------------------------------------

/**
 * The title template.
 *
 * Three positional slots, each used exactly once: %1$s the route's own
 * subject, %2$s the service area, %3$s the business name. Positional and not
 * bare, because a bare placeholder carries no slot identity and a reordering
 * of the arguments would be invisible to every reader.
 *
 * The subject stands immediately in front of the business name, with one
 * space between them, because that is how a page whose own heading opens with
 * its subject and closes on the business name reads as one phrase rather than
 * as two. The only literal text this factory contributes is the separator.
 */
function groves_seo_title_format(): string {
	return '%1$s %3$s | %2$s';
}

/**
 * Fills the title template and tidies the result.
 *
 * The tidy is what lets a slot stand empty - a site with no tagline, a client
 * who has not yet named a service area - without leaving a dangling separator
 * or a doubled space in the one string every search result shows.
 */
function groves_seo_compose_title( string $subject, string $area, string $business ): string {
	$title = sprintf( groves_seo_title_format(), $subject, $area, $business );
	$title = preg_replace( '/\s+/u', ' ', $title );

	return trim( (string) $title, " \t\n|" );
}

/**
 * Reads a list of counties as one service area.
 *
 * No unit noun is appended: the client types what they serve into the settings
 * screen, and a plugin that decides for them whether those are counties, towns
 * or boroughs is a plugin that reads wrong for the next client.
 *
 * @param array<int,string> $counties
 */
function groves_seo_service_area( array $counties ): string {
	$names = array();

	foreach ( $counties as $county ) {
		$county = trim( (string) $county );

		if ( '' !== $county ) {
			$names[] = $county;
		}
	}

	if ( 0 === count( $names ) ) {
		return '';
	}

	if ( 1 === count( $names ) ) {
		return $names[0];
	}

	$last = array_pop( $names );

	return implode( ', ', $names ) . ' and ' . $last;
}

/**
 * Cuts a description to the declared budget on a WORD boundary, or returns
 * NOTHING when this text has no word boundary to cut on.
 *
 * The cut lands where a space stood in the source and the space itself is
 * dropped, so the sentence a reader is shown ends on a whole word and the
 * text it came from continues with whitespace at exactly that point. A cut
 * that lands mid-word tells a reader the sentence was chopped by a machine
 * that did not read it. The ellipsis is inside the budget, never added on top
 * of it, because the budget is what the engine renders.
 *
 * THE BOUNDARY RULE HAS NO CARVE-OUT, so the two rules can collide: a text
 * whose first word is longer than the budget - one unbroken url, one
 * hyphenless compound, one pasted token - offers no space to cut at, and every
 * cut of it is either over the budget or mid-word. There is no third string
 * that is both, so this function returns the empty string and says so, rather
 * than quietly breaking the boundary rule the way a fall-through to a raw
 * substring would. An empty answer is a description this route has not got,
 * which groves_seo_description() below then fills from the NEXT candidate
 * sentence down its ladder - and, when every one of them is refused for the
 * same reason, from whole derived words that need no cut at all;
 * a mid-word answer would be a description that looks written and is not.
 * The bare ellipsis is never a return value either: a marker with nothing in
 * front of it describes nothing at all.
 */
function groves_seo_truncate( string $text, int $max, string $ellipsis ): string {
	$text = trim( (string) preg_replace( '/\s+/u', ' ', $text ) );

	if ( '' === $text || $max < 1 || mb_strlen( $text ) <= $max ) {
		return $text;
	}

	$budget = $max - mb_strlen( $ellipsis );

	if ( $budget < 1 ) {
		// The marker alone fills the whole budget, so nothing of the text can
		// stand in front of it and there is no cut to make.
		return '';
	}

	$head = mb_substr( $text, 0, $budget );

	// The head can ALREADY stand on a boundary: the text was collapsed to
	// single spaces above, so when the very next character is the space, the
	// head is a run of whole words and there is nothing to trim back to. Asked
	// the other way round, a first word exactly as long as the budget would be
	// thrown away as uncuttable when in fact it fits.
	if ( ' ' !== mb_substr( $text, $budget, 1 ) ) {
		// A space is a single byte in utf-8 and can never appear inside a
		// multibyte sequence, so a byte offset taken from strrpos() is a valid
		// character boundary and substr() cannot split a character here.
		$space = strrpos( $head, ' ' );

		if ( false === $space || 0 === $space ) {
			// No space inside the budget: the first word alone is longer than
			// the room there is, so this text carries no cut that satisfies
			// both declared rules at once.
			return '';
		}

		$head = substr( $head, 0, $space );
	}

	return $head . $ellipsis;
}

/**
 * The frame a route falls back to when it has no photograph of its own.
 *
 * It names a frame the provisioner PUBLISHES. Two frames on this record are
 * held at draft because the people in them have not approved their likeness,
 * and an og:image is the one surface that reaches a stranger's timeline
 * without anybody visiting the page, so a withheld frame here would be
 * published further than any page on this site could publish it.
 */
function groves_seo_fallback_image_file(): string {
	return 'frame-trusses-northwood-golf-course-1440w.jpg';
}

// ---------------------------------------------------------------------------
// READING THE ROUTE. Everything below asks WordPress what this request is and
// hands the answers to the pure functions above.
// ---------------------------------------------------------------------------

/**
 * The plain sentence inside a fragment of served markup.
 *
 * The pipeline mirrors the one a block template's own content goes through on
 * its way to the page - texturise, then drop the tags, then decode - so that a
 * description cut out of a page's prose is byte for byte the prose the page
 * serves. Skip the texturising and a description carrying a dimension or an
 * apostrophe stops matching the sentence it was taken from.
 */
function groves_seo_plain_text( string $markup ): string {
	$text = strip_shortcodes( $markup );
	$text = wptexturize( $text );
	$text = (string) preg_replace( '/<[^>]+>/', ' ', $text );
	$text = html_entity_decode( $text, ENT_QUOTES, 'UTF-8' );

	return trim( (string) preg_replace( '/\s+/u', ' ', $text ) );
}

/**
 * The longest sentence the current block template writes for itself.
 *
 * A route that carries no record of its own - the site's front page is one -
 * still says something, and what it says is written in the template it
 * renders. The empty-record branches are dropped first: a paragraph inside
 * query-no-results is served only when there is nothing on the record, so a
 * description taken from one would describe a page no reader is looking at.
 */
function groves_seo_template_prose(): string {
	global $_wp_current_template_content;

	if ( ! is_string( $_wp_current_template_content ) || '' === $_wp_current_template_content ) {
		return '';
	}

	$content = (string) preg_replace(
		'/<!--\s*wp:query-no-results\s*-->.*?<!--\s*\/wp:query-no-results\s*-->/s',
		' ',
		$_wp_current_template_content
	);

	$matches = array();

	if ( ! preg_match_all( '/<p\b[^>]*>(.*?)<\/p>/s', $content, $matches ) ) {
		return '';
	}

	$longest = '';

	foreach ( $matches[1] as $paragraph ) {
		$sentence = groves_seo_plain_text( (string) $paragraph );

		if ( mb_strlen( $sentence ) > mb_strlen( $longest ) ) {
			$longest = $sentence;
		}
	}

	return $longest;
}

/**
 * The subject of this route: what this one page is about, and the only segment
 * of the title that tells two routes apart.
 *
 * @param array{business:string,tagline:string,counties:array<int,string>,home:string} $sources
 */
function groves_seo_subject( array $sources ): string {
	if ( is_front_page() ) {
		// The front page's subject is whatever the installation says the site
		// is beyond its own name. An empty tagline leaves the slot empty and
		// the title composes down to the name and the area, which is exactly
		// what the front page is.
		return (string) $sources['tagline'];
	}

	if ( is_singular() ) {
		return groves_seo_plain_text( (string) get_the_title( get_queried_object_id() ) );
	}

	if ( is_archive() ) {
		return groves_seo_plain_text( (string) get_the_archive_title() );
	}

	$queried = get_queried_object();

	if ( $queried instanceof WP_Post ) {
		return groves_seo_plain_text( (string) get_the_title( $queried ) );
	}

	return '';
}

/**
 * The url of the date archive this request is, or the empty string when the
 * request is not one.
 *
 * The three depths are asked for in the order WordPress resolves them, deepest
 * first, because a day archive also answers is_month() and is_year() and a
 * month archive also answers is_year(): asking the other way round would
 * canonicalise every day in a month onto the month, which is precisely the
 * "this page is really that other page" claim a canonical must never make by
 * accident.
 */
function groves_seo_date_archive_url(): string {
	$year  = (int) get_query_var( 'year' );
	$month = (int) get_query_var( 'monthnum' );
	$day   = (int) get_query_var( 'day' );

	if ( $year > 0 && $month > 0 && $day > 0 ) {
		$link = get_day_link( $year, $month, $day );
	} elseif ( $year > 0 && $month > 0 ) {
		$link = get_month_link( $year, $month );
	} elseif ( $year > 0 ) {
		$link = get_year_link( $year );
	} else {
		$link = '';
	}

	return is_string( $link ) ? $link : '';
}

/**
 * The one url this route wants to be known by, built from the installation.
 *
 * EVERY BRANCH DERIVES ITS OWN URL OR RETURNS NOTHING. Only the front page
 * returns the home url, because the front page IS the home url; no other
 * branch may fall back to it. A canonical is not a default value, it is a
 * statement that this document and the url named are the same document, so a
 * route handed the home url because nothing else matched is a route telling
 * every engine it is a duplicate of the homepage. That is strictly worse than
 * carrying no canonical: a missing tag leaves an engine to pick the url it
 * fetched, which is right, while a wrong one asks it to drop the page. The
 * empty string is therefore the honest answer for a route this function cannot
 * name, and both url sinks below already emit nothing when handed it.
 *
 * The author and date branches are here because they are LIVE DEFAULT ROUTES
 * on any WordPress: /author/<login>/ and the date archives resolve on this
 * install today off the seeded first post, they are not in the sitemap, and
 * before these branches existed every one of them fell through to the home url
 * and served the homepage's own address as its canonical and its og:url. They
 * are held back today only by the global noindex above, which is the switch
 * that flips at launch.
 *
 * @param array{business:string,tagline:string,counties:array<int,string>,home:string} $sources
 */
function groves_seo_canonical_url( array $sources ): string {
	if ( is_front_page() ) {
		return (string) $sources['home'];
	}

	if ( is_singular() ) {
		$permalink = get_permalink( get_queried_object_id() );

		return is_string( $permalink ) ? $permalink : '';
	}

	if ( is_author() ) {
		$author = get_author_posts_url( (int) get_queried_object_id() );

		return is_string( $author ) ? $author : '';
	}

	if ( is_date() ) {
		return groves_seo_date_archive_url();
	}

	$queried = get_queried_object();

	if ( $queried instanceof WP_Post_Type ) {
		$archive = get_post_type_archive_link( $queried->name );

		return is_string( $archive ) ? $archive : '';
	}

	if ( $queried instanceof WP_Term ) {
		$term_link = get_term_link( $queried );

		return is_string( $term_link ) ? $term_link : '';
	}

	if ( $queried instanceof WP_Post ) {
		$permalink = get_permalink( $queried );

		return is_string( $permalink ) ? $permalink : '';
	}

	return '';
}

/**
 * The route's own words, in the order a reader would look for them: what the
 * client wrote about this record, then what they recorded about its
 * photograph, then what the term says about itself, then what the front page's
 * own template says. Nothing here is written by this plugin.
 */
function groves_seo_description_source(): string {
	if ( is_singular() ) {
		$id = get_queried_object_id();

		$excerpt = groves_seo_plain_text( (string) get_post_field( 'post_excerpt', $id ) );

		if ( '' !== $excerpt ) {
			return $excerpt;
		}

		$content = groves_seo_plain_text( (string) get_post_field( 'post_content', $id ) );

		if ( '' !== $content ) {
			return $content;
		}

		$thumbnail = (int) get_post_thumbnail_id( $id );

		if ( $thumbnail > 0 ) {
			$recorded = get_post_meta( $thumbnail, '_wp_attachment_image_alt', true );

			if ( is_string( $recorded ) && '' !== trim( $recorded ) ) {
				return groves_seo_plain_text( $recorded );
			}
		}

		return '';
	}

	$queried = get_queried_object();

	if ( $queried instanceof WP_Term && '' !== trim( (string) $queried->description ) ) {
		return groves_seo_plain_text( (string) $queried->description );
	}

	if ( is_front_page() ) {
		return groves_seo_template_prose();
	}

	return '';
}

/**
 * The sentence a route falls back to when it has written none of its own.
 *
 * It is assembled from the same three derived sources the title is, so a route
 * with nothing to say still says something true, and two routes cannot end up
 * sharing it unless they share a subject.
 */
function groves_seo_compose_description( string $subject, string $area, string $business ): string {
	$sentences = array();
	$opening   = trim( $subject );

	if ( '' !== $opening ) {
		$sentences[] = rtrim( $opening, ' .' ) . '.';
	}

	$closing = trim( $business );

	if ( '' !== $area ) {
		$closing = '' === $closing ? $area : $closing . ', serving ' . $area;
	}

	if ( '' !== $closing ) {
		$sentences[] = rtrim( $closing, ' .' ) . '.';
	}

	return implode( ' ', $sentences );
}

/**
 * Every sentence this route could serve, richest first.
 *
 * THIS LIST EXISTS BECAUSE THE CUT CAN REFUSE. groves_seo_truncate() returns
 * nothing for a text whose first word is longer than the budget, because no cut
 * of such a text is both inside the budget and on a word boundary. A single
 * fallback does not close that hole: the fallback is a text like any other and
 * is refused for exactly the same reason, so a route whose subject is one
 * unbroken token longer than the budget - a pasted url, a hyphenless compound,
 * a machine-generated slug used as a title - would have BOTH its own words and
 * its derived sentence refused, and would then serve no meta description and no
 * og:description at all, silently, because both sinks skip an empty value
 * without a word. One route quietly outside the one-description-per-route
 * contract is precisely the failure a reader of the served page cannot see.
 *
 * So the rungs are ordered by how much they say, and each rung OPENS ON A
 * DIFFERENT WORD from the rung above it wherever it has material of its own.
 * That is the only thing that makes a rung an independent attempt: the cut
 * refuses on the FIRST word, so a candidate opening on the same word is refused
 * for the same reason and buys nothing at all. Where a rung has no material -
 * a client who has named no service area, an installation with no site name -
 * it collapses to the empty string, which the cut refuses at once and the
 * ladder steps straight past.
 *
 *   1. the route's own words - its excerpt, its record, its photograph's
 *      recorded description, or its term's own description;
 *   2. the derived sentence, which opens on the route's subject;
 *   3. the same sentence with the subject dropped, so it opens on the business;
 *   4. the service area alone, so it opens on the first place the client named.
 *
 * @return array<int,string>
 */
function groves_seo_description_candidates( string $subject, string $area, string $business ): array {
	return array(
		groves_seo_description_source(),
		groves_seo_compose_description( $subject, $area, $business ),
		groves_seo_compose_description( '', $area, $business ),
		groves_seo_compose_description( '', $area, '' ),
	);
}

/**
 * The last thing a route can honestly say: the longest run of WHOLE WORDS,
 * taken from the candidates in the order they are listed, that fits inside the
 * budget with NO cut made at all.
 *
 * A word longer than the whole budget cannot be rendered by any rule this file
 * has - cutting it is mid-word, keeping it is over budget - so the run simply
 * starts at the next word instead. This is the one place a description does not
 * begin where its source begins, and it is reached only when every candidate
 * sentence above has already been refused outright; the alternative on that
 * path is not a better sentence, it is silence.
 *
 * NOTHING IS APPENDED. The ellipsis promises a reader that the sentence they
 * are shown continues at exactly the point it stopped, and a run that stepped
 * over an unrenderable token cannot make that promise honestly. Leaving the
 * marker off also keeps this terminal out of the truncation contract it would
 * otherwise misreport itself into.
 *
 * @param array<int,string> $texts
 */
function groves_seo_words_within_budget( array $texts, int $max ): string {
	if ( $max < 1 ) {
		return '';
	}

	foreach ( $texts as $text ) {
		$collapsed = trim( (string) preg_replace( '/\s+/u', ' ', (string) $text ) );

		if ( '' === $collapsed ) {
			continue;
		}

		$words = preg_split( '/\s+/u', $collapsed );

		if ( ! is_array( $words ) ) {
			continue;
		}

		$run = '';

		foreach ( $words as $word ) {
			if ( '' === $word ) {
				continue;
			}

			$grown = '' === $run ? $word : $run . ' ' . $word;

			if ( mb_strlen( $grown ) <= $max ) {
				$run = $grown;
				continue;
			}

			if ( '' !== $run ) {
				// The run is already as long as the budget allows.
				break;
			}

			// This word alone does not fit, and there is nothing in front of it
			// to keep, so the run starts after it.
		}

		if ( '' !== $run ) {
			return $run;
		}
	}

	return '';
}

/**
 * The served meta description: the route's own words where it has them, a
 * derived sentence where it has none, cut to the declared budget either way.
 *
 * The cut is applied to each candidate FIRST and the next candidate is taken on
 * the cut RESULT, not on the raw source. That ordering is what makes the
 * boundary rule above absolute: a text that cannot be cut on a word boundary
 * inside the budget comes back empty, and this route then says the next thing
 * it has instead of saying a chopped one. The alternative - cutting after
 * choosing - would leave the choice made on a string that turns out to have no
 * legal cut, and the only way out of that is a mid-word description.
 *
 * THE LADDER HAS A NON-EMPTY TERMINAL, which is the whole point of it being a
 * ladder rather than a pair. Every rung can be refused by the cut, including
 * the derived sentence, so below the last rung stands a rung the cut is never
 * asked about at all: whole derived words that already fit. What remains after
 * it is a single stated case - an installation in which EVERY word of the
 * route's own text, of its subject, of the business name and of the service
 * area is on its own longer than GROVES_SEO_DESCRIPTION_MAX_CHARS characters,
 * which is to say an installation holding no word at all. A route with no word
 * to its name has no description to serve, and saying nothing there is the
 * honest answer rather than a fabricated one.
 */
function groves_seo_description( string $subject, string $area, string $business ): string {
	$candidates = groves_seo_description_candidates( $subject, $area, $business );

	foreach ( $candidates as $candidate ) {
		$text = groves_seo_truncate(
			$candidate,
			GROVES_SEO_DESCRIPTION_MAX_CHARS,
			GROVES_SEO_DESCRIPTION_ELLIPSIS
		);

		if ( '' !== $text ) {
			return $text;
		}
	}

	return groves_seo_words_within_budget( $candidates, GROVES_SEO_DESCRIPTION_MAX_CHARS );
}

/**
 * The frame a link preview shows: the record's own photograph where it has
 * one, the stated default where it does not. A withheld frame reaches neither,
 * because a withheld record is never a route and the default names a published
 * frame.
 */
function groves_seo_image_url(): string {
	if ( is_singular() ) {
		$thumbnail = (int) get_post_thumbnail_id( get_queried_object_id() );

		if ( $thumbnail > 0 ) {
			$image = wp_get_attachment_image_url( $thumbnail, 'large' );

			if ( is_string( $image ) && '' !== $image ) {
				return $image;
			}
		}
	}

	return (string) get_theme_file_uri( 'assets/images/' . groves_seo_fallback_image_file() );
}

// ---------------------------------------------------------------------------
// EMISSION. Every value crosses into markup through an escaping call at the
// sink it is written to, and the two url sinks - the canonical and og:url -
// cross through the SAME one, so the two can never disagree by a byte.
// ---------------------------------------------------------------------------

function groves_seo_meta_tag( string $attribute, string $key, string $value ): void {
	if ( '' === trim( $value ) ) {
		return;
	}

	echo '<meta ';
	echo esc_attr( $attribute );
	echo '="';
	echo esc_attr( $key );
	echo '" content="';
	echo esc_attr( $value );
	echo '" />';
	echo "\n";
}

function groves_seo_meta_url_tag( string $attribute, string $key, string $url ): void {
	if ( '' === trim( $url ) ) {
		return;
	}

	echo '<meta ';
	echo esc_attr( $attribute );
	echo '="';
	echo esc_attr( $key );
	echo '" content="';
	echo esc_url( $url );
	echo '" />';
	echo "\n";
}

function groves_seo_canonical_tag( string $url ): void {
	if ( '' === trim( $url ) ) {
		return;
	}

	echo '<link rel="canonical" href="';
	echo esc_url( $url );
	echo '" />';
	echo "\n";
}

/**
 * The whole spine, written into the document head.
 *
 * A search page and a 404 are deliberately left alone: neither is a page this
 * site wants known by a url of its own, and a canonical on either would name a
 * route that does not exist.
 *
 * Every other route gets the rest of the spine - its title, its description,
 * its Open Graph properties - whether or not groves_seo_canonical_url() could
 * name it, and the two url sinks simply write nothing when it could not. A
 * route that says what it is about without claiming an address is describing
 * itself honestly; a route handed the homepage's address to fill the gap is
 * describing a different document.
 */
function groves_seo_render_head(): void {
	if ( is_404() || is_search() ) {
		return;
	}

	$sources     = groves_seo_sources();
	$area        = groves_seo_service_area( $sources['counties'] );
	$subject     = groves_seo_subject( $sources );
	$business    = (string) $sources['business'];
	$title       = groves_seo_compose_title( $subject, $area, $business );
	$canonical   = groves_seo_canonical_url( $sources );
	$description = groves_seo_description( $subject, $area, $business );

	groves_seo_canonical_tag( $canonical );
	groves_seo_meta_tag( 'name', 'description', $description );
	groves_seo_meta_tag( 'property', 'og:type', is_singular() ? 'article' : 'website' );
	groves_seo_meta_tag( 'property', 'og:site_name', $business );
	groves_seo_meta_tag( 'property', 'og:title', $title );
	groves_seo_meta_tag( 'property', 'og:description', $description );
	groves_seo_meta_url_tag( 'property', 'og:url', $canonical );
	groves_seo_meta_url_tag( 'property', 'og:image', groves_seo_image_url() );
	groves_seo_meta_tag( 'name', 'twitter:card', 'summary_large_image' );
}
add_action( 'wp_head', 'groves_seo_render_head', 2 );

/**
 * Asks the running theme for the one <title> element this spine then fills.
 *
 * WITHOUT THIS THE TITLE IS COMPOSED AND NEVER SERVED. Core prints the
 * document title from exactly one place, _wp_render_title_tag(), which core
 * hooks to wp_head for every request and which returns on its first line
 * unless current_theme_supports( 'title-tag' ) is true. This theme declares
 * block styles, editor styles, responsive embeds and wide alignment, and no
 * template or part in it carries a hand written title element either, so the
 * filter below was producing a correct string on every route that reached no
 * document at all: the head carried a canonical, a description and the whole
 * Open Graph set, and had no name.
 *
 * THE DECLARATION BELONGS HERE, NOT IN THE THEME. The document title is the
 * first deliverable of the SEO spine, and THEME LAW 2 puts the spine in the
 * plugin: a site that changes its look must not lose the name every search
 * result shows it under. add_theme_support() is an ordinary plugin-side call
 * against whatever theme is running, so nothing in the theme is edited and the
 * next theme inherits the title the same day it is activated.
 *
 * It runs on after_setup_theme at priority 20 - after the theme's own setup at
 * the default 10 - so this only ever ADDS to what the theme asked for, and it
 * is far ahead of wp_head, where core reads the support back.
 */
function groves_seo_support_title_tag(): void {
	add_theme_support( 'title-tag' );
}
add_action( 'after_setup_theme', 'groves_seo_support_title_tag', 20 );

/**
 * The document title, derived rather than assembled by core out of the post
 * title and the site name.
 *
 * It is filtered rather than printed: core writes exactly one <title> into the
 * head once the support above is declared, and a plugin that printed a second
 * one would leave the document's name depending on which one the reader's
 * parser picked. wp_get_document_title() returns whatever this filter hands
 * back without escaping it, which is why the escaping is done here.
 *
 * @param string $title
 */
function groves_seo_document_title( $title ) {
	if ( is_admin() || is_404() || is_search() ) {
		return $title;
	}

	$sources = groves_seo_sources();

	return esc_html(
		groves_seo_compose_title(
			groves_seo_subject( $sources ),
			groves_seo_service_area( $sources['counties'] ),
			(string) $sources['business']
		)
	);
}
add_filter( 'pre_get_document_title', 'groves_seo_document_title' );

/**
 * The robots directive, added to the one core already serves rather than
 * printed beside it: two robots metas on one page is two answers to the one
 * question a crawler asks first.
 *
 * @param array<string,mixed> $robots
 * @return array<string,mixed>
 */
function groves_seo_robots( $robots ) {
	if ( ! is_array( $robots ) ) {
		$robots = array();
	}

	if ( GROVES_SEO_INDEXABLE ) {
		return $robots;
	}

	$robots['noindex']  = true;
	$robots['nofollow'] = true;

	return $robots;
}
add_filter( 'wp_robots', 'groves_seo_robots' );

// WordPress core hooks its OWN rel_canonical to wp_head, and it covers the
// singular routes only: a page, a post and a project each carry a canonical
// from it today while the front page and the archives carry none. Filling
// that gap without standing core's emitter down would serve TWO canonical
// tags on every singular route, and a search engine resolves two conflicting
// canonicals by ignoring both, which is strictly worse than the one that is
// missing. So core's is removed exactly once, here, and every route is then
// served exactly one canonical by groves_seo_render_head() above.
remove_action( 'wp_head', 'rel_canonical' );
