<?php
/**
 * Reads the first sheet of an Excel (.xlsx) file into rows of text, with
 * PHP's ZipArchive and the XML reader built into PHP. No dependencies; no
 * external entities are ever loaded.
 *
 * Package WP2 (admin builder) owns this file.
 *
 * @package YallaExams
 */

namespace YallaExams\Admin;

defined( 'ABSPATH' ) || exit;

final class Xlsx_Reader {

	/** Largest XML part read (bytes). */
	const MAX_PART = 30000000;

	/**
	 * Rows of the first sheet.
	 *
	 * @param string $file Path.
	 * @param int    $max  Most rows.
	 * @return array|\WP_Error Rows of strings.
	 */
	public static function rows( $file, $max = 5000 ) {
		if ( ! class_exists( 'ZipArchive' ) ) {
			return new \WP_Error( 'zip', __( 'This server can’t open Excel files (the PHP zip extension is missing). Save the sheet as CSV instead.', 'yalla-exams' ) );
		}
		$zip = new \ZipArchive();
		if ( true !== $zip->open( $file ) ) {
			return new \WP_Error( 'xlsx', __( 'This isn’t an Excel file that can be read.', 'yalla-exams' ) );
		}
		$shared = array();
		$ss     = self::part( $zip, 'xl/sharedStrings.xml' );
		if ( '' !== $ss ) {
			$x = self::xml( $ss );
			if ( $x ) {
				foreach ( $x->si as $si ) {
					$shared[] = self::text( $si );
				}
			}
		}
		$sheet = self::first_sheet( $zip );
		$data  = self::part( $zip, $sheet );
		$zip->close();
		if ( '' === $data ) {
			return new \WP_Error( 'xlsx', __( 'The Excel file has no sheet to read.', 'yalla-exams' ) );
		}
		$x = self::xml( $data );
		if ( ! $x || ! isset( $x->sheetData ) ) { // phpcs:ignore WordPress.NamingConventions.ValidVariableName.UsedPropertyNotSnakeCase -- element name set by the file format.
			return new \WP_Error( 'xlsx', __( 'The Excel sheet couldn’t be read.', 'yalla-exams' ) );
		}
		$rows = array();
		foreach ( $x->sheetData->row as $row ) { // phpcs:ignore WordPress.NamingConventions.ValidVariableName.UsedPropertyNotSnakeCase -- element name set by the file format.
			$cells = array();
			foreach ( $row->c as $c ) {
				$ref = (string) $c['r'];
				$col = self::col( $ref );
				$t   = (string) $c['t'];
				if ( 's' === $t ) {
					$v = $shared[ (int) $c->v ] ?? '';
				} elseif ( 'inlineStr' === $t ) {
					$v = self::text( $c->is );
				} elseif ( 'b' === $t ) {
					$v = '1' === (string) $c->v ? 'TRUE' : 'FALSE';
				} else {
					$v = (string) $c->v;
				}
				if ( $col < 0 ) {
					$col = count( $cells );
				}
				$cells[ $col ] = $v;
			}
			if ( ! $cells ) {
				$rows[] = array();
				continue;
			}
			$line = array();
			for ( $i = 0, $n = max( array_keys( $cells ) ); $i <= $n; $i++ ) {
				$line[] = isset( $cells[ $i ] ) ? $cells[ $i ] : '';
			}
			$rows[] = $line;
			if ( count( $rows ) >= $max ) {
				break;
			}
		}
		return $rows;
	}

	/** The path of the workbook's first sheet. */
	private static function first_sheet( \ZipArchive $zip ) {
		$wb   = self::xml( self::part( $zip, 'xl/workbook.xml' ) );
		$rels = self::xml( self::part( $zip, 'xl/_rels/workbook.xml.rels' ) );
		if ( $wb && $rels && isset( $wb->sheets->sheet[0] ) ) {
			$attrs = $wb->sheets->sheet[0]->attributes( 'http://schemas.openxmlformats.org/officeDocument/2006/relationships' );
			$rid   = (string) $attrs['id'];
			foreach ( $rels->Relationship as $rel ) { // phpcs:ignore WordPress.NamingConventions.ValidVariableName.UsedPropertyNotSnakeCase -- element name set by the file format.
				if ( (string) $rel['Id'] === $rid ) {
					$target = ltrim( (string) $rel['Target'], '/' );
					return 0 === strpos( $target, 'xl/' ) ? $target : 'xl/' . $target;
				}
			}
		}
		return 'xl/worksheets/sheet1.xml';
	}

	/** One file of the zip, '' when missing or too big. */
	private static function part( \ZipArchive $zip, $name ) {
		$st = $zip->statName( $name );
		if ( ! $st || $st['size'] > self::MAX_PART ) {
			return '';
		}
		$s = $zip->getFromName( $name );
		return is_string( $s ) ? $s : '';
	}

	/** Parses XML without network access or entity expansion. */
	private static function xml( $s ) {
		if ( '' === $s || false !== stripos( $s, '<!DOCTYPE' ) ) {
			return null;
		}
		$prev = libxml_use_internal_errors( true );
		$x    = simplexml_load_string( $s, 'SimpleXMLElement', LIBXML_NONET | LIBXML_COMPACT );
		libxml_clear_errors();
		libxml_use_internal_errors( $prev );
		return $x ? $x : null;
	}

	/** Text of a string item (plain or rich runs). */
	private static function text( $node ) {
		if ( ! $node ) {
			return '';
		}
		if ( isset( $node->t ) ) {
			return (string) $node->t;
		}
		$out = '';
		foreach ( $node->r as $r ) {
			$out .= (string) $r->t;
		}
		return $out;
	}

	/** Column index of a cell reference ("C7" → 2). */
	private static function col( $ref ) {
		if ( ! preg_match( '/^([A-Z]+)\d+$/', $ref, $m ) ) {
			return -1;
		}
		$n = 0;
		foreach ( str_split( $m[1] ) as $ch ) {
			$n = $n * 26 + ( ord( $ch ) - 64 );
		}
		return $n - 1;
	}
}
