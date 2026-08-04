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
 */

$licence         = get_option( 'groves_details_licence', '' );
$phone_primary   = get_option( 'groves_details_phone_primary', '' );
$phone_secondary = get_option( 'groves_details_phone_secondary', '' );
$counties        = get_option( 'groves_details_counties', array() );

if ( ! is_array( $counties ) ) {
	$counties = array();
}

$counties_text = implode( ', ', array_map( 'sanitize_text_field', $counties ) );
?>
<div class="wp-block-groves-details-licence-details">
	<?php if ( '' !== $licence ) : ?>
	<p class="groves-details__licence"><?php echo esc_html( __( 'Licence', 'groves-details' ) ); ?> #<?php echo esc_html( $licence ); ?></p>
	<?php endif; ?>
	<?php if ( '' !== $counties_text ) : ?>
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
	<?php if ( '' !== $phone_primary ) : ?>
		<?php if ( preg_match( '/^[0-9()+\-.\s]{7,20}$/', $phone_primary ) ) : ?>
	<p class="groves-details__phone"><a href="<?php echo esc_url( 'tel:' . $phone_primary ); ?>"><?php echo esc_html( $phone_primary ); ?></a></p>
		<?php else : ?>
	<p class="groves-details__phone"><?php echo esc_html( $phone_primary ); ?></p>
		<?php endif; ?>
	<?php endif; ?>
	<?php if ( '' !== $phone_secondary ) : ?>
		<?php if ( preg_match( '/^[0-9()+\-.\s]{7,20}$/', $phone_secondary ) ) : ?>
	<p class="groves-details__phone"><a href="<?php echo esc_url( 'tel:' . $phone_secondary ); ?>"><?php echo esc_html( $phone_secondary ); ?></a></p>
		<?php else : ?>
	<p class="groves-details__phone"><?php echo esc_html( $phone_secondary ); ?></p>
		<?php endif; ?>
	<?php endif; ?>
</div>
