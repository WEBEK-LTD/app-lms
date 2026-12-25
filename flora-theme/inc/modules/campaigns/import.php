<?php
/**
 * Reading a file of addresses: Excel (.xlsx), CSV, TSV, text, a phone's
 * contacts (.vcf), or addresses pasted from anywhere.
 *
 * The file is read, answered and forgotten: nothing of it stays on the
 * server. The browser then sends the people the shop kept, a few hundred at
 * a time, with the shop's word that they agreed to be written to.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

// phpcs:disable WordPress.NamingConventions.ValidVariableName.UsedPropertyNotSnakeCase -- XMLReader's and ZipArchive's own names.

const YF_CMP_IMPORT_ROWS = 50000;

/**
 * What a file holds: its columns, its first rows and how many there are.
 *
 * @param string $path Uploaded file ('' for pasted text).
 * @param string $text Pasted text.
 * @return array|WP_Error rows (the first ones), head (the first row names the
 *                        columns), cols (column number => what it holds), n
 *                        (people), more (rows past the limit).
 */
function yf_cmp_import_look( $path, $text = '' ) {
	$src = yf_cmp_import_open( $path, $text );
	if ( is_wp_error( $src ) ) {
		return $src;
	}
	$n     = 0;
	$used  = array();
	$first = array();
	foreach ( $src['rows'] as $r ) {
		if ( ++$n > YF_CMP_IMPORT_ROWS ) {
			continue;
		}
		foreach ( $r as $i => $v ) {
			if ( '' !== $v ) {
				$used[ $i ] = true;
			}
		}
		if ( $n <= 400 ) {
			$first[] = $r;
		}
	}
	if ( ! $n ) {
		return new WP_Error( 'yf_import', $src['pairs'] ? __( 'No email addresses were found in it.', 'yalla-flora' ) : __( 'There is nothing in it.', 'yalla-flora' ) );
	}
	ksort( $used );
	$keep = array_keys( $used );
	foreach ( $first as $i => $r ) {
		$row = array();
		foreach ( $keep as $k ) {
			$row[] = $r[ $k ] ?? '';
		}
		$first[ $i ] = $row;
	}
	$head = ! $src['pairs'] && yf_cmp_import_has_head( $first );
	$cols = $src['pairs'] ? array_slice( array( 'email', 'name' ), 0, count( $keep ) ) : yf_cmp_import_guess( $first, $head );
	if ( ! in_array( 'email', $cols, true ) ) {
		return new WP_Error( 'yf_import', __( 'No email addresses were found in it.', 'yalla-flora' ) );
	}
	return array(
		'rows' => $first,
		'head' => $head,
		'cols' => array_combine( $keep, $cols ),
		'n'    => min( $n, YF_CMP_IMPORT_ROWS ) - ( $head ? 1 : 0 ),
		'more' => max( 0, $n - YF_CMP_IMPORT_ROWS ),
	);
}

/**
 * The people of a file, once the shop has said what its columns hold.
 *
 * @param string $path Uploaded file ('' for pasted text).
 * @param string $text Pasted text.
 * @param array  $cols Column number => email | first | last | name | lang | status | ''.
 * @param bool   $head Leave the first row out.
 * @return array|WP_Error people (lists of address, first, last, language), bad (not an address), twice, left (had unsubscribed there).
 */
function yf_cmp_import_take( $path, $text, array $cols, $head ) {
	$src = yf_cmp_import_open( $path, $text );
	if ( is_wp_error( $src ) ) {
		return $src;
	}
	$at  = array_flip( array_filter( $cols ) );
	$out = array();
	$n   = array_fill_keys( array( 'bad', 'twice', 'left' ), 0 );
	$row = 0;
	foreach ( $src['rows'] as $r ) {
		++$row;
		if ( ( 1 === $row && $head ) || $row > YF_CMP_IMPORT_ROWS ) {
			continue;
		}
		$email = yf_cmp_email( $r[ $at['email'] ?? -1 ] ?? '' );
		if ( '' === $email ) {
			++$n['bad'];
			continue;
		}
		if ( isset( $out[ $email ] ) ) {
			++$n['twice'];
			continue;
		}
		if ( isset( $at['status'] ) && preg_match( '/^(un-?subscribed|cleaned|bounced|opted?.?out|inactive|blocked|spam|complained|no|non|false|0|désabonnée?|désinscrite?|inactive?|ملغي|ألغى الاشتراك|غير مشترك|لا)$/iu', $r[ $at['status'] ] ?? '' ) ) {
			++$n['left'];
			continue;
		}
		$first = $r[ $at['first'] ?? -1 ] ?? '';
		$last  = $r[ $at['last'] ?? -1 ] ?? '';
		if ( '' === $first && isset( $at['name'] ) ) {
			list( $first, $last ) = yf_cmp_split_name( $r[ $at['name'] ] ?? '' );
		}
		$out[ $email ] = array( $email, $first, $last, yf_cmp_import_lang( $r[ $at['lang'] ?? -1 ] ?? '' ) );
	}
	return array( 'people' => array_values( $out ) ) + $n;
}

/**
 * Opens a file or pasted text.
 *
 * @param string $path File ('' for pasted text).
 * @param string $text Pasted text.
 * @return array|WP_Error rows (tidy rows, read as they are asked for), pairs (each row is an address and a name).
 */
function yf_cmp_import_open( $path, $text = '' ) {
	$bad = new WP_Error( 'yf_import', __( 'This file could not be read. Save it as Excel (.xlsx) or CSV and try again.', 'yalla-flora' ) );
	if ( '' !== $path ) {
		$start = (string) file_get_contents( $path, false, null, 0, 8 ); // phpcs:ignore WordPress.WP.AlternativeFunctions -- an uploaded file.
		if ( 0 === strpos( $start, "PK\x03\x04" ) ) {
			return yf_cmp_import_xlsx( $path );
		}
		if ( 0 === strpos( $start, "\xD0\xCF\x11\xE0" ) ) {
			return new WP_Error( 'yf_import', __( 'This is an old Excel file (.xls). Open it in Excel or Google Sheets, save it as .xlsx or CSV, and upload that.', 'yalla-flora' ) );
		}
		$text = (string) file_get_contents( $path ); // phpcs:ignore WordPress.WP.AlternativeFunctions
	}
	$text = yf_cmp_import_utf8( $text );
	if ( '' === trim( $text ) ) {
		return new WP_Error( 'yf_import', __( 'There is nothing in it.', 'yalla-flora' ) );
	}
	if ( preg_match( '/[\x00-\x08\x0E-\x1A]/', substr( $text, 0, 4000 ) ) ) {
		return $bad; // Not text: a picture, a PDF…
	}
	if ( false !== stripos( substr( $text, 0, 400 ), 'BEGIN:VCARD' ) ) {
		return array(
			'rows'  => yf_cmp_import_vcf( $text ),
			'pairs' => true,
		);
	}
	return yf_cmp_import_table( $text );
}

/**
 * A tidy row: one line per cell, without the invisible marks files carry.
 *
 * @param array $row Cells.
 * @return string[]|null Null when nothing is in it.
 */
function yf_cmp_import_tidy( array $row ) {
	$any = false;
	foreach ( $row as $i => $v ) {
		if ( strlen( (string) $v ) < 200 && ctype_graph( (string) $v ) ) { // Plain and in one piece: nothing to tidy.
			$any = true;
			continue;
		}
		$v         = trim( (string) preg_replace( '/[\s\x{00a0}\x{200b}-\x{200f}\x{feff}\x{202a}-\x{202e}\x{2066}-\x{2069}]+/u', ' ', (string) $v ) );
		$row[ $i ] = strlen( $v ) > 300 ? mb_substr( $v, 0, 200 ) : $v;
		$any       = $any || '' !== $v;
	}
	return $any ? $row : null;
}

/**
 * Text in UTF-8, whatever wrote it: Excel on Windows saves CSV in the
 * system's old alphabet.
 *
 * @param string $s Text.
 * @return string
 */
function yf_cmp_import_utf8( $s ) {
	$s = (string) $s;
	if ( 0 === strpos( $s, "\xEF\xBB\xBF" ) ) {
		return substr( $s, 3 );
	}
	foreach ( array( "\xFF\xFE" => 'UTF-16LE', "\xFE\xFF" => 'UTF-16BE' ) as $mark => $from ) {
		if ( 0 === strpos( $s, $mark ) ) {
			return (string) ( function_exists( 'mb_convert_encoding' ) ? mb_convert_encoding( substr( $s, 2 ), 'UTF-8', $from ) : iconv( $from, 'UTF-8//IGNORE', substr( $s, 2 ) ) );
		}
	}
	if ( seems_utf8( $s ) ) {
		return $s;
	}
	// Western letters are now and then among plain ones; in Arabic nearly every letter is above 0x7F.
	$high  = preg_match_all( '/[\x80-\xFF]/', $s );
	$plain = preg_match_all( '/[A-Za-z]/', preg_replace( '/\S+@\S+/', '', $s ) );
	$from  = $high > $plain || preg_match( '/[\xC1-\xED]{4}/', $s ) ? 'Windows-1256' : 'Windows-1252';
	$out   = function_exists( 'iconv' ) ? iconv( $from, 'UTF-8//IGNORE', $s ) : false; // mbstring has no Windows-1256.
	return false !== $out ? $out : (string) mb_convert_encoding( $s, 'UTF-8', 'ISO-8859-1' );
}

/**
 * Rows out of CSV, tab-separated or pasted text.
 *
 * @param string $text UTF-8 text.
 * @return array rows, pairs.
 */
function yf_cmp_import_table( $text ) {
	$text = str_replace( array( "\r\n", "\r" ), "\n", $text );
	if ( preg_match( '/^sep=(.)\n/i', $text, $m ) ) { // Excel's own hint.
		$text = substr( $text, strlen( $m[0] ) );
	}
	$top  = array_slice( array_filter( explode( "\n", substr( $text, 0, 60000 ) ), 'strlen' ), 0, 40 );
	$best = '';
	$most = 0.0;
	foreach ( array( ',', ';', "\t", '|' ) as $by ) {
		$n = array();
		foreach ( $top as $line ) {
			$n[] = count( str_getcsv( $line, $by, '"', '\\' ) );
		}
		$tally = array_count_values( $n );
		arsort( $tally );
		$cols = (int) key( $tally );
		$fit  = $n ? current( $tally ) / count( $n ) : 0; // How many lines have the same number of columns.
		if ( $cols > 1 && $fit * min( $cols, 8 ) > $most ) {
			$best = $by;
			$most = $fit * min( $cols, 8 );
		}
	}
	// Addresses pasted from a mail program: Sara <sara@…>, "Y. Amrani" <y@…>; lines with several addresses.
	$many = 0;
	foreach ( $top as $line ) {
		$many += preg_match( '/<[^<>\s]+@[^<>\s]+>/', $line ) || preg_match_all( '/[^\s,;<>"]+@[^\s,;<>"]+/', $line ) > 1 ? 1 : 0;
	}
	$pairs = '' === $best || $many * 2 > count( $top );
	return array(
		'rows'  => $pairs ? yf_cmp_import_pairs( $text ) : yf_cmp_import_lines( $text, $best ),
		'pairs' => $pairs,
	);
}

/**
 * Addresses with their names, wherever they stand in a text.
 *
 * @param string $text UTF-8 text.
 * @return Generator Rows of an address and a name.
 */
function yf_cmp_import_pairs( $text ) {
	foreach ( explode( "\n", $text ) as $line ) {
		if ( preg_match_all( '/(?:"([^"]*)"|([^<>",;]*?))\s*<\s*([^<>\s]+@[^<>\s]+)\s*>|([^\s,;<>"]+@[^\s,;<>"]+)/u', $line, $all, PREG_SET_ORDER ) ) {
			foreach ( $all as $m ) {
				yield yf_cmp_import_tidy( ! empty( $m[4] ) ? array( $m[4], '' ) : array( $m[3], trim( '' !== $m[1] ? $m[1] : $m[2], " \t'" ) ) );
			}
		}
	}
}

/**
 * The lines of a CSV file, one after the other.
 *
 * @param string $text UTF-8 text.
 * @param string $by   What stands between the cells.
 * @return Generator Rows.
 */
function yf_cmp_import_lines( $text, $by ) {
	$file = fopen( 'php://temp', 'r+' ); // phpcs:ignore WordPress.WP.AlternativeFunctions -- memory, so that a line break inside quotes stays in its cell.
	fwrite( $file, $text ); // phpcs:ignore WordPress.WP.AlternativeFunctions
	rewind( $file );
	while ( true ) {
		$row = fgetcsv( $file, 0, $by, '"', '\\' );
		if ( false === $row || null === $row ) {
			break;
		}
		$row = yf_cmp_import_tidy( $row );
		if ( $row ) {
			yield $row;
		}
	}
	fclose( $file ); // phpcs:ignore WordPress.WP.AlternativeFunctions
}

/**
 * People out of a phone's contacts.
 *
 * @param string $text vCard text.
 * @return Generator Rows of an address and a name.
 */
function yf_cmp_import_vcf( $text ) {
	$text = preg_replace( '/\n[ \t]/', '', str_replace( array( "\r\n", "\r" ), "\n", $text ) ); // Long lines are folded.
	foreach ( preg_split( '/BEGIN:VCARD/i', $text ) as $card ) {
		$name = '';
		if ( preg_match( '/^FN([^:\n]*):(.+)$/mi', $card, $m ) ) {
			$name = false !== stripos( $m[1], 'QUOTED-PRINTABLE' ) ? quoted_printable_decode( $m[2] ) : $m[2];
			$name = stripslashes( $name );
		}
		if ( preg_match_all( '/^(?:item\d+\.)?EMAIL[^:\n]*:(.+)$/mi', $card, $all ) ) {
			foreach ( $all[1] as $mail ) {
				yield yf_cmp_import_tidy( array( $mail, $name ) );
			}
		}
	}
}

/**
 * Rows out of an Excel file: its first sheet that holds something.
 *
 * @param string $path File.
 * @return array|WP_Error rows, pairs.
 */
function yf_cmp_import_xlsx( $path ) {
	$bad = new WP_Error( 'yf_import', __( 'This Excel file could not be read. Save it as CSV and try again.', 'yalla-flora' ) );
	if ( ! class_exists( 'ZipArchive' ) || ! class_exists( 'XMLReader' ) ) {
		return new WP_Error( 'yf_import', __( 'Your server cannot open Excel files. Save it as CSV and upload that.', 'yalla-flora' ) );
	}
	$zip = new ZipArchive();
	if ( true !== $zip->open( $path ) ) {
		return $bad;
	}
	$sheets = array();
	for ( $i = 0; $i < $zip->numFiles; $i++ ) {
		$name = (string) $zip->getNameIndex( $i );
		if ( preg_match( '#^xl/worksheets/sheet(\d+)\.xml$#', $name, $m ) ) {
			$sheets[ (int) $m[1] ] = $name;
		}
	}
	ksort( $sheets );
	$words = array();
	foreach ( yf_cmp_import_xml( $zip, 'xl/sharedStrings.xml', 'si' ) as $x ) {
		$words[] = yf_cmp_import_xml_text( $x );
	}
	foreach ( $sheets as $name ) {
		foreach ( yf_cmp_import_sheet( $zip, $name, $words ) as $row ) {
			unset( $row );
			return array(
				'rows'  => yf_cmp_import_sheet( $zip, $name, $words ), // Something is in it: from the top.
				'pairs' => false,
			);
		}
	}
	return $bad;
}

/**
 * The rows of a sheet.
 *
 * @param ZipArchive $zip   File.
 * @param string     $name  Sheet.
 * @param string[]   $words The file's shared words.
 * @return Generator Rows.
 */
function yf_cmp_import_sheet( $zip, $name, array $words ) {
	foreach ( yf_cmp_import_xml( $zip, $name, 'row' ) as $x ) {
		$row   = array();
		$depth = $x->depth;
		$bare  = $x->isEmptyElement;
		$col   = -1;
		$type  = '';
		while ( ! $bare && $x->read() && $x->depth > $depth ) {
			if ( XMLReader::ELEMENT !== $x->nodeType ) {
				continue;
			}
			if ( 'c' === $x->localName ) {
				$col  = preg_match( '/^([A-Z]{1,3})/', (string) $x->getAttribute( 'r' ), $m ) ? yf_cmp_import_col( $m[1] ) : $col + 1;
				$type = (string) $x->getAttribute( 't' );
			} elseif ( ( 'v' === $x->localName || 't' === $x->localName ) && $col < 120 && ! $x->isEmptyElement ) {
				$v           = $x->readString();
				$row[ $col ] = ( $row[ $col ] ?? '' ) . ( 's' === $type ? ( $words[ (int) $v ] ?? '' ) : $v );
			}
		}
		if ( $row ) {
			$full = array();
			for ( $i = 0, $n = max( array_keys( $row ) ); $i <= $n; $i++ ) {
				$full[] = $row[ $i ] ?? '';
			}
			$full = yf_cmp_import_tidy( $full );
			if ( $full ) {
				yield $full;
			}
		}
	}
}

/**
 * The elements of that name in one part of the file, one after the other.
 *
 * @param ZipArchive $zip  File.
 * @param string     $part Part.
 * @param string     $name Element.
 * @return Generator An XMLReader standing on each.
 */
function yf_cmp_import_xml( $zip, $part, $name ) {
	$at  = $zip->statName( $part );
	$xml = $at && $at['size'] < 120 * MB_IN_BYTES ? (string) $zip->getFromName( $part ) : '';
	// Excel writes no document type; one here would only be there to read other files.
	if ( '' === $xml || false !== stripos( substr( $xml, 0, 2000 ), '<!DOCTYPE' ) ) {
		return;
	}
	$x   = new XMLReader();
	$was = libxml_use_internal_errors( true );
	if ( $x->XML( $xml, null, LIBXML_NONET | LIBXML_COMPACT ) ) {
		while ( $x->read() ) {
			if ( XMLReader::ELEMENT === $x->nodeType && $name === $x->localName ) {
				yield $x;
			}
		}
	}
	$x->close();
	libxml_clear_errors();
	libxml_use_internal_errors( $was );
}

/**
 * The words of an element: a cell's text may stand in several pieces.
 *
 * @param XMLReader $x Reader on the element.
 * @return string
 */
function yf_cmp_import_xml_text( $x ) {
	$out   = '';
	$depth = $x->depth;
	$bare  = $x->isEmptyElement;
	$skip  = -1; // A pronunciation guide (rPh) is not part of the word.
	while ( ! $bare && $x->read() && $x->depth > $depth ) {
		if ( $skip > -1 && $x->depth > $skip ) {
			continue;
		}
		$skip = -1;
		if ( XMLReader::ELEMENT === $x->nodeType && 'rPh' === $x->localName ) {
			$skip = $x->depth;
		} elseif ( in_array( $x->nodeType, array( XMLReader::TEXT, XMLReader::CDATA, XMLReader::SIGNIFICANT_WHITESPACE ), true ) ) {
			$out .= $x->value;
		}
	}
	return $out;
}

/**
 * The number of a column: A = 0, B = 1, AA = 26.
 *
 * @param string $s Letters.
 * @return int
 */
function yf_cmp_import_col( $s ) {
	$n = 0;
	foreach ( str_split( $s ) as $ch ) {
		$n = $n * 26 + ord( $ch ) - 64;
	}
	return $n - 1;
}

/**
 * Whether the first row names the columns.
 *
 * @param array[] $rows Rows.
 * @return bool
 */
function yf_cmp_import_has_head( array $rows ) {
	foreach ( $rows[0] as $v ) {
		if ( false !== strpos( $v, '@' ) ) {
			return false;
		}
	}
	return count( $rows ) > 1;
}

/**
 * What each column holds, from its name or from what is in it.
 *
 * @param array[] $rows Rows.
 * @param bool    $head The first row names the columns.
 * @return string[] email | first | last | name | lang | status | '' (left out).
 */
function yf_cmp_import_guess( array $rows, $head ) {
	$known = array(
		'email'  => '/^(e-?mails?|e-?mail ?(address|adresse)?\d*|adresse( e-?mail| électronique| mail)?|courriel|mail|(ال)?(بريد|[إا]يميل)( ال[إا]لكتروني)?|البريد|عنوان البريد( ال[إا]لكتروني)?|e-mail 1 - value|billing[ _]email|customer[ _]email)$/iu',
		'first'  => '/^(first|given|billing first)([ _-]?name)?$|^pr[ée]noms?$|^fname$|^firstname$|^(ال)?[إا]سم ال[أا]ول$/iu',
		'last'   => '/^(last|family|billing last|sur)([ _-]?name)?$|^nom( de famille)?$|^lname$|^surname$|^اسم العائلة$|^(ال)?لقب$|^(ال)?[إا]سم ال[أا]خير$/iu',
		'name'   => '/^(full |customer |contact |display )?name$|^nom (complet|et pr[ée]nom)$|^pr[ée]nom et nom$|^client(e)?$|^customer$|^(ال)?[إا]سم( الكامل)?$|^العميل$|^الزبون$/iu',
		'lang'   => '/^(preferred )?lang(uage)?$|^langue$|^locale$|^(ال)?لغة$/iu',
		'status' => '/^(email )?(status|statut|state|subscribed|subscription( status)?|opt.?(in|out))$|^[ée]tat$|^(ال)?حالة$/iu',
	);
	$n    = count( $rows[0] );
	$out  = array_fill( 0, $n, '' );
	$took = array();
	if ( $head ) {
		foreach ( $known as $what => $like ) {
			foreach ( $rows[0] as $i => $v ) {
				if ( '' === $out[ $i ] && ! isset( $took[ $what ] ) && preg_match( $like, trim( $v, " *:\t" ) ) ) {
					$out[ $i ]     = $what;
					$took[ $what ] = $i;
				}
			}
		}
	}
	// What is really in the columns: the addresses decide, whatever their column is called.
	$look = array_slice( $rows, $head ? 1 : 0, 400 );
	$mail = array_fill( 0, $n, 0 );
	$word = array_fill( 0, $n, 0 );
	$lang = array_fill( 0, $n, 0 );
	foreach ( $look as $r ) {
		foreach ( $r as $i => $v ) {
			$mail[ $i ] += is_email( $v ) ? 1 : 0;
			$lang[ $i ] += preg_match( '/^(ar|fr|en|arabic|french|english|fran[çc]ais|anglais|arabe|العربية|الفرنسية|الإنجليزية)([-_][a-z]{2})?$/iu', $v ) ? 1 : 0;
			$word[ $i ] += preg_match( '/^[\p{L}\p{M}\'’.\- ]{2,60}$/u', $v ) ? 1 : 0;
		}
	}
	arsort( $mail );
	$at = (int) key( $mail );
	if ( ! current( $mail ) ) {
		return array_fill( 0, $n, '' );
	}
	if ( ! isset( $took['email'] ) || ! $mail[ $took['email'] ] ) {
		if ( isset( $took['email'] ) ) {
			$out[ $took['email'] ] = '';
		}
		$out[ $at ] = 'email';
	}
	if ( isset( $took['last'] ) && ! isset( $took['first'] ) && ! isset( $took['name'] ) ) {
		$out[ $took['last'] ] = 'name'; // "Nom" alone holds the whole name.
	}
	if ( ! $head ) { // A named column we do not know is not taken for a name.
		foreach ( $word as $i => $w ) {
			if ( '' === $out[ $i ] && $w * 2 > count( $look ) && $lang[ $i ] * 2 < $w ) {
				$out[ $i ] = 'name';
				break;
			}
		}
	}
	if ( ! in_array( 'lang', $out, true ) ) {
		foreach ( $lang as $i => $w ) {
			if ( '' === $out[ $i ] && $w * 10 > count( $look ) * 8 ) {
				$out[ $i ] = 'lang';
				break;
			}
		}
	}
	return $out;
}

/**
 * Adds people from a file.
 *
 * @param array[] $people Lists of address, first name, last name, language.
 * @param array   $a      list (id), lang (for who has none), source, consent (the shop's word, as it is kept).
 * @return array<string,int> added | updated | unsub | invalid => how many.
 */
function yf_cmp_import_add( array $people, array $a ) {
	$n   = array_fill_keys( array( 'added', 'updated', 'unsub', 'invalid' ), 0 );
	$put = array();
	foreach ( array_slice( $people, 0, 1000 ) as $p ) {
		$p     = array_map( 'strval', array_slice( array_pad( (array) $p, 4, '' ), 0, 4 ) );
		$email = yf_cmp_email( $p[0] );
		$got   = yf_cmp_contact_save(
			$email,
			array(
				'first'   => $p[1],
				'last'    => $p[2],
				'lang'    => '' !== $p[3] ? $p[3] : (string) ( $a['lang'] ?? '' ),
				'source'  => (string) ( $a['source'] ?? 'import' ),
				'consent' => (string) ( $a['consent'] ?? '' ),
			)
		);
		++$n[ $got ];
		if ( 'added' === $got || 'updated' === $got ) {
			$put[] = $email;
		}
	}
	if ( $put && ! empty( $a['list'] ) ) {
		yf_cmp_list_add( (int) $a['list'], $put );
	}
	return $n;
}

/**
 * A language as people write it in a file.
 *
 * @param string $s    fr, fr_FR, French, Français, الفرنسية…
 * @param string $else When it says nothing.
 * @return string Code.
 */
function yf_cmp_import_lang( $s, $else = '' ) {
	$s = function_exists( 'mb_strtolower' ) ? mb_strtolower( trim( $s ) ) : strtolower( trim( $s ) );
	if ( '' === $s ) {
		return $else;
	}
	foreach ( array( 'ar' => '/^(ar\b|ara|عرب|العرب)/u', 'fr' => '/^(fr\b|fra|fre|فرن|الفرن)/u', 'en' => '/^(en\b|eng|ang|إنج|انج|الإنج|الانج)/u' ) as $l => $like ) {
		if ( preg_match( $like, str_replace( '_', '-', $s ) ) ) {
			return $l;
		}
	}
	return $else;
}
