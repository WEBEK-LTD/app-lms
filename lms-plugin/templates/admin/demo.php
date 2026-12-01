<?php
/**
 * Demo content: import sample courses and pages, or remove them before going live.
 *
 * @package YallaLMS
 */

use YallaLMS\UI;
use YallaLMS\Demo\Demo;
use YallaLMS\Demo\Photos;
use YallaLMS\Admin\Yalla_Admin;
use YallaLMS\Courses\Post_Types;

defined( 'ABSPATH' ) || exit;

$yl_rec   = Demo::record();
$yl_ok    = Demo::available();
$yl_lang  = Demo::language();
$yl_theme = function_exists( 'yalla_theme_starter_run' );
$yl_tpls  = function_exists( 'yalla_theme_tpl_all' ) && current_user_can( 'edit_theme_options' );
?>
<div class="yl-hd"><div><div class="yl-mut" style="font-size:14px"><a href="<?php echo esc_url( Yalla_Admin::url( 'settings' ) ); ?>"><?php esc_html_e( 'Settings', 'yalla-lms' ); ?></a></div><h1 class="yl-h1"><?php esc_html_e( 'Demo content', 'yalla-lms' ); ?></h1></div></div>

<div class="yl-demo">
<?php if ( $yl_tpls ) : ?>
	<a class="yl-alert yl-demo-tpl" href="<?php echo esc_url( admin_url( 'themes.php?page=yalla-templates' ) ); ?>"><?php UI::e_icon( 'palette', 17 ); ?><div><b><?php esc_html_e( 'Starter templates', 'yalla-lms' ); ?></b><div class="yl-mut"><?php esc_html_e( 'Six complete designs for different kinds of academies, each with its own sample courses, pages and photos. Preview and import them in Appearance › Yalla Templates.', 'yalla-lms' ); ?></div></div><?php UI::e_icon( 'arrow-right', 16 ); ?></a>
<?php endif; ?>
<?php if ( ! $yl_rec ) : ?>
	<section class="yl-tile yl-card">
		<div class="yl-h2"><?php esc_html_e( 'Import demo content', 'yalla-lms' ); ?></div>
		<p class="yl-mut yl-demo-lead"><?php esc_html_e( 'Fills the site with sample courses, lessons, exams, instructors and pages, so it looks and works like the finished design. Remove all of it in one click before you go live.', 'yalla-lms' ); ?></p>
		<ul class="yl-demo-counts">
			<?php foreach ( Demo::counts() as $yl_k => $yl_n ) : ?>
			<li><?php echo esc_html( Demo::count_label( $yl_k, $yl_n ) ); ?></li>
			<?php endforeach; ?>
			<?php if ( $yl_theme ) : ?>
			<li><?php esc_html_e( 'The theme’s pages and menus', 'yalla-lms' ); ?></li>
			<?php endif; ?>
		</ul>
		<p class="yl-mut yl-demo-note"><?php esc_html_e( 'Paid courses get their WooCommerce products. Your own courses, students and orders are never changed.', 'yalla-lms' ); ?>
			<?php esc_html_e( 'The default template’s photos are included with Yalla LMS; the other templates’ photos are downloaded from Yallapp during the import.', 'yalla-lms' ); ?>
			<?php if ( ! $yl_theme ) : ?>
				<?php esc_html_e( 'Activate the Yalla theme first to also get its pages, menus and the learning path.', 'yalla-lms' ); ?>
			<?php endif; ?>
		</p>
		<?php if ( is_wp_error( $yl_ok ) ) : ?>
		<div class="yl-alert w"><?php UI::e_icon( 'triangle-alert', 17 ); ?><span><?php echo esc_html( $yl_ok->get_error_message() ); ?></span></div>
		<?php else : ?>
		<form class="yl-demo-form" method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
			<input type="hidden" name="action" value="yalla_demo_import">
			<?php wp_nonce_field( 'yalla_demo_import' ); ?>
			<label for="yl-demo-template"><span><?php esc_html_e( 'Template', 'yalla-lms' ); ?></span>
				<select id="yl-demo-template" class="yl-field" name="template">
					<?php
					foreach ( Demo::templates() as $yl_t ) :
						$yl_ph = Photos::info( $yl_t );
						?>
					<option value="<?php echo esc_attr( $yl_t ); ?>">
						<?php
						echo esc_html(
							$yl_ph['bundled'] || $yl_ph['present'] || ! $yl_ph['size'] ? Demo::template_name( $yl_t )
							/* translators: 1: template name, 2: download size such as "2.5 MB" */
							: sprintf( __( '%1$s (photos downloaded during import, %2$s)', 'yalla-lms' ), Demo::template_name( $yl_t ), size_format( $yl_ph['size'], 1 ) )
						);
						?>
					</option>
					<?php endforeach; ?>
				</select>
			</label>
			<label for="yl-demo-lang"><span><?php esc_html_e( 'Content language', 'yalla-lms' ); ?></span>
				<select id="yl-demo-lang" class="yl-field" name="lang">
					<option value="en" <?php selected( 'en', $yl_lang ); ?>><?php esc_html_e( 'English', 'yalla-lms' ); ?></option>
					<option value="ar" <?php selected( 'ar', $yl_lang ); ?>><?php esc_html_e( 'Arabic', 'yalla-lms' ); ?></option>
				</select>
			</label>
			<button class="yl-btn pri" type="submit"><?php UI::e_icon( 'import', 16 ); ?><?php esc_html_e( 'Import demo content', 'yalla-lms' ); ?></button>
		</form>
		<?php endif; ?>
	</section>
<?php else : ?>
	<?php $yl_counts = Demo::counts( $yl_rec ); ?>
	<section class="yl-tile yl-card">
		<div class="yl-h2"><?php esc_html_e( 'Demo content is on this site', 'yalla-lms' ); ?><span class="yl-tag"><?php echo esc_html( Demo::template_name( Demo::current_template( $yl_rec ) ) ); ?></span><span class="yl-tag"><?php echo esc_html( 'ar' === $yl_rec['lang'] ? __( 'Arabic', 'yalla-lms' ) : __( 'English', 'yalla-lms' ) ); ?></span></div>
		<p class="yl-mut yl-demo-lead">
			<?php
			/* translators: %s: date and time */
			echo esc_html( sprintf( __( 'Imported %s. Remove it before you go live; your own content stays.', 'yalla-lms' ), wp_date( get_option( 'date_format' ) . ' ' . get_option( 'time_format' ), (int) $yl_rec['at'] ) ) );
			?>
		</p>
		<?php
		$yl_courses = isset( $yl_rec['items']['posts'][ Post_Types::COURSE ] ) ? array_filter( array_map( 'get_post', $yl_rec['items']['posts'][ Post_Types::COURSE ] ) ) : array();
		foreach ( $yl_courses as $yl_c ) :
			?>
		<a class="yl-li" href="<?php echo esc_url( get_permalink( $yl_c ) ); ?>"><?php UI::e_icon( 'book-open', 16 ); ?><div class="t"><b><?php echo esc_html( get_the_title( $yl_c ) ); ?></b></div><?php UI::e_icon( 'external-link', 14 ); ?></a>
		<?php endforeach; ?>
		<?php if ( Demo::photos_failed( $yl_rec ) ) : ?>
		<div class="yl-alert w" data-yl-photos-failed style="margin-top:14px;align-items:center"><?php UI::e_icon( 'triangle-alert', 17 ); ?><span style="flex:1"><?php esc_html_e( 'Photos for this template could not be downloaded, so drawn covers were used.', 'yalla-lms' ); ?></span>
			<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>" style="margin:0">
				<input type="hidden" name="action" value="yalla_demo_photos">
				<?php wp_nonce_field( 'yalla_demo_photos' ); ?>
				<button class="yl-btn" type="submit" <?php disabled( is_wp_error( $yl_ok ) ); ?>><?php UI::e_icon( 'download', 16 ); ?><?php esc_html_e( 'Download photos again', 'yalla-lms' ); ?></button>
			</form>
		</div>
		<?php endif; ?>
		<a class="yl-btn" href="<?php echo esc_url( home_url( '/' ) ); ?>" style="margin-top:14px"><?php UI::e_icon( 'globe', 16 ); ?><?php esc_html_e( 'View the site', 'yalla-lms' ); ?></a>
	</section>

	<section class="yl-tile yl-card yl-demo-remove">
		<div class="yl-h2"><?php esc_html_e( 'Remove demo content', 'yalla-lms' ); ?></div>
		<p class="yl-mut yl-demo-lead"><?php esc_html_e( 'This permanently deletes the following, including their images, WooCommerce products, enrolments and exam results. Nothing else on the site is touched.', 'yalla-lms' ); ?></p>
		<ul class="yl-demo-counts">
			<?php foreach ( $yl_counts as $yl_k => $yl_n ) : ?>
			<li><?php echo esc_html( Demo::count_label( $yl_k, $yl_n ) ); ?></li>
			<?php endforeach; ?>
		</ul>
		<form class="yl-demo-form" method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
			<input type="hidden" name="action" value="yalla_demo_remove">
			<?php wp_nonce_field( 'yalla_demo_remove' ); ?>
			<label class="yl-demo-check"><input type="checkbox" name="confirm" value="1" required> <span><?php esc_html_e( 'Yes, delete the demo content listed above.', 'yalla-lms' ); ?></span></label>
			<button class="yl-btn danger" type="submit" <?php disabled( is_wp_error( $yl_ok ) ); ?>><?php UI::e_icon( 'trash-2', 16 ); ?><?php esc_html_e( 'Remove demo content', 'yalla-lms' ); ?></button>
		</form>
	</section>
<?php endif; ?>
</div>
