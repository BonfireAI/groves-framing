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
	// The stylesheet is the whole of the theme's front end. The header used to
	// enqueue assets/header-condense.js here to carry a condensed class on the
	// document element; both the script and the class are deleted. The bar is
	// one locked unit with one declared height, so there is no presentation
	// state left for script to hold, and the masthead is now identical with
	// JavaScript disabled and without it.
}
add_action( 'wp_enqueue_scripts', 'groves_enqueue_assets' );
