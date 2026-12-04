<?php
/**
 * Exam settings › Integrations: one card per service, in five tabs
 * (Payments, Mailing lists, Automation, Bot check, Activity). Keys are shown
 * masked, every card says whether it works, and most have a test button.
 * The general settings tab "Integrations" opens this screen.
 *
 * @package YallaExams
 */

namespace YallaExams\Integrations;

use YallaExams\Core\Access;
use YallaExams\Core\Admin;
use YallaExams\Core\Lms;
use YallaExams\Core\Registry;
use YallaExams\Core\Settings;
use YallaExams\Core\UI;
use YallaExams\Integrations\Lists\Aweber;
use YallaExams\Payments\Edd;
use YallaExams\Payments\Paywall;
use YallaExams\Payments\Woo;
use YallaExams\Settings\Fields as Rows;

defined( 'ABSPATH' ) || exit;

final class Screen {

	const VIEW = 'exams-integrations';

	/** Placeholders for secret rows that hold an address, not a key. */
	const PLACEHOLDERS = array(
		'zapier_webhook' => 'https://hooks.zapier.com/hooks/catch/…',
		'slack_webhook'  => 'https://hooks.slack.com/services/…',
	);

	public function register() {
		add_filter( 'yalla_exams_admin_views', array( $this, 'view' ) );
		add_action( 'admin_init', array( $this, 'redirect_old_tab' ), 2 );
		add_action( 'admin_post_yalla_exams_save_integrations', array( $this, 'save' ) );
		add_action( 'admin_post_yalla_exams_connect', array( $this, 'connect' ) );
		add_action( 'admin_post_yalla_exams_disconnect', array( $this, 'disconnect' ) );
	}

	public function view( $views ) {
		$views[ self::VIEW ] = array(
			'label'    => __( 'Integrations', 'yalla-exams' ),
			'icon'     => 'plug',
			'cap'      => array( Access::class, 'can_configure' ),
			'render'   => array( __CLASS__, 'render' ),
			'licensed' => false,
			'group'    => 'system',
		);
		return $views;
	}

	/** Exam settings › Integrations (the generic list of fields) opens this screen. */
	public function redirect_old_tab() {
		// phpcs:disable WordPress.Security.NonceVerification -- reading which screen is asked for.
		$page = isset( $_GET['page'] ) ? sanitize_key( wp_unslash( $_GET['page'] ) ) : '';
		$view = isset( $_GET['view'] ) ? sanitize_key( wp_unslash( $_GET['view'] ) ) : '';
		$tab  = isset( $_GET['tab'] ) ? sanitize_key( wp_unslash( $_GET['tab'] ) ) : '';
		// phpcs:enable
		if ( 'exams-settings' === $view && 'integrations' === $tab && in_array( $page, array( Admin::SLUG, Lms::admin_slug() ), true ) && '' !== $page ) {
			wp_safe_redirect( Admin::url( self::VIEW ) );
			exit;
		}
	}

	/** Tabs: id => label, icon. */
	public static function tabs() {
		return array(
			'payments'   => array( __( 'Payments', 'yalla-exams' ), 'credit-card' ),
			'lists'      => array( __( 'Mailing lists', 'yalla-exams' ), 'mail' ),
			'automation' => array( __( 'Automation', 'yalla-exams' ), 'refresh-cw' ),
			'captcha'    => array( __( 'Bot check', 'yalla-exams' ), 'shield-check' ),
			'log'        => array( __( 'Activity', 'yalla-exams' ), 'history' ),
		);
	}

	/**
	 * The cards of a tab: id => array( name, icon, keys[], status[tone,text], about, extra callable ).
	 *
	 * @param string $tab Tab.
	 * @return array
	 */
	public static function cards( $tab ) {
		$cards = array();
		if ( 'payments' === $tab ) {
			$cards['prices'] = array(
				'name'  => __( 'Prices', 'yalla-exams' ),
				'icon'  => 'percent',
				'keys'  => array( 'payment_currency' ),
				'about' => __( 'Each exam sets its price and the ways to pay in its own Integrations tab. Inside a course, exams are never sold on their own.', 'yalla-exams' ),
			);
			$events          = array(
				'stripe'   => 'checkout.session.completed, checkout.session.async_payment_succeeded, checkout.session.async_payment_failed, charge.refunded',
				'paypal'   => 'CHECKOUT.ORDER.APPROVED, PAYMENT.CAPTURE.COMPLETED, PAYMENT.CAPTURE.REFUNDED, PAYMENT.CAPTURE.REVERSED',
				'razorpay' => 'payment_link.paid, refund.processed',
			);
			$keys            = array(
				'stripe'   => array( 'stripe_secret_key', 'stripe_webhook_secret' ),
				'paypal'   => array( 'paypal_client_id', 'paypal_secret', 'paypal_mode', 'paypal_webhook_id' ),
				'razorpay' => array( 'razorpay_key_id', 'razorpay_key_secret', 'razorpay_webhook_secret' ),
			);
			$about           = array(
				'stripe'   => __( 'Card payments on Stripe Checkout. Use a secret key (sk_…) or a restricted key that can write Checkout Sessions.', 'yalla-exams' ),
				'paypal'   => __( 'PayPal Checkout. Make an app in the PayPal developer dashboard and paste its client ID and secret.', 'yalla-exams' ),
				'razorpay' => __( 'Razorpay Payment Links (cards, UPI, netbanking). Paste the key ID and secret from Razorpay › Account › API keys.', 'yalla-exams' ),
			);
			foreach ( Paywall::gateways() as $k => $g ) {
				$cards[ $k ] = array(
					'name'    => $g->name(),
					'icon'    => 'paypal' === $k ? 'wallet' : 'credit-card',
					'keys'    => array_merge( $keys[ $k ] ?? array(), array( $k . '_terms', $k . '_period', $k . '_period_unit', $k . '_attempts' ) ),
					'status'  => $g->ready() ? array( 'ok', __( 'Ready', 'yalla-exams' ) ) : array( '', __( 'Not set up', 'yalla-exams' ) ),
					'about'   => $about[ $k ] ?? '',
					'test'    => $k,
					'webhook' => array( $g->webhook_url(), $events[ $k ] ?? '' ),
				);
			}
			$cards['woocommerce'] = array(
				'name'   => 'WooCommerce',
				'icon'   => 'shopping-bag',
				'keys'   => Woo::active() ? array( 'woocommerce_terms', 'woocommerce_period', 'woocommerce_period_unit', 'woocommerce_attempts' ) : array(),
				'status' => Woo::active() ? array( 'ok', __( 'Active', 'yalla-exams' ) ) : array( '', __( 'Plugin not active', 'yalla-exams' ) ),
				'about'  => Lms::active() ? __( 'Exams sold as products go through your store’s checkout, with Yalla LMS’s order rules (automatic completion, cash on delivery on hold).', 'yalla-exams' ) : __( 'Exams sold as products go through your store’s checkout. Paid orders give access; refunds and cancellations take it back.', 'yalla-exams' ),
			);
			$cards['edd']         = array(
				'name'   => 'Easy Digital Downloads',
				'icon'   => 'download',
				'keys'   => array(),
				'status' => Edd::active() ? array( 'ok', __( 'Active', 'yalla-exams' ) ) : array( '', __( 'Plugin not active', 'yalla-exams' ) ),
				'about'  => __( 'People who bought the download picked in an exam can take it.', 'yalla-exams' ),
			);
		} elseif ( 'lists' === $tab ) {
			foreach ( Services::lists() as $k => $svc ) {
				$borrowed = false;
				foreach ( $svc->keys() as $key ) {
					$borrowed = $borrowed || Lms_Bridge::borrowed( $key );
				}
				if ( $svc->is_plugin() ) {
					$status = $svc->ready() ? array( 'ok', __( 'Active', 'yalla-exams' ) ) : array( '', __( 'Plugin not active', 'yalla-exams' ) );
				} else {
					$status = $svc->ready() ? array( 'ok', $borrowed ? __( 'Uses Yalla LMS’s key', 'yalla-exams' ) : __( 'Connected', 'yalla-exams' ) ) : array( '', __( 'Not set up', 'yalla-exams' ) );
				}
				$cards[ $k ] = array(
					'name'   => $svc->name(),
					'icon'   => 'mail',
					'keys'   => $svc->keys(),
					'status' => $status,
					'about'  => $svc->about(),
					'test'   => $svc->is_plugin() && ! $svc->ready() ? '' : $k,
					'oauth'  => 'aweber' === $k ? 'aweber' : '',
				);
			}
		} elseif ( 'automation' === $tab ) {
			$cards['webhook'] = array(
				'name'   => __( 'Zapier and webhooks', 'yalla-exams' ),
				'icon'   => 'link',
				'keys'   => array( 'zapier_webhook', 'zapier_fields', 'webhook_signing_secret' ),
				'status' => '' !== Automation::webhook_url() ? array( 'ok', Lms_Bridge::borrowed( 'zapier_webhook' ) ? __( 'Uses Yalla LMS’s address', 'yalla-exams' ) : __( 'Ready', 'yalla-exams' ) ) : array( '', __( 'Not set up', 'yalla-exams' ) ),
				'about'  => __( 'Each finished exam is sent as JSON to the address: a Zapier “Catch Hook”, Make, n8n or your own endpoint.', 'yalla-exams' ),
				'test'   => 'webhook',
			);
			$cards['slack']   = array(
				'name'   => 'Slack',
				'icon'   => 'messages-square',
				'keys'   => array( 'slack_client_id', 'slack_secret', 'slack_token', 'slack_webhook' ),
				'status' => Slack::ready() ? array( 'ok', '' !== Slack::token() ? sprintf( /* translators: %s: workspace */ __( 'Connected to %s', 'yalla-exams' ), (string) get_option( 'yalla_exams_slack_team', 'Slack' ) ) : __( 'Ready', 'yalla-exams' ) ) : array( '', __( 'Not set up', 'yalla-exams' ) ),
				'about'  => __( 'A message for each finished exam. Connect the Slack app to choose a channel per exam, or paste one incoming webhook.', 'yalla-exams' ),
				'test'   => 'slack',
				'oauth'  => 'slack',
			);
			$email            = Google::account_email( Automation::sheets_key() );
			$cards['sheets']  = array(
				'name'   => 'Google Sheets',
				'icon'   => 'file-text',
				'keys'   => array( 'google_service_account' ),
				'status' => Automation::sheets_ready() ? array( 'ok', Lms_Bridge::borrowed( 'google_service_account' ) ? __( 'Uses Yalla LMS’s account', 'yalla-exams' ) : __( 'Ready', 'yalla-exams' ) ) : array( '', __( 'Not set up', 'yalla-exams' ) ),
				/* translators: %s: service account email */
				'about'  => '' !== $email ? sprintf( __( 'A row for each finished exam. Share each spreadsheet with %s as an editor.', 'yalla-exams' ), $email ) : __( 'A row for each finished exam, in the spreadsheet each exam names.', 'yalla-exams' ),
				'test'   => 'sheets',
			);
			$cards['automator'] = array(
				'name'   => 'Uncanny Automator',
				'icon'   => 'sparkles',
				'keys'   => array(),
				'status' => class_exists( '\\Uncanny_Automator\\Integration' ) ? array( 'ok', __( 'Active', 'yalla-exams' ) ) : array( '', __( 'Plugin not active', 'yalla-exams' ) ),
				'about'  => __( 'Triggers: a user completes, passes or fails an exam, or scores above or below a value. Tokens: exam, score, percent, points, answers, time, form answers and more.', 'yalla-exams' ),
			);
			$cards['gamipress'] = array(
				'name'   => 'GamiPress',
				'icon'   => 'trophy',
				'keys'   => array(),
				'status' => Points::gamipress() ? array( 'ok', __( 'Active', 'yalla-exams' ) ) : array( '', __( 'Plugin not active', 'yalla-exams' ) ),
				'about'  => __( 'Events: complete, pass or fail any or a specific exam. Each exam can also give or take points by score range and per answer.', 'yalla-exams' ),
			);
			$cards['mycred']    = array(
				'name'   => 'myCred',
				'icon'   => 'award',
				'keys'   => array(),
				'status' => Points::mycred() ? array( 'ok', __( 'Active', 'yalla-exams' ) ) : array( '', __( 'Plugin not active', 'yalla-exams' ) ),
				'about'  => __( 'A myCred hook for finishing and passing exams, and points by score range and per answer in each exam.', 'yalla-exams' ),
			);
		} elseif ( 'captcha' === $tab ) {
			$own              = Captcha::lms_has_own();
			$cards['captcha'] = array(
				'name'   => __( 'Bot check', 'yalla-exams' ),
				'icon'   => 'shield-check',
				'keys'   => array( 'captcha_provider', 'recaptcha_site_key', 'recaptcha_secret_key', 'recaptcha_score', 'recaptcha_language', 'recaptcha_theme', 'turnstile_site_key', 'turnstile_secret_key' ),
				'status' => $own ? array( 'brand', __( 'Yalla LMS’s check is used', 'yalla-exams' ) ) : ( '' !== Captcha::provider() ? array( 'ok', __( 'Ready', 'yalla-exams' ) ) : array( '', __( 'Not set up', 'yalla-exams' ) ) ),
				'about'  => $own ? __( 'Yalla LMS already has a bot check set up, so exams that turn it on use that one. The keys below are used without Yalla LMS.', 'yalla-exams' ) : __( 'Exams that turn on the bot check ask for it before the start. reCAPTCHA v3 and Turnstile are usually invisible.', 'yalla-exams' ),
			);
		}
		/**
		 * The cards of a tab of the Integrations screen.
		 *
		 * @param array  $cards id => card.
		 * @param string $tab   Tab.
		 */
		return (array) apply_filters( 'yalla_exams_integration_cards', $cards, $tab );
	}

	/** The general setting keys a tab saves. */
	public static function tab_keys( $tab ) {
		$keys = array();
		foreach ( self::cards( $tab ) as $c ) {
			$keys = array_merge( $keys, (array) ( $c['keys'] ?? array() ) );
		}
		return array_values( array_intersect( array_unique( $keys ), array_keys( Registry::general_fields() ) ) );
	}

	/** Loads the screen's script and style. */
	public static function assets() {
		wp_enqueue_style( 'yalla-exams-wp6', plugins_url( 'assets/admin.css', __FILE__ ), array( 'yalla-exams-admin' ), YALLA_EXAMS_VERSION );
		wp_enqueue_script( 'yalla-exams-wp6', plugins_url( 'assets/admin.js', __FILE__ ), array( 'wp-i18n' ), YALLA_EXAMS_VERSION, true );
		wp_set_script_translations( 'yalla-exams-wp6', 'yalla-exams', YALLA_EXAMS_DIR . 'languages' );
		wp_localize_script(
			'yalla-exams-wp6',
			'yallaExamsWp6',
			array(
				'rest'  => esc_url_raw( rest_url( 'yalla-exams/v1/pay/' ) ),
				'nonce' => wp_create_nonce( 'wp_rest' ),
			)
		);
	}

	public static function render() {
		self::assets();
		$tabs = self::tabs();
		$tab  = isset( $_GET['tab'] ) ? sanitize_key( wp_unslash( $_GET['tab'] ) ) : 'payments'; // phpcs:ignore WordPress.Security.NonceVerification
		$tab  = isset( $tabs[ $tab ] ) ? $tab : 'payments';
		$ro   = ! yalla_exams()->gate()->can_write();
		?>
<div class="yl-hd"><div><div class="yl-mut" style="font-size:14px"><?php esc_html_e( 'Exam settings', 'yalla-exams' ); ?></div><h1 class="yl-h1"><?php esc_html_e( 'Integrations', 'yalla-exams' ); ?></h1></div>
<div class="yw-acts">
		<?php if ( Admin::can_open( 'exams-orders' ) ) : ?>
	<a class="yl-btn" href="<?php echo esc_url( Admin::url( 'exams-orders' ) ); ?>"><?php UI::e_icon( 'receipt', 15 ); ?><?php esc_html_e( 'Exam orders', 'yalla-exams' ); ?></a>
		<?php endif; ?>
	<a class="yl-btn ghost" href="<?php echo esc_url( Admin::url( 'exams-settings' ) ); ?>"><?php UI::e_icon( 'settings', 15 ); ?><?php esc_html_e( 'All settings', 'yalla-exams' ); ?></a>
</div></div>
<div class="yl-tabsbar">
<nav class="yl-ptabs" aria-label="<?php esc_attr_e( 'Integrations', 'yalla-exams' ); ?>">
		<?php foreach ( $tabs as $id => $t ) : ?>
	<a class="<?php echo $id === $tab ? 'on' : ''; ?>" href="<?php echo esc_url( Admin::url( self::VIEW, array( 'tab' => $id ) ) ); ?>"<?php echo $id === $tab ? ' aria-current="page"' : ''; ?>><?php UI::e_icon( $t[1], 16 ); ?><?php echo esc_html( $t[0] ); ?></a>
		<?php endforeach; ?>
</nav>
</div>
		<?php
		if ( 'log' === $tab ) {
			self::log();
			return;
		}
		$fields = Registry::general_fields();
		$values = Settings::for_screen();
		?>
<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>" class="yw-cards" data-yw-form>
	<input type="hidden" name="action" value="yalla_exams_save_integrations">
	<input type="hidden" name="tab" value="<?php echo esc_attr( $tab ); ?>">
		<?php wp_nonce_field( 'yalla_exams_save_integrations' ); ?>
	<fieldset class="yw-fs" <?php disabled( $ro ); ?>>
		<?php foreach ( self::cards( $tab ) as $id => $c ) : ?>
			<?php echo self::card( $id, $c, $fields, $values, $ro ); // phpcs:ignore WordPress.Security.EscapeOutput -- escaped inside. ?>
		<?php endforeach; ?>
	</fieldset>
		<?php if ( self::tab_keys( $tab ) ) : ?>
	<div class="yw-savebar"><span class="yl-mut"><?php esc_html_e( 'Keys are kept on the server and shown masked.', 'yalla-exams' ); ?></span><button class="yl-btn pri" type="submit" <?php disabled( $ro ); ?>><?php UI::e_icon( 'check', 16 ); ?><?php esc_html_e( 'Save', 'yalla-exams' ); ?></button></div>
		<?php endif; ?>
</form>
		<?php
	}

	/**
	 * One service card.
	 *
	 * @param string $id     Card.
	 * @param array  $c      Card.
	 * @param array  $fields Registry.
	 * @param array  $values Values (masked).
	 * @param bool   $ro     Read only.
	 * @return string HTML.
	 */
	public static function card( $id, array $c, array $fields, array $values, $ro ) {
		$st   = isset( $c['status'] ) ? (array) $c['status'] : array();
		$out  = '<section class="yl-tile yw-svc" id="yw-' . esc_attr( $id ) . '" aria-labelledby="yw-h-' . esc_attr( $id ) . '">';
		$out .= '<header class="yw-svc-hd"><span class="yw-ic">' . UI::icon( (string) ( $c['icon'] ?? 'plug' ), 20 ) . '</span><div class="yw-svc-t"><h2 id="yw-h-' . esc_attr( $id ) . '">' . esc_html( $c['name'] ) . '</h2>' . ( ! empty( $c['about'] ) ? '<p>' . esc_html( $c['about'] ) . '</p>' : '' ) . '</div>';
		if ( $st ) {
			$out .= '<span class="yl-tag ' . esc_attr( $st[0] ) . '"><i class="yw-dot" aria-hidden="true"></i>' . esc_html( $st[1] ) . '</span>';
		}
		$out .= '</header>';
		$rows = '';
		foreach ( (array) ( $c['keys'] ?? array() ) as $k ) {
			if ( isset( $fields[ $k ] ) ) {
				$row = Rows::row( $k, $fields[ $k ], $values[ $k ] ?? $fields[ $k ]['default'] );
				if ( isset( self::PLACEHOLDERS[ $k ] ) ) {
					// Secret addresses: the shared row says "Paste key"; say what goes there.
					$row = str_replace( 'placeholder="' . esc_attr__( 'Paste key', 'yalla-exams' ) . '"', 'placeholder="' . esc_attr( self::PLACEHOLDERS[ $k ] ) . '"', $row );
				}
				$rows .= $row;
			}
		}
		if ( '' !== $rows ) {
			$out .= '<div class="yw-svc-body">' . $rows . '</div>';
		}
		if ( ! empty( $c['webhook'] ) ) {
			$out .= '<div class="yw-hook"><div><b>' . esc_html__( 'Webhook address', 'yalla-exams' ) . '</b><span>' . esc_html__( 'Add it in the provider’s dashboard with these events:', 'yalla-exams' ) . ' <code dir="ltr">' . esc_html( $c['webhook'][1] ) . '</code></span></div><div class="yw-copy"><input class="yl-field mono" readonly dir="ltr" value="' . esc_attr( $c['webhook'][0] ) . '" aria-label="' . esc_attr__( 'Webhook address', 'yalla-exams' ) . '"><button class="yl-btn" type="button" data-yw-copy="' . esc_attr( $c['webhook'][0] ) . '">' . UI::icon( 'copy', 15 ) . '<span>' . esc_html__( 'Copy', 'yalla-exams' ) . '</span></button></div></div>';
		}
		$acts = '';
		if ( ! empty( $c['oauth'] ) && ! $ro ) {
			$acts .= self::oauth_buttons( (string) $c['oauth'] );
		}
		if ( ! empty( $c['test'] ) ) {
			$acts .= '<button class="yl-btn" type="button" data-yw-test="' . esc_attr( $c['test'] ) . '">' . UI::icon( 'refresh-cw', 15 ) . '<span>' . esc_html__( 'Test the connection', 'yalla-exams' ) . '</span></button>';
		}
		$last = Log::last( $id );
		if ( '' !== $acts || $last ) {
			$out .= '<footer class="yw-svc-ft">' . $acts . '<span class="yw-out" data-yw-out role="status" aria-live="polite">';
			if ( $last ) {
				/* translators: 1: what happened 2: time ago */
				$out .= '<span class="' . ( $last['ok'] ? 'ok' : 'b' ) . '">' . esc_html( sprintf( __( 'Last: %1$s, %2$s ago', 'yalla-exams' ), $last['ok'] ? $last['what'] : $last['error'], human_time_diff( (int) $last['at'] ) ) ) . '</span>';
			}
			$out .= '</span></footer>';
		}
		return $out . '</section>';
	}

	/** Connect / disconnect buttons of AWeber and Slack (they post to admin-post). */
	private static function oauth_buttons( $svc ) {
		$connected = 'aweber' === $svc ? Aweber::connected() : '' !== Slack::token();
		$action    = $connected ? 'yalla_exams_disconnect' : 'yalla_exams_connect';
		$label     = $connected ? __( 'Disconnect', 'yalla-exams' ) : ( 'aweber' === $svc ? __( 'Connect AWeber', 'yalla-exams' ) : __( 'Add to Slack', 'yalla-exams' ) );
		$url       = wp_nonce_url(
			add_query_arg(
				array(
					'action' => $action,
					'svc'    => $svc,
				),
				admin_url( 'admin-post.php' )
			),
			$action . '_' . $svc
		);
		$redirect  = 'aweber' === $svc ? Aweber::redirect_uri() : Slack::redirect_uri();
		$out       = '<a class="yl-btn' . ( $connected ? ' ghost' : ' pri' ) . '" href="' . esc_url( $url ) . '">' . UI::icon( $connected ? 'log-out' : 'link', 15 ) . '<span>' . esc_html( $label ) . '</span></a>';
		if ( ! $connected ) {
			$out .= '<span class="yw-redirect"><span>' . esc_html__( 'Redirect address for the app:', 'yalla-exams' ) . '</span> <code dir="ltr">' . esc_html( $redirect ) . '</code><button class="yl-btn ghost yl-icon-btn" type="button" data-yw-copy="' . esc_attr( $redirect ) . '" aria-label="' . esc_attr__( 'Copy the redirect address', 'yalla-exams' ) . '">' . UI::icon( 'copy', 14 ) . '</button></span>';
		}
		return $out;
	}

	/** The Activity tab: the last sends of every service. */
	private static function log() {
		$rows = Log::all();
		if ( ! $rows ) {
			echo '<div class="yl-tile yl-card yl-empty yl-empty-lg"><span class="yl-empty-ic">' . UI::icon( 'history', 26 ) . '</span><b>' . esc_html__( 'Nothing sent yet', 'yalla-exams' ) . '</b>' . esc_html__( 'Each time a finished exam is sent to a service, it shows up here.', 'yalla-exams' ) . '</div>'; // phpcs:ignore WordPress.Security.EscapeOutput -- static SVG.
			return;
		}
		echo '<div class="yl-tile"><div class="yl-tbl-wrap"><table class="yl-tbl"><thead><tr><th>' . esc_html__( 'Service', 'yalla-exams' ) . '</th><th>' . esc_html__( 'What', 'yalla-exams' ) . '</th><th>' . esc_html__( 'Result', 'yalla-exams' ) . '</th><th>' . esc_html__( 'When', 'yalla-exams' ) . '</th></tr></thead><tbody>';
		foreach ( $rows as $r ) {
			echo '<tr><td><b>' . esc_html( ucwords( str_replace( '_', ' ', (string) $r['service'] ) ) ) . '</b></td><td>' . esc_html( (string) $r['what'] ) . '</td><td>' . ( $r['ok'] ? '<span class="yl-tag ok">' . esc_html__( 'Sent', 'yalla-exams' ) . '</span>' : '<span class="yl-tag b">' . esc_html__( 'Failed', 'yalla-exams' ) . '</span> <span class="yl-mut">' . esc_html( (string) $r['error'] ) . '</span>' ) . '</td><td class="yl-mut">' . esc_html( wp_date( get_option( 'date_format' ) . ' · ' . get_option( 'time_format' ), (int) $r['at'] ) ) . '</td></tr>';
		}
		echo '</tbody></table></div></div>';
	}

	/* ---------------------------------------------------------------- saving */

	private static function guard() {
		if ( ! Access::can_configure() ) {
			wp_die( esc_html__( 'You can’t change these settings.', 'yalla-exams' ), 403 );
		}
	}

	public function save() {
		check_admin_referer( 'yalla_exams_save_integrations' );
		self::guard();
		$tab = isset( $_POST['tab'] ) ? sanitize_key( wp_unslash( $_POST['tab'] ) ) : 'payments';
		$tab = isset( self::tabs()[ $tab ] ) ? $tab : 'payments';
		if ( ! yalla_exams()->gate()->can_write() ) {
			Admin::flash( array( 'b', __( 'Your Yallapp plan for Yalla Exams isn’t active, so settings can’t be changed.', 'yalla-exams' ) ) );
		} else {
			$in     = isset( $_POST['s'] ) && is_array( $_POST['s'] ) ? wp_unslash( $_POST['s'] ) : array(); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- each value goes through Sanitizer::field() by its registry type in Settings::save().
			$fields = Registry::general_fields();
			$keep   = array();
			foreach ( self::tab_keys( $tab ) as $k ) {
				if ( array_key_exists( $k, $in ) ) {
					$keep[ $k ] = $in[ $k ];
				} elseif ( 'checks' === $fields[ $k ]['type'] ) {
					$keep[ $k ] = array();
				}
			}
			$r = Settings::save( $keep );
			Admin::flash( is_wp_error( $r ) ? array( 'b', $r->get_error_message() ) : array( 'ok', __( 'Settings saved.', 'yalla-exams' ) ) );
		}
		wp_safe_redirect( Admin::url( self::VIEW, array( 'tab' => $tab ) ) );
		exit;
	}

	/** admin-post: starts AWeber's or Slack's sign-in. */
	public function connect() {
		check_admin_referer( 'yalla_exams_connect' );
		self::guard();
		$svc = isset( $_GET['svc'] ) ? sanitize_key( wp_unslash( $_GET['svc'] ) ) : '';
		$tab = 'aweber' === $svc ? 'lists' : 'automation';
		$url = 'aweber' === $svc ? Aweber::connect_url( get_current_user_id() ) : ( 'slack' === $svc ? Slack::connect_url( get_current_user_id() ) : '' );
		if ( '' === $url || ! yalla_exams()->gate()->can_write() ) {
			Admin::flash( array( 'b', '' === $url ? __( 'Save the app’s client ID and secret first.', 'yalla-exams' ) : __( 'Your Yallapp plan for Yalla Exams isn’t active, so settings can’t be changed.', 'yalla-exams' ) ) );
			wp_safe_redirect( Admin::url( self::VIEW, array( 'tab' => $tab ) ) );
			exit;
		}
		wp_redirect( $url ); // phpcs:ignore WordPress.Security.SafeRedirect.wp_redirect_wp_redirect -- the provider's own consent page, built from a fixed host.
		exit;
	}

	public function disconnect() {
		check_admin_referer( 'yalla_exams_disconnect' );
		self::guard();
		$svc = isset( $_GET['svc'] ) ? sanitize_key( wp_unslash( $_GET['svc'] ) ) : '';
		if ( yalla_exams()->gate()->can_write() ) {
			if ( 'aweber' === $svc ) {
				Aweber::disconnect();
			} elseif ( 'slack' === $svc ) {
				Settings::save( array( 'slack_token' => '' ) );
				delete_option( 'yalla_exams_slack_team' );
			}
			Services::forget( 'aweber' === $svc ? 'aweber' : 'slack_conversations' );
			Admin::flash( array( 'ok', __( 'Disconnected.', 'yalla-exams' ) ) );
		}
		wp_safe_redirect( Admin::url( self::VIEW, array( 'tab' => 'aweber' === $svc ? 'lists' : 'automation' ) ) );
		exit;
	}
}
