<?php
/**
 * A small Excel (.xlsx) writer: one sheet, a bold header row, text and
 * numbers. Office Open XML written by hand into a zip with PHP's ZipArchive,
 * so there are no dependencies.
 *
 * @package YallaExams
 */

namespace YallaExams\Results;

defined( 'ABSPATH' ) || exit;

final class Xlsx_Writer {

	/**
	 * Text for XML: escaped, without the control characters XML can't hold.
	 *
	 * @param string $s Text.
	 * @return string
	 */
	public static function xml( $s ) {
		$s = preg_replace( '/[^\x{9}\x{A}\x{D}\x{20}-\x{D7FF}\x{E000}-\x{FFFD}\x{10000}-\x{10FFFF}]/u', '', (string) $s );
		return htmlspecialchars( (string) $s, ENT_QUOTES | ENT_XML1, 'UTF-8' );
	}

	/**
	 * The worksheet XML.
	 *
	 * @param array $rows Rows of cells; the first row is the header.
	 * @param bool  $rtl  Right-to-left sheet (Arabic).
	 * @return string
	 */
	public static function sheet_xml( array $rows, $rtl = false ) {
		$out  = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' . "\n";
		$out .= '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">';
		$out .= '<sheetViews><sheetView workbookViewId="0"' . ( $rtl ? ' rightToLeft="1"' : '' ) . '><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>';
		$cols = 0;
		foreach ( $rows as $r ) {
			$cols = max( $cols, count( (array) $r ) );
		}
		if ( $cols ) {
			$out .= '<cols><col min="1" max="' . $cols . '" width="20" customWidth="1"/></cols>';
		}
		$out .= '<sheetData>';
		foreach ( array_values( $rows ) as $ri => $r ) {
			$n    = $ri + 1;
			$out .= '<row r="' . $n . '">';
			foreach ( array_values( (array) $r ) as $ci => $v ) {
				$ref = \YallaExams\Grading\Exam_Math::column_name( $ci ) . $n;
				$st  = 0 === $ri ? ' s="1"' : '';
				if ( 0 !== $ri && ( is_int( $v ) || is_float( $v ) ) ) {
					$out .= '<c r="' . $ref . '"' . $st . '><v>' . ( 0 + $v ) . '</v></c>';
				} elseif ( '' !== (string) $v ) {
					$out .= '<c r="' . $ref . '" t="inlineStr"' . $st . '><is><t xml:space="preserve">' . self::xml( $v ) . '</t></is></c>';
				}
			}
			$out .= '</row>';
		}
		return $out . '</sheetData></worksheet>';
	}

	/**
	 * Writes the workbook to a file.
	 *
	 * @param string $file  Path.
	 * @param array  $rows  Rows (first = header).
	 * @param string $title Sheet name.
	 * @param bool   $rtl   Right-to-left sheet.
	 * @return bool
	 */
	public static function write( $file, array $rows, $title = 'Results', $rtl = false ) {
		if ( ! class_exists( '\ZipArchive' ) ) {
			return false;
		}
		$title = trim( preg_replace( '/[\[\]\*\?\/\\\\:]/', ' ', (string) $title ) );
		$title = '' !== $title ? mb_substr( $title, 0, 31 ) : 'Results';
		$zip   = new \ZipArchive();
		if ( true !== $zip->open( $file, \ZipArchive::CREATE | \ZipArchive::OVERWRITE ) ) {
			return false;
		}
		$head = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' . "\n";
		$zip->addFromString( '[Content_Types].xml', $head . '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/><Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/></Types>' );
		$zip->addFromString( '_rels/.rels', $head . '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/><Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" Target="docProps/app.xml"/></Relationships>' );
		$zip->addFromString( 'docProps/core.xml', $head . '<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><dc:title>' . self::xml( $title ) . '</dc:title><dcterms:created xsi:type="dcterms:W3CDTF">' . gmdate( 'Y-m-d\TH:i:s\Z' ) . '</dcterms:created></cp:coreProperties>' );
		$zip->addFromString( 'docProps/app.xml', $head . '<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties"><Application>Yalla LMS</Application></Properties>' );
		$zip->addFromString( 'xl/workbook.xml', $head . '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="' . self::xml( $title ) . '" sheetId="1" r:id="rId1"/></sheets></workbook>' );
		$zip->addFromString( 'xl/_rels/workbook.xml.rels', $head . '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>' );
		$zip->addFromString( 'xl/styles.xml', $head . '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>' );
		$zip->addFromString( 'xl/worksheets/sheet1.xml', self::sheet_xml( $rows, $rtl ) );
		return $zip->close();
	}
}
