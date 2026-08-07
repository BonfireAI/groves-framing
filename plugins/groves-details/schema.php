<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * The JSON-LD graph: what this business, its licence, its services and its
 * photographs are, written in the one form an answer engine reads without a
 * human ever visiting a page.
 *
 * IT LIVES IN THE PLUGIN, NOT THE THEME, for the same reason the rest of the
 * spine in seo.php does. THEME LAW 2: what this site says about itself to a
 * machine is not presentation, and a theme swap must not take it away.
 *
 * NOTHING HERE IS TYPED. No domain, no business name, no telephone number, no
 * county, no trade name and no count of anything. Every value below DERIVES
 * from home_url(), the options table, the project post type or the trade
 * taxonomy, so the same file serves the next contractor without an edit and is
 * correct at whatever address this site is finally served from.
 *
 * ONE FUNCTION READS THE OUTSIDE WORLD. groves_schema_sources() is the only
 * place in this file that touches the installation. Everything downstream
 * takes what it needs as a parameter, which is what makes the derivation
 * exercisable against invented option sets in memory rather than only against
 * whatever this one database happens to hold.
 *
 * ---------------------------------------------------------------------------
 * THE HONESTY LAW, WHICH IS THE REASON THIS FILE IS SHORT
 * ---------------------------------------------------------------------------
 *
 * A fabrication in prose is a sentence a reader might catch. A fabrication
 * here is a claim engineered to be believed by machines and repeated, without
 * attribution and without a reader ever seeing it, by every answer engine that
 * ingests it. So this graph carries NO rating and NO aggregate of one, because
 * we hold zero sourced reviews; NO date this business was founded, because it
 * is unknown and the trade experience claim must never fuse with the recent
 * licence into one machine readable number; NO street line and NO postal code,
 * because we do not have an address and a placeholder one is a fabricated one;
 * NO price band and NO opening hours, because they are not held and absent is
 * honest where guessed is not; and NO named human being of any kind, because
 * the crew have not consented to be published and THEME LAW SIX is not
 * relaxed by the POC posture.
 *
 * What it does carry is the one fact on this record a machine can verify by
 * itself: the contractor licence number, on the public state registry, as the
 * credential it is rather than as a sentence buried in a footer. That is the
 * whole play in this rung, and it is durable precisely because it is true.
 *
 * ---------------------------------------------------------------------------
 * THE PLACEHOLDER RULE
 * ---------------------------------------------------------------------------
 *
 * Anta ruled that the data of this build may be PROVISIONAL. A provisional
 * value belongs in an OPTION the client can change, never typed into code, so
 * the values we do not hold are declared once in
 * groves_schema_optional_fields() as a field bound to the option that backs
 * it, and the rule over them is exact: a field ships IF AND ONLY IF its
 * backing option is non-empty. Emptied, or holding nothing but whitespace, the
 * field is ABSENT rather than emitted blank. An empty locality in JSON-LD is
 * worse than no address at all: it is a machine readable statement that this
 * business is located nowhere.
 */

// ---------------------------------------------------------------------------
// THE ONE READER OF THE OUTSIDE WORLD.
// ---------------------------------------------------------------------------

/**
 * Collects every value the graph derives from the installation.
 *
 * This is the only function in this file permitted to call get_option(),
 * get_bloginfo(), home_url(), a term query, a post query or the attachment
 * reads that go with one. A derivation that reached for the options table from
 * inside itself could only ever be observed against the one option set this
 * box happens to hold, so nobody could prove it moves when the option moves.
 *
 * THE FRAME QUERY NAMES THE PUBLISHED STATUS OUT LOUD. Core would default a
 * post query to it, and that default is exactly the kind of silent correctness
 * a consent carve-out must not rest on: frames are held back on this record
 * because the people in them have not approved their likeness, and a schema
 * ImageObject reaches an answer engine without anybody opening the page at
 * all. Written down, the day somebody widens the query is a day somebody has
 * to type the widening.
 *
 * @return array<string,mixed>
 */
function groves_schema_sources(): array {
	$counties = get_option( 'groves_details_counties', array() );

	if ( ! is_array( $counties ) ) {
		$counties = array();
	}

	// The optional values are read BY THE TABLE, not by name: the table is the
	// one declaration of which option backs which field, and a reader here
	// that named an option of its own would be a second copy of it.
	$optional = array();

	foreach ( groves_schema_optional_fields() as $option ) {
		$optional[ $option ] = (string) get_option( $option, '' );
	}

	$trades = array();
	$terms  = get_terms(
		array(
			'taxonomy'   => 'trade',
			'hide_empty' => false,
		)
	);

	if ( is_array( $terms ) ) {
		foreach ( $terms as $term ) {
			if ( ! $term instanceof WP_Term ) {
				continue;
			}

			$archive = get_term_link( $term );

			$trades[] = array(
				'name' => (string) $term->name,
				'url'  => is_string( $archive ) ? $archive : '',
			);
		}
	}

	$frames   = array();
	$projects = get_posts(
		array(
			'post_type'      => 'project',
			'post_status'    => 'publish',
			'posts_per_page' => -1,
			'orderby'        => 'date',
			'order'          => 'DESC',
		)
	);

	foreach ( $projects as $project ) {
		$attachment = (int) get_post_thumbnail_id( $project );

		if ( $attachment <= 0 ) {
			continue;
		}

		$file      = wp_get_attachment_image_url( $attachment, 'large' );
		$described = get_post_meta( $attachment, '_wp_attachment_image_alt', true );

		$frames[] = array(
			'id'        => (string) $attachment,
			'url'       => is_string( $file ) ? $file : '',
			'described' => is_string( $described ) ? $described : '',
		);
	}

	return array(
		// get_bloginfo() hands back the display form, entity encoded by core's
		// own filters. It is decoded here so the graph carries the sentence
		// the masthead carries rather than its markup spelling.
		'business' => wp_specialchars_decode( (string) get_bloginfo( 'name' ), ENT_QUOTES ),
		'home'     => (string) home_url( '/' ),
		'licence'  => (string) get_option( 'groves_details_licence', '' ),
		'phones'   => array(
			(string) get_option( 'groves_details_phone_primary', '' ),
			(string) get_option( 'groves_details_phone_secondary', '' ),
		),
		'counties' => array_values( array_map( 'strval', $counties ) ),
		'optional' => $optional,
		'trades'   => $trades,
		'frames'   => $frames,
	);
}

// ---------------------------------------------------------------------------
// THE PURE DERIVATIONS. Each one takes what it needs as a parameter and reads
// nothing else.
// ---------------------------------------------------------------------------

/**
 * Which node each optional field belongs on, declared by the OPTION that backs
 * it rather than by the field name.
 *
 * The field names live in exactly one place in this file, and this is not it:
 * a builder that named a field of its own would be a second rule beside the
 * table, and the ship-if-non-empty contract would then describe half the
 * graph. Grouping by option keeps the placement readable without moving a
 * single field name out of the table.
 *
 * @return array<string,array<int,string>>
 */
function groves_schema_optional_groups(): array {
	return array(
		'business'   => array( 'groves_details_locality', 'groves_details_region' ),
		'credential' => array( 'groves_details_licence_class' ),
	);
}

/**
 * One list out of the sources, or an empty one.
 *
 * Every read of the sources array below goes through here, so a caller handing
 * the builder a partial set gets a smaller graph rather than a warning printed
 * into the document head - which would land outside the block, and would be
 * invisible to every machine reading the JSON it stands beside.
 *
 * @param array<string,mixed> $sources
 * @return array<int|string,mixed>
 */
function groves_schema_source_list( array $sources, string $key ): array {
	if ( ! isset( $sources[ $key ] ) || ! is_array( $sources[ $key ] ) ) {
		return array();
	}

	return $sources[ $key ];
}

/**
 * THE PLACEHOLDER RULE, APPLIED. A field ships if and only if the option
 * backing it holds something.
 *
 * A value that is nothing but whitespace is nothing: a field carrying a space
 * is a field carrying no information, dressed as a field carrying some, and a
 * check for the empty string alone walks straight past it.
 *
 * @param array<string,string> $table   Field name mapped to the option backing it.
 * @param array<string,string> $held    Option name mapped to the value the installation holds.
 * @param array<int,string>    $wanted  The options belonging to the node being built.
 * @return array<string,string>
 */
function groves_schema_optional_values( array $table, array $held, array $wanted ): array {
	$shipped = array();

	foreach ( $table as $field => $option ) {
		if ( ! in_array( $option, $wanted, true ) ) {
			continue;
		}

		$value = isset( $held[ $option ] ) ? trim( (string) $held[ $option ] ) : '';

		if ( '' !== $value ) {
			$shipped[ $field ] = $value;
		}
	}

	return $shipped;
}

/**
 * The whole graph, built from the sources handed in.
 *
 * IT IS ONE CONNECTED OBJECT, not a bag of fragments that happens to be the
 * right size. Every node carries an @id on the origin that served it, every
 * reference resolves to a node that exists, and every node is reachable from
 * the business node, because an answer engine TRAVERSES a graph: a node
 * nothing refers to is a node that was never emitted.
 *
 * The services are generated from the terms and the frames from the record, so
 * a trade the client adds tomorrow and a job photographed next month both
 * appear here with nobody editing a line.
 *
 * @param array<string,mixed> $sources
 * @return array<string,mixed>
 */
function groves_schema_graph( array $sources ): array {
	$home = isset( $sources['home'] ) ? trim( (string) $sources['home'] ) : '';

	if ( '' === $home ) {
		// With no home url there is no origin to hang an @id on, and a graph
		// whose nodes name a site this is not is worse than no graph.
		return array();
	}

	$table  = groves_schema_optional_fields();
	$groups = groves_schema_optional_groups();
	$held   = groves_schema_source_list( $sources, 'optional' );

	$business = array(
		'@id'   => $home . '#business',
		'@type' => 'HomeAndConstructionBusiness',
		'url'   => $home,
	);

	$name = isset( $sources['business'] ) ? trim( (string) $sources['business'] ) : '';

	if ( '' !== $name ) {
		$business['name'] = $name;
	}

	$telephones = array();

	foreach ( groves_schema_source_list( $sources, 'phones' ) as $phone ) {
		$phone = trim( (string) $phone );

		if ( '' !== $phone && ! in_array( $phone, $telephones, true ) ) {
			$telephones[] = $phone;
		}
	}

	if ( array() !== $telephones ) {
		$business['telephone'] = $telephones;
	}

	$area = array();

	foreach ( groves_schema_source_list( $sources, 'counties' ) as $county ) {
		$county = trim( (string) $county );

		if ( '' !== $county && ! in_array( $county, $area, true ) ) {
			$area[] = $county;
		}
	}

	if ( array() !== $area ) {
		$business['areaServed'] = $area;
	}

	// The locality and the region ship as an address of their own shape and
	// NOT as a postal address node: this record holds no street line, and a
	// node of that type invites exactly the line we must never emit.
	$where = groves_schema_optional_values( $table, $held, $groups['business'] );

	if ( array() !== $where ) {
		$business['address'] = $where;
	}

	$credentials = array();
	$licence     = isset( $sources['licence'] ) ? trim( (string) $sources['licence'] ) : '';

	if ( '' !== $licence ) {
		$credential = array(
			'@id'        => $home . '#licence',
			'@type'      => 'EducationalOccupationalCredential',
			'identifier' => $licence,
		);

		foreach ( groves_schema_optional_values( $table, $held, $groups['credential'] ) as $field => $value ) {
			$credential[ $field ] = $value;
		}

		// The BUSINESS holds this credential. Two nodes standing beside each
		// other in one document are two facts; the edge is what makes them one
		// claim, and no engine fuses them for us.
		$business['hasCredential'] = array( '@id' => $credential['@id'] );
		$credentials[]             = $credential;
	}

	$services = array();
	$offered  = array();

	foreach ( groves_schema_source_list( $sources, 'trades' ) as $trade ) {
		$trade_name    = isset( $trade['name'] ) ? trim( (string) $trade['name'] ) : '';
		$trade_archive = isset( $trade['url'] ) ? trim( (string) $trade['url'] ) : '';

		if ( '' === $trade_name || '' === $trade_archive ) {
			continue;
		}

		$service = array(
			'@id'      => $trade_archive . '#service',
			'@type'    => 'Service',
			'name'     => $trade_name,
			'url'      => $trade_archive,
			'provider' => array( '@id' => $business['@id'] ),
		);

		$services[] = $service;
		$offered[]  = array( '@id' => $service['@id'] );
	}

	if ( array() !== $offered ) {
		$business['makesOffer'] = $offered;
	}

	$photographs = array();
	$shown       = array();

	foreach ( groves_schema_source_list( $sources, 'frames' ) as $frame ) {
		$frame_id   = isset( $frame['id'] ) ? trim( (string) $frame['id'] ) : '';
		$frame_file = isset( $frame['url'] ) ? trim( (string) $frame['url'] ) : '';
		$described  = isset( $frame['described'] ) ? trim( (string) $frame['described'] ) : '';

		if ( '' === $frame_id || '' === $frame_file ) {
			continue;
		}

		$photograph = array(
			'@id'        => $home . '#frame-' . $frame_id,
			'@type'      => 'ImageObject',
			'contentUrl' => $frame_file,
		);

		if ( '' !== $described ) {
			// The client's own recorded words about their own job. A
			// photograph an engine cannot describe is one it will not surface.
			$photograph['description'] = $described;
		}

		$photographs[] = $photograph;
		$shown[]       = array( '@id' => $photograph['@id'] );
	}

	if ( array() !== $shown ) {
		$business['image'] = $shown;
	}

	return array(
		'@context' => 'https://schema.org',
		'@graph'   => array_merge( array( $business ), $credentials, $services, $photographs ),
	);
}

// ---------------------------------------------------------------------------
// EMISSION. One block per route: two graphs on one document are two answers to
// the one question an answer engine asks first.
// ---------------------------------------------------------------------------

/**
 * Writes the graph into the document head.
 *
 * The tag is printed by core's own inline script sink, which sanitises the
 * attributes it writes, and the payload is encoded by wp_json_encode(), whose
 * default escaping turns a closing script tag inside any value into an escaped
 * sequence. A graph that could not be encoded is not emitted at all: a block
 * that does not parse is read by nothing and fails silently everywhere.
 */
function groves_schema_render(): void {
	$graph = groves_schema_graph( groves_schema_sources() );

	if ( array() === $graph ) {
		return;
	}

	$encoded = wp_json_encode( $graph );

	if ( ! is_string( $encoded ) || '' === $encoded ) {
		return;
	}

	wp_print_inline_script_tag( $encoded, array( 'type' => 'application/ld+json' ) );
}
add_action( 'wp_head', 'groves_schema_render', 3 );

/**
 * THE ONE TABLE. Every optional JSON-LD field, mapped to the option that backs
 * it.
 *
 * These are the values this build does not hold as facts of its own: the
 * locality, the region and the classification the licence is held under. They
 * are the fields we intend to ship carrying provisional values, as opposed to
 * the fields we have no source for at all, which are not emitted in any form.
 * Every option named here is seeded by the provisioner, so a value the client
 * is meant to be able to change exists somewhere they can change it.
 *
 * It is a table and not a scattering of conditions so that a reader sees the
 * whole placeholder rule in one place, and it is the LAST declaration in this
 * file on purpose: it is the one a reader should be able to find without
 * reading anything above it.
 *
 * @return array<string,string> JSON-LD field name mapped to the option backing it.
 */
function groves_schema_optional_fields(): array {
	return array(
		'addressLocality'    => 'groves_details_locality',
		'addressRegion'      => 'groves_details_region',
		'credentialCategory' => 'groves_details_licence_class',
	);
}
