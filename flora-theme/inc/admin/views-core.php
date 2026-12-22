<?php
/**
 * Flora Admin › General: the shop's identity, contact and legal details,
 * page builders, and the Yallapp activation.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

add_action(
	'yf_admin_views',
	function () {
		yf_admin_view(
			'general',
			array(
				'title' => __( 'General', 'yalla-flora' ),
				'icon'  => 'settings',
				'group' => 'system',
				'order' => 90,
				'intro' => __( 'Your shop’s name and contact details, the page builders, and the Yallapp activation.', 'yalla-flora' ),
				'tabs'  => array(
					'store'    => array(
						'title'    => __( 'Shop details', 'yalla-flora' ),
						'icon'     => 'shopping-bag',
						'sections' => array(
							array(
								'title'  => __( 'Identity', 'yalla-flora' ),
								'fields' => array(
									array( 'key' => 'store.name', 'type' => 'i18n', 'label' => __( 'Shop name', 'yalla-flora' ), 'desc' => __( 'Shown in emails, structured data and the footer.', 'yalla-flora' ) ),
									array( 'key' => 'store.tagline', 'type' => 'i18n', 'label' => __( 'Tagline', 'yalla-flora' ) ),
									array( 'key' => 'store.logo_light', 'type' => 'image', 'label' => __( 'Logo for dark backgrounds', 'yalla-flora' ), 'desc' => __( 'Used on transparent headers over photos and in the footer. The main logo is set in Header.', 'yalla-flora' ) ),
								),
							),
							array(
								'title'  => __( 'Contact', 'yalla-flora' ),
								'fields' => array(
									array( 'key' => 'store.phone', 'type' => 'text', 'label' => __( 'Phone', 'yalla-flora' ), 'placeholder' => '+212 6 00 00 00 00' ),
									array( 'key' => 'store.whatsapp', 'type' => 'text', 'label' => __( 'WhatsApp number', 'yalla-flora' ), 'desc' => __( 'For the WhatsApp button. International format.', 'yalla-flora' ) ),
									array( 'key' => 'store.email', 'type' => 'email', 'label' => __( 'Email', 'yalla-flora' ) ),
									array( 'key' => 'store.address', 'type' => 'i18n_area', 'label' => __( 'Shop address', 'yalla-flora' ) ),
									array( 'key' => 'store.hours', 'type' => 'i18n', 'label' => __( 'Opening hours', 'yalla-flora' ), 'placeholder' => 'Mon–Sat 9:00–20:00' ),
									array( 'key' => 'store.calling_code', 'type' => 'text', 'label' => __( 'Default country calling code', 'yalla-flora' ), 'desc' => __( 'Added to phone numbers typed without one. Morocco is 212.', 'yalla-flora' ), 'mono' => true ),
									array( 'key' => 'store.map', 'type' => 'url', 'label' => __( 'Map link', 'yalla-flora' ) ),
								),
							),
							array(
								'title'  => __( 'Legal details', 'yalla-flora' ),
								'desc'   => __( 'Used by the privacy policy, terms, cookies, refund and contact pages. Anything left empty is left out.', 'yalla-flora' ),
								'fields' => array(
									array( 'key' => 'store.legal_name', 'type' => 'i18n', 'label' => __( 'Legal name', 'yalla-flora' ), 'desc' => __( 'The company’s registered name. Empty: the legal name set in SEO, or the shop name.', 'yalla-flora' ) ),
									array( 'key' => 'store.legal_form', 'type' => 'i18n', 'label' => __( 'Legal form', 'yalla-flora' ), 'desc' => __( 'For example SARL or SARL AU.', 'yalla-flora' ) ),
									array( 'key' => 'store.rc', 'type' => 'text', 'label' => __( 'Trade register number (RC)', 'yalla-flora' ), 'mono' => true ),
									array( 'key' => 'store.ice', 'type' => 'text', 'label' => __( 'Common company identifier (ICE)', 'yalla-flora' ), 'mono' => true ),
									array( 'key' => 'store.if', 'type' => 'text', 'label' => __( 'Tax identifier (IF)', 'yalla-flora' ), 'mono' => true ),
									array( 'key' => 'store.cndp', 'type' => 'text', 'label' => __( 'CNDP declaration number', 'yalla-flora' ), 'desc' => __( 'Only once your processing has been declared to the CNDP: the privacy policy mentions the declaration only when this is filled in.', 'yalla-flora' ), 'mono' => true ),
									array( 'key' => 'store.payment_provider', 'type' => 'text', 'label' => __( 'Payment provider', 'yalla-flora' ), 'desc' => __( 'The company that processes card payments.', 'yalla-flora' ) ),
									array( 'key' => 'store.host_provider', 'type' => 'text', 'label' => __( 'Hosting provider', 'yalla-flora' ), 'desc' => __( 'The company that hosts the website.', 'yalla-flora' ) ),
									array( 'key' => 'store.messaging_provider', 'type' => 'text', 'label' => __( 'Messaging provider', 'yalla-flora' ), 'desc' => __( 'The service that sends your emails and WhatsApp messages.', 'yalla-flora' ) ),
								),
							),
						),
					),
					'social'   => array(
						'title'    => __( 'Social links', 'yalla-flora' ),
						'icon'     => 'globe',
						'sections' => array(
							array(
								'title'  => __( 'Social networks', 'yalla-flora' ),
								'desc'   => __( 'Leave empty to hide a network.', 'yalla-flora' ),
								'fields' => array_map(
									function ( $k, $n ) {
										return array( 'key' => 'social.' . $k, 'type' => 'url', 'label' => $n );
									},
									array_keys( yf_social_networks() ),
									array_values( yf_social_networks() )
								),
							),
						),
					),
					'builders' => array(
						'title'    => __( 'Page builders', 'yalla-flora' ),
						'icon'     => 'layers',
						'sections' => array(
							array(
								'title'  => __( 'Page builders', 'yalla-flora' ),
								'desc'   => __( 'Every section of the theme works the same in the Yalla Editor and in Elementor. Turn off what you don’t use.', 'yalla-flora' ),
								'fields' => array(
									array( 'key' => 'builders.yalla', 'type' => 'toggle', 'label' => __( 'Yalla Editor', 'yalla-flora' ), 'desc' => __( 'The theme’s own visual builder (needs the Yallapp activation).', 'yalla-flora' ) ),
									array( 'key' => 'builders.elementor', 'type' => 'toggle', 'label' => __( 'Elementor', 'yalla-flora' ), 'desc' => __( 'The flower sections in Elementor’s panel, when Elementor is installed.', 'yalla-flora' ) ),
									array( 'key' => 'builders.gutenberg', 'type' => 'toggle', 'label' => __( 'Block editor', 'yalla-flora' ) ),
								),
							),
							array(
								'title'  => __( 'Flora Admin', 'yalla-flora' ),
								'fields' => array(
									array( 'key' => 'admin.first', 'type' => 'toggle', 'label' => __( 'Open Flora Admin first', 'yalla-flora' ), 'desc' => __( 'After signing in, and when wp-admin is opened, the shop’s managers land here. The WordPress dashboard stays one click away in the WordPress menu.', 'yalla-flora' ) ),
									array(
										'key'     => 'admin.theme',
										'type'    => 'seg',
										'label'   => __( 'Admin colours', 'yalla-flora' ),
										'options' => array(
											'dark'  => __( 'Dark', 'yalla-flora' ),
											'light' => __( 'Light', 'yalla-flora' ),
										),
									),
								),
							),
						),
					),
					'license'  => array(
						'title'  => __( 'Yallapp activation', 'yalla-flora' ),
						'icon'   => 'key-round',
						'render' => 'yf_admin_license_tab',
					),
				),
			)
		);
	}
);

/**
 * The activation tab: state, and the way to the shared licence screen.
 */
function yf_admin_license_tab() {
	$state = function_exists( 'yalla_theme_lic_state' ) ? yalla_theme_lic_state() : 'none';
	$ok    = in_array( $state, array( 'active', 'grace' ), true );
	?>
	<div class="yl-tile yl-card">
		<h2 class="yl-h2"><?php esc_html_e( 'Yallapp activation', 'yalla-flora' ); ?></h2>
		<p class="yl-mut"><?php esc_html_e( 'Yalla Flora is activated with your Yallapp code (the same code as Yalla LMS when you have it). The code opens the Yalla Editor, the template gallery and updates.', 'yalla-flora' ); ?></p>
		<div class="yl-alert <?php echo $ok ? 'ok' : 'w'; ?>" style="align-items:center">
			<?php yf_ui_e_icon( $ok ? 'circle-check' : 'triangle-alert', 18 ); ?>
			<span style="flex:1"><?php echo $ok ? esc_html__( 'Activated. Everything is open.', 'yalla-flora' ) : esc_html__( 'Not activated yet.', 'yalla-flora' ); ?></span>
			<a class="yl-btn" href="<?php echo esc_url( admin_url( 'themes.php?page=' . YALLA_THEME_LIC_PAGE ) ); ?>"><?php echo $ok ? esc_html__( 'Manage', 'yalla-flora' ) : esc_html__( 'Activate', 'yalla-flora' ); ?></a>
		</div>
	</div>
	<?php
}
