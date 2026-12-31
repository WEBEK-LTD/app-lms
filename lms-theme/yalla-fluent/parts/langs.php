<?php
/**
 * Fluent, front page: the moving line of languages.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

yalla_fl_marquee(
	array_map(
		function ( $r ) {
			return '<span' . yalla_fl_lang( $r[0] ) . '>' . esc_html( $r[0] ) . '</span>' . yalla_fl_icon( 'translate', 44 );
		},
		yalla_fl_rows( 'langs_list' )
	),
	'fl-langs'
);
