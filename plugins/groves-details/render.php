<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Server-rendered markup for the groves-details/licence-details block.
 * Every value below is read from the plugin's own settings; nothing here
 * is a literal licence number, phone number, or county name - a literal
 * at this sink would silently defeat the single source of truth the
 * settings screen exists to provide.
 *
 * THE `parts` ATTRIBUTE, and why it is here rather than in the theme. The
 * masthead needs the credential on one row and the telephone numbers on
 * another; before this attribute existed the only way to draw that bar was to
 * retype both in theme markup, which is the second copy this block exists to
 * prevent. Asking the block for a subset keeps the values in one place and
 * lets the caller decide which of them a given surface carries.
 *
 * IT CAN ONLY EVER RENDER LESS, NEVER SOMETHING ELSE. The attribute selects
 * from a fixed set of sections; it cannot introduce a value, reorder one, or
 * change what any of them says. An unrecognised or empty request falls back to
 * the FULL set rather than to nothing, because this is a compliance sink: a
 * typo in a caller must not be able to make a regulated credential quietly
 * disappear from a page, and rendering more than was asked for is visible
 * where rendering nothing is not.
 */

$licence         = get_option( 'groves_details_licence', '' );
$phone_primary   = get_option( 'groves_details_phone_primary', '' );
$phone_secondary = get_option( 'groves_details_phone_secondary', '' );
$counties        = get_option( 'groves_details_counties', array() );

if ( ! is_array( $counties ) ) {
	$counties = array();
}

$counties_text = implode( ', ', array_map( 'sanitize_text_field', $counties ) );

$all_parts = array( 'licence', 'counties', 'phones' );
$requested = isset( $attributes['parts'] ) ? (string) $attributes['parts'] : '';
$parts     = array_values( array_intersect( $all_parts, array_map( 'trim', explode( ',', $requested ) ) ) );

if ( empty( $parts ) ) {
	$parts = $all_parts;
}

$show_licence  = in_array( 'licence', $parts, true );
$show_counties = in_array( 'counties', $parts, true );
$show_phones   = in_array( 'phones', $parts, true );
?>
<div class="wp-block-groves-details-licence-details">
	<?php if ( $show_licence && '' !== $licence ) : ?>
	<p class="groves-details__licence"><?php echo esc_html( __( 'California licence', 'groves-details' ) ); ?> #<?php echo esc_html( $licence ); ?> <?php echo esc_html( __( '(CSLB)', 'groves-details' ) ); ?></p>
	<?php endif; ?>
	<?php if ( $show_counties && '' !== $counties_text ) : ?>
	<p class="groves-details__counties"><?php echo esc_html( $counties_text ); ?></p>
	<?php endif; ?>
	<?php
	/*
	 * Escaping is not validating: esc_url() only makes a value safe to place
	 * in an href, it cannot make a malformed phone number into a working
	 * tel: link. The value in the option can be set outside the settings
	 * screen's sanitize_callback (a direct database edit, a migration, cache
	 * skew), so it is validated here at the render sink, independently for
	 * each number, right before the tel: link is built. A number that fails
	 * the check still renders as plain escaped text - it is compliance
	 * relevant content and must never be hidden, only un-linked.
	 */
	?>
	<?php if ( $show_phones && '' !== $phone_primary ) : ?>
		<?php if ( preg_match( '/^[0-9()+\-.\s]{7,20}$/', $phone_primary ) ) : ?>
	<p class="groves-details__phone"><a href="<?php echo esc_url( 'tel:' . $phone_primary ); ?>"><?php echo esc_html( $phone_primary ); ?></a></p>
		<?php else : ?>
	<p class="groves-details__phone"><?php echo esc_html( $phone_primary ); ?></p>
		<?php endif; ?>
	<?php endif; ?>
	<?php if ( $show_phones && '' !== $phone_secondary ) : ?>
		<?php if ( preg_match( '/^[0-9()+\-.\s]{7,20}$/', $phone_secondary ) ) : ?>
	<p class="groves-details__phone"><a href="<?php echo esc_url( 'tel:' . $phone_secondary ); ?>"><?php echo esc_html( $phone_secondary ); ?></a></p>
		<?php else : ?>
	<p class="groves-details__phone"><?php echo esc_html( $phone_secondary ); ?></p>
		<?php endif; ?>
	<?php endif; ?>
</div>
