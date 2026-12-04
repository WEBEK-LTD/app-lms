<?php
/**
 * The exam's own information-form fields (Exam › User data › Custom fields).
 *
 * Variables: $fields (from Extras::fields()).
 *
 * @package YallaExams
 */

defined( 'ABSPATH' ) || exit;

foreach ( (array) $fields as $yalla_f ) :
	$yalla_name = 'fields[' . $yalla_f['id'] . ']';
	$yalla_req  = $yalla_f['required'] ? ' required' : '';
	$yalla_ph   = '' !== (string) ( $yalla_f['placeholder'] ?? '' ) ? ' placeholder="' . esc_attr( $yalla_f['placeholder'] ) . '"' : '';
	$yalla_help = (string) ( $yalla_f['help'] ?? '' );
	$yalla_hid  = 'yx-fh-' . $yalla_f['id'];
	$yalla_desc = '' !== $yalla_help ? ' aria-describedby="' . esc_attr( $yalla_hid ) . '"' : '';
	$yalla_star = $yalla_f['required'] ? ' <i class="yx-req" aria-hidden="true">*</i>' : '';
	?>
	<?php if ( in_array( $yalla_f['type'], array( 'radio', 'checkbox' ), true ) ) : ?>
	<fieldset class="yx-choice" data-yx-field="<?php echo esc_attr( $yalla_f['id'] ); ?>"<?php echo 'radio' === $yalla_f['type'] ? ' role="radiogroup"' : ''; ?><?php echo $yalla_desc; // phpcs:ignore WordPress.Security.EscapeOutput -- escaped above. ?>><legend><?php echo esc_html( $yalla_f['label'] ); ?><?php echo $yalla_star; // phpcs:ignore WordPress.Security.EscapeOutput -- static markup. ?></legend>
		<?php foreach ( $yalla_f['options'] as $yalla_n => $yalla_o ) : ?>
		<label><input type="<?php echo esc_attr( $yalla_f['type'] ); ?>" name="<?php echo esc_attr( $yalla_name . ( 'checkbox' === $yalla_f['type'] ? '[]' : '' ) ); ?>" value="<?php echo esc_attr( $yalla_o ); ?>"<?php echo 'radio' === $yalla_f['type'] && 0 === $yalla_n ? $yalla_req : ''; // phpcs:ignore WordPress.Security.EscapeOutput -- static attribute. ?>> <span><?php echo esc_html( $yalla_o ); ?></span></label>
		<?php endforeach; ?>
		<?php echo '' !== $yalla_help ? '<small class="yx-form-note" id="' . esc_attr( $yalla_hid ) . '">' . esc_html( $yalla_help ) . '</small>' : ''; ?>
	</fieldset>
	<?php else : ?>
	<label><span><?php echo esc_html( $yalla_f['label'] ); ?><?php echo $yalla_star; // phpcs:ignore WordPress.Security.EscapeOutput -- static markup. ?></span>
		<?php if ( 'select' === $yalla_f['type'] ) : ?>
	<select name="<?php echo esc_attr( $yalla_name ); ?>"<?php echo $yalla_req . $yalla_desc; // phpcs:ignore WordPress.Security.EscapeOutput -- escaped above. ?>><option value=""><?php echo esc_html( '' !== (string) ( $yalla_f['placeholder'] ?? '' ) ? $yalla_f['placeholder'] : YallaExams\Player\Config::text( 'text_dropdown_placeholder', __( 'Choose…', 'yalla-exams' ) ) ); ?></option>
			<?php foreach ( $yalla_f['options'] as $yalla_o ) : ?>
		<option value="<?php echo esc_attr( $yalla_o ); ?>"><?php echo esc_html( $yalla_o ); ?></option>
			<?php endforeach; ?>
	</select>
		<?php elseif ( 'textarea' === $yalla_f['type'] ) : ?>
	<textarea name="<?php echo esc_attr( $yalla_name ); ?>" rows="3" dir="auto"<?php echo $yalla_req . $yalla_ph . $yalla_desc; // phpcs:ignore WordPress.Security.EscapeOutput -- escaped above. ?>></textarea>
		<?php else : ?>
			<?php
			$yalla_types = array(
				'number'  => array( 'number', '', 'decimal', 'ltr' ),
				'date'    => array( 'date', '', '', 'ltr' ),
				'email'   => array( 'email', 'email', 'email', 'ltr' ),
				'tel'     => array( 'tel', 'tel', 'tel', 'ltr' ),
				'url'     => array( 'url', 'url', 'url', 'ltr' ),
				'country' => array( 'text', 'country-name', '', 'auto' ),
			);
			$yalla_t     = $yalla_types[ $yalla_f['type'] ] ?? array( 'text', '', '', 'auto' );
			?>
	<input type="<?php echo esc_attr( $yalla_t[0] ); ?>" name="<?php echo esc_attr( $yalla_name ); ?>" dir="<?php echo esc_attr( $yalla_t[3] ); ?>"<?php echo $yalla_t[1] ? ' autocomplete="' . esc_attr( $yalla_t[1] ) . '"' : ''; ?><?php echo $yalla_t[2] ? ' inputmode="' . esc_attr( $yalla_t[2] ) . '"' : ''; ?><?php echo $yalla_req . $yalla_ph . $yalla_desc; // phpcs:ignore WordPress.Security.EscapeOutput -- escaped above. ?>>
		<?php endif; ?>
		<?php echo '' !== $yalla_help ? '<small class="yx-form-note" id="' . esc_attr( $yalla_hid ) . '">' . esc_html( $yalla_help ) . '</small>' : ''; ?>
	</label>
	<?php endif; ?>
	<?php
endforeach;
