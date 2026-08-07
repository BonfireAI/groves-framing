<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * THE CRAWLER SURFACE: the answer-engine document this site publishes about
 * itself, the crawler policy that decides who may fetch it, and the two rulings
 * that decide which sections of this site a machine is handed at all.
 *
 * IT LIVES IN THE PLUGIN, NOT THE THEME, for the same reason seo.php and
 * schema.php do. THEME LAW 2: what this site says about itself to a machine is
 * not presentation, and a theme swap must not take it away.
 *
 * NOTHING HERE IS TYPED. No domain, no business name, no telephone number, no
 * licence, no county, no trade name and no count of anything. Every value the
 * document carries DERIVES from home_url(), the options table, the project post
 * type or the trade taxonomy, so the same file serves the next contractor
 * without an edit and is correct at whatever address this site finally answers
 * from. The only literals below are machinery: the path the document answers
 * at, the two structural identifiers the derivation law names in its own text,
 * and the user-agent tokens the answer engines publish about themselves.
 *
 * ONE FUNCTION READS THE OUTSIDE WORLD. groves_crawl_sources() is the only
 * place in this file that touches the installation. Everything downstream takes
 * what it needs as a parameter, which is what makes the derivation exercisable
 * against an invented option set in memory rather than only against whatever
 * this one database happens to hold.
 *
 * ---------------------------------------------------------------------------
 * NEITHER CRAWLER DOCUMENT IS A FILE ON DISK
 * ---------------------------------------------------------------------------
 *
 * The policy is FILTERED onto the virtual robots.txt WordPress already serves,
 * through core's own robots_txt filter, and the answer-engine document is
 * rendered by this plugin on the request that asks for it. Neither is written
 * into the docroot: the provisioner owns that directory and rewrites .htaccess
 * on every boot, and two things authoring one path is a fight decided by boot
 * order. A static robots.txt is worse still - it shadows the virtual one
 * entirely, silently discarding every rule core contributes and every rule this
 * file adds, and the failure is invisible because the file answers 200 and
 * reads plausibly.
 *
 * ---------------------------------------------------------------------------
 * THE TWO POLICIES ARE DELIBERATE AND THEY HOLD TOGETHER
 * ---------------------------------------------------------------------------
 *
 * This site ships noindex on every route - seo.php holds that switch - while
 * the policy below ADMITS the named answer engines. That is not a
 * contradiction. robots.txt governs FETCHING; the robots meta governs INDEXING.
 * An engine refused at the door never reads the page and therefore never reads
 * the noindex either, and the whole surface becomes unobservable until the day
 * it goes live, which is exactly how an AEO surface ships having never once
 * been read by the thing it was built for. Admitting them while every page asks
 * them not to index is the only arrangement in which this is BUILT, SERVING and
 * INSPECTABLE before launch, and launch stays the one line in seo.php.
 */

// ---------------------------------------------------------------------------
// THE DECLARED NAMES. Each declared exactly once, so this file and the rods
// that measure it read one marker rather than several copies of it.
// ---------------------------------------------------------------------------

/**
 * The path the answer-engine document answers at, relative to the site root.
 * It is the name the convention is defined under, and it is a path rather than
 * a url: the host it hangs off is home_url()'s to decide, never this file's.
 */
const GROVES_CRAWL_DOCUMENT_PATH = 'llms.txt';

/**
 * The taxonomy whose terms ARE this business's trade sheets, and the post type
 * whose records are its work. Both are structural identifiers - the derivation
 * law names them as sources in its own text - so writing them here names the
 * machinery rather than typing the client's data.
 */
const GROVES_CRAWL_TRADE_TAXONOMY = 'trade';
const GROVES_CRAWL_RECORD_POST_TYPE = 'project';

/**
 * The sitemap provider this site does not publish.
 *
 * Every url that section carries is an author archive, which is a route about a
 * person rather than about the work, and on this installation the only author
 * is the operator account: the section hands an operator handle to every
 * crawler that reads the index.
 */
const GROVES_CRAWL_UNPUBLISHED_SITEMAP = 'users';

/**
 * The answer engines this site rules IN, by the user-agent tokens their
 * operators publish.
 *
 * SILENCE IS NOT ADMISSION. A crawler falling through to the wildcard group
 * learns only what this site says to everybody, and several of these agents are
 * configured by their operators to treat an unnamed site conservatively. Each
 * one below is named in a group of its own carrying an explicit allow of the
 * site root, so the ruling is legible to a reader and to the crawler alike.
 *
 * None of these is a domain, a client string, a trade name or a count, so none
 * is a literal the derivation law forbids. TO CHANGE THE POLICY: change this
 * list and the list the live rod types for itself in the same commit, which is
 * what makes an admission or an eviction a deliberate act rather than a side
 * effect of somebody editing one side of it.
 *
 * @return array<int,string>
 */
function groves_crawl_admitted_agents(): array {
	return array(
		'GPTBot',
		'OAI-SearchBot',
		'ChatGPT-User',
		'ClaudeBot',
		'Claude-User',
		'Claude-SearchBot',
		'PerplexityBot',
		'Perplexity-User',
		'Google-Extended',
		'Applebot-Extended',
		'meta-externalagent',
		'Amazonbot',
		'DuckAssistBot',
		'CCBot',
	);
}

// ---------------------------------------------------------------------------
// THE ONE READER OF THE OUTSIDE WORLD.
// ---------------------------------------------------------------------------

/**
 * Collects every value the answer-engine document derives from the
 * installation.
 *
 * This is the only function in this file permitted to call get_option(),
 * get_bloginfo(), home_url(), a term query, a post query or the sitemap index
 * this site already serves. A derivation that reached for the options table
 * from inside itself could only ever be observed against the one option set
 * this box happens to hold, so nobody could prove it moves when the option
 * moves, which is the entire claim this plugin makes about being liftable.
 *
 * THE TRADE QUERY DOES NOT HIDE AN EMPTY TERM. A trade this business sells and
 * has not yet photographed is still a trade it sells, and the sheet for it
 * already answers on this site; leaving it out would publish a shorter list of
 * services than the business offers, and the missing ones are exactly the two
 * the client still owes photographs for.
 *
 * THE RECORD QUERY NAMES THE PUBLISHED STATUS OUT LOUD. Core would default a
 * post query to it, and that default is exactly the kind of silent correctness
 * a consent carve-out must not rest on: frames are held at draft on this record
 * because the people in them have not approved their likeness, and a url in a
 * document written for a crawler is an invitation to fetch that no post status
 * on the WordPress side can withdraw. Written down, the day somebody widens the
 * query is a day somebody has to type the widening.
 *
 * @return array<string,mixed>
 */
function groves_crawl_sources(): array {
	$counties = get_option( 'groves_details_counties', array() );

	if ( ! is_array( $counties ) ) {
		$counties = array();
	}

	$trades = array();
	$terms  = get_terms(
		array(
			'taxonomy'   => GROVES_CRAWL_TRADE_TAXONOMY,
			'hide_empty' => false,
		)
	);

	if ( is_array( $terms ) ) {
		foreach ( $terms as $term ) {
			if ( ! $term instanceof WP_Term ) {
				continue;
			}

			// get_term_link() answers with a WP_Error when the taxonomy or its
			// rewrite state is malformed. It is refused BY NAME here rather than
			// left to the is_string() test alone: a reader has to be able to see
			// that the error case was considered, and a later hand widening this
			// to a string cast would otherwise turn an object into a fatal in a
			// document nothing on this site links to. The trade keeps its NAME
			// and loses only its address; the builder writes it either way, so a
			// term link this installation cannot resolve costs an address and
			// never costs the service.
			$sheet = get_term_link( $term );

			$trades[] = array(
				'name' => (string) $term->name,
				'url'  => ( ! is_wp_error( $sheet ) && is_string( $sheet ) ) ? $sheet : '',
			);
		}
	}

	$records = array();
	$jobs    = get_posts(
		array(
			'post_type'      => GROVES_CRAWL_RECORD_POST_TYPE,
			'post_status'    => 'publish',
			'posts_per_page' => -1,
			'orderby'        => 'date',
			'order'          => 'DESC',
		)
	);

	foreach ( $jobs as $job ) {
		$permalink = get_permalink( $job );

		$records[] = array(
			'title' => wp_specialchars_decode( (string) get_the_title( $job ), ENT_QUOTES ),
			'url'   => is_string( $permalink ) ? $permalink : '',
		);
	}

	// The index url is asked of the sitemap server core already runs rather
	// than composed here, so the address this document hands over and the
	// address the crawler policy names cannot drift apart, and neither one
	// carries a path this file typed.
	$sitemap = '';
	$server  = wp_sitemaps_get_server();

	if ( $server instanceof WP_Sitemaps && $server->index instanceof WP_Sitemaps_Index ) {
		$sitemap = (string) $server->index->get_index_url();
	}

	return array(
		// get_bloginfo() hands back the display form, entity encoded by core's
		// own filters. It is decoded here so the document carries the sentence
		// the masthead carries rather than its markup spelling.
		'business' => wp_specialchars_decode( (string) get_bloginfo( 'name' ), ENT_QUOTES ),
		'home'     => (string) home_url( '/' ),
		'sitemap'  => $sitemap,
		'licence'  => (string) get_option( 'groves_details_licence', '' ),
		'phones'   => array(
			(string) get_option( 'groves_details_phone_primary', '' ),
			(string) get_option( 'groves_details_phone_secondary', '' ),
		),
		'counties' => array_values( array_map( 'strval', $counties ) ),
		'trades'   => $trades,
		'records'  => $records,
	);
}

// ---------------------------------------------------------------------------
// THE PURE DERIVATIONS. Each one takes what it needs as a parameter and reads
// nothing else.
// ---------------------------------------------------------------------------

/**
 * One list out of the sources, or an empty one.
 *
 * Every read of the sources array below goes through here, so a caller handing
 * the builder a partial set gets a shorter document rather than a warning
 * printed into the middle of it, where no machine reading it would know a
 * warning from a fact.
 *
 * @param array<string,mixed> $sources
 * @return array<int|string,mixed>
 */
function groves_crawl_source_list( array $sources, string $key ): array {
	if ( ! isset( $sources[ $key ] ) || ! is_array( $sources[ $key ] ) ) {
		return array();
	}

	return $sources[ $key ];
}

/**
 * One value out of the sources, trimmed, or the empty string.
 *
 * @param array<string,mixed> $sources
 */
function groves_crawl_source_value( array $sources, string $key ): string {
	return isset( $sources[ $key ] ) ? trim( (string) $sources[ $key ] ) : '';
}

/**
 * A labelled line, or NOTHING when the value behind the label is empty.
 *
 * A label with nothing after it is a line that says this business has a
 * telephone number and declines to give it. Absent is honest where blank is
 * not, and it is the same rule schema.php applies to a field whose backing
 * option holds nothing.
 */
function groves_crawl_line( string $label, string $value ): string {
	$value = trim( $value );

	if ( '' === $value ) {
		return '';
	}

	return '' === trim( $label ) ? '- ' . $value : '- ' . trim( $label ) . ': ' . $value;
}

/**
 * A line naming a page of this site by the words on it.
 *
 * The link form is the one the convention is written in, and it is the reason
 * this document is worth serving at all: an engine that reads a name without an
 * address has to guess the address, and a guessed address is the one kind of
 * error in this trade that is a legal problem rather than a marketing one.
 */
function groves_crawl_link_line( string $name, string $url ): string {
	$name = trim( $name );
	$url  = trim( $url );

	if ( '' === $name || '' === $url ) {
		return '';
	}

	return '- [' . $name . '](' . $url . ')';
}

/**
 * A section: its heading followed by its lines, or NOTHING at all when it has
 * no lines of its own.
 *
 * A heading standing over an empty section is scaffolding pretending to be a
 * record. Everything this document says has to come from somewhere, so a
 * section with nothing behind it says nothing and is not written.
 *
 * @param array<int,string> $lines
 * @return array<int,string>
 */
function groves_crawl_section( string $heading, array $lines ): array {
	$written = array();

	foreach ( $lines as $line ) {
		if ( '' !== trim( (string) $line ) ) {
			$written[] = (string) $line;
		}
	}

	if ( 0 === count( $written ) ) {
		return array();
	}

	return array_merge( array( '', '## ' . $heading, '' ), $written );
}

/**
 * THE ANSWER-ENGINE DOCUMENT, built from the sources handed in.
 *
 * IT IS BUILT, NOT WRITTEN. Every line carrying data carries a value this
 * installation holds: the name the site is installed under, the telephone
 * numbers and the licence the options table carries, the counties the client
 * typed into the settings screen, the trade taxonomy and its sheet urls, the
 * published records and the urls home_url() answers at. The only text this
 * factory contributes is the labels and the headings, which carry no data of
 * their own and say so by standing where a heading stands.
 *
 * A SENTENCE ABOUT THIS CLIENT WOULD BE A TYPED FACT. Under the POC posture a
 * value may be provisional, but it belongs in an OPTION the client can change
 * without a deploy, never in the code that describes them. So there is no prose
 * here at all: an engine reading this is reading the record, not a paragraph
 * somebody wrote about the record a year ago.
 *
 * @param array<string,mixed> $sources
 */
function groves_crawl_document( array $sources ): string {
	$home = groves_crawl_source_value( $sources, 'home' );

	if ( '' === $home ) {
		// With no home url there is no address to hand over and no origin to
		// build one on, and a document naming a site this is not is worse than
		// no document.
		return '';
	}

	$business = groves_crawl_source_value( $sources, 'business' );
	$lines    = array();

	if ( '' !== $business ) {
		$lines[] = '# ' . $business;
	}

	$reach = array();

	foreach ( groves_crawl_source_list( $sources, 'phones' ) as $phone ) {
		$line = groves_crawl_line( 'Telephone', (string) $phone );

		if ( '' !== $line && ! in_array( $line, $reach, true ) ) {
			$reach[] = $line;
		}
	}

	$reach[] = groves_crawl_line( 'Contractor licence', groves_crawl_source_value( $sources, 'licence' ) );

	$lines = array_merge( $lines, groves_crawl_section( 'Contact', $reach ) );

	$area = array();

	foreach ( groves_crawl_source_list( $sources, 'counties' ) as $county ) {
		$line = groves_crawl_line( '', (string) $county );

		if ( '' !== $line && ! in_array( $line, $area, true ) ) {
			$area[] = $line;
		}
	}

	$lines = array_merge( $lines, groves_crawl_section( 'Service area', $area ) );

	$sheets = array();

	foreach ( groves_crawl_source_list( $sources, 'trades' ) as $trade ) {
		$trade_name  = isset( $trade['name'] ) ? (string) $trade['name'] : '';
		$trade_sheet = isset( $trade['url'] ) ? (string) $trade['url'] : '';
		$trade_line  = groves_crawl_link_line( $trade_name, $trade_sheet );

		// A TRADE WITH NO RESOLVABLE ADDRESS IS STILL A TRADE THIS BUSINESS
		// SELLS. The link form needs a name AND a url, so a sheet url that came
		// back as a WP_Error upstream would leave this line empty and the trade
		// would vanish from the document with nothing on any surface reporting
		// that it had gone - the same silent-shortening this file already
		// refuses to commit where it declines to hide an empty term. The name
		// is written on its own instead: the address is missing, which is
		// honest, and the service the business sells is still advertised.
		$sheets[] = '' === $trade_line ? groves_crawl_line( '', $trade_name ) : $trade_line;
	}

	$lines = array_merge( $lines, groves_crawl_section( 'Trades', $sheets ) );

	$work = array();

	// A RECORD IS NOT GIVEN THE SAME FALLBACK, AND THE DIFFERENCE IS THE CLAIM
	// EACH ONE MAKES. A trade names a service this business sells, and that is a
	// complete statement with or without an address behind it. A record names
	// work performed at a named place, and its whole evidence is the page
	// carrying the photograph; handed to an engine with no address it becomes an
	// unverifiable claim about a job, which in a licensed trade is the one class
	// of sentence that must not be published unbacked. A record this
	// installation cannot address is therefore left out rather than asserted.
	foreach ( groves_crawl_source_list( $sources, 'records' ) as $record ) {
		$work[] = groves_crawl_link_line(
			isset( $record['title'] ) ? (string) $record['title'] : '',
			isset( $record['url'] ) ? (string) $record['url'] : ''
		);
	}

	$lines = array_merge( $lines, groves_crawl_section( 'Jobs on the record', $work ) );

	$lines = array_merge(
		$lines,
		groves_crawl_section(
			'This site',
			array(
				groves_crawl_line( 'Home', $home ),
				groves_crawl_line( 'Sitemap', groves_crawl_source_value( $sources, 'sitemap' ) ),
			)
		)
	);

	if ( 0 === count( $lines ) ) {
		// An installation holding no name, no trade, no county, no number and
		// no record has nothing to say about itself, and a document carrying
		// one blank line would be a 200 claiming otherwise.
		return '';
	}

	return implode( "\n", $lines ) . "\n";
}

/**
 * THE CRAWLER POLICY: what WordPress already serves, with one group per
 * admitted agent ADDED to it.
 *
 * IT IS ADDED, NEVER SUBSTITUTED FOR. The wildcard group, its wp-admin rules
 * and the sitemap reference are on the wire today and they arrive from core; a
 * policy rebuilt from scratch that admitted every answer engine and had quietly
 * dropped them would read perfectly well to anybody looking only for the new
 * lines. That is the same defect shape as removing a section from an index
 * instead of removing the thing.
 *
 * EACH AGENT GETS A GROUP OF ITS OWN. A directive belongs to the group of
 * user-agents declared immediately above it, so an allow written under another
 * agent's name governs that agent and not this one; and a group of its own is
 * what lets a later ruling say something different about one engine without
 * touching the other thirteen.
 *
 * @param array<int,string> $agents
 */
function groves_crawl_policy( string $served, array $agents ): string {
	$policy = $served;
	$named  = array();

	foreach ( $agents as $agent ) {
		$agent = trim( (string) $agent );

		if ( '' === $agent || in_array( $agent, $named, true ) ) {
			// A second group naming an agent already named leaves a crawler
			// reading two rulings for itself and following one of them, and
			// nobody can say which.
			continue;
		}

		$named[]  = $agent;
		$policy  .= "\n" . 'User-agent: ' . $agent . "\n" . 'Allow: /' . "\n";
	}

	return $policy;
}

// ---------------------------------------------------------------------------
// THE RULINGS ON WHAT A MACHINE IS HANDED.
// ---------------------------------------------------------------------------

/**
 * The author archives are not published, so the sitemap section that indexes
 * them is never generated.
 *
 * REMOVING A THING FROM AN INDEX IS NOT REMOVING THE THING, and this is the
 * half that is easy to get wrong: a section filtered out of the index while its
 * own url still answers is exactly as reachable as it was before, and now
 * nothing on the site reports that it is there. groves_crawl_refuse_unpublished_sitemap()
 * below is the other half, and neither is worth anything alone.
 *
 * @param mixed  $provider
 * @param string $name
 * @return mixed
 */
function groves_crawl_drop_author_sitemap( $provider, $name ) {
	return GROVES_CRAWL_UNPUBLISHED_SITEMAP === $name ? false : $provider;
}
add_filter( 'wp_sitemaps_add_provider', 'groves_crawl_drop_author_sitemap', 10, 2 );

/**
 * A sitemap section this site does not publish does not answer either.
 *
 * Core's own renderer exits the request once it has served an index, a
 * stylesheet or a section, and it sets its own 404 for a section that resolves
 * to no urls. So reaching this hook with a sitemap asked for means no provider
 * answered to that name at all, and the honest reply is that the file is not
 * there - not the blog home, which is what the request would otherwise fall
 * through to, dressed as a 200.
 */
function groves_crawl_refuse_unpublished_sitemap(): void {
	global $wp_query;

	if ( '' === (string) get_query_var( 'sitemap' ) ) {
		return;
	}

	if ( ! $wp_query instanceof WP_Query || $wp_query->is_404() ) {
		return;
	}

	$wp_query->set_404();
	status_header( 404 );
	nocache_headers();
}
// Priority 11: core renders the sitemaps on this hook at the default 10, and
// this only speaks for the requests core declined to answer.
add_action( 'template_redirect', 'groves_crawl_refuse_unpublished_sitemap', 11 );

/**
 * Every trade this business sells is advertised, including the ones no job has
 * been filed under yet.
 *
 * Core hides an empty term from the sitemap, which is the right default for a
 * tag nobody used and the wrong one for a declared service: the sheet answers,
 * the menu links it, the services graph names it, and the sitemap would be the
 * one surface implying the business does not do it. The vocabulary is the
 * plugin's single declaration of what this contractor sells, and this keeps the
 * advertised set equal to it in both directions.
 *
 * @param array<string,mixed> $args
 * @param string              $taxonomy
 * @return array<string,mixed>
 */
function groves_crawl_advertise_every_trade( $args, $taxonomy ) {
	if ( ! is_array( $args ) ) {
		return $args;
	}

	if ( GROVES_CRAWL_TRADE_TAXONOMY === $taxonomy ) {
		$args['hide_empty'] = false;
	}

	return $args;
}
add_filter( 'wp_sitemaps_taxonomies_query_args', 'groves_crawl_advertise_every_trade', 10, 2 );

// ---------------------------------------------------------------------------
// EMISSION.
// ---------------------------------------------------------------------------

/**
 * Adds the admitted agents to the virtual robots.txt core serves.
 *
 * @param string $output
 * @return string
 */
function groves_crawl_filter_robots( $output ) {
	return groves_crawl_policy( (string) $output, groves_crawl_admitted_agents() );
}
add_filter( 'robots_txt', 'groves_crawl_filter_robots' );

/**
 * Serves the answer-engine document on the request that asks for it.
 *
 * WHY THE REQUEST PATH AND NOT A REWRITE RULE. A rule added on init is not in
 * the rules cache until somebody flushes, the plugin's own activation flush
 * fires in a request where init has already run, and the cache is otherwise
 * written by whoever last saved permalinks. A document that depends on that is
 * one stale cache away from a silent 404, and a 404 here is invisible: nothing
 * on this site links to this path, so the first reader to notice would be an
 * answer engine that quietly went back to reconstructing the business from
 * whatever it scraped. Reading the request WordPress already parsed costs one
 * string comparison and cannot go stale.
 *
 * THE STATUS AND THE MEDIA TYPE ARE BOTH RESTATED. This path matches no rewrite
 * rule, so core has already sent a 404 and an html content type by the time
 * this hook runs; a handler that set only the body would serve the right words
 * under the wrong two headers, and an engine reading a 404 reads nothing.
 */
function groves_crawl_serve_document(): void {
	global $wp;

	if ( ! $wp instanceof WP || GROVES_CRAWL_DOCUMENT_PATH !== trim( (string) $wp->request, '/' ) ) {
		return;
	}

	$document = groves_crawl_document( groves_crawl_sources() );

	if ( '' === $document ) {
		// An installation with no home url has nothing to say about itself, and
		// a 404 says that where an empty 200 would claim the document exists
		// and that this business has no name, no trades and no telephone.
		return;
	}

	status_header( 200 );
	header( 'Content-Type: text/plain; charset=utf-8' );

	// THE SINK ESCAPE IS UNIFORM ACROSS THIS PLUGIN AND CARRIES NO CARVE-OUT,
	// AND ON THIS ONE RESPONSE THAT UNIFORMITY IS A KNOWN, GUARDED COST.
	//
	// esc_html() is an HTML-context escape and this response is text/plain, a
	// medium with no metacharacters to escape at all. So the five characters it
	// encodes - ampersand, both angle brackets and both quote marks - would
	// reach an answer engine spelled as entities inside a document that is not
	// markup. Today no value on this installation carries one; a business name,
	// a county or a job title that did (an apostrophe is the likely one) would
	// be served wrong.
	//
	// IT IS NOT LEFT UNGUARDED AND IT IS NOT SILENT. The committed traceability
	// contract over this document compares it against the un-encoded option
	// values themselves, so an encoded name does not read as a cosmetic
	// difference: it reads as a derived source appearing nowhere in the
	// document, and that contract FAILS LOUDLY the first time this bites.
	//
	// IT IS NOT FIXABLE IN THIS FILE. The plugin-wide escape-at-the-sink rod
	// requires every echo in plugins/groves-details to stand behind one of a
	// fixed set of calls, and every member of that set is an HTML-context
	// escaper; there is no plain-text member to reach for, and emitting through
	// print or printf instead would be dodging the scanner rather than
	// satisfying the rule. Correcting the wire bytes therefore means teaching
	// that rod what a plain-text sink is - a change to the rule, made
	// deliberately and in its own commit, not a carve-out taken quietly here.
	echo esc_html( $document );
	exit;
}
add_action( 'template_redirect', 'groves_crawl_serve_document' );
