<?php
/**
 * Ruban: the core "app" section, wherever it stands away from the home (the
 * /app page, a widget in a page). It is the home's own section
 * (template-parts/ruban/home/app.php), drawn the way Ruban's widgets are,
 * with this one's heading, text and switches.
 *
 * @package YallaFlora
 * @var array $args id, s, ctx, uid, def.
 */

defined( 'ABSPATH' ) || exit;

if ( ! function_exists( 'yf_rb_editor_render' ) || ! function_exists( 'yf_app_state' ) || '' === yf_app_state() ) {
	return;
}
$rb_s    = $args['s'];
$rb_keep = static function ( $data ) use ( $rb_s ) {
	foreach (
		array(
			'show_perks'  => array( 'perks' => array() ),
			'show_shots'  => array( 'shots' => array() ),
			'show_qr'     => array( 'qr' => '' ),
			'show_rating' => array(
				'rating'    => '',
				'downloads' => '',
			),
		) as $switch => $empty
	) {
		if ( empty( $rb_s[ $switch ] ) ) {
			$data = array_merge( $data, $empty );
		}
	}
	return $data;
};
add_filter( 'yf_rb_app_data', $rb_keep );
echo yf_rb_editor_render( // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- template markup, escaped inside.
	'app',
	array(
		's'   => array(
			'app_title' => $rb_s['title'],
			'app_lead'  => $rb_s['lead'],
		),
		'ctx' => $args['ctx'],
		'uid' => $args['uid'],
	)
);
remove_filter( 'yf_rb_app_data', $rb_keep );
