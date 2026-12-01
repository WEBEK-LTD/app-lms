/**
 * ADA Article — editor sidebar: live SEO analysis, Google preview, schema and layout settings.
 * Plain wp.element (no build step).
 */
( function ( wp ) {
	'use strict';
	if ( ! wp || ! wp.plugins || ! wp.data ) {
		return;
	}

	var el = wp.element.createElement;
	var Fragment = wp.element.Fragment;
	var useState = wp.element.useState;
	var registerPlugin = wp.plugins.registerPlugin;
	var editorPkg = wp.editor && wp.editor.PluginSidebar ? wp.editor : wp.editPost;
	var PluginSidebar = editorPkg.PluginSidebar;
	var PluginSidebarMoreMenuItem = editorPkg.PluginSidebarMoreMenuItem;
	var C = wp.components;
	var useSelect = wp.data.useSelect;
	var useDispatch = wp.data.useDispatch;
	var MediaUpload = wp.blockEditor && wp.blockEditor.MediaUpload;
	var MediaUploadCheck = wp.blockEditor && wp.blockEditor.MediaUploadCheck;
	var __ = wp.i18n.__;
	var D = window.YAC_PANEL || {};

	/* ------------------------------------------------------------------ helpers */

	/* DOMParser documents are inert: no image loads or event handlers run while reading the text. */
	var parser = window.DOMParser ? new window.DOMParser() : null;
	function strip( html ) {
		var text = '';
		if ( parser ) {
			text = parser.parseFromString( '<body>' + ( html || '' ) + '</body>', 'text/html' ).body.textContent || '';
		} else {
			text = String( html || '' ).replace( /<[^>]*>/g, ' ' );
		}
		return text.replace( /\s+/g, ' ' ).trim();
	}
	function words( text ) {
		return text ? text.split( /\s+/ ).filter( Boolean ).length : 0;
	}
	function has( hay, needle ) {
		return !! needle && ( hay || '' ).toLowerCase().indexOf( needle.toLowerCase() ) !== -1;
	}
	function flatBlocks( blocks, out ) {
		out = out || [];
		( blocks || [] ).forEach( function ( b ) {
			out.push( b );
			if ( b.innerBlocks && b.innerBlocks.length ) {
				flatBlocks( b.innerBlocks, out );
			}
		} );
		return out;
	}
	function onOff( v ) {
		return v === '' || v === undefined || v === null ? true : v === '1';
	}

	/* ------------------------------------------------------------------ analysis */

	function analyze( p ) {
		var text = strip( p.html );
		var count = words( text );
		var blocks = flatBlocks( p.blocks );
		var firstPara = '';
		blocks.some( function ( b ) {
			if ( b.name === 'core/paragraph' && strip( b.attributes.content ) ) {
				firstPara = strip( b.attributes.content );
				return true;
			}
			return false;
		} );
		var headings = [];
		( p.html.match( /<h[2-4][^>]*>[\s\S]*?<\/h[2-4]>/gi ) || [] ).forEach( function ( h ) {
			headings.push( strip( h ) );
		} );
		var internal = 0;
		var external = 0;
		( p.html.match( /href="([^"]+)"/gi ) || [] ).forEach( function ( m ) {
			var url = m.slice( 6, -1 );
			if ( /^(#|mailto:|tel:)/i.test( url ) ) {
				return;
			}
			if ( url.charAt( 0 ) === '/' || ( D.host && url.indexOf( D.host ) !== -1 ) ) {
				internal++;
			} else {
				external++;
			}
		} );
		var noAlt = 0;
		blocks.forEach( function ( b ) {
			if ( b.name === 'core/image' && ( b.attributes.url || b.attributes.id ) && ! ( b.attributes.alt || '' ).trim() ) {
				noAlt++;
			}
		} );
		var longParas = 0;
		blocks.forEach( function ( b ) {
			if ( b.name === 'core/paragraph' && words( strip( b.attributes.content ) ) > 150 ) {
				longParas++;
			}
		} );
		var faq = 0;
		blocks.forEach( function ( b ) {
			if ( b.name === 'yac/faq' ) {
				faq += ( b.attributes.items || [] ).length;
			}
		} );

		var seoTitle = p.seoTitle || ( p.title + ( D.siteName ? ' | ' + D.siteName : '' ) );
		var kw = ( p.kw || '' ).trim();
		var checks = [];
		function add( ok, label, hint ) {
			checks.push( { ok: !! ok, label: label, hint: hint || '' } );
		}

		if ( kw ) {
			add( has( seoTitle, kw ), __( 'Focus keyword in SEO title', 'yalla' ), __( 'Use the keyword near the start of the title.', 'yalla' ) );
			add( has( firstPara, kw ), __( 'Focus keyword in the first paragraph', 'yalla' ), __( 'Mention it in the opening sentence or two.', 'yalla' ) );
			add( has( ( p.slug || '' ).replace( /-/g, ' ' ), kw ), __( 'Focus keyword in the URL', 'yalla' ), __( 'Edit the URL slug below.', 'yalla' ) );
			add( headings.some( function ( h ) { return has( h, kw ); } ), __( 'Keyword used in a subheading', 'yalla' ), __( 'Add it to at least one H2 or H3.', 'yalla' ) );
			add( has( p.desc, kw ), __( 'Focus keyword in meta description', 'yalla' ), '' );
		} else {
			add( false, __( 'Add a focus keyword', 'yalla' ), __( 'The phrase people would search for to find this article.', 'yalla' ) );
		}
		add( count >= 600, count >= 600 ? __( 'Content length:', 'yalla' ) + ' ' + count.toLocaleString() + ' ' + __( 'words', 'yalla' ) : __( 'Content is short:', 'yalla' ) + ' ' + count + ' ' + __( 'words', 'yalla' ), __( 'Aim for at least 600 words.', 'yalla' ) );
		add( seoTitle.length >= 30 && seoTitle.length <= 60, __( 'SEO title length', 'yalla' ) + ' (' + seoTitle.length + '/60)', __( 'Keep it between 30 and 60 characters.', 'yalla' ) );
		add( ( p.desc || '' ).length >= 120 && ( p.desc || '' ).length <= 160, __( 'Meta description length', 'yalla' ) + ' (' + ( p.desc || '' ).length + '/160)', __( 'Write 120–160 characters.', 'yalla' ) );
		add( headings.length >= 2, headings.length + ' ' + __( 'subheadings', 'yalla' ), __( 'Break the article up with H2 headings.', 'yalla' ) );
		add( internal >= 1, internal + ' ' + __( 'internal links', 'yalla' ), __( 'Link to a related article or program page.', 'yalla' ) );
		add( external >= 1, external ? external + ' ' + __( 'external sources', 'yalla' ) : __( 'No external source linked', 'yalla' ), __( 'Cite a guideline or study.', 'yalla' ) );
		add( noAlt === 0, noAlt ? noAlt + ' ' + __( 'image(s) without alt text', 'yalla' ) : __( 'All images have alt text', 'yalla' ), __( 'Select the image and fill “Alternative text”.', 'yalla' ) );
		add( !! p.featured, p.featured ? __( 'Featured image set', 'yalla' ) : __( 'No featured image', 'yalla' ), __( 'Used in cards and when the article is shared.', 'yalla' ) );
		add( longParas === 0, longParas ? longParas + ' ' + __( 'very long paragraph(s)', 'yalla' ) : __( 'Readability: paragraphs are a good length', 'yalla' ), __( 'Split paragraphs over 150 words.', 'yalla' ) );

		var passed = checks.filter( function ( c ) { return c.ok; } ).length;
		return {
			checks: checks,
			passed: passed,
			score: Math.round( ( passed / checks.length ) * 100 ),
			words: count,
			seoTitle: seoTitle,
			text: text,
			faq: faq,
			headings: headings.length,
		};
	}

	/* ------------------------------------------------------------------ UI bits */

	function Meter( props ) {
		var len = ( props.value || '' ).length;
		var pct = Math.min( 100, Math.round( ( len / props.max ) * 100 ) );
		var ok = len >= props.min && len <= props.max;
		return el( 'div', { className: 'yac-meter' },
			el( 'div', { className: 'yac-meter__bar' }, el( 'span', { style: { width: pct + '%' }, className: ok ? 'is-ok' : 'is-bad' } ) ),
			el( 'div', { className: 'yac-meter__txt' }, len + ' / ' + props.max + ' ' + __( 'characters', 'yalla' ) )
		);
	}

	function Score( props ) {
		var s = props.score;
		var label = s >= 80 ? __( 'Good — almost there', 'yalla' ) : s >= 50 ? __( 'Needs work', 'yalla' ) : __( 'Just getting started', 'yalla' );
		if ( s === 100 ) {
			label = __( 'Excellent', 'yalla' );
		}
		return el( 'div', { className: 'yac-score' },
			el( 'span', { className: 'yac-score__ring', style: { background: 'conic-gradient(' + ( s >= 50 ? '#4B89BC' : '#D4202B' ) + ' 0 ' + s + '%, rgba(255,255,255,.14) ' + s + '% 100%)' } },
				el( 'span', null, s ) ),
			el( 'div', null,
				el( 'strong', null, label ),
				el( 'span', null, props.passed + ' ' + __( 'of', 'yalla' ) + ' ' + props.total + ' ' + __( 'checks passed', 'yalla' ) ) )
		);
	}

	function Check( props ) {
		return el( 'li', { className: 'yac-check ' + ( props.ok ? 'is-ok' : 'is-bad' ) },
			el( 'span', { className: 'yac-check__dot', 'aria-hidden': true }, props.ok ? '✓' : '×' ),
			el( 'span', null, el( 'span', { className: 'yac-check__label' }, props.label ), ! props.ok && props.hint ? el( 'span', { className: 'yac-check__hint' }, props.hint ) : null )
		);
	}

	function Serp( props ) {
		var title = props.title.length > 62 ? props.title.slice( 0, 60 ) + '…' : props.title;
		var desc = props.desc.length > 160 ? props.desc.slice( 0, 157 ) + '…' : props.desc;
		var path = ( props.url || '' ).replace( /^https?:\/\//, '' ).replace( /\/$/, '' ).split( '/' ).join( ' › ' );
		return el( 'div', { className: 'yac-serp' + ( props.mobile ? ' is-mobile' : '' ) },
			el( 'div', { className: 'yac-serp__site' },
				el( 'img', { src: D.logo, alt: '' } ),
				el( 'span', null, el( 'b', null, D.siteName ), el( 'br' ), path ) ),
			el( 'div', { className: 'yac-serp__title' }, title ),
			el( 'div', { className: 'yac-serp__desc' }, desc || __( 'Add a meta description to control this text.', 'yalla' ) )
		);
	}

	/* ------------------------------------------------------------------ main panel */

	function Panel() {
		var data = useSelect( function ( select ) {
			var ed = select( 'core/editor' );
			var be = select( 'core/block-editor' );
			return {
				id: ed.getCurrentPostId(),
				title: ed.getEditedPostAttribute( 'title' ) || '',
				slug: ed.getEditedPostAttribute( 'slug' ) || ( ed.getPermalinkParts && ed.getPermalinkParts() ? ed.getPermalinkParts().postName : '' ) || '',
				link: ed.getPermalink ? ed.getPermalink() : '',
				excerpt: ed.getEditedPostAttribute( 'excerpt' ) || '',
				featured: ed.getEditedPostAttribute( 'featured_media' ) || 0,
				meta: ed.getEditedPostAttribute( 'meta' ) || {},
				html: ed.getEditedPostContent ? ed.getEditedPostContent() : '',
				blocks: be ? be.getBlocks() : [],
			};
		}, [] );
		var editPost = useDispatch( 'core/editor' ).editPost;
		var meta = data.meta;
		function setMeta( k, v ) {
			var m = {};
			m[ k ] = v;
			editPost( { meta: m } );
		}
		var mobileState = useState( false );
		var mobile = mobileState[ 0 ];

		var a = analyze( {
			title: data.title,
			seoTitle: meta._yac_seo_title || '',
			desc: meta._yac_meta_desc || '',
			kw: meta._yac_focus_kw || '',
			slug: data.slug,
			html: data.html,
			blocks: data.blocks,
			featured: data.featured || meta._yac_social_image,
		} );
		var desc = meta._yac_meta_desc || data.excerpt || a.text.slice( 0, 158 );

		var seoTab = el( Fragment, null,
			D.seoPlugin ? el( C.Notice, { status: 'info', isDismissible: false, className: 'yac-notice' }, D.seoPlugin + ' ' + __( 'is active, so it prints the meta tags. The checklist below still works.', 'yalla' ) ) : null,
			el( Score, { score: a.score, passed: a.passed, total: a.checks.length } ),
			el( C.TextControl, { label: __( 'Focus keyword', 'yalla' ), value: meta._yac_focus_kw || '', onChange: function ( v ) { setMeta( '_yac_focus_kw', v ); }, help: __( 'The main phrase this article should rank for.', 'yalla' ) } ),
			el( 'div', { className: 'yac-row' },
				el( 'span', { className: 'yac-label' }, __( 'Google preview', 'yalla' ) ),
				el( C.ButtonGroup || 'div', { className: 'yac-seg' },
					el( C.Button, { isPressed: ! mobile, onClick: function () { mobileState[ 1 ]( false ); }, size: 'small' }, __( 'Desktop', 'yalla' ) ),
					el( C.Button, { isPressed: mobile, onClick: function () { mobileState[ 1 ]( true ); }, size: 'small' }, __( 'Mobile', 'yalla' ) ) ) ),
			el( Serp, { title: a.seoTitle, desc: desc, url: data.link, mobile: mobile } ),
			el( C.TextControl, { label: __( 'SEO title', 'yalla' ), value: meta._yac_seo_title || '', placeholder: a.seoTitle, onChange: function ( v ) { setMeta( '_yac_seo_title', v ); } } ),
			el( Meter, { value: a.seoTitle, min: 30, max: 60 } ),
			el( C.TextareaControl, { label: __( 'Meta description', 'yalla' ), value: meta._yac_meta_desc || '', rows: 3, onChange: function ( v ) { setMeta( '_yac_meta_desc', v ); } } ),
			el( Meter, { value: meta._yac_meta_desc || '', min: 120, max: 160 } ),
			el( C.TextControl, { label: __( 'URL slug', 'yalla' ), value: data.slug, onChange: function ( v ) { editPost( { slug: v } ); } } ),
			el( 'p', { className: 'yac-label yac-mt' }, __( 'SEO checklist', 'yalla' ) ),
			el( 'ul', { className: 'yac-checks' }, a.checks.map( function ( c, i ) { return el( Check, { key: i, ok: c.ok, label: c.label, hint: c.hint } ); } ) )
		);

		var contentTab = el( Fragment, null,
			el( C.SelectControl, {
				label: __( 'Primary category', 'yalla' ),
				value: String( meta._yac_primary_cat || 0 ),
				options: [ { value: '0', label: __( 'Automatic (first category)', 'yalla' ) } ].concat( ( D.categories || [] ).map( function ( c ) { return { value: String( c.value ), label: c.label }; } ) ),
				onChange: function ( v ) { setMeta( '_yac_primary_cat', parseInt( v, 10 ) || 0 ); },
				help: __( 'Shown on cards, in the breadcrumb and in the URL trail.', 'yalla' ),
			} ),
			el( C.ToggleControl, { label: __( 'Table of contents', 'yalla' ), checked: onOff( meta._yac_toc ), onChange: function ( v ) { setMeta( '_yac_toc', v ? '1' : '0' ); }, help: __( 'Built automatically from your H2 headings.', 'yalla' ) } ),
			el( C.ToggleControl, { label: __( 'Show “Updated” date', 'yalla' ), checked: onOff( meta._yac_updated ), onChange: function ( v ) { setMeta( '_yac_updated', v ? '1' : '0' ); } } ),
			el( C.ToggleControl, { label: __( 'Reading progress bar', 'yalla' ), checked: onOff( meta._yac_progress ), onChange: function ( v ) { setMeta( '_yac_progress', v ? '1' : '0' ); } } ),
			el( 'div', { className: 'yac-kv' }, el( 'span', null, __( 'Reading time', 'yalla' ) ), el( 'b', null, Math.max( 1, Math.ceil( a.words / 220 ) ) + ' ' + __( 'min · automatic', 'yalla' ) ) ),
			el( C.SelectControl, {
				label: __( 'Promote in sidebar', 'yalla' ),
				value: meta._yac_promo || 'promo1',
				options: D.promos || [],
				onChange: function ( v ) { setMeta( '_yac_promo', v ); },
			} ),
			el( RelatedPicker, { postId: data.id, value: meta._yac_related || [], onChange: function ( v ) { setMeta( '_yac_related', v ); } } ),
			el( 'p', { className: 'yac-help' }, __( 'Tip: add the “Key takeaways” and “FAQ” blocks from the ADA block category.', 'yalla' ) )
		);

		var schemaTab = el( Fragment, null,
			el( C.SelectControl, {
				label: __( 'Article type', 'yalla' ),
				value: meta._yac_schema_type || 'BlogPosting',
				options: [
					{ value: 'BlogPosting', label: 'BlogPosting' },
					{ value: 'Article', label: 'Article' },
					{ value: 'MedicalWebPage', label: 'MedicalWebPage' },
					{ value: 'HowTo', label: 'HowTo' },
					{ value: 'NewsArticle', label: 'NewsArticle' },
				],
				onChange: function ( v ) { setMeta( '_yac_schema_type', v ); },
			} ),
			el( 'p', { className: 'yac-label' }, __( 'Structured data on this page', 'yalla' ) ),
			el( 'ul', { className: 'yac-checks' },
				el( Check, { ok: true, label: ( meta._yac_schema_type || 'BlogPosting' ) + ' — ' + __( 'headline, image, dates, publisher', 'yalla' ) } ),
				el( Check, { ok: a.faq > 0, label: a.faq ? 'FAQPage — ' + a.faq + ' ' + __( 'questions from the FAQ block', 'yalla' ) : __( 'FAQPage — add the FAQ block to enable', 'yalla' ) } ),
				el( Check, { ok: true, label: 'BreadcrumbList' } ),
				el( Check, { ok: true, label: 'Organization — ' + D.siteName } )
			),
			el( C.TextControl, { label: __( 'Canonical URL (optional)', 'yalla' ), value: meta._yac_canonical || '', onChange: function ( v ) { setMeta( '_yac_canonical', v ); }, help: __( 'Only set this if the article was first published elsewhere.', 'yalla' ) } ),
			el( C.ToggleControl, { label: __( 'Hide from search engines (noindex)', 'yalla' ), checked: meta._yac_noindex === '1', onChange: function ( v ) { setMeta( '_yac_noindex', v ? '1' : '0' ); } } ),
			D.seoPlugin ? el( 'p', { className: 'yac-help' }, D.seoPlugin + ' ' + __( 'is active: article schema and meta tags are handed over to it so nothing is duplicated. FAQ schema from the FAQ block is still added.', 'yalla' ) ) : null
		);

		var imgId = meta._yac_social_image || data.featured;
		var media = useSelect( function ( select ) {
			return imgId ? select( 'core' ).getMedia( imgId ) : null;
		}, [ imgId ] );
		var socialTab = el( Fragment, null,
			el( 'p', { className: 'yac-label' }, __( 'Share preview', 'yalla' ) ),
			el( 'div', { className: 'yac-social' },
				el( 'div', { className: 'yac-social__img' }, media && media.source_url ? el( 'img', { src: media.source_url, alt: '' } ) : el( 'span', null, __( 'Social image · 1200×630', 'yalla' ) ) ),
				el( 'div', { className: 'yac-social__txt' },
					el( 'span', null, ( D.host || '' ).toUpperCase() ),
					el( 'b', null, meta._yac_social_title || a.seoTitle ) )
			),
			MediaUploadCheck && MediaUpload ? el( MediaUploadCheck, null,
				el( MediaUpload, {
					onSelect: function ( m ) { setMeta( '_yac_social_image', m.id ); },
					allowedTypes: [ 'image' ],
					value: meta._yac_social_image || 0,
					render: function ( o ) {
						return el( 'div', { className: 'yac-row' },
							el( C.Button, { variant: 'secondary', onClick: o.open }, meta._yac_social_image ? __( 'Replace social image', 'yalla' ) : __( 'Use a different image', 'yalla' ) ),
							meta._yac_social_image ? el( C.Button, { variant: 'link', isDestructive: true, onClick: function () { setMeta( '_yac_social_image', 0 ); } }, __( 'Remove', 'yalla' ) ) : null );
					},
				} ) ) : null,
			el( C.TextControl, { label: __( 'Social title', 'yalla' ), value: meta._yac_social_title || '', placeholder: a.seoTitle, onChange: function ( v ) { setMeta( '_yac_social_title', v ); } } ),
			el( C.TextareaControl, { label: __( 'Social description', 'yalla' ), value: meta._yac_social_desc || '', placeholder: desc, rows: 2, onChange: function ( v ) { setMeta( '_yac_social_desc', v ); } } )
		);

		var tabs = [
			{ name: 'seo', title: __( 'SEO', 'yalla' ) },
			{ name: 'content', title: __( 'Content', 'yalla' ) },
			{ name: 'schema', title: __( 'Schema', 'yalla' ) },
			{ name: 'social', title: __( 'Social', 'yalla' ) },
		];
		if ( D.postType === 'page' ) {
			tabs = tabs.filter( function ( t ) { return t.name !== 'content'; } );
		}
		return el( 'div', { className: 'yac-panel' },
			el( C.TabPanel, { className: 'yac-tabs', tabs: tabs }, function ( tab ) {
				return el( 'div', { className: 'yac-tab' }, tab.name === 'seo' ? seoTab : tab.name === 'content' ? contentTab : tab.name === 'schema' ? schemaTab : socialTab );
			} )
		);
	}

	function RelatedPicker( props ) {
		var qState = useState( '' );
		var q = qState[ 0 ];
		var ids = ( props.value || [] ).map( Number );
		var results = useSelect( function ( select ) {
			var args = { per_page: 8, status: 'publish', _fields: 'id,title', exclude: [ props.postId ] };
			if ( q ) {
				args.search = q;
			}
			return select( 'core' ).getEntityRecords( 'postType', 'post', args ) || [];
		}, [ q, props.postId ] );
		var chosen = useSelect( function ( select ) {
			return ids.length ? select( 'core' ).getEntityRecords( 'postType', 'post', { include: ids, per_page: ids.length, _fields: 'id,title' } ) || [] : [];
		}, [ ids.join( ',' ) ] );
		function toggle( id ) {
			props.onChange( ids.indexOf( id ) === -1 ? ids.concat( [ id ] ).slice( 0, 3 ) : ids.filter( function ( x ) { return x !== id; } ) );
		}
		function t( r ) {
			return r.title && ( r.title.rendered || r.title.raw ) ? strip( r.title.rendered || r.title.raw ) : '#' + r.id;
		}
		return el( 'div', { className: 'yac-related-picker' },
			el( 'p', { className: 'yac-label' }, __( 'Related articles', 'yalla' ) ),
			chosen.length ? el( 'div', { className: 'yac-chips' }, chosen.map( function ( r ) {
				return el( C.Button, { key: r.id, className: 'yac-chip', onClick: function () { toggle( r.id ); } }, t( r ) + '  ×' );
			} ) ) : el( 'p', { className: 'yac-help' }, __( 'Automatic: newest articles from the same category. Pick up to 3 to override.', 'yalla' ) ),
			el( C.TextControl, { placeholder: __( 'Search articles…', 'yalla' ), value: q, onChange: qState[ 1 ] } ),
			el( 'div', { className: 'yac-results' }, results.map( function ( r ) {
				return el( C.CheckboxControl, { key: r.id, label: t( r ), checked: ids.indexOf( r.id ) !== -1, onChange: function () { toggle( r.id ); } } );
			} ) )
		);
	}

	var icon = el( 'img', { src: D.logo, alt: '', width: 22, height: 22, style: { objectFit: 'contain' } } );

	registerPlugin( 'yac-article', {
		icon: icon,
		render: function () {
			return el( Fragment, null,
				PluginSidebarMoreMenuItem ? el( PluginSidebarMoreMenuItem, { target: 'yac-article-sidebar', icon: icon }, __( 'ADA Article', 'yalla' ) ) : null,
				el( PluginSidebar, { name: 'yac-article-sidebar', title: __( 'ADA Article', 'yalla' ), icon: icon, className: 'yac-sidebar' }, el( Panel ) )
			);
		},
	} );
}( window.wp ) );
