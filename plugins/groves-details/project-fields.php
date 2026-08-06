<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * The "project" post type already exists in this plugin. What it did not have
 * was anywhere to put the four things every job on the record actually has:
 * which trade it belongs to, the town, the dimension and stage, and the year.
 * Without them the archive can only show a picture and a title, which is why
 * the photographs ended up pasted into templates instead.
 *
 * Everything here ATTACHES to that existing post type. Nothing here registers
 * it a second time: a second register_post_type silently overrides the first
 * at runtime, and whichever one loses is invisible until an archive or a
 * rewrite quietly changes shape.
 *
 * Everything here is a taxonomy or a registered post meta key with
 * show_in_rest, which is what makes them readable by core block bindings. No
 * ACF, no custom fields UI of our own, no shortcode: the templates read these
 * through core/post-terms and core/post-meta bindings, so the values render
 * without this plugin shipping a single line of front end markup.
 *
 * Required from groves-details.php, not hooked, so that the init registrations
 * below are added to the queue before init fires.
 */

// ---------------------------------------------------------------------------
// Taxonomy: trade. Six terms, one per service page, so a project can be filed
// under the work it was rather than under a free text tag that drifts.
// ---------------------------------------------------------------------------

/**
 * The six trade names, in the spelling the client uses, the double L in
 * Remodelling included. They are the words of a licensed contractor about the
 * services that contractor sells, they are pinned by the compliance suite, and
 * they are not ours to correct, to Americanise or to extend. A seventh trade
 * would be a claim about the business that the business never made.
 *
 * They live in one function so the seeder and the activation path cannot drift
 * apart over what the list is.
 *
 * @return array<string,string> Slug mapped to the displayed name.
 */
function groves_details_trade_terms() {
	return array(
		'framing'         => __( 'Framing', 'groves-details' ),
		'rough-carpentry' => __( 'Rough Carpentry', 'groves-details' ),
		'remodelling'     => __( 'Remodelling', 'groves-details' ),
		'foundations'     => __( 'Foundations', 'groves-details' ),
		'grading'         => __( 'Grading', 'groves-details' ),
		'siding'          => __( 'Siding', 'groves-details' ),
	);
}

/**
 * Registers the taxonomy against the post type that already exists.
 *
 * show_in_rest is what puts the terms on /wp-json/wp/v2/trade, which is where
 * the editor and any reader can see them at all. The rewrite slug is what
 * gives a trade a url of its own, and with_front is false on purpose: the
 * archive must answer at /trade/{slug}/ whatever permalink front the site is
 * later configured with, because a trade url that moves because somebody
 * changed the permalink structure is a broken link nobody edited.
 */
function groves_details_register_trade_taxonomy() {
	register_taxonomy(
		'trade',
		array( 'project' ),
		array(
			'labels'            => array(
				'name'          => __( 'Trades', 'groves-details' ),
				'singular_name' => __( 'Trade', 'groves-details' ),
			),
			'public'            => true,
			'hierarchical'      => true,
			'show_in_rest'      => true,
			'show_admin_column' => true,
			'rewrite'           => array(
				'slug'       => 'trade',
				'with_front' => false,
			),
		)
	);
}
add_action( 'init', 'groves_details_register_trade_taxonomy' );

/**
 * Inserts whichever of the six trades is missing and reports how many of them
 * are present once it returns, so the caller can tell a finished seed from an
 * interrupted one.
 *
 * Every term is checked on its own slug before it is inserted, which is what
 * makes this safe to call any number of times: a term that already exists is
 * left exactly as it is, its name included, and is never inserted again. So a
 * second boot cannot produce a duplicate, and no path here can produce a
 * seventh term, because the loop only ever walks the six names above.
 *
 * @return int How many of the six trades exist once this returns.
 */
function groves_details_seed_trade_terms() {
	$present = 0;

	foreach ( groves_details_trade_terms() as $slug => $name ) {
		$existing = term_exists( $slug, 'trade' );

		if ( ! $existing ) {
			$inserted = wp_insert_term( $name, 'trade', array( 'slug' => $slug ) );
			// wp_insert_term answers with a WP_Error when a concurrent request
			// created the term between the check above and this line, so the
			// question of whether it exists now is asked again rather than
			// assumed from the return value.
			$existing = is_wp_error( $inserted ) ? term_exists( $slug, 'trade' ) : $inserted;
		}

		if ( $existing ) {
			++$present;
		}
	}

	return $present;
}

/**
 * Seeds the trades on a request that actually happens, behind one cheap guard.
 *
 * The hook matters more than the code. Seeding on admin_init reads as correct
 * and is wrong here: nothing ever visits wp-admin on a headless container, so
 * on a cold boot the terms are never created. The taxonomy then reports itself
 * registered while carrying nothing, every trade url 404s, and the fault looks
 * like a template bug rather than a registration one. init fires on every
 * request there is, front end, REST, admin and WP-CLI, so the first visitor is
 * enough and no human has to log in to make the site correct.
 *
 * The price of putting work on init is paid by the guard, and that is the
 * shape of it. Seeding unguarded would cost six term_exists queries on every
 * front end request forever. The flag is a single autoloaded option, so in the
 * steady state this costs one read out of the alloptions cache already loaded
 * for the request and no query of its own, and the seeder below is not even
 * entered. The flag is written only once all six terms are confirmed present,
 * so a seed interrupted by a database that was not ready yet is retried on the
 * next request instead of being recorded as done.
 *
 * The flag is deliberately never cleared. A trade the client later deletes on
 * purpose has to stay deleted, not grow back on the next page view.
 */
function groves_details_maybe_seed_trade_terms() {
	if ( '' !== (string) get_option( 'groves_details_trade_terms_seeded', '' ) ) {
		return;
	}

	if ( count( groves_details_trade_terms() ) !== groves_details_seed_trade_terms() ) {
		return;
	}

	update_option( 'groves_details_trade_terms_seeded', '1', true );
}
// Priority 11: the taxonomy is registered at the default priority above, and a
// term cannot be inserted into a taxonomy that does not exist yet.
add_action( 'init', 'groves_details_maybe_seed_trade_terms', 11 );

// ---------------------------------------------------------------------------
// Post meta. Three keys, all strings, all exposed to REST so that core block
// bindings can read them, and all sanitised on the way in.
// ---------------------------------------------------------------------------

/**
 * Registers the three project meta keys, and the post type support without
 * which they are unreachable.
 *
 * The support call is not decoration. Core builds the meta object of a post
 * type REST schema only for a type that supports custom fields, so without it
 * the three keys below are registered and yet appear nowhere a reader, an
 * editor or a block binding can resolve them: the card then renders its
 * placeholder text on the front end, which looks like a design bug and is a
 * registration one.
 *
 * Each key carries a sanitize_callback so nothing untrusted crosses this
 * boundary, and an auth_callback so that exposing a value to read does not
 * hand a stranger the right to write it.
 */
function groves_details_register_project_meta() {
	add_post_type_support( 'project', 'custom-fields' );

	$fields = array(
		'groves_project_town' => __( 'Town', 'groves-details' ),
		'groves_project_spec' => __( 'Dimension and stage', 'groves-details' ),
		'groves_project_year' => __( 'Year', 'groves-details' ),
	);

	foreach ( $fields as $key => $label ) {
		register_post_meta(
			'project',
			$key,
			array(
				'type'              => 'string',
				'description'       => $label,
				'single'            => true,
				'default'           => '',
				'show_in_rest'      => true,
				'sanitize_callback' => 'sanitize_text_field',
				'auth_callback'     => function () {
					return current_user_can( 'edit_posts' );
				},
			)
		);
	}
}
// Priority 11 for the same reason as the seeder: the post type this attaches
// to is registered at the default priority, in the main plugin file.
add_action( 'init', 'groves_details_register_project_meta', 11 );

// ---------------------------------------------------------------------------
// Activation.
// ---------------------------------------------------------------------------

/**
 * Regenerates the rewrite rules when the plugin is switched on.
 *
 * A taxonomy registered without a flush has no rule to match, and the result
 * is worse than a 404: with no rule, canonical redirection guesses the
 * published page carrying the same slug and issues a silent 301 to it, so a
 * visitor asking for the framing trade archive lands on the framing service
 * page. The link reads as working, the client cannot see the fault, and the
 * trade archive is simply gone.
 *
 * This fires on activation and on nothing else, which is correct for a real
 * install and is exactly why it is not what makes the routing contract hold:
 * on a warm install where the plugin is already active it never runs again.
 * Rules are not flushed on ordinary requests, which is a well known way to
 * make every page of a site slow.
 *
 * The three calls before the flush are made by hand because activation happens
 * after init has already fired for that request: the hooks added above joined
 * the queue too late to run, so without them there would be no post type and
 * no taxonomy for the flush to write rules for, and a real install would sit
 * with an empty trade list until its first page view. The seeding call is the
 * same guarded one the front end uses, so running it here cannot duplicate a
 * term. The path is the main plugin file sitting next to this one, spelled
 * plainly.
 */
function groves_details_flush_rewrites_on_activation() {
	groves_details_register_project_post_type();
	groves_details_register_trade_taxonomy();
	groves_details_maybe_seed_trade_terms();
	flush_rewrite_rules();
}
register_activation_hook( __DIR__ . '/groves-details.php', 'groves_details_flush_rewrites_on_activation' );
