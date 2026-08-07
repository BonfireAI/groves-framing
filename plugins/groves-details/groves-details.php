<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Plugin Name: Groves Details
 * Description: Registers the project post type and the settings-driven licence, county, and phone details consumed by this plugin's own block.
 * Version: 1.0.0
 * Requires at least: 6.5
 * Requires PHP: 8.1
 * License: GPL-2.0-or-later
 * Text Domain: groves-details
 */

/**
 * The compliance surface (licence number, service counties, phone numbers)
 * lives in the options table behind this settings screen, never as a
 * literal in the block, the renderer, or this file. render.php reads it
 * back with get_option( ); nothing here is a stand-in shortcode or an ACF
 * field group.
 */

// ---------------------------------------------------------------------------
// Block registration.
// ---------------------------------------------------------------------------

function groves_details_register_block() {
	register_block_type( __DIR__ . '/block.json' );
}
add_action( 'init', 'groves_details_register_block' );

// ---------------------------------------------------------------------------
// "project" custom post type.
// ---------------------------------------------------------------------------

function groves_details_register_project_post_type() {
	register_post_type(
		'project',
		array(
			'labels'       => array(
				'name'          => __( 'Projects', 'groves-details' ),
				'singular_name' => __( 'Project', 'groves-details' ),
			),
			'public'       => true,
			'show_in_rest' => true,
			'has_archive'  => true,
			'supports'     => array( 'title', 'editor', 'thumbnail' ),
			'rewrite'      => array( 'slug' => 'projects' ),
		)
	);
}
add_action( 'init', 'groves_details_register_project_post_type' );

// ---------------------------------------------------------------------------
// The project record: the trade taxonomy, the three project meta keys and the
// seeding of the six client trades, all attached to the post type registered
// just above. It sits in its own file because the registration above only says
// that a project exists, while project-fields.php says what a project carries,
// and because a client record type is the thing most likely to grow. Required
// here rather than hooked, so its own init registrations join the queue before
// init fires.
// ---------------------------------------------------------------------------

require_once __DIR__ . '/project-fields.php';

// ---------------------------------------------------------------------------
// The SEO and AEO spine: the document title, the meta description, the
// canonical, the Open Graph and Twitter properties and the robots directive.
// It sits in the plugin and not the theme because what this site says about
// itself to a crawler is not presentation, and a theme swap must not take the
// canonical with it. Required here rather than hooked for the same reason
// project-fields.php is: the file stands core's own rel_canonical down at load
// time, before wp_head is ever assembled, and every hook it adds has to be in
// the queue before init fires.
// ---------------------------------------------------------------------------

require_once __DIR__ . '/seo.php';

// ---------------------------------------------------------------------------
// The JSON-LD graph: the business, its contractor licence as the credential it
// is, one service per trade term and one image per published project frame,
// all derived from this installation. It sits beside seo.php and in the plugin
// for the same reason seo.php does - THEME LAW 2 puts what this site says
// about itself to a machine in the plugin, never in the theme - and it is
// required here rather than hooked so the wp_head registration it makes joins
// the queue before init fires.
// ---------------------------------------------------------------------------

require_once __DIR__ . '/schema.php';

// ---------------------------------------------------------------------------
// The crawler surface: the answer-engine document at the site root, the
// admission of the named answer engines onto the virtual robots.txt WordPress
// already serves, and the two rulings over what the sitemap hands a machine -
// no author archive section, and every declared trade sheet advertised whether
// or not a job has been filed under it yet.
//
// It sits beside seo.php and schema.php and in the plugin for the same reason
// they do - THEME LAW 2 puts what this site says about itself to a machine in
// the plugin, never in the theme - and it is required here rather than hooked
// so that the filters it registers are in their queues before the first
// request is parsed. Neither crawler document is a file: writing one into the
// docroot would make it a second author of a path the provisioner already
// rewrites on every boot, with the last boot winning.
// ---------------------------------------------------------------------------

require_once __DIR__ . '/crawl.php';

// ---------------------------------------------------------------------------
// Settings: licence number, both phone numbers, service counties, and the
// three provisional values the schema graph ships only while they hold
// something - the locality, the region and the classification the licence is
// held under. Each registration carries its own sanitize_callback; nothing
// here trusts raw input past this boundary.
//
// THE PROVISIONAL THREE ARE SETTINGS AND NOT CONSTANTS ON PURPOSE. Anta ruled
// that the data of this build may be provisional; a provisional value belongs
// in an option the client can change, never typed into code, and an option
// nobody can reach from this screen is not one the client can change.
// ---------------------------------------------------------------------------

function groves_details_sanitize_counties( $value ) {
	$parts = is_array( $value ) ? $value : explode( ',', (string) $value );
	$clean = array_map( 'sanitize_text_field', array_map( 'trim', $parts ) );
	return array_values( array_filter( $clean ) );
}

function groves_details_register_settings() {
	register_setting(
		'groves_details',
		'groves_details_licence',
		array(
			'type'              => 'string',
			'sanitize_callback' => 'sanitize_text_field',
			'default'           => '',
		)
	);
	register_setting(
		'groves_details',
		'groves_details_phone_primary',
		array(
			'type'              => 'string',
			'sanitize_callback' => 'sanitize_text_field',
			'default'           => '',
		)
	);
	register_setting(
		'groves_details',
		'groves_details_phone_secondary',
		array(
			'type'              => 'string',
			'sanitize_callback' => 'sanitize_text_field',
			'default'           => '',
		)
	);
	register_setting(
		'groves_details',
		'groves_details_counties',
		array(
			'type'              => 'array',
			'sanitize_callback' => 'groves_details_sanitize_counties',
			'default'           => array(),
		)
	);
	register_setting(
		'groves_details',
		'groves_details_locality',
		array(
			'type'              => 'string',
			'sanitize_callback' => 'sanitize_text_field',
			'default'           => '',
		)
	);
	register_setting(
		'groves_details',
		'groves_details_region',
		array(
			'type'              => 'string',
			'sanitize_callback' => 'sanitize_text_field',
			'default'           => '',
		)
	);
	register_setting(
		'groves_details',
		'groves_details_licence_class',
		array(
			'type'              => 'string',
			'sanitize_callback' => 'sanitize_text_field',
			'default'           => '',
		)
	);
}
// Registered on 'init', not 'admin_init': register_setting() installs the
// default_option_{option} filter that supplies each setting's default value,
// and 'admin_init' fires only on wp-admin requests. On a fresh install,
// before any administrator has ever opened wp-admin, a front end
// get_option( 'groves_details_licence' ) would return nothing and the block
// would render empty - a compliance failure, since California requires the
// licence number in contractor advertising. 'init' fires on every request
// type (front end, admin, REST, WP-CLI), so do not "fix" this back to
// admin_init.
add_action( 'init', 'groves_details_register_settings' );

// ---------------------------------------------------------------------------
// Settings screen: registered only if it also checks current_user_can( ) in
// this same file. The form posts to admin-post.php, verified by nonce in
// the handler below, not by the Settings API's own options.php target.
// ---------------------------------------------------------------------------

function groves_details_register_settings_page() {
	add_options_page(
		__( 'Groves Details', 'groves-details' ),
		__( 'Groves Details', 'groves-details' ),
		'manage_options',
		'groves-details',
		'groves_details_render_settings_page'
	);
}
add_action( 'admin_menu', 'groves_details_register_settings_page' );

function groves_details_render_settings_page() {
	if ( ! current_user_can( 'manage_options' ) ) {
		return;
	}

	$licence         = get_option( 'groves_details_licence', '' );
	$phone_primary   = get_option( 'groves_details_phone_primary', '' );
	$phone_secondary = get_option( 'groves_details_phone_secondary', '' );
	$counties        = get_option( 'groves_details_counties', array() );
	$locality        = get_option( 'groves_details_locality', '' );
	$region          = get_option( 'groves_details_region', '' );
	$licence_class   = get_option( 'groves_details_licence_class', '' );
	if ( ! is_array( $counties ) ) {
		$counties = array();
	}
	$counties_value = implode( ', ', array_map( 'sanitize_text_field', $counties ) );
	?>
	<div class="wrap">
		<h1><?php echo esc_html( __( 'Groves Details', 'groves-details' ) ); ?></h1>
		<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
			<?php wp_nonce_field( 'groves_details_save_settings' ); ?>
			<input type="hidden" name="action" value="groves_details_save" />
			<table class="form-table">
				<tr>
					<th><label for="groves_details_licence"><?php echo esc_html( __( 'Licence number', 'groves-details' ) ); ?></label></th>
					<td><input type="text" id="groves_details_licence" name="groves_details_licence" value="<?php echo esc_attr( $licence ); ?>" class="regular-text" /></td>
				</tr>
				<tr>
					<th><label for="groves_details_phone_primary"><?php echo esc_html( __( 'Primary phone', 'groves-details' ) ); ?></label></th>
					<td><input type="text" id="groves_details_phone_primary" name="groves_details_phone_primary" value="<?php echo esc_attr( $phone_primary ); ?>" class="regular-text" /></td>
				</tr>
				<tr>
					<th><label for="groves_details_phone_secondary"><?php echo esc_html( __( 'Secondary phone', 'groves-details' ) ); ?></label></th>
					<td><input type="text" id="groves_details_phone_secondary" name="groves_details_phone_secondary" value="<?php echo esc_attr( $phone_secondary ); ?>" class="regular-text" /></td>
				</tr>
				<tr>
					<th><label for="groves_details_counties"><?php echo esc_html( __( 'Service counties (comma separated)', 'groves-details' ) ); ?></label></th>
					<td><input type="text" id="groves_details_counties" name="groves_details_counties" value="<?php echo esc_attr( $counties_value ); ?>" class="regular-text" /></td>
				</tr>
				<tr>
					<th><label for="groves_details_locality"><?php echo esc_html( __( 'Town', 'groves-details' ) ); ?></label></th>
					<td><input type="text" id="groves_details_locality" name="groves_details_locality" value="<?php echo esc_attr( $locality ); ?>" class="regular-text" /></td>
				</tr>
				<tr>
					<th><label for="groves_details_region"><?php echo esc_html( __( 'State', 'groves-details' ) ); ?></label></th>
					<td><input type="text" id="groves_details_region" name="groves_details_region" value="<?php echo esc_attr( $region ); ?>" class="regular-text" /></td>
				</tr>
				<tr>
					<th><label for="groves_details_licence_class"><?php echo esc_html( __( 'Licence classification', 'groves-details' ) ); ?></label></th>
					<td><input type="text" id="groves_details_licence_class" name="groves_details_licence_class" value="<?php echo esc_attr( $licence_class ); ?>" class="regular-text" /></td>
				</tr>
			</table>
			<p class="description"><?php echo esc_html( __( 'A field left empty here is left out of this site\'s machine readable record altogether, rather than published carrying nothing.', 'groves-details' ) ); ?></p>
			<?php submit_button( __( 'Save settings', 'groves-details' ) ); ?>
		</form>
	</div>
	<?php
}

// ---------------------------------------------------------------------------
// Save handler: the one state-changing entry point in this plugin. Reads
// $_POST only after a capability check and a verified nonce.
// ---------------------------------------------------------------------------

function groves_details_handle_save() {
	if ( ! current_user_can( 'manage_options' ) ) {
		wp_die( esc_html( __( 'You are not allowed to do that.', 'groves-details' ) ) );
	}
	check_admin_referer( 'groves_details_save_settings' );

	if ( isset( $_POST['groves_details_licence'] ) ) {
		update_option( 'groves_details_licence', sanitize_text_field( wp_unslash( $_POST['groves_details_licence'] ) ) );
	}
	if ( isset( $_POST['groves_details_phone_primary'] ) ) {
		update_option( 'groves_details_phone_primary', sanitize_text_field( wp_unslash( $_POST['groves_details_phone_primary'] ) ) );
	}
	if ( isset( $_POST['groves_details_phone_secondary'] ) ) {
		update_option( 'groves_details_phone_secondary', sanitize_text_field( wp_unslash( $_POST['groves_details_phone_secondary'] ) ) );
	}
	if ( isset( $_POST['groves_details_counties'] ) ) {
		update_option( 'groves_details_counties', groves_details_sanitize_counties( wp_unslash( $_POST['groves_details_counties'] ) ) );
	}
	if ( isset( $_POST['groves_details_locality'] ) ) {
		update_option( 'groves_details_locality', sanitize_text_field( wp_unslash( $_POST['groves_details_locality'] ) ) );
	}
	if ( isset( $_POST['groves_details_region'] ) ) {
		update_option( 'groves_details_region', sanitize_text_field( wp_unslash( $_POST['groves_details_region'] ) ) );
	}
	if ( isset( $_POST['groves_details_licence_class'] ) ) {
		update_option( 'groves_details_licence_class', sanitize_text_field( wp_unslash( $_POST['groves_details_licence_class'] ) ) );
	}

	wp_safe_redirect( admin_url( 'options-general.php?page=groves-details' ) );
	exit;
}
add_action( 'admin_post_groves_details_save', 'groves_details_handle_save' );
