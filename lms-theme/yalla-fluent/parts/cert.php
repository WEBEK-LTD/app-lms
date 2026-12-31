<?php
/**
 * Fluent, front page: the certificate.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

$yalla_seed = 7;
?>
<section class="fl-sec fl-mist fl-cert-s">
	<div class="fl-wrap fl-two">
		<div class="fl-rv">
			<div class="fl-cert" role="img" aria-label="<?php esc_attr_e( 'A sample certificate', 'yalla' ); ?>">
				<p class="fl-cert-h"><b><?php bloginfo( 'name' ); ?></b><span dir="ltr">No. <?php echo esc_html( strtoupper( substr( md5( home_url() ), 0, 8 ) ) ); ?></span></p>
				<p class="fl-cert-l"><?php esc_html_e( 'Certificate of completion', 'yalla' ); ?></p>
				<p class="fl-cert-n"<?php yalla_theme_e_lang_attr( yalla_fl_opt( 'cert_name' ) ); ?>><?php echo esc_html( yalla_fl_opt( 'cert_name' ) ); ?></p>
				<p class="fl-cert-c"><?php echo wp_kses( sprintf( /* translators: %s: course */ __( 'has completed %s', 'yalla' ), '<b>' . esc_html( yalla_fl_opt( 'cert_course' ) ) . '</b>' ), array( 'b' => array() ) ); ?><br><?php echo esc_html( yalla_fl_opt( 'cert_info' ) ); ?></p>
				<div class="fl-cert-b">
					<p><i><?php echo esc_html( yalla_fl_opt( 'cert_sign' ) ); ?></i><small><?php echo esc_html( yalla_fl_opt( 'cert_role' ) ); ?></small></p>
					<span class="fl-qr">
						<?php
						for ( $yalla_k = 0; $yalla_k < 81; $yalla_k++ ) {
							$yalla_r = intdiv( $yalla_k, 9 );
							$yalla_c = $yalla_k % 9;
							if ( ( $yalla_r < 3 && ( $yalla_c < 3 || $yalla_c > 5 ) ) || ( $yalla_r > 5 && $yalla_c < 3 ) ) {
								$yalla_on = true;
							} else {
								$yalla_seed = ( $yalla_seed * 31 + 7 ) % 97;
								$yalla_on   = 0 !== $yalla_seed % 3;
							}
							echo $yalla_on ? '<i></i>' : '<i class="e"></i>';
						}
						?>
					</span>
				</div>
				<?php if ( yalla_fl_opt( 'cert_seal' ) ) : ?>
				<span class="fl-seal"><b><?php echo esc_html( yalla_fl_opt( 'cert_seal' ) ); ?></b><?php esc_html_e( 'Verified', 'yalla' ); ?></span>
				<?php endif; ?>
			</div>
		</div>
		<div class="fl-rv d1">
			<p class="fl-eb"><?php echo esc_html( yalla_fl_opt( 'cert_eb' ) ); ?></p>
			<h2><?php echo yalla_fl_hi( yalla_fl_opt( 'cert_title' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?></h2>
			<ul class="fl-points">
				<?php foreach ( yalla_fl_rows( 'cert_points', 3 ) as $yalla_r ) : ?>
				<li><?php yalla_fl_e_icon( $yalla_r[0] ); ?><div><b><?php echo esc_html( $yalla_r[1] ); ?></b><p><?php echo esc_html( $yalla_r[2] ); ?></p></div></li>
				<?php endforeach; ?>
			</ul>
			<?php echo yalla_fl_btn( yalla_fl_opt( 'cert_btn' ), yalla_fl_url( 'cert_url', 'cert' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
		</div>
	</div>
</section>
