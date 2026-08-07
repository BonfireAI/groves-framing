<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Theme bootstrap only. No HTML output, no business rules: behaviour
 * (the "project" post type, any compliance surface) lives in a plugin,
 * shipped in a later rung, on purpose.
 */

function groves_setup() {
	add_theme_support( 'wp-block-styles' );
	add_theme_support( 'editor-styles' );
	add_theme_support( 'responsive-embeds' );
	add_theme_support( 'align-wide' );
	add_editor_style( 'style.css' );
	register_nav_menus(
		array(
			'primary' => __( 'Primary', 'groves' ),
		)
	);
}
add_action( 'after_setup_theme', 'groves_setup' );

function groves_enqueue_assets() {
	wp_enqueue_style(
		'groves-style',
		get_stylesheet_uri(),
		array(),
		wp_get_theme()->get( 'Version' )
	);
	// Presentation state only: the header's condensed class. Deferred and in
	// the footer, so nothing on the page waits for it, and the bar renders in
	// its full state with or without it.
	wp_enqueue_script(
		'groves-header-condense',
		get_theme_file_uri( 'assets/header-condense.js' ),
		array(),
		wp_get_theme()->get( 'Version' ),
		array(
			'strategy'  => 'defer',
			'in_footer' => true,
		)
	);
}
add_action( 'wp_enqueue_scripts', 'groves_enqueue_assets' );
