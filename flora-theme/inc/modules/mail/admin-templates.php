<?php
/**
 * Flora Admin › Emails › Templates: the editor (subject, preview text,
 * heading, body and button per language), live preview, test send, reset.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Preview address of a template (saved texts).
 *
 * @param string $id   Template id.
 * @param string $lang Language.
 * @return string
 */
function yf_mail_preview_url( $id, $lang ) {
	return add_query_arg(
		array(
			'action'   => 'yf_mail_preview',
			'tpl'      => $id,
			'lang'     => $lang,
			'_wpnonce' => wp_create_nonce( 'yf_mail_preview' ),
		),
		admin_url( 'admin-ajax.php' )
	);
}

/**
 * Cleans posted template texts.
 *
 * @param mixed $in part => lang => text.
 * @return array
 */
function yf_mail_tpl_clean( $in ) {
	$out = array();
	if ( ! is_array( $in ) ) {
		return $out;
	}
	$langs = array_keys( yf_all_langs() );
	foreach ( yf_mail_parts() as $part ) {
		if ( empty( $in[ $part ] ) || ! is_array( $in[ $part ] ) ) {
			continue;
		}
		foreach ( $langs as $lang ) {
			if ( ! isset( $in[ $part ][ $lang ] ) ) {
				continue;
			}
			$v = (string) $in[ $part ][ $lang ];
			if ( 'body' === $part ) {
				$v = preg_replace( '/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/', '', str_replace( "\r\n", "\n", $v ) );
				$v = wp_kses(
					$v,
					array(
						'a'      => array( 'href' => true ),
						'strong' => array(),
						'b'      => array(),
						'em'     => array(),
						'i'      => array(),
						'br'     => array(),
					)
				);
			} else {
				$v = sanitize_text_field( $v );
			}
			$out[ $part ][ $lang ] = trim( $v );
		}
	}
	return $out;
}

/**
 * Templates tab.
 */
function yf_mail_screen_templates() {
	$all = yf_mail_templates();
	if ( ! $all ) {
		echo '<div class="yl-tile yl-empty yl-empty-lg"><b>' . esc_html__( 'No templates', 'yalla-flora' ) . '</b></div>';
		return;
	}
	$cur   = isset( $_GET['tpl'] ) ? sanitize_key( wp_unslash( $_GET['tpl'] ) ) : ''; // phpcs:ignore WordPress.Security.NonceVerification.Recommended
	$cur   = isset( $all[ $cur ] ) ? $cur : (string) array_key_first( $all );
	$def   = $all[ $cur ];
	$t     = yf_mail_template( $cur );
	$saved = (array) yf_data( 'mail_templates', array() );
	$langs = yf_langs();
	$main  = yf_default_lang();
	$vars  = array_merge( yf_mail_common_vars(), (array) $def['vars'] );
	$groups = array(
		'account'   => __( 'Account', 'yalla-flora' ),
		'orders'    => __( 'Orders', 'yalla-flora' ),
		'marketing' => __( 'Marketing', 'yalla-flora' ),
	);
	$labels = array(
		'subject'   => array( __( 'Subject', 'yalla-flora' ), '' ),
		'preheader' => array( __( 'Preview text', 'yalla-flora' ), __( 'The grey line shown after the subject in the inbox.', 'yalla-flora' ) ),
		'heading'   => array( __( 'Heading', 'yalla-flora' ), __( 'Put one word in {braces} to set it in italic.', 'yalla-flora' ) ),
		'body'      => array( __( 'Message', 'yalla-flora' ), __( 'A blank line starts a new paragraph. Links, <strong> and <em> are allowed.', 'yalla-flora' ) ),
		'button'    => array( __( 'Button', 'yalla-flora' ), __( 'Empty hides the button.', 'yalla-flora' ) ),
	);
	?>
	<div class="yfm-ed">
		<nav class="yl-tile yfm-list" aria-label="<?php esc_attr_e( 'Templates', 'yalla-flora' ); ?>">
			<?php foreach ( $groups + array( 'other' => __( 'Other', 'yalla-flora' ) ) as $gk => $gname ) : ?>
				<?php
				$in = array_filter(
					$all,
					function ( $x ) use ( $gk, $groups ) {
						return $gk === $x['group'] || ( 'other' === $gk && ! isset( $groups[ $x['group'] ] ) );
					}
				);
				if ( ! $in ) {
					continue;
				}
				?>
				<h6><?php echo esc_html( $gname ); ?></h6>
				<?php foreach ( $in as $id => $x ) : ?>
					<a href="<?php echo esc_url( yf_admin_url( 'mail', array( 'tab' => 'templates', 'tpl' => $id ) ) ); ?>" class="<?php echo $id === $cur ? 'on' : ''; ?>"<?php echo $id === $cur ? ' aria-current="page"' : ''; ?>>
						<span><?php echo esc_html( $x['title'] ); ?></span>
						<?php if ( ! yf_mail_template_on( $id ) ) : ?>
							<i class="yf-pill"><?php esc_html_e( 'Off', 'yalla-flora' ); ?></i>
						<?php elseif ( ! empty( $saved[ $id ] ) ) : ?>
							<i class="yf-pill ok"><?php esc_html_e( 'Edited', 'yalla-flora' ); ?></i>
						<?php endif; ?>
					</a>
				<?php endforeach; ?>
			<?php endforeach; ?>
		</nav>

		<form class="yl-tile yfm-form" method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>" data-yfm-editor data-tpl="<?php echo esc_attr( $cur ); ?>">
			<input type="hidden" name="action" value="yf_mail_tpl">
			<input type="hidden" name="tpl" value="<?php echo esc_attr( $cur ); ?>">
			<input type="hidden" name="lang" value="<?php echo esc_attr( $main ); ?>" data-yfm-cur-lang>
			<?php wp_nonce_field( 'yf_mail_tpl' ); ?>
			<div class="yfm-form__hd">
				<div>
					<h2 class="yl-h2"><?php echo esc_html( $def['title'] ); ?></h2>
					<?php if ( '' !== $def['desc'] ) : ?>
						<p class="yl-mut"><?php echo esc_html( $def['desc'] ); ?></p>
					<?php endif; ?>
				</div>
				<?php if ( '' !== $def['toggle'] ) : ?>
					<a class="yf-pill <?php echo yf_mail_template_on( $cur ) ? 'ok' : ''; ?>" href="<?php echo esc_url( yf_admin_url( 'mail', array( 'tab' => 'automations' ) ) ); ?>"><?php echo yf_mail_template_on( $cur ) ? esc_html__( 'On — change in Automations', 'yalla-flora' ) : esc_html__( 'Off — turn on in Automations', 'yalla-flora' ); ?></a>
				<?php endif; ?>
			</div>

			<div class="yfm-tabs" role="tablist" aria-label="<?php esc_attr_e( 'Language', 'yalla-flora' ); ?>">
				<?php $first = true; foreach ( $langs as $code => $l ) : // phpcs:ignore Squiz.ControlStructures.ControlSignature.NewlineAfterOpenBrace ?>
					<button type="button" role="tab" id="yfm-tab-<?php echo esc_attr( $code ); ?>" aria-controls="yfm-pane-<?php echo esc_attr( $code ); ?>" aria-selected="<?php echo $first ? 'true' : 'false'; ?>" class="<?php echo $first ? 'on' : ''; ?>" data-yfm-lang="<?php echo esc_attr( $code ); ?>"><?php echo esc_html( $l['native'] ); ?></button>
					<?php $first = false; ?>
				<?php endforeach; ?>
			</div>

			<?php $first = true; foreach ( $langs as $code => $l ) : // phpcs:ignore Squiz.ControlStructures.ControlSignature.NewlineAfterOpenBrace ?>
				<div class="yfm-pane" role="tabpanel" id="yfm-pane-<?php echo esc_attr( $code ); ?>" aria-labelledby="yfm-tab-<?php echo esc_attr( $code ); ?>" data-yfm-pane="<?php echo esc_attr( $code ); ?>" <?php echo $first ? '' : 'hidden'; ?>>
					<?php foreach ( $labels as $part => $lab ) : ?>
						<?php
						if ( 'button' === $part && '' === $def['button_url'] ) {
							continue;
						}
						$val   = isset( $t[ $part ][ $code ] ) ? (string) $t[ $part ][ $code ] : '';
						$fid   = 'yfm-' . $part . '-' . $code;
						$fname = 't[' . $part . '][' . $code . ']';
						?>
						<div class="yfm-fld">
							<label for="<?php echo esc_attr( $fid ); ?>"><b><?php echo esc_html( $lab[0] ); ?></b><?php echo '' !== $lab[1] ? '<span>' . esc_html( $lab[1] ) . '</span>' : ''; ?></label>
							<?php if ( 'body' === $part ) : ?>
								<textarea class="yl-field" id="<?php echo esc_attr( $fid ); ?>" name="<?php echo esc_attr( $fname ); ?>" rows="11" dir="<?php echo esc_attr( $l['dir'] ); ?>" lang="<?php echo esc_attr( $code ); ?>" data-yfm-input><?php echo esc_textarea( $val ); ?></textarea>
							<?php else : ?>
								<input class="yl-field" id="<?php echo esc_attr( $fid ); ?>" name="<?php echo esc_attr( $fname ); ?>" value="<?php echo esc_attr( $val ); ?>" dir="<?php echo esc_attr( $l['dir'] ); ?>" lang="<?php echo esc_attr( $code ); ?>" data-yfm-input>
							<?php endif; ?>
						</div>
					<?php endforeach; ?>
				</div>
				<?php $first = false; ?>
			<?php endforeach; ?>

			<div class="yfm-tags">
				<b><?php esc_html_e( 'Merge tags', 'yalla-flora' ); ?></b>
				<span class="yl-mut"><?php esc_html_e( 'Click to insert where the cursor is.', 'yalla-flora' ); ?></span>
				<div>
					<?php foreach ( $vars as $k => $help ) : ?>
						<button type="button" class="yl-tag" data-yfm-tag="{<?php echo esc_attr( $k ); ?>}" title="<?php echo esc_attr( $help ); ?>">{<?php echo esc_html( $k ); ?>}</button>
					<?php endforeach; ?>
				</div>
			</div>

			<div class="yfm-actions">
				<button class="yl-btn pri" type="submit" name="do" value="save"><?php esc_html_e( 'Save template', 'yalla-flora' ); ?></button>
				<span class="yl-grow"></span>
				<input class="yl-field" type="email" name="test_to" value="<?php echo esc_attr( wp_get_current_user()->user_email ); ?>" aria-label="<?php esc_attr_e( 'Send the test to', 'yalla-flora' ); ?>">
				<button class="yl-btn" type="submit" name="do" value="test"><?php yf_ui_e_icon( 'mail', 16 ); ?><?php esc_html_e( 'Send test', 'yalla-flora' ); ?></button>
				<?php if ( ! empty( $saved[ $cur ] ) ) : ?>
					<button class="yl-btn ghost danger" type="submit" name="do" value="reset" data-yl-confirm="<?php esc_attr_e( 'Go back to the original texts in every language?', 'yalla-flora' ); ?>"><?php yf_ui_e_icon( 'rotate-ccw', 16 ); ?><?php esc_html_e( 'Reset', 'yalla-flora' ); ?></button>
				<?php endif; ?>
			</div>
		</form>

		<section class="yl-tile yfm-prev" aria-label="<?php esc_attr_e( 'Preview', 'yalla-flora' ); ?>">
			<div class="yfm-prev__bar">
				<b><?php esc_html_e( 'Preview', 'yalla-flora' ); ?></b>
				<span class="yl-mut" data-yfm-prev-lang><?php echo esc_html( $langs[ $main ]['native'] ); ?></span>
				<span class="yl-grow"></span>
				<div class="yl-seg yfm-size" role="radiogroup" aria-label="<?php esc_attr_e( 'Preview width', 'yalla-flora' ); ?>">
					<label><input type="radio" name="yfm_size" value="desktop" checked data-yfm-size><span><?php esc_html_e( 'Desktop', 'yalla-flora' ); ?></span></label>
					<label><input type="radio" name="yfm_size" value="phone" data-yfm-size><span><?php esc_html_e( 'Phone', 'yalla-flora' ); ?></span></label>
				</div>
			</div>
			<div class="yfm-prev__stage" data-yfm-stage>
				<iframe class="yfm-frame" data-yfm-frame sandbox="allow-same-origin allow-popups" title="<?php esc_attr_e( 'Email preview', 'yalla-flora' ); ?>" src="<?php echo esc_url( yf_mail_preview_url( $cur, $main ) ); ?>"></iframe>
			</div>
			<p class="yl-mut yfm-note"><?php esc_html_e( 'Sample values are used for names, dates and codes.', 'yalla-flora' ); ?></p>
		</section>
	</div>
	<?php
}

/**
 * Saves, tests or resets a template.
 */
function yf_mail_tpl_save() {
	check_admin_referer( 'yf_mail_tpl' );
	if ( ! current_user_can( 'manage_options' ) ) {
		wp_die( esc_html__( 'You are not allowed to change these settings.', 'yalla-flora' ) );
	}
	$all = yf_mail_templates();
	$id  = isset( $_POST['tpl'] ) ? sanitize_key( wp_unslash( $_POST['tpl'] ) ) : '';
	if ( ! isset( $all[ $id ] ) ) {
		wp_die( esc_html__( 'Unknown template.', 'yalla-flora' ) );
	}
	$do    = isset( $_POST['do'] ) ? sanitize_key( wp_unslash( $_POST['do'] ) ) : 'save';
	$texts = yf_mail_tpl_clean( isset( $_POST['t'] ) ? wp_unslash( $_POST['t'] ) : array() ); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- cleaned in yf_mail_tpl_clean().
	$saved = (array) yf_data( 'mail_templates', array() );
	$back  = yf_admin_url(
		'mail',
		array(
			'tab' => 'templates',
			'tpl' => $id,
		)
	);

	if ( 'reset' === $do ) {
		unset( $saved[ $id ] );
		yf_set_data( 'mail_templates', $saved );
		yf_admin_flash( 'ok', __( 'Template reset to the original texts.', 'yalla-flora' ) );
	} elseif ( 'test' === $do ) {
		$to   = isset( $_POST['test_to'] ) ? sanitize_email( wp_unslash( $_POST['test_to'] ) ) : '';
		$lang = isset( $_POST['lang'] ) ? sanitize_key( wp_unslash( $_POST['lang'] ) ) : yf_default_lang();
		$lang = yf_mail_lang( $lang );
		$sw   = function_exists( 'yf_switch_lang' ) && function_exists( 'yf_restore_lang' );
		if ( $sw ) {
			yf_switch_lang( $lang );
		}
		$mail = yf_mail_render( $id, yf_mail_sample_vars( $id, $lang ), $lang, $texts );
		if ( $sw ) {
			yf_restore_lang();
		}
		if ( ! is_email( $to ) || ! $mail ) {
			yf_admin_flash( 'b', __( 'Enter a valid email address for the test.', 'yalla-flora' ) );
		} else {
			yf_mail_context(
				array(
					'template' => $id,
					'lang'     => $lang,
					'alt'      => $mail['text'],
				)
			);
			yf_mail_last_error( '' );
			/* translators: %s: email subject */
			$ok = wp_mail( $to, sprintf( __( '[Test] %s', 'yalla-flora' ), $mail['subject'] ), $mail['html'], array( 'Content-Type: text/html; charset=UTF-8' ) );
			yf_mail_context( null );
			if ( $ok ) {
				/* translators: 1: language name, 2: email address */
				yf_admin_flash( 'ok', sprintf( __( 'Test (%1$s) sent to %2$s. Unsaved changes were included and are still unsaved.', 'yalla-flora' ), yf_all_langs()[ $lang ]['native'], $to ) );
			} else {
				/* translators: %s: error message */
				yf_admin_flash( 'b', sprintf( __( 'The test was not sent: %s', 'yalla-flora' ), '' !== yf_mail_last_error() ? yf_mail_last_error() : __( 'check Emails › Sending.', 'yalla-flora' ) ) );
			}
		}
	} else {
		$keep = array();
		foreach ( $texts as $part => $by_lang ) {
			foreach ( $by_lang as $lang => $v ) {
				$default = isset( $all[ $id ][ $part ][ $lang ] ) ? trim( (string) $all[ $id ][ $part ][ $lang ] ) : '';
				if ( '' !== $v && str_replace( "\r\n", "\n", $default ) !== $v ) {
					$keep[ $part ][ $lang ] = $v;
				}
			}
		}
		if ( $keep ) {
			$saved[ $id ] = $keep;
		} else {
			unset( $saved[ $id ] );
		}
		yf_set_data( 'mail_templates', $saved );
		yf_admin_flash( 'ok', __( 'Template saved.', 'yalla-flora' ) );
	}
	wp_safe_redirect( $back );
	exit;
}
add_action( 'admin_post_yf_mail_tpl', 'yf_mail_tpl_save' );

/**
 * Renders a preview (GET: saved texts; POST: the editor's unsaved texts).
 */
function yf_mail_preview() {
	check_ajax_referer( 'yf_mail_preview' );
	if ( ! current_user_can( 'manage_options' ) ) {
		wp_die( '', '', array( 'response' => 403 ) );
	}
	$id       = isset( $_REQUEST['tpl'] ) ? sanitize_key( wp_unslash( $_REQUEST['tpl'] ) ) : '';
	$lang     = yf_mail_lang( isset( $_REQUEST['lang'] ) ? sanitize_key( wp_unslash( $_REQUEST['lang'] ) ) : '' );
	$override = isset( $_POST['t'] ) ? yf_mail_tpl_clean( wp_unslash( $_POST['t'] ) ) : null; // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- cleaned in yf_mail_tpl_clean().
	$sw       = function_exists( 'yf_switch_lang' ) && function_exists( 'yf_restore_lang' );
	if ( $sw ) {
		yf_switch_lang( $lang );
	}
	$mail = yf_mail_render( $id, yf_mail_sample_vars( $id, $lang ), $lang, $override );
	if ( $sw ) {
		yf_restore_lang();
	}
	nocache_headers();
	header( 'Content-Type: text/html; charset=utf-8' );
	header( 'X-Frame-Options: SAMEORIGIN' );
	if ( ! $mail ) {
		echo '<p style="font-family:sans-serif">' . esc_html__( 'Unknown template.', 'yalla-flora' ) . '</p>';
	} else {
		echo $mail['html']; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- built with escaping in yf_mail_render().
	}
	exit;
}
add_action( 'wp_ajax_yf_mail_preview', 'yf_mail_preview' );
