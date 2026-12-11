<?php
/**
 * Flora Admin › Occasions: one card per occasion (switch, next dates,
 * status, settings, a live animated preview and a "preview on the site"
 * link), custom occasions, and the module's settings (Hijri offset, time
 * limit, pause control…).
 *
 * The Occasions tab draws its own cards but declares its fields as
 * sections too, so the framework saves and sanitises them (yf_admin_save()).
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Capability for the Occasions screens.
 *
 * @return string
 */
function yf_festive_cap() {
	return 'edit_theme_options';
}

/**
 * The fields of one built-in occasion, in card order.
 *
 * @param string $id Occasion id.
 * @param array  $o  Occasion (registry entry).
 * @return array{main:array,date:array,more:array}
 */
function yf_festive_occasion_fields( $id, array $o ) {
	$k    = 'festive.' . $id . '.';
	$date = (array) ( $o['date'] ?? array() );
	$main = array(
		array(
			'key'   => $k . 'on',
			'type'  => 'toggle',
			'label' => __( 'Show on the site', 'yalla-flora' ),
			'desc'  => __( 'Plays on its dates, inside the run window below.', 'yalla-flora' ),
		),
	);
	$md_desc = __( 'Month and day, as MM-DD (for example 05-31).', 'yalla-flora' );
	$dates   = array();
	switch ( $date['type'] ?? '' ) {
		case 'fixed':
			$dates[] = array(
				'key'         => $k . 'md',
				'type'        => 'text',
				'mono'        => true,
				'label'       => __( 'Date', 'yalla-flora' ),
				'desc'        => __( 'Every year on this day.', 'yalla-flora' ) . ' ' . $md_desc,
				'placeholder' => (string) $date['md'],
			);
			break;
		case 'yennayer':
			$dates[] = array(
				'key'     => 'festive.yennayer.day',
				'type'    => 'seg',
				'label'   => __( 'Day', 'yalla-flora' ),
				'desc'    => __( 'Yennayer is kept on 13 or 14 January depending on the region. Morocco’s public holiday is 14 January.', 'yalla-flora' ),
				'options' => array(
					'13' => __( '13 January', 'yalla-flora' ),
					'14' => __( '14 January', 'yalla-flora' ),
				),
			);
			break;
		case 'rule':
			$key     = (string) $date['key'];
			$dates[] = array(
				'key'     => 'festive.' . $key . '.rule',
				'type'    => 'select',
				'label'   => __( 'Date', 'yalla-flora' ),
				'desc'    => __( 'The day differs from country to country: check your country’s date.', 'yalla-flora' ),
				'options' => 'mothers' === $key ? yf_festive_mothers_rules() : yf_festive_fathers_rules(),
			);
			$dates[] = array(
				'key'         => 'festive.' . $key . '.date',
				'type'        => 'text',
				'mono'        => true,
				'label'       => __( 'Your date', 'yalla-flora' ),
				'desc'        => __( 'Used when the date is “A date I choose”.', 'yalla-flora' ) . ' ' . $md_desc,
				'placeholder' => 'mothers' === $key ? '05-31' : '06-21',
			);
			break;
		case 'range':
			$key     = (string) $date['key'];
			$dates[] = array(
				'key'         => 'festive.' . $key . '.from',
				'type'        => 'text',
				'mono'        => true,
				'label'       => __( 'From', 'yalla-flora' ),
				'desc'        => $md_desc,
				'placeholder' => (string) $date['from'],
			);
			$dates[] = array(
				'key'         => 'festive.' . $key . '.to',
				'type'        => 'text',
				'mono'        => true,
				'label'       => __( 'To', 'yalla-flora' ),
				'desc'        => $md_desc,
				'placeholder' => (string) $date['to'],
			);
			break;
	}
	$dates[] = array(
		'key'       => $k . 'dates',
		'type'      => 'rows',
		'label'     => __( 'Exact dates', 'yalla-flora' ),
		'desc'      => 'hijri' === ( $date['type'] ?? '' )
			? __( 'Type the dates once they are announced. In a year where you set dates, they replace the calculated ones.', 'yalla-flora' )
			: __( 'Set the dates yourself for a given year. In a year where you set dates, they replace the ones above.', 'yalla-flora' ),
		'add_label' => __( 'Add dates', 'yalla-flora' ),
		'cols'      => array(
			array(
				'key'   => 'from',
				'label' => __( 'From', 'yalla-flora' ),
				'type'  => 'date',
			),
			array(
				'key'   => 'to',
				'label' => __( 'To', 'yalla-flora' ),
				'type'  => 'date',
			),
		),
	);
	$more = array(
		array(
			'key'   => $k . 'before',
			'type'  => 'number',
			'label' => __( 'Start early', 'yalla-flora' ),
			'desc'  => __( 'Days before the occasion.', 'yalla-flora' ),
			'unit'  => __( 'days', 'yalla-flora' ),
			'min'   => 0,
			'max'   => 30,
			'step'  => 1,
		),
		array(
			'key'   => $k . 'after',
			'type'  => 'number',
			'label' => __( 'Keep after', 'yalla-flora' ),
			'desc'  => __( 'Days after the occasion.', 'yalla-flora' ),
			'unit'  => __( 'days', 'yalla-flora' ),
			'min'   => 0,
			'max'   => 30,
			'step'  => 1,
		),
		array(
			'key'     => $k . 'intensity',
			'type'    => 'seg',
			'label'   => __( 'Intensity', 'yalla-flora' ),
			'options' => yf_festive_intensities(),
		),
		array(
			'key'     => $k . 'where',
			'type'    => 'select',
			'label'   => __( 'Where it shows', 'yalla-flora' ),
			'desc'    => __( 'Never on the basket and checkout.', 'yalla-flora' ),
			'options' => yf_festive_places(),
		),
		array(
			'key'   => $k . 'mobile',
			'type'  => 'toggle',
			'label' => __( 'On phones', 'yalla-flora' ),
			'desc'  => __( 'Phones get fewer pieces either way.', 'yalla-flora' ),
		),
		array(
			'key'   => $k . 'ribbon',
			'type'  => 'toggle',
			'label' => __( 'Greeting', 'yalla-flora' ),
			'desc'  => __( 'A short greeting under the header, once per visit.', 'yalla-flora' ),
		),
		array(
			'key'   => $k . 'greeting',
			'type'  => 'i18n',
			'label' => __( 'Greeting text', 'yalla-flora' ),
			'desc'  => __( 'One per language.', 'yalla-flora' ),
		),
		array(
			'key'   => $k . 'accent',
			'type'  => 'color',
			'label' => __( 'Accent colour', 'yalla-flora' ),
			'desc'  => __( 'The main colour of the effect. Petals and leaves are tinted towards it when you change it.', 'yalla-flora' ),
		),
		array(
			'key'   => $k . 'test',
			'type'  => 'toggle',
			'label' => __( 'Always on now (test)', 'yalla-flora' ),
			'desc'  => __( 'Plays today whatever the date, for every visitor. Turn it off when you have finished; to look privately, use “Preview on the site”.', 'yalla-flora' ),
		),
	);
	return array(
		'main' => $main,
		'date' => $dates,
		'more' => $more,
	);
}

/**
 * The Occasions tab's fields as sections, for the framework's save.
 *
 * @return array
 */
function yf_festive_occasion_sections() {
	$out = array();
	foreach ( yf_festive_occasions() as $id => $o ) {
		$f     = yf_festive_occasion_fields( $id, $o );
		$out[] = array(
			'title'  => $o['name'],
			'fields' => array_merge( $f['main'], $f['date'], $f['more'] ),
		);
	}
	return $out;
}

/**
 * Registers the Occasions view.
 */
function yf_festive_admin_view() {
	$events = array();
	foreach ( yf_festive_hijri_events() as $ev => $row ) {
		$events[ $ev ] = $row[2];
	}
	$effects = yf_festive_effects();
	yf_admin_view(
		'festive',
		array(
			'title' => __( 'Occasions', 'yalla-flora' ),
			'icon'  => 'sparkles',
			'group' => 'marketing',
			'order' => 28,
			'cap'   => yf_festive_cap(),
			'intro' => __( 'Seasonal decorations that switch themselves on for each occasion: petals, light, snow and a short greeting. Quiet by design, never on the basket or checkout, and visitors can pause them.', 'yalla-flora' ),
			'tabs'  => array(
				'occasions' => array(
					'title'    => __( 'Occasions', 'yalla-flora' ),
					'icon'     => 'calendar-days',
					'render'   => 'yf_festive_occasions_screen',
					'sections' => yf_festive_occasion_sections(),
				),
				'custom'    => array(
					'title'    => __( 'Your occasions', 'yalla-flora' ),
					'icon'     => 'plus',
					'note'     => __( 'Saved occasions appear on the Occasions tab with a live preview.', 'yalla-flora' ),
					'sections' => array(
						array(
							'title'  => __( 'Your own occasions', 'yalla-flora' ),
							'desc'   => __( 'A shop anniversary, a local festival, a sale weekend… Pick dates, an effect and colours. A yearly occasion comes back on the same dates every year.', 'yalla-flora' ),
							'fields' => array(
								array(
									'key'       => 'festive.custom',
									'type'      => 'rows',
									'label'     => __( 'Occasions', 'yalla-flora' ),
									'add_label' => __( 'Add an occasion', 'yalla-flora' ),
									'cols'      => array(
										array(
											'key'     => 'on',
											'label'   => __( 'On', 'yalla-flora' ),
											'type'    => 'toggle',
											'default' => '1',
										),
										array(
											'key'   => 'name',
											'label' => __( 'Name', 'yalla-flora' ),
											'type'  => 'i18n',
										),
										array(
											'key'   => 'from',
											'label' => __( 'From', 'yalla-flora' ),
											'type'  => 'date',
										),
										array(
											'key'   => 'to',
											'label' => __( 'To', 'yalla-flora' ),
											'type'  => 'date',
										),
										array(
											'key'   => 'yearly',
											'label' => __( 'Every year', 'yalla-flora' ),
											'type'  => 'toggle',
										),
										array(
											'key'     => 'effect',
											'label'   => __( 'Effect', 'yalla-flora' ),
											'type'    => 'select',
											'options' => $effects,
										),
										array(
											'key'     => 'intensity',
											'label'   => __( 'Intensity', 'yalla-flora' ),
											'type'    => 'select',
											'options' => yf_festive_intensities(),
											'default' => 'medium',
										),
										array(
											'key'   => 'accent',
											'label' => __( 'Colour (#hex)', 'yalla-flora' ),
											'type'  => 'text',
										),
										array(
											'key'   => 'greeting',
											'label' => __( 'Greeting', 'yalla-flora' ),
											'type'  => 'i18n',
										),
									),
								),
							),
						),
					),
				),
				'settings'  => array(
					'title'    => __( 'Settings', 'yalla-flora' ),
					'icon'     => 'sliders-horizontal',
					'sections' => array(
						array(
							'title'  => __( 'Decorations', 'yalla-flora' ),
							'fields' => array(
								array(
									'key'   => 'festive.enabled',
									'type'  => 'toggle',
									'label' => __( 'Occasion decorations', 'yalla-flora' ),
									'desc'  => __( 'Off stops every occasion at once (previews still work).', 'yalla-flora' ),
								),
								array(
									'key'   => 'festive.stop_after',
									'type'  => 'number',
									'label' => __( 'Stop after', 'yalla-flora' ),
									'desc'  => __( 'Away from the home page the animation settles after this long; the decoration stays. 0 keeps it moving.', 'yalla-flora' ),
									'unit'  => __( 'seconds', 'yalla-flora' ),
									'min'   => 0,
									'max'   => 600,
									'step'  => 1,
								),
								array(
									'key'   => 'festive.product_light',
									'type'  => 'toggle',
									'label' => __( 'Lighter on product pages', 'yalla-flora' ),
									'desc'  => __( 'Fewer pieces, so the bouquet stays the star.', 'yalla-flora' ),
								),
								array(
									'key'   => 'festive.pause_control',
									'type'  => 'toggle',
									'label' => __( '“Pause animation” button', 'yalla-flora' ),
									'desc'  => __( 'A small button in the corner; the choice is remembered on that device. Recommended for accessibility (WCAG 2.2.2).', 'yalla-flora' ),
								),
								array(
									'key'   => 'festive.veil',
									'type'  => 'toggle',
									'label' => __( 'Keep the middle clear', 'yalla-flora' ),
									'desc'  => __( 'Fades pieces where the main text usually sits.', 'yalla-flora' ),
								),
							),
						),
						array(
							'title'  => __( 'Islamic calendar', 'yalla-flora' ),
							'desc'   => __( 'Ramadan, the Eids, the Islamic New Year and the Mawlid follow the Umm al-Qura calendar. Morocco starts each month after its own moon sighting, usually one day later.', 'yalla-flora' ),
							'fields' => array(
								array(
									'key'     => 'festive.hijri_offset',
									'type'    => 'seg',
									'label'   => __( 'Day offset', 'yalla-flora' ),
									'desc'    => __( '+1 matches Morocco most years. Use 0 for Saudi Arabia and the Gulf.', 'yalla-flora' ),
									'options' => array(
										'-1' => '−1',
										'0'  => '0',
										'1'  => '+1',
										'2'  => '+2',
									),
								),
								array(
									'key'       => 'festive.hijri_overrides',
									'type'      => 'rows',
									'label'     => __( 'Announced dates', 'yalla-flora' ),
									'desc'      => __( 'When the date is announced, type it here: it wins over the calculation for that year.', 'yalla-flora' ),
									'add_label' => __( 'Add a date', 'yalla-flora' ),
									'cols'      => array(
										array(
											'key'   => 'year',
											'label' => __( 'Hijri year', 'yalla-flora' ),
											'type'  => 'number',
										),
										array(
											'key'     => 'event',
											'label'   => __( 'Day', 'yalla-flora' ),
											'type'    => 'select',
											'options' => $events,
										),
										array(
											'key'   => 'date',
											'label' => __( 'Date', 'yalla-flora' ),
											'type'  => 'date',
										),
									),
								),
								array(
									'key'    => '',
									'type'   => 'html',
									'wide'   => true,
									'label'  => __( 'Coming dates', 'yalla-flora' ),
									'desc'   => __( 'With the offset and announced dates above, as saved.', 'yalla-flora' ),
									'render' => 'yf_festive_hijri_preview',
								),
							),
						),
					),
				),
			),
		)
	);
}
add_action( 'yf_admin_views', 'yf_festive_admin_view' );

/**
 * The next Hijri days as the site will use them (Settings tab).
 */
function yf_festive_hijri_preview() {
	$today = yf_festive_today();
	$hy    = yf_festive_hijri_year_of( (int) substr( $today, 0, 4 ) );
	echo '<ul class="yf-fx-hijri">';
	$shown = 0;
	for ( $y = $hy - 1; $y <= $hy + 1 && $shown < 6; $y++ ) {
		foreach ( yf_festive_hijri_events() as $ev => $row ) {
			$d = yf_festive_hijri( $y, $ev );
			if ( '' === $d || $d < $today || $shown >= 6 ) {
				continue;
			}
			echo '<li><span>' . esc_html( $row[2] ) . ' · ' . esc_html( (string) $y ) . '</span><b>' . esc_html( yf_festive_human_date( $d ) ) . '</b></li>';
			++$shown;
		}
	}
	echo '</ul>';
}

/**
 * Status of an occasion for its card: [ pill class, text, dates line ].
 *
 * @param array $o Occasion (yf_festive_get()).
 * @return array{0:string,1:string,2:string}
 */
function yf_festive_card_status( array $o ) {
	$st    = yf_festive_status( $o );
	$dates = '' !== $st['start'] ? yf_festive_human_span( $st['start'], $st['end'] ) : __( 'No date in the coming year', 'yalla-flora' );
	if ( ! empty( $o['test'] ) ) {
		return array( 'w', __( 'Test: always on', 'yalla-flora' ), $dates );
	}
	if ( empty( $o['on'] ) ) {
		return array( '', __( 'Off', 'yalla-flora' ), $dates );
	}
	if ( ! yf_on( 'festive.enabled' ) ) {
		return array( 'b', __( 'All occasions are off', 'yalla-flora' ), $dates );
	}
	if ( $st['active'] ) {
		return array( 'ok', __( 'Showing now', 'yalla-flora' ), $dates );
	}
	if ( '' === $st['start'] ) {
		return array( '', __( 'Not scheduled', 'yalla-flora' ), $dates );
	}
	/* translators: %s: date. */
	return array( 'ok', sprintf( __( 'From %s', 'yalla-flora' ), yf_festive_human_date( $st['show_from'] ) ), $dates );
}

/**
 * The preview stage of a card: a miniature page (a header bar and a hero)
 * the engine plays in (festive-admin.js).
 *
 * @param string $id Occasion id.
 */
function yf_festive_card_stage( $id ) {
	?>
	<div class="yf-fx-stage" data-yf-fx-box data-yf-fx-stage="<?php echo esc_attr( $id ); ?>" aria-hidden="true">
		<div class="yf-fx-stage__hd" data-yf-fx-header><i></i><b></b><b></b><b></b></div>
		<div class="yf-fx-stage__hero"><b class="a"></b><b class="b"></b><b class="c"></b><em></em></div>
	</div>
	<?php
}

/**
 * Flora Admin › Occasions › Occasions.
 */
function yf_festive_occasions_screen() {
	$now     = yf_festive_current();
	$view    = 'festive';
	$tab     = 'occasions';
	$custom  = yf_festive_custom_occasions();
	$effects = yf_festive_effects();
	?>
	<div class="yl-tile yf-fx-now">
		<?php yf_ui_e_icon( 'sparkles', 20 ); ?>
		<div class="t">
			<?php if ( $now ) : ?>
				<b>
				<?php
				/* translators: %s: occasion name. */
				echo esc_html( sprintf( __( 'Showing now: %s', 'yalla-flora' ), $now['name'] ) );
				?>
				</b>
				<span><?php echo esc_html( $effects[ $now['effect'] ] ?? '' ); ?></span>
			<?php else : ?>
				<b><?php esc_html_e( 'Nothing is showing today', 'yalla-flora' ); ?></b>
				<span><?php esc_html_e( 'Each occasion below switches itself on for its dates.', 'yalla-flora' ); ?></span>
			<?php endif; ?>
		</div>
		<?php if ( $now ) : ?>
			<a class="yl-btn ghost" href="<?php echo esc_url( yf_festive_preview_url( $now['id'] ) ); ?>" target="_blank" rel="noopener"><?php yf_ui_e_icon( 'external-link', 16 ); ?><?php esc_html_e( 'See it on the site', 'yalla-flora' ); ?></a>
		<?php endif; ?>
	</div>

	<form class="yf-fx-form" method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>" data-yl-settings>
		<input type="hidden" name="action" value="yf_save">
		<input type="hidden" name="view" value="<?php echo esc_attr( $view ); ?>">
		<input type="hidden" name="tab" value="<?php echo esc_attr( $tab ); ?>">
		<?php wp_nonce_field( 'yf_save_' . $view . '_' . $tab ); ?>
		<div class="yl-empty" data-yl-nomatch hidden><b><?php esc_html_e( 'No settings match', 'yalla-flora' ); ?></b></div>
		<div class="yf-fx-cards">
			<?php
			foreach ( yf_festive_occasions() as $id => $reg ) :
				$o      = yf_festive_get( $id, yf_default_lang() );
				$fields = yf_festive_occasion_fields( $id, $reg );
				$st     = yf_festive_card_status( $o );
				?>
				<article class="yl-tile yf-fx-card" data-yf-fx-card="<?php echo esc_attr( $id ); ?>" data-k="<?php echo esc_attr( $o['name'] . ' ' . $reg['about'] ); ?>">
					<?php yf_festive_card_stage( $id ); ?>
					<div class="yf-fx-card__body">
						<div class="yf-fx-card__hd">
							<h2 class="yl-h2"><?php echo esc_html( $o['name'] ); ?></h2>
							<span class="yf-pill <?php echo esc_attr( $st[0] ); ?>"><?php echo esc_html( $st[1] ); ?></span>
						</div>
						<p class="yf-fx-card__about"><?php echo esc_html( $reg['about'] ); ?></p>
						<p class="yf-fx-card__when"><?php yf_ui_e_icon( 'calendar', 16 ); ?><span><?php echo esc_html( $st[2] ); ?></span></p>
						<?php
						foreach ( array_merge( $fields['main'], $fields['date'] ) as $f ) {
							yf_field( $f );
						}
						?>
						<details class="yf-fx-card__more">
							<summary><?php yf_ui_e_icon( 'sliders-horizontal', 16 ); ?><?php esc_html_e( 'Look, greeting and run window', 'yalla-flora' ); ?></summary>
							<?php
							foreach ( $fields['more'] as $f ) {
								yf_field( $f );
							}
							?>
						</details>
						<div class="yf-fx-card__ft">
							<a class="yl-btn ghost" href="<?php echo esc_url( yf_festive_preview_url( $id ) ); ?>" target="_blank" rel="noopener"><?php yf_ui_e_icon( 'eye', 16 ); ?><?php esc_html_e( 'Preview on the site', 'yalla-flora' ); ?></a>
							<button class="yl-btn ghost" type="button" data-yf-fx-replay><?php yf_ui_e_icon( 'rotate-ccw', 16 ); ?><?php esc_html_e( 'Replay', 'yalla-flora' ); ?></button>
						</div>
					</div>
				</article>
			<?php endforeach; ?>

			<?php
			foreach ( $custom as $id => $c ) :
				$o  = yf_festive_get( $id, yf_default_lang() );
				$st = yf_festive_card_status( $o );
				?>
				<article class="yl-tile yf-fx-card is-custom" data-yf-fx-card="<?php echo esc_attr( $id ); ?>" data-k="<?php echo esc_attr( $o['name'] ); ?>">
					<?php yf_festive_card_stage( $id ); ?>
					<div class="yf-fx-card__body">
						<div class="yf-fx-card__hd">
							<h2 class="yl-h2"><?php echo esc_html( $o['name'] ); ?></h2>
							<span class="yf-pill <?php echo esc_attr( $st[0] ); ?>"><?php echo esc_html( $st[1] ); ?></span>
						</div>
						<p class="yf-fx-card__about"><?php echo esc_html( $effects[ $o['effect'] ] ?? '' ); ?></p>
						<p class="yf-fx-card__when"><?php yf_ui_e_icon( 'calendar', 16 ); ?><span><?php echo esc_html( $st[2] ); ?></span></p>
						<div class="yf-fx-card__ft">
							<a class="yl-btn ghost" href="<?php echo esc_url( yf_festive_preview_url( $id ) ); ?>" target="_blank" rel="noopener"><?php yf_ui_e_icon( 'eye', 16 ); ?><?php esc_html_e( 'Preview on the site', 'yalla-flora' ); ?></a>
							<a class="yl-btn ghost" href="<?php echo esc_url( yf_admin_url( 'festive', array( 'tab' => 'custom' ) ) ); ?>"><?php yf_ui_e_icon( 'pencil', 16 ); ?><?php esc_html_e( 'Edit', 'yalla-flora' ); ?></a>
						</div>
					</div>
				</article>
			<?php endforeach; ?>
		</div>
		<div class="yl-savebar"><span class="note"><?php esc_html_e( 'Previews follow your changes before you save. Saved changes apply to the whole site.', 'yalla-flora' ); ?></span><button class="yl-btn pri" type="submit"><?php esc_html_e( 'Save changes', 'yalla-flora' ); ?></button></div>
	</form>
	<?php
}

/**
 * Admin assets: the engine itself (for the live previews) and the screen's
 * script and styles.
 *
 * @param string $view View.
 * @param string $tab  Tab.
 */
function yf_festive_admin_assets( $view, $tab ) {
	if ( 'festive' !== $view ) {
		return;
	}
	wp_enqueue_style( 'yf-festive', yf_asset( 'css/festive.css' ), array(), YF_VERSION );
	wp_enqueue_style( 'yf-festive-admin', yf_asset( 'css/festive-admin.css' ), array( 'yf-admin', 'yf-festive' ), YF_VERSION );
	if ( 'occasions' !== $tab ) {
		return;
	}
	wp_enqueue_script( 'yf-festive', yf_asset( 'js/festive.js' ), array(), YF_VERSION, true );
	wp_enqueue_script( 'yf-festive-admin', yf_asset( 'js/festive-admin.js' ), array( 'yf-admin', 'yf-festive' ), YF_VERSION, true );
	$langs = array();
	foreach ( yf_langs() as $code => $l ) {
		$langs[ $code ] = $l['dir'];
	}
	$occ = array();
	$reg = yf_festive_occasions();
	foreach ( yf_festive_ids() as $id ) {
		$o = yf_festive_get( $id, yf_default_lang() );
		if ( ! $o ) {
			continue;
		}
		$occ[ $id ] = array(
			'effect'    => $o['effect'],
			'name'      => $o['name'],
			'intensity' => $o['intensity'],
			'accent'    => (string) $o['accent'],
			'base'      => isset( $reg[ $id ] ) ? (string) ( $reg[ $id ]['accent'] ?? '' ) : '',
			'ribbon'    => ! empty( $o['ribbon'] ) ? (string) $o['greeting'] : '',
		);
	}
	$data = array(
		'occasions' => $occ,
		'langs'     => $langs,
		'lang'      => yf_default_lang(),
		'base'      => esc_url_raw( yf_asset( 'festive/' ) ),
	);
	wp_add_inline_script( 'yf-festive-admin', 'window.yfFestiveAdmin=' . wp_json_encode( $data ) . ';', 'before' );
}
add_action( 'yf_admin_assets', 'yf_festive_admin_assets', 10, 2 );
