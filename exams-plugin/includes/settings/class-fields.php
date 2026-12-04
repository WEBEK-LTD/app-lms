<?php
/**
 * Draws a registry field as a form row in the admin look (yl-f rows of the
 * Yalla Admin styles). Used by the general settings screen; other screens
 * may use it for their own registry fields.
 *
 *     echo Fields::row( 'users_shown', Registry::general_field( 'users_shown' ), Settings::get( 'users_shown' ) ); // Escaped inside.
 *
 * @package YallaExams
 */

namespace YallaExams\Settings;

use YallaExams\Core\Settings;
use YallaExams\Core\UI;
use YallaExams\Models\Question;
use YallaExams\Player\Extras;

defined( 'ABSPATH' ) || exit;

final class Fields {

	/**
	 * One field row. Every value is escaped here.
	 *
	 * @param string $key   Field key.
	 * @param array  $f     Field (Registry).
	 * @param mixed  $value Current value (secrets: already masked).
	 * @param string $base  Form array name.
	 * @return string HTML.
	 */
	public static function row( $key, array $f, $value, $base = 's' ) {
		$name  = $base . '[' . $key . ']';
		$id    = 'ye-' . str_replace( '_', '-', $key );
		$type  = (string) $f['type'];
		$label = (string) $f['label'];
		$help  = (string) $f['help'];
		$aria  = ' aria-label="' . esc_attr( $label ) . '"';
		$show  = '';
		if ( ! empty( $f['show_if'] ) ) {
			$show = ' data-ye-show-if="' . esc_attr( wp_json_encode( $f['show_if'] ) ) . '"';
		}
		$lb   = '<div class="lb"><b>' . esc_html( $label ) . '</b>' . ( '' !== $help && 'note' !== $type ? '<span>' . esc_html( $help ) . '</span>' : '' ) . '</div>';
		$open = '<div class="yl-f%s" data-k="' . esc_attr( $label . ' ' . $help ) . '" data-ye-key="' . esc_attr( $key ) . '"' . $show . '>' . $lb;
		$wide = in_array( $type, array( 'table', 'order', 'list', 'json', 'note', 'html', 'code', 'audio' ), true ) ? ' wide' : '';
		$out  = sprintf( $open, $wide );
		$opts = self::options( $f );

		switch ( $type ) {
			case 'toggle':
				$out .= '<input type="hidden" name="' . esc_attr( $name ) . '" value="0"><input class="yl-tg" type="checkbox" role="switch" id="' . esc_attr( $id ) . '" name="' . esc_attr( $name ) . '" value="1" ' . checked( (bool) $value, true, false ) . $aria . '>';
				break;
			case 'number':
				$out .= '<div class="yl-unit"><input class="yl-field" type="number" step="' . esc_attr( isset( $f['step'] ) ? $f['step'] : 'any' ) . '" id="' . esc_attr( $id ) . '" name="' . esc_attr( $name ) . '" value="' . esc_attr( (string) $value ) . '"' . ( isset( $f['min'] ) ? ' min="' . esc_attr( $f['min'] ) . '"' : '' ) . ( isset( $f['max'] ) ? ' max="' . esc_attr( $f['max'] ) . '"' : '' ) . $aria . '>' . ( ! empty( $f['unit'] ) ? '<span>' . esc_html( self::unit( $f['unit'] ) ) . '</span>' : '' ) . '</div>';
				break;
			case 'select':
			case 'category':
			case 'qcat':
				if ( 'qcat' === $type ) {
					$opts = array( '0' => __( 'Uncategorised', 'yalla-exams' ) );
					foreach ( Question::categories() as $c ) {
						$opts[ (string) $c['id'] ] = $c['path'];
					}
				} elseif ( 'category' === $type ) {
					$opts = array( '0' => __( 'None', 'yalla-exams' ) ) + array_map( 'strval', \YallaExams\Models\Category::exam_categories() );
				}
				$out .= '<select class="yl-field" id="' . esc_attr( $id ) . '" name="' . esc_attr( $name ) . '"' . $aria . '>';
				foreach ( $opts as $v => $l ) {
					$out .= '<option value="' . esc_attr( $v ) . '" ' . selected( (string) $value, (string) $v, false ) . '>' . esc_html( $l ) . '</option>';
				}
				$out .= '</select>';
				break;
			case 'seg':
				$out .= '<div class="yl-seg" role="radiogroup"' . $aria . '>';
				foreach ( $opts as $v => $l ) {
					$out .= '<label><input type="radio" name="' . esc_attr( $name ) . '" value="' . esc_attr( $v ) . '" ' . checked( (string) $value, (string) $v, false ) . '><span>' . esc_html( $l ) . '</span></label>';
				}
				$out .= '</div>';
				break;
			case 'checks':
				$out .= '<div class="yl-chips">';
				foreach ( $opts as $v => $l ) {
					$out .= '<label><input type="checkbox" name="' . esc_attr( $name ) . '[]" value="' . esc_attr( $v ) . '" ' . checked( in_array( (string) $v, array_map( 'strval', (array) $value ), true ), true, false ) . '>' . esc_html( $l ) . '</label>';
				}
				$out .= '</div>';
				break;
			case 'roles':
				$out .= '<div class="yl-chips">';
				foreach ( wp_roles()->get_names() as $v => $l ) {
					$out .= '<label><input type="checkbox" name="' . esc_attr( $name ) . '[]" value="' . esc_attr( $v ) . '" ' . checked( in_array( (string) $v, (array) $value, true ), true, false ) . '>' . esc_html( translate_user_role( $l ) ) . '</label>';
				}
				$out .= '</div>';
				break;
			case 'textarea':
			case 'code':
				$out .= '<textarea class="yl-field' . ( 'code' === $type ? ' mono' : '' ) . '" rows="' . ( 'code' === $type ? 6 : 3 ) . '" id="' . esc_attr( $id ) . '" name="' . esc_attr( $name ) . '"' . $aria . ( 'code' === $type ? ' dir="ltr" spellcheck="false"' : '' ) . '>' . esc_textarea( (string) $value ) . '</textarea>';
				break;
			case 'html':
				$out .= '<textarea class="yl-field" rows="5" id="' . esc_attr( $id ) . '" name="' . esc_attr( $name ) . '"' . $aria . '>' . esc_textarea( (string) $value ) . '</textarea>';
				break;
			case 'color':
				$out .= '<div class="yl-unit"><input type="color" value="' . esc_attr( $value ? $value : '#000000' ) . '" data-yl-color="' . esc_attr( $id ) . '"' . $aria . ' style="width:44px;height:40px;border:0;background:none;padding:0"><input class="yl-field mono" id="' . esc_attr( $id ) . '" name="' . esc_attr( $name ) . '" value="' . esc_attr( (string) $value ) . '" pattern="#[0-9A-Fa-f]{6}" title="' . esc_attr__( 'A colour like #3DDC97', 'yalla-exams' ) . '" dir="ltr"' . $aria . '></div>';
				break;
			case 'secret':
				$out .= '<input class="yl-field mono" autocomplete="off" id="' . esc_attr( $id ) . '" name="' . esc_attr( $name ) . '" value="' . esc_attr( (string) $value ) . '" placeholder="' . esc_attr__( 'Paste key', 'yalla-exams' ) . '" dir="ltr"' . $aria . '>';
				break;
			case 'url':
			case 'email':
			case 'emails':
			case 'password':
			case 'date':
			case 'datetime':
				$it   = array(
					'url'      => 'url',
					'email'    => 'email',
					'emails'   => 'text',
					'password' => 'text',
					'date'     => 'date',
					'datetime' => 'datetime-local',
				)[ $type ];
				$out .= '<input class="yl-field" type="' . esc_attr( $it ) . '" id="' . esc_attr( $id ) . '" name="' . esc_attr( $name ) . '" value="' . esc_attr( (string) $value ) . '" dir="ltr"' . $aria . '>';
				break;
			case 'page':
				$out .= wp_dropdown_pages(
					array(
						'name'              => esc_attr( $name ),
						'id'                => esc_attr( $id ),
						'class'             => 'yl-field',
						'selected'          => (int) $value,
						'show_option_none'  => esc_html__( '— Not set —', 'yalla-exams' ),
						'option_none_value' => '0',
						'echo'              => 0,
					)
				);
				break;
			case 'image':
			case 'media':
				$img  = (int) $value;
				$src  = $img ? (string) wp_get_attachment_image_url( $img, 'medium' ) : '';
				$out .= '<div data-yl-img style="display:flex;align-items:center;gap:10px;flex-wrap:wrap"><input type="hidden" id="' . esc_attr( $id ) . '" name="' . esc_attr( $name ) . '" value="' . esc_attr( $img ? $img : '' ) . '"><img data-yl-img-view alt="" src="' . esc_url( $src ) . '"' . ( $src ? '' : ' hidden' ) . ' style="max-height:64px;max-width:200px;border-radius:8px;border:1px solid var(--line)"><button class="yl-btn" type="button" data-yl-img-pick data-title="' . esc_attr( $label ) . '">' . UI::icon( 'image', 16 ) . esc_html__( 'Choose', 'yalla-exams' ) . '</button><button class="yl-btn ghost" type="button" data-yl-img-rm' . ( $img ? '' : ' hidden' ) . '>' . esc_html__( 'Remove', 'yalla-exams' ) . '</button></div>';
				break;
			case 'audio':
				$snd  = (int) $value;
				$def  = Extras::default_sound_url( 'exams.' . $key );
				$src  = $snd > 0 ? (string) wp_get_attachment_url( $snd ) : ( 0 === $snd ? $def : '' );
				$what = $snd > 0 ? get_the_title( $snd ) : ( 0 === $snd ? __( 'Default sound', 'yalla-exams' ) : __( 'No sound', 'yalla-exams' ) );
				$out .= '<div class="yl-snd" data-yl-snd data-default="' . esc_attr( $def ) . '"><input type="hidden" name="' . esc_attr( $name ) . '" value="' . esc_attr( $snd ) . '"><span class="yl-mut" data-yl-snd-name>' . esc_html( $what ) . '</span><audio preload="none" src="' . esc_url( $src ) . '"></audio><button class="yl-btn ghost yl-icon-btn" type="button" data-yl-snd-play aria-label="' . esc_attr__( 'Play', 'yalla-exams' ) . '"' . ( '' === $src ? ' disabled' : '' ) . '>' . UI::icon( 'play', 16 ) . '</button><button class="yl-btn" type="button" data-yl-snd-pick data-title="' . esc_attr( $label ) . '">' . UI::icon( 'upload', 16 ) . esc_html__( 'Upload or choose', 'yalla-exams' ) . '</button><button class="yl-btn ghost" type="button" data-yl-snd-set="0">' . esc_html__( 'Default', 'yalla-exams' ) . '</button><button class="yl-btn ghost" type="button" data-yl-snd-set="-1">' . esc_html__( 'None', 'yalla-exams' ) . '</button></div>';
				break;
			case 'order':
				$rows = self::order_rows( (array) $value, array_keys( $opts ) );
				$out .= '<input type="hidden" name="' . esc_attr( $name ) . '[]" value=""><ol class="yl-order" data-yl-order' . $aria . '>';
				foreach ( $rows as $r ) {
					$out .= '<li class="yl-order-i"><input type="hidden" name="' . esc_attr( $name ) . '[]" value="' . esc_attr( $r ) . '"><span class="yl-order-grip" aria-hidden="true">' . UI::icon( 'grip-vertical', 16 ) . '</span><span>' . esc_html( isset( $opts[ $r ] ) ? $opts[ $r ] : $r ) . '</span><button class="yl-btn ghost yl-icon-btn" type="button" data-yl-order-mv="-1" aria-label="' . esc_attr__( 'Move up', 'yalla-exams' ) . '">' . UI::icon( 'chevron-up', 16 ) . '</button><button class="yl-btn ghost yl-icon-btn" type="button" data-yl-order-mv="1" aria-label="' . esc_attr__( 'Move down', 'yalla-exams' ) . '">' . UI::icon( 'chevron-down', 16 ) . '</button></li>';
				}
				$out .= '</ol>';
				break;
			case 'table':
				$out .= self::table( $name, $f, (array) $value );
				break;
			case 'note':
				$out .= '<div class="yl-alert ok" style="margin:0">' . UI::icon( 'info', 18 ) . '<span>' . esc_html( $help ) . '</span></div>';
				break;
			case 'list':
			case 'json':
			case 'users':
			case 'tags':
				// Edited on their own screens; shown here as a count only.
				$n = is_array( $value ) ? count( $value ) : 0;
				/* translators: %d: number of entries */
				$out .= '<span class="yl-mut">' . esc_html( sprintf( _n( '%d entry', '%d entries', $n, 'yalla-exams' ), $n ) ) . '</span>';
				break;
			default:
				$out .= '<input class="yl-field" id="' . esc_attr( $id ) . '" name="' . esc_attr( $name ) . '" value="' . esc_attr( is_scalar( $value ) ? (string) $value : '' ) . '"' . $aria . '>';
		}
		return $out . '</div>';
	}

	/** Options as value => label (lists become value => value). */
	public static function options( array $f ) {
		$o = isset( $f['options'] ) ? (array) $f['options'] : array();
		if ( $o && array_keys( $o ) === range( 0, count( $o ) - 1 ) ) {
			$o = array_combine( array_map( 'strval', $o ), array_map( array( Settings::class, 't' ), $o ) );
		}
		return $o;
	}

	/** The saved order, with rows added since kept at the end. */
	public static function order_rows( array $saved, array $all ) {
		$all  = array_map( 'strval', $all );
		$rows = array_values( array_intersect( array_map( 'strval', array_filter( $saved, 'strlen' ) ), $all ) );
		return array_values( array_unique( array_merge( $rows, $all ) ) );
	}

	private static function unit( $u ) {
		$map = array(
			'min'    => __( 'min', 'yalla-exams' ),
			's'      => __( 'sec', 'yalla-exams' ),
			'h'      => __( 'hours', 'yalla-exams' ),
			'months' => __( 'months', 'yalla-exams' ),
		);
		return isset( $map[ $u ] ) ? $map[ $u ] : (string) $u;
	}

	/** A table of text cells (fixed rows: the first column names the row). */
	private static function table( $name, array $f, array $rows ) {
		$cols  = isset( $f['cols'] ) ? (array) $f['cols'] : array( '' );
		$ncol  = count( $cols );
		$fixed = ! empty( $f['fixed'] );
		if ( $fixed ) {
			$by = array();
			foreach ( $rows as $r ) {
				$r = array_values( (array) $r );
				if ( isset( $r[0] ) ) {
					$by[ (string) $r[0] ] = $r;
				}
			}
			$rows = array();
			foreach ( (array) $f['rows'] as $def ) {
				$k      = (string) ( is_array( $def ) ? $def[0] : $def );
				$rows[] = isset( $by[ $k ] ) ? $by[ $k ] : array( $k );
			}
		}
		$out = '<div style="overflow:auto"><table class="yl-tbl" style="width:100%"><thead><tr>';
		foreach ( $cols as $c ) {
			$out .= '<th>' . esc_html( Settings::t( $c ) ) . '</th>';
		}
		$out .= '</tr></thead><tbody>';
		foreach ( array_values( $rows ) as $ri => $r ) {
			$r    = array_values( (array) $r );
			$out .= '<tr>';
			for ( $ci = 0; $ci < $ncol; $ci++ ) {
				$val = isset( $r[ $ci ] ) ? (string) $r[ $ci ] : '';
				$nm  = $name . '[' . $ri . '][' . $ci . ']';
				if ( $fixed && 0 === $ci ) {
					$out .= '<td style="white-space:nowrap"><input type="hidden" name="' . esc_attr( $nm ) . '" value="' . esc_attr( $val ) . '">' . esc_html( Settings::t( $val ) ) . '</td>';
					continue;
				}
				$ph   = $fixed ? Extras::button_default( isset( $r[0] ) ? (string) $r[0] : '', $ci ) : '';
				$out .= '<td><input class="yl-field" style="min-width:64px" name="' . esc_attr( $nm ) . '" value="' . esc_attr( $val ) . '" placeholder="' . esc_attr( $ph ) . '" aria-label="' . esc_attr( Settings::t( $cols[ $ci ] ) ) . '"' . ( 2 === $ci ? ' dir="rtl"' : '' ) . '></td>';
			}
			$out .= '</tr>';
		}
		return $out . '</tbody></table></div>';
	}
}
