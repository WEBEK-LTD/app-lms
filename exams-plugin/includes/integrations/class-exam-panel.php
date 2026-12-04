<?php
/**
 * An exam's payments and integrations, on one screen
 * (view exams-exam-integrations&id=). Self-contained: the exam builder links
 * here until it shows these settings in its own Integrations tab.
 *
 * Saves through Exam::save_settings() with only the keys shown here.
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
use YallaExams\Models\Exam;
use YallaExams\Payments\Edd;
use YallaExams\Payments\Money;
use YallaExams\Payments\Paywall;
use YallaExams\Payments\Woo;
use YallaExams\Settings\Fields as Rows;

defined( 'ABSPATH' ) || exit;

final class Exam_Panel {

	const VIEW = 'exams-exam-integrations';

	public function register() {
		add_filter( 'yalla_exams_admin_views', array( $this, 'view' ) );
		add_action( 'admin_post_yalla_exams_save_exam_integrations', array( $this, 'save' ) );
		add_filter( 'yalla_exams_builder_boot', array( $this, 'builder_link' ) );
	}

	public function view( $views ) {
		$views[ self::VIEW ] = array(
			'label'    => __( 'Exam payments and integrations', 'yalla-exams' ),
			'icon'     => 'plug',
			'cap'      => 'edit_yalla_exams',
			'render'   => array( __CLASS__, 'render' ),
			'nav'      => false,
			'licensed' => false,
		);
		return $views;
	}

	/** The builder gets this screen's address (for its Integrations tab). */
	public function builder_link( $boot ) {
		$id = isset( $boot['exam']['id'] ) ? (int) $boot['exam']['id'] : 0;
		if ( $id ) {
			$boot['integrationsUrl'] = Admin::url( self::VIEW, array( 'id' => $id ) );
		}
		return $boot;
	}

	/**
	 * The sections: id => array( title, icon, about, keys[], missing ).
	 *
	 * @return array
	 */
	public static function sections() {
		$out = array(
			'sell' => array(
				'title' => __( 'Selling this exam', 'yalla-exams' ),
				'icon'  => 'credit-card',
				'about' => __( 'The price is used by each way to pay that has no amount of its own.', 'yalla-exams' ),
				'keys'  => array( 'price', 'currency', 'payment_terms', 'payment_period', 'payment_period_unit', 'payment_attempts', 'exam_payment_type' ),
			),
		);
		foreach ( Paywall::gateways() as $k => $g ) {
			$out[ $k ] = array(
				'title'   => $g->name(),
				'icon'    => 'paypal' === $k ? 'wallet' : 'credit-card',
				'keys'    => array( $k . '_on', 'exam_' . $k . '_amount', 'exam_' . $k . '_currency', 'exam_' . $k . '_message' ),
				'missing' => $g->ready() ? '' : $g->missing(),
			);
		}
		$out['woocommerce'] = array(
			'title'   => 'WooCommerce',
			'icon'    => 'shopping-bag',
			'keys'    => array( 'woocommerce_on', 'exam_woocommerce_method', 'exam_woocommerce_title', 'exam_woocommerce_price', 'exam_woocommerce_category', 'exam_woocommerce_product', 'exam_woocommerce_redirect', 'exam_woocommerce_message', 'exam_woocommerce_processing_message', 'exam_woocommerce_list' ),
			'missing' => Woo::active() ? '' : __( 'WooCommerce isn’t active.', 'yalla-exams' ),
		);
		$out['edd']         = array(
			'title'   => 'Easy Digital Downloads',
			'icon'    => 'download',
			'keys'    => array( 'edd_purchased_access' ),
			'missing' => Edd::active() ? '' : __( 'Easy Digital Downloads isn’t active.', 'yalla-exams' ),
		);
		$lists              = array();
		foreach ( Services::lists() as $k => $svc ) {
			$lists[] = $svc::ON;
			$lists[] = $svc::LIST_KEY;
			if ( 'mailchimp' === $k ) {
				array_push( $lists, 'exam_double_optin', 'tags_interval_on', 'mailchimp_interval_tags' );
			} elseif ( 'activecampaign' === $k ) {
				$lists[] = 'exam_active_camp_automation';
			} elseif ( 'aweber' === $k ) {
				$lists[] = 'aweber_account_id';
			}
		}
		$out['lists']      = array(
			'title' => __( 'Mailing lists', 'yalla-exams' ),
			'icon'  => 'mail',
			'about' => __( 'Takers with an email are added when their result is ready. Yalla LMS’s marketing consent is respected.', 'yalla-exams' ),
			'keys'  => $lists,
		);
		$out['automation'] = array(
			'title' => __( 'Automation', 'yalla-exams' ),
			'icon'  => 'refresh-cw',
			'keys'  => array( 'zapier_on', 'slack_on', 'exam_slack_conversation', 'google_sheets_on', 'exam_spreadsheet_id', 'exam_sheet_name', 'exam_google_sheet_custom_fields' ),
		);
		$pts               = array();
		foreach ( array( 'gamipress', 'mycred' ) as $p ) {
			if ( ( 'gamipress' === $p && Points::gamipress() ) || ( 'mycred' === $p && Points::mycred() ) ) {
				$k   = Points::keys( $p );
				$pts = array_merge( $pts, array( $k['range_on'], $k['range'], $k['type'], $k['pass'], $k['answer_on'], $k['right'], $k['wrong'], $k['answer_type'] ) );
			}
		}
		$out['points']  = array(
			'title'   => __( 'Points', 'yalla-exams' ),
			'icon'    => 'trophy',
			'keys'    => $pts,
			'missing' => $pts ? '' : __( 'GamiPress and myCred aren’t active.', 'yalla-exams' ),
		);
		$out['captcha'] = array(
			'title'   => __( 'Bot check', 'yalla-exams' ),
			'icon'    => 'shield-check',
			'keys'    => array( 'recaptcha_on' ),
			'missing' => '' === Captcha::provider() && ! Captcha::lms_has_own() ? __( 'Add the bot check keys in Integrations first.', 'yalla-exams' ) : '',
		);
		return $out;
	}

	/** Every key the screen saves. */
	public static function keys() {
		$keys = array();
		foreach ( self::sections() as $s ) {
			$keys = array_merge( $keys, $s['keys'] );
		}
		return array_values( array_intersect( array_unique( $keys ), array_keys( Registry::exam_fields() ) ) );
	}

	/** Choices of a picker that are not fixed options. */
	private static function choices( $key, array $f ) {
		if ( ! empty( $f['remote'] ) ) {
			if ( 'gamipress_types' === $f['remote'] ) {
				return Points::gp_types();
			}
			if ( 'mycred_types' === $f['remote'] ) {
				return Points::mc_types();
			}
			return Services::cached( (string) $f['remote'] );
		}
		if ( 'exam_woocommerce_product' === $key ) {
			return Woo::product_choices();
		}
		if ( 'edd_purchased_access' === $key ) {
			return Edd::choices();
		}
		return null;
	}

	/**
	 * One field row (registry rows, plus pickers and rows of values).
	 *
	 * @param string $key Key.
	 * @param array  $f   Field.
	 * @param mixed  $v   Value.
	 * @return string HTML.
	 */
	public static function row( $key, array $f, $v ) {
		$choices = self::choices( $key, $f );
		if ( null !== $choices ) {
			$show = ! empty( $f['show_if'] ) ? ' data-ye-show-if="' . esc_attr( wp_json_encode( $f['show_if'] ) ) . '"' : '';
			$opts = array( '' => __( '— Choose —', 'yalla-exams' ) ) + array_map( 'strval', $choices );
			if ( '' !== (string) $v && '0' !== (string) $v && ! isset( $opts[ (string) $v ] ) ) {
				$opts[ (string) $v ] = (string) $v;
			}
			$out = '<div class="yl-f" data-ye-key="' . esc_attr( $key ) . '"' . $show . '><div class="lb"><b>' . esc_html( $f['label'] ) . '</b>' . ( '' !== $f['help'] ? '<span>' . esc_html( $f['help'] ) . '</span>' : '' ) . '</div><div class="yw-pick"><select class="yl-field" id="ye-' . esc_attr( str_replace( '_', '-', $key ) ) . '" name="s[' . esc_attr( $key ) . ']" aria-label="' . esc_attr( $f['label'] ) . '"' . ( ! empty( $f['remote'] ) ? ' data-yw-remote="' . esc_attr( $f['remote'] ) . '"' : '' ) . '>';
			foreach ( $opts as $val => $label ) {
				$out .= '<option value="' . esc_attr( $val ) . '" ' . selected( (string) $v, (string) $val, false ) . '>' . esc_html( $label ) . '</option>';
			}
			$out .= '</select>';
			if ( ! empty( $f['remote'] ) && ! in_array( $f['remote'], array( 'gamipress_types', 'mycred_types' ), true ) ) {
				$out .= '<button class="yl-btn yl-icon-btn" type="button" data-yw-load="' . esc_attr( $f['remote'] ) . '" aria-label="' . esc_attr__( 'Load the lists again', 'yalla-exams' ) . '" title="' . esc_attr__( 'Load the lists again', 'yalla-exams' ) . '">' . UI::icon( 'refresh-cw', 15 ) . '</button>';
			}
			return $out . '</div></div>';
		}
		if ( 'list' === $f['type'] && ! empty( $f['fields'] ) ) {
			return self::rows( $key, $f, is_array( $v ) ? $v : array() );
		}
		return Rows::row( $key, $f, $v );
	}

	/** Rows of values (from, to, …) edited in place. */
	private static function rows( $key, array $f, array $rows ) {
		$show  = ! empty( $f['show_if'] ) ? ' data-ye-show-if="' . esc_attr( wp_json_encode( $f['show_if'] ) ) . '"' : '';
		$names = array(
			'min'     => __( 'From %', 'yalla-exams' ),
			'max'     => __( 'To %', 'yalla-exams' ),
			'tag'     => __( 'Tags', 'yalla-exams' ),
			'points'  => __( 'Points', 'yalla-exams' ),
			'deduct'  => __( 'Take away', 'yalla-exams' ),
			'product' => __( 'Product ID', 'yalla-exams' ),
		);
		$one   = function ( $i, array $r ) use ( $key, $f, $names ) {
			$h = '<div class="yw-r">';
			foreach ( $f['fields'] as $c => $t ) {
				$name  = 's[' . $key . '][' . $i . '][' . $c . ']';
				$label = $names[ $c ] ?? $c;
				$val   = $r[ $c ] ?? '';
				if ( 'toggle' === $t ) {
					$h .= '<label class="yw-chk"><input type="checkbox" name="' . esc_attr( $name ) . '" value="1" ' . checked( ! empty( $val ), true, false ) . '><span>' . esc_html( $label ) . '</span></label>';
				} else {
					$h .= '<label class="yw-c ' . esc_attr( 'number' === $t ? 'n' : 't' ) . '"><span>' . esc_html( $label ) . '</span><input class="yl-field" ' . ( 'number' === $t ? 'type="number" step="any"' : 'type="text"' ) . ' name="' . esc_attr( $name ) . '" value="' . esc_attr( is_scalar( $val ) ? (string) ( 'number' === $t && '' !== $val ? (float) $val + 0 : $val ) : '' ) . '"></label>';
				}
			}
			return $h . '<button class="yl-btn ghost yl-icon-btn" type="button" data-yw-rm aria-label="' . esc_attr__( 'Remove', 'yalla-exams' ) . '">' . UI::icon( 'trash-2', 15 ) . '</button></div>';
		};
		$out   = '<div class="yl-f wide" data-ye-key="' . esc_attr( $key ) . '"' . $show . '><div class="lb"><b>' . esc_html( $f['label'] ) . '</b>' . ( '' !== $f['help'] ? '<span>' . esc_html( $f['help'] ) . '</span>' : '' ) . '</div><div class="yw-rows" data-yw-rows><input type="hidden" name="s[' . esc_attr( $key ) . ']" value=""><div class="yw-rl">';
		$i     = 0;
		foreach ( $rows as $r ) {
			$out .= $one( $i++, is_array( $r ) ? $r : array() );
		}
		$out .= '</div><template>' . $one( '__i__', array() ) . '</template><button class="yl-btn" type="button" data-yw-add>' . UI::icon( 'plus', 15 ) . '<span>' . esc_html__( 'Add a range', 'yalla-exams' ) . '</span></button></div></div>';
		return $out;
	}

	public static function render() {
		$id = isset( $_GET['id'] ) ? absint( $_GET['id'] ) : 0; // phpcs:ignore WordPress.Security.NonceVerification
		if ( Exam::TYPE !== get_post_type( $id ) || ! Access::can_manage( $id ) ) {
			echo '<div class="yl-tile yl-card yl-empty yl-empty-lg"><b>' . esc_html__( 'This exam can’t be opened.', 'yalla-exams' ) . '</b></div>';
			return;
		}
		Screen::assets();
		$s       = Settings::exam( $id );
		$fields  = Registry::exam_fields();
		$ro      = ! yalla_exams()->gate()->can_write();
		$course  = Lms::course_of( $id );
		$offers  = Paywall::offers( $id );
		$first   = $offers ? reset( $offers ) : null;
		$waiting = array();
		foreach ( Paywall::gateways() as $gk => $g ) {
			if ( ! empty( $s[ $gk . '_on' ] ) && ! isset( $offers[ $gk ] ) ) {
				$waiting[] = $g->name();
			}
		}
		$conf = Access::can_configure() ? Admin::url( Screen::VIEW ) : '';
		?>
<div class="yl-hd"><div><a class="yw-crumb" href="<?php echo esc_url( Admin::url( 'exam', array( 'id' => $id ) ) ); ?>"><?php UI::e_icon( 'arrow-left', 15, 'yl-dir' ); ?><?php echo esc_html( get_the_title( $id ) ); ?></a><h1 class="yl-h1"><?php esc_html_e( 'Payments and integrations', 'yalla-exams' ); ?></h1></div>
<div class="yw-acts">
		<?php if ( $offers && Admin::can_open( 'exams-orders' ) ) : ?>
	<a class="yl-btn" href="<?php echo esc_url( Admin::url( 'exams-orders', array( 'exam' => $id ) ) ); ?>"><?php UI::e_icon( 'receipt', 15 ); ?><?php esc_html_e( 'Orders', 'yalla-exams' ); ?></a>
		<?php endif; ?>
		<?php if ( '' !== $conf ) : ?>
	<a class="yl-btn ghost" href="<?php echo esc_url( $conf ); ?>"><?php UI::e_icon( 'key-round', 15 ); ?><?php esc_html_e( 'Keys and accounts', 'yalla-exams' ); ?></a>
		<?php endif; ?>
</div></div>
<div class="yw-summary yl-tile">
	<span class="yw-ic"><?php UI::e_icon( $first ? 'credit-card' : 'lock', 20 ); ?></span>
	<div><b>
		<?php
		if ( $course ) {
			esc_html_e( 'Inside a course: students get it with the course', 'yalla-exams' );
		} elseif ( $first ) {
			/* translators: 1: price 2: access */
			echo esc_html( sprintf( __( 'For sale: %1$s · %2$s', 'yalla-exams' ), Money::format( $first['amount'], $first['currency'] ), Paywall::terms_line( $first ) ) );
		} elseif ( $waiting ) {
			esc_html_e( 'Free for now: the ways to pay that are on aren’t set up', 'yalla-exams' );
		} else {
			esc_html_e( 'Free: no way to pay is on', 'yalla-exams' );
		}
		?>
	</b><span>
		<?php
		if ( $first && ! $course ) {
			echo esc_html( Paywall::after( $id ) ? __( 'Takers pay after the exam to see their result.', 'yalla-exams' ) : __( 'Takers pay before they start.', 'yalla-exams' ) );
		} elseif ( $waiting && ! $course ) {
			/* translators: %s: payment methods */
			echo esc_html( sprintf( __( 'Add the keys for %s in Keys and accounts, and give the exam a price.', 'yalla-exams' ), implode( ', ', $waiting ) ) );
		} elseif ( ! $course ) {
			esc_html_e( 'Turn on a way to pay below to sell it on its own.', 'yalla-exams' );
		}
		?>
	</span></div>
		<?php if ( $first && ! $course ) : ?>
	<span class="yw-copy"><input class="yl-field mono" readonly dir="ltr" value="<?php echo esc_attr( Paywall::checkout_url( $id ) ); ?>" aria-label="<?php esc_attr_e( 'Checkout address', 'yalla-exams' ); ?>"><button class="yl-btn" type="button" data-yw-copy="<?php echo esc_attr( Paywall::checkout_url( $id ) ); ?>"><?php UI::e_icon( 'copy', 15 ); ?><span><?php esc_html_e( 'Copy', 'yalla-exams' ); ?></span></button></span>
		<?php endif; ?>
</div>
<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>" class="yw-cards" data-yw-form>
	<input type="hidden" name="action" value="yalla_exams_save_exam_integrations">
	<input type="hidden" name="id" value="<?php echo (int) $id; ?>">
		<?php wp_nonce_field( 'yalla_exams_save_exam_integrations_' . $id ); ?>
	<fieldset class="yw-fs" <?php disabled( $ro ); ?>>
		<?php
		foreach ( self::sections() as $sid => $sec ) :
			$rows = '';
			foreach ( $sec['keys'] as $k ) {
				if ( isset( $fields[ $k ] ) ) {
					$rows .= self::row( $k, $fields[ $k ], $s[ $k ] ?? $fields[ $k ]['default'] );
				}
			}
			$missing = (string) ( $sec['missing'] ?? '' );
			if ( '' === $rows && '' === $missing ) {
				continue;
			}
			?>
	<section class="yl-tile yw-svc" id="yw-<?php echo esc_attr( $sid ); ?>">
		<header class="yw-svc-hd"><span class="yw-ic"><?php UI::e_icon( $sec['icon'], 20 ); ?></span><div class="yw-svc-t"><h2><?php echo esc_html( $sec['title'] ); ?></h2><?php echo ! empty( $sec['about'] ) ? '<p>' . esc_html( $sec['about'] ) . '</p>' : ''; ?></div></header>
			<?php if ( '' !== $missing ) : ?>
		<div class="yl-alert w yw-miss"><?php UI::e_icon( 'info', 17 ); ?><span><?php echo esc_html( $missing ); ?><?php echo '' !== $conf && in_array( $sid, array( 'stripe', 'paypal', 'razorpay', 'captcha' ), true ) ? ' <a href="' . esc_url( Admin::url( Screen::VIEW, array( 'tab' => 'captcha' === $sid ? 'captcha' : 'payments' ) ) ) . '">' . esc_html__( 'Open Integrations', 'yalla-exams' ) . '</a>' : ''; ?></span></div>
			<?php endif; ?>
			<?php if ( '' !== $rows && ( '' === $missing || in_array( $sid, array( 'stripe', 'paypal', 'razorpay', 'captcha' ), true ) ) ) : ?>
		<div class="yw-svc-body"><?php echo $rows; // phpcs:ignore WordPress.Security.EscapeOutput -- escaped inside the row renderers. ?></div>
			<?php endif; ?>
	</section>
		<?php endforeach; ?>
	</fieldset>
	<div class="yw-savebar"><span class="yl-mut"><?php esc_html_e( 'Changes apply to the next takers.', 'yalla-exams' ); ?></span><button class="yl-btn pri" type="submit" <?php disabled( $ro ); ?>><?php UI::e_icon( 'check', 16 ); ?><?php esc_html_e( 'Save', 'yalla-exams' ); ?></button></div>
</form>
		<?php
	}

	public function save() {
		$id = isset( $_POST['id'] ) ? absint( $_POST['id'] ) : 0;
		check_admin_referer( 'yalla_exams_save_exam_integrations_' . $id );
		if ( Exam::TYPE !== get_post_type( $id ) || ! Access::can_manage( $id ) ) {
			wp_die( esc_html__( 'You can’t change this exam.', 'yalla-exams' ), 403 );
		}
		$back = Admin::url( self::VIEW, array( 'id' => $id ) );
		if ( ! yalla_exams()->gate()->can_write() ) {
			Admin::flash( array( 'b', __( 'Your Yallapp plan for Yalla Exams isn’t active, so exams can’t be changed.', 'yalla-exams' ) ) );
			wp_safe_redirect( $back );
			exit;
		}
		$in     = isset( $_POST['s'] ) && is_array( $_POST['s'] ) ? wp_unslash( $_POST['s'] ) : array(); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- each value goes through Sanitizer::field() in Exam::save_settings().
		$fields = Registry::exam_fields();
		$keep   = array();
		foreach ( self::keys() as $k ) {
			if ( array_key_exists( $k, $in ) ) {
				$v = $in[ $k ];
				if ( 'list' === $fields[ $k ]['type'] ) {
					// Rows left empty are dropped.
					$v = array_values(
						array_filter(
							is_array( $v ) ? $v : array(),
							function ( $r ) {
								return is_array( $r ) && '' !== implode( '', array_map( 'strval', array_filter( $r, 'is_scalar' ) ) );
							}
						)
					);
				}
				$keep[ $k ] = $v;
			} elseif ( 'checks' === $fields[ $k ]['type'] ) {
				$keep[ $k ] = array();
			}
		}
		$r = Exam::save_settings( $id, $keep );
		Admin::flash( is_wp_error( $r ) ? array( 'b', $r->get_error_message() ) : array( 'ok', __( 'Saved.', 'yalla-exams' ) ) );
		wp_safe_redirect( $back );
		exit;
	}
}
