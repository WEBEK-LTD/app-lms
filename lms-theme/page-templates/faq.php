<?php
/**
 * Template Name: Questions (FAQ)
 *
 * Add a Heading (H2) per topic and a Details block per question in the
 * editor; the template turns them into topic tabs and an accordion.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

the_post();
$yalla_groups  = yalla_theme_faq_groups( get_the_ID() );
$yalla_contact = yalla_theme_template_url( 'page-templates/contact.php' );
$yalla_wa      = preg_replace( '/[^0-9]/', '', (string) get_theme_mod( 'yalla_whatsapp', '' ) );
ob_start();
get_search_form( array( 'placeholder' => __( 'Search the help centre', 'yalla' ) ) );
$yalla_search = ob_get_clean();
get_header(
	null,
	array(
		'head'    => 'page',
		'crumbs'  => array( array( get_the_title(), '' ) ),
		'eyebrow' => __( 'Help centre', 'yalla' ),
		'title'   => get_the_title(),
		'lead'    => has_excerpt() ? get_the_excerpt() : __( 'Everything about courses, payments and certificates.', 'yalla' ),
		'aside'   => $yalla_search,
	)
);
?>
<div class="yl-wrap yl-sec-sm yl-faqpage">
	<?php if ( $yalla_groups ) : ?>
		<?php if ( count( $yalla_groups ) > 1 ) : ?>
	<div class="yl-center" data-yl-tabs>
		<div class="yl-pills is-light" role="tablist" aria-label="<?php esc_attr_e( 'Topics', 'yalla' ); ?>">
			<?php foreach ( $yalla_groups as $yalla_i => $yalla_g ) : ?>
			<button type="button" role="tab" id="yl-ft-<?php echo (int) $yalla_i; ?>" aria-controls="yl-fp-<?php echo (int) $yalla_i; ?>" aria-selected="<?php echo 0 === $yalla_i ? 'true' : 'false'; ?>"<?php echo 0 === $yalla_i ? '' : ' tabindex="-1"'; ?> data-yl-tab><?php echo esc_html( $yalla_g['title'] ? $yalla_g['title'] : __( 'General', 'yalla' ) ); ?> <small><?php echo (int) count( $yalla_g['items'] ); ?></small></button>
			<?php endforeach; ?>
		</div>
		<?php endif; ?>
		<?php foreach ( $yalla_groups as $yalla_i => $yalla_g ) : ?>
		<div class="yl-faqg" role="tabpanel" id="yl-fp-<?php echo (int) $yalla_i; ?>" aria-labelledby="yl-ft-<?php echo (int) $yalla_i; ?>"<?php echo 0 === $yalla_i || 1 === count( $yalla_groups ) ? '' : ' hidden'; ?>>
			<div class="yl-faqg-side">
				<span class="yl-ib is-dark"><?php yalla_theme_e_icon( 'question', 18 ); ?></span>
				<p class="yl-eb"><?php echo esc_html( $yalla_g['title'] ? $yalla_g['title'] : __( 'General', 'yalla' ) ); ?></p>
				<h2 class="yl-h3"><?php echo esc_html( sprintf( /* translators: %d: questions */ _n( '%d question', '%d questions', count( $yalla_g['items'] ), 'yalla' ), count( $yalla_g['items'] ) ) ); ?></h2>
			</div>
			<div class="yl-faq">
				<?php foreach ( $yalla_g['items'] as $yalla_n => $yalla_q ) : ?>
				<details class="yl-q yl-card"<?php echo 0 === $yalla_n ? ' open' : ''; ?>>
					<summary><span><?php echo esc_html( $yalla_q['q'] ); ?></span><?php yalla_theme_e_icon( 'plus', 18, 'yl-q-i' ); ?></summary>
					<div class="yl-prose"><?php echo wp_kses_post( $yalla_q['a'] ); ?></div>
				</details>
				<?php endforeach; ?>
			</div>
		</div>
		<?php endforeach; ?>
		<?php if ( count( $yalla_groups ) > 1 ) : ?>
	</div>
	<?php endif; ?>
	<?php else : ?>
	<div class="yl-prose yl-entry"><?php the_content(); ?></div>
	<?php endif; ?>
	<?php if ( $yalla_contact || $yalla_wa ) : ?>
	<section class="yl-banner yl-panel-card yl-person">
		<div>
			<p class="yl-eb is-hi"><?php esc_html_e( 'Still need help?', 'yalla' ); ?></p>
			<h2 class="yl-h2"><?php echo yalla_theme_accent( __( 'Talk to a {person.}', 'yalla' ), 'yl-hi' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped by yalla_theme_accent(). ?></h2>
		</div>
		<div class="yl-row">
			<?php
			if ( $yalla_wa ) {
				echo '<a class="yl-btn is-cta" href="' . esc_url( 'https://wa.me/' . $yalla_wa ) . '">' . yalla_theme_icon( 'chat', 17 ) . esc_html__( 'WhatsApp', 'yalla' ) . '</a>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- icon markup.
			}
			if ( $yalla_contact ) {
				echo yalla_theme_button( __( 'Contact us', 'yalla' ), $yalla_contact, 'is-ghost' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside.
			}
			?>
		</div>
	</section>
	<?php endif; ?>
</div>
<?php
get_footer();
