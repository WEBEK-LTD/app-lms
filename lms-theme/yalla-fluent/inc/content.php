<?php
/**
 * What the Fluent look says: the sections of its front page and every text in
 * them, with one default each (used by the Customizer and the templates).
 * Lists are written one item to a line, its parts separated by "|".
 *
 * A field may also carry a demo value: what the template's sample content
 * shows (numbers, quotes, prices). It is only used while that sample content
 * is on the site, so a real school never starts with claims that aren't its
 * own.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

/**
 * The front page sections, in their first order.
 *
 * @return array<string,string> Key => label.
 */
function yalla_fl_sections() {
	return array(
		'langs'    => __( 'Moving line of languages', 'yalla' ),
		'test'     => __( 'Placement test', 'yalla' ),
		'levels'   => __( 'Levels', 'yalla' ),
		'courses'  => __( 'Courses', 'yalla' ),
		'week'     => __( 'One week with us', 'yalla' ),
		'teachers' => __( 'Teachers', 'yalla' ),
		'results'  => __( 'Results', 'yalla' ),
		'plans'    => __( 'Plans', 'yalla' ),
		'cert'     => __( 'Certificate', 'yalla' ),
		'journal'  => __( 'Journal', 'yalla' ),
		'faq'      => __( 'Questions', 'yalla' ),
	);
}

/**
 * Every setting of the look: key => section, label, type, default, and an
 * optional demo value and help text.
 *
 * @return array<string,array>
 */
function yalla_fl_fields() {
	static $by_locale = array();
	$locale           = determine_locale();
	if ( isset( $by_locale[ $locale ] ) ) {
		return $by_locale[ $locale ];
	}
	$name = get_bloginfo( 'name' );
	$f    = array();

	/* Header */
	$f['bar_on']       = array( 'header', __( 'Show the moving line at the top', 'yalla' ), 'checkbox', true );
	$f['bar_lines']    = array(
		'header',
		__( 'Moving line, one item a line: icon | text', 'yalla' ),
		'textarea',
		'quiz | ' . __( 'Free placement test, result in 3 minutes', 'yalla' ) . "\n" . 'workspace_premium | ' . __( 'Certificates with a code anyone can check', 'yalla' ),
		'mic | ' . __( 'IELTS Speaking intensive starts 6 January', 'yalla' ) . "\nquiz | " . __( 'Free placement test, result in 3 minutes', 'yalla' ) . "\ngroups | " . __( 'Live groups of 6 learners, never more', 'yalla' ) . "\nworkspace_premium | " . __( 'Certificates with a code anyone can check', 'yalla' ),
	);
	$f['head_btn']     = array( 'header', __( 'Header button', 'yalla' ), 'text', __( 'Free level test', 'yalla' ) );
	$f['head_btn_url'] = array( 'header', __( 'Header button link (empty: the placement test)', 'yalla' ), 'url', '' );

	/* Hero */
	$f['chip_tag']   = array( 'hero', __( 'Small label', 'yalla' ), 'text', '', __( 'New', 'yalla' ) );
	$f['chip']       = array( 'hero', __( 'Line above the headline', 'yalla' ), 'text', '', __( 'Speaking clubs every evening, 7 languages', 'yalla' ) );
	$f['title_a']    = array( 'hero', __( 'Headline: before the changing word', 'yalla' ), 'text', __( 'Speak', 'yalla' ) );
	$f['words']      = array( 'hero', __( 'Changing words, one a line', 'yalla' ), 'textarea', "English\nTürkçe\nDeutsch\nFrançais\nEspañol\nالعربية" );
	$f['title_b']    = array( 'hero', __( 'Headline: after it. Put {brackets} around the words to highlight', 'yalla' ), 'text', __( 'like you {mean it.}', 'yalla' ) );
	$f['lead']       = array( 'hero', __( 'Text', 'yalla' ), 'textarea', __( 'Live classes in small groups, ten minutes of practice a day and teachers who correct you kindly and honestly. From your first hello to a confident C1.', 'yalla' ) );
	$f['btn1']       = array( 'hero', __( 'First button', 'yalla' ), 'text', __( 'Find your level, free', 'yalla' ) );
	$f['btn1_url']   = array( 'hero', __( 'First button link (empty: the placement test)', 'yalla' ), 'url', '' );
	$f['btn2']       = array( 'hero', __( 'Second button', 'yalla' ), 'text', __( 'Browse courses', 'yalla' ) );
	$f['btn2_url']   = array( 'hero', __( 'Second button link (empty: the courses)', 'yalla' ), 'url', '' );
	$f['rating']     = array( 'hero', __( 'Rating (empty: from your course reviews)', 'yalla' ), 'text', '', '4.9' );
	$f['rating_txt'] = array( 'hero', __( 'Text under the rating', 'yalla' ), 'text', '', __( 'from 2,300 learner reviews', 'yalla' ) );
	$f['live']       = array( 'hero', __( 'Card “live now”: title (empty hides it)', 'yalla' ), 'text', '', __( 'Speaking Club, B1', 'yalla' ) );
	$f['live_txt']   = array( 'hero', __( 'Card “live now”: text', 'yalla' ), 'text', '', __( 'Live now · Ms Lina', 'yalla' ) );
	$f['live_seat']  = array( 'hero', __( 'Card “live now”: seats', 'yalla' ), 'text', '', __( '2 seats left', 'yalla' ) );
	$f['ring']       = array( 'hero', __( 'Card “progress”: title (empty hides it)', 'yalla' ), 'text', 'B1 → B2' );
	$f['ring_txt']   = array( 'hero', __( 'Card “progress”: text', 'yalla' ), 'text', __( '64% of the way', 'yalla' ) );
	$f['ring_pct']   = array( 'hero', __( 'Card “progress”: percent', 'yalla' ), 'number', 64 );
	$f['word']       = array( 'hero', __( 'Card “word of the day”: the word (empty hides it)', 'yalla' ), 'text', 'fluent' );
	$f['word_say']   = array( 'hero', __( 'Card “word of the day”: how it’s said', 'yalla' ), 'text', '/ˈfluː.ənt/ adj.' );
	$f['word_txt']   = array( 'hero', __( 'Card “word of the day”: meaning', 'yalla' ), 'text', 'Able to speak a language easily, well and quickly.' );
	$f['word_audio'] = array( 'hero', __( 'Card “word of the day”: sound file link (empty: the visitor’s device reads the word)', 'yalla' ), 'url', '' );
	$f['stats']      = array(
		'hero',
		__( 'Numbers, one a line: number | text (empty: your real courses, learners and teachers)', 'yalla' ),
		'textarea',
		'',
		'12,400 | ' . __( 'learners this year', 'yalla' ) . "\n38 | " . __( 'teachers, 14 countries', 'yalla' ) . "\n7 | " . __( 'languages, A1 to C2', 'yalla' ) . "\n94% | " . __( 'move up a level in 12 weeks', 'yalla' ),
	);

	/* Languages */
	$f['langs_list'] = array( 'langs', __( 'Languages, one a line', 'yalla' ), 'textarea', "English\nTürkçe\nDeutsch\nFrançais\nEspañol\nالعربية\nItaliano" );

	/* Placement test */
	$f['test_eb']    = array( 'test', __( 'Small title', 'yalla' ), 'text', __( 'Placement test', 'yalla' ) );
	$f['test_title'] = array( 'test', __( 'Title', 'yalla' ), 'text', __( 'Not sure where to start? Ask us three questions.', 'yalla' ) );
	$f['test_lead']  = array( 'test', __( 'Text', 'yalla' ), 'textarea', __( 'Try the short version here. The full test goes from A1 to C2 and shows you the level to start from.', 'yalla' ) );
	$f['test_ticks'] = array( 'test', __( 'Points, one a line', 'yalla' ), 'textarea', __( 'Free, with no account needed to start', 'yalla' ) . "\n" . __( 'Your level from A1 to C2, as soon as you finish', 'yalla' ) . "\n" . __( 'The courses that fit your level', 'yalla' ) );
	$f['test_btn']   = array( 'test', __( 'Button', 'yalla' ), 'text', __( 'Take the full test', 'yalla' ) );
	$f['test_url']   = array( 'test', __( 'Full test link (empty: the Placement test page)', 'yalla' ), 'url', '' );
	$f['test_short'] = array(
		'test',
		__( 'Short test, one question a line: question with ___ | answer | answer | answer | answer | number of the right answer', 'yalla' ),
		'textarea',
		"I ___ in Istanbul since 2019. | am living | have lived | lived | live | 2\nIf I ___ more time, I would travel more. | have | will have | had | would have | 3\nShe asked me where I ___. | was going | am going | go | did go | 1",
	);
	$f['test_full']  = array(
		'test',
		__( 'Full test, from the easiest to the hardest, two questions or more for each level: level | question with ___ | answers | number of the right answer', 'yalla' ),
		'textarea',
		"A1 | My sister ___ a teacher. | am | is | are | be | 2\nA1 | ___ you like coffee? | Are | Does | Do | Is | 3\nA2 | We ___ to the beach last Saturday. | go | gone | were | went | 4\nA2 | This bag is ___ than that one. | cheaper | cheap | cheapest | more cheap | 1\nB1 | I ___ in Istanbul since 2019. | am living | have lived | lived | live | 2\nB1 | You ___ wear a helmet here. It is the law. | can | might | have to | would | 3\nB2 | If I ___ more time, I would travel more. | have | will have | had | would have | 3\nB2 | The report ___ by Friday. | will finish | will be finished | is finishing | has finish | 2\nC1 | Hardly ___ down when the phone rang. | I had sat | had I sat | I sat | did I sat | 2\nC1 | She denied ___ the email. | to send | send | sent | having sent | 4\nC2 | He is, to all intents and ___, the manager. | purposes | reasons | aims | effects | 1\nC2 | The plan was ___ with difficulties from the start. | loaded | filled | fraught | dense | 3",
	);

	/* Levels */
	$f['levels_eb']    = array( 'levels', __( 'Small title', 'yalla' ), 'text', __( 'Your path', 'yalla' ) );
	$f['levels_title'] = array( 'levels', __( 'Title', 'yalla' ), 'text', __( 'Every level, mapped from hello to fluent.', 'yalla' ) );
	$f['levels_lead']  = array( 'levels', __( 'Text', 'yalla' ), 'textarea', __( 'Each stage ends with a short test and a certificate. Take one level at a time and see how far you have come.', 'yalla' ) );
	$f['levels_list']  = array(
		'levels',
		__( 'Levels, one a line: code | name | title | text | length', 'yalla' ),
		'textarea',
		'A1 | ' . __( 'Starter', 'yalla' ) . ' | ' . __( 'Say who you are', 'yalla' ) . ' | ' . __( 'Introduce yourself, order a coffee and ask for directions.', 'yalla' ) . ' | ' . __( '8 weeks', 'yalla' )
		. "\nA2 | " . __( 'Elementary', 'yalla' ) . ' | ' . __( 'Talk about your day', 'yalla' ) . ' | ' . __( 'Make plans, describe people and places, handle shops.', 'yalla' ) . ' | ' . __( '10 weeks', 'yalla' )
		. "\nB1 | " . _x( 'Intermediate', 'language level', 'yalla' ) . ' | ' . __( 'Travel on your own', 'yalla' ) . ' | ' . __( 'Deal with surprises, tell stories and give your opinion.', 'yalla' ) . ' | ' . __( '12 weeks', 'yalla' )
		. "\nB2 | " . _x( 'Upper', 'language level', 'yalla' ) . ' | ' . __( 'Work in the language', 'yalla' ) . ' | ' . __( 'Join meetings, follow films and write clear emails.', 'yalla' ) . ' | ' . __( '12 weeks', 'yalla' )
		. "\nC1 | " . __( 'Advanced', 'yalla' ) . ' | ' . __( 'Present and persuade', 'yalla' ) . ' | ' . __( 'Lead a talk, argue a point and write reports.', 'yalla' ) . ' | ' . __( '14 weeks', 'yalla' )
		. "\nC2 | " . __( 'Mastery', 'yalla' ) . ' | ' . __( 'Make it yours', 'yalla' ) . ' | ' . __( 'Play with idioms, tone and humour like a native speaker.', 'yalla' ) . ' | ' . __( '16 weeks', 'yalla' ),
	);

	/* Courses */
	$f['courses_eb']    = array( 'courses', __( 'Small title', 'yalla' ), 'text', __( 'Courses', 'yalla' ) );
	$f['courses_title'] = array( 'courses', __( 'Title', 'yalla' ), 'text', __( 'Courses that fit your week.', 'yalla' ) );
	$f['courses_n']     = array( 'courses', __( 'How many courses', 'yalla' ), 'number', 9 );

	/* Week */
	$f['week_eb'] = array( 'week', __( 'Small title', 'yalla' ), 'text', __( 'How you learn', 'yalla' ) );
	/* translators: %s: the school's name. Keep the {brackets}: they mark the highlighted words. */
	$f['week_title'] = array( 'week', __( 'Title. Put {brackets} around the words to highlight', 'yalla' ), 'text', sprintf( __( 'One week at %s, {hour by hour.}', 'yalla' ), $name ) );
	$f['week_lead']  = array( 'week', __( 'Text', 'yalla' ), 'textarea', __( 'Small, steady steps beat long weekend marathons. Here is what a normal week looks like.', 'yalla' ) );
	$f['week_steps'] = array(
		'week',
		__( 'Steps, one a line: title | text', 'yalla' ),
		'textarea',
		__( 'Two live classes', 'yalla' ) . ' | ' . __( '60 minutes with your teacher and your group, cameras on, everyone talks.', 'yalla' ) . "\n"
		. __( 'One speaking club', 'yalla' ) . ' | ' . __( 'A relaxed evening topic with learners from other countries.', 'yalla' ) . "\n"
		. __( 'Ten minutes a day', 'yalla' ) . ' | ' . __( 'Short listening, vocabulary and pronunciation tasks on your phone.', 'yalla' ) . "\n"
		. __( 'Friday feedback', 'yalla' ) . ' | ' . __( 'Your teacher marks your writing and records a voice note for you.', 'yalla' ),
	);
	$f['week_card']  = array( 'week', __( 'Timetable title', 'yalla' ), 'text', __( 'Week 6 · B1', 'yalla' ) );
	$f['week_plan']  = array(
		'week',
		__( 'Timetable, one a line: day (1 is Monday) | time | text | icon | colour (blue, yellow, green or black)', 'yalla' ),
		'textarea',
		'1 | 19:00 | ' . __( 'Live class', 'yalla' ) . " | videocam | blue\n3 | 19:00 | " . __( 'Speaking club', 'yalla' ) . " | forum | yellow\n4 | 19:00 | " . __( 'Live class', 'yalla' ) . " | videocam | blue\n5 | 09:00 | " . __( 'Feedback', 'yalla' ) . " | edit_note | green\n6 | 13:00 | " . __( 'Film club', 'yalla' ) . ' | movie | black',
	);
	$f['week_daily'] = array( 'week', __( 'Daily practice', 'yalla' ), 'text', __( 'Daily practice', 'yalla' ) );
	$f['week_done']  = array( 'week', __( 'Daily practice: text', 'yalla' ), 'text', __( '10 minutes · 5 of 7 days', 'yalla' ) );

	/* Teachers */
	$f['teachers_eb']    = array( 'teachers', __( 'Small title', 'yalla' ), 'text', __( 'Teachers', 'yalla' ) );
	$f['teachers_title'] = array( 'teachers', __( 'Title', 'yalla' ), 'text', __( 'People you will look forward to.', 'yalla' ) );
	$f['teachers_btn']   = array( 'teachers', __( 'Button', 'yalla' ), 'text', __( 'Meet all the teachers', 'yalla' ), __( 'Meet all 38 teachers', 'yalla' ) );

	/* Results */
	$f['results_eb']    = array( 'results', __( 'Small title', 'yalla' ), 'text', __( 'Results', 'yalla' ) );
	$f['results_title'] = array( 'results', __( 'Title', 'yalla' ), 'text', __( 'Real learners, real level jumps.', 'yalla' ) );
	$f['results_nums']  = array( 'results', __( 'Numbers, one a line: number | text', 'yalla' ), 'textarea', '', '7.5 | ' . __( 'average IELTS band after our intensive', 'yalla' ) . "\n11 | " . __( 'weeks, average time to move up a level', 'yalla' ) );
	$f['results_list']  = array(
		'results',
		__( 'Quotes, one a line: result | quote | name | course and city (empty: your course reviews)', 'yalla' ),
		'textarea',
		'',
		__( 'B1 → C1 in 7 months', 'yalla' ) . ' | ' . __( 'I stopped translating in my head around week ten. Now I run my team’s calls in English and nobody asks me to repeat.', 'yalla' ) . ' | ' . __( 'Ahmed K.', 'yalla' ) . ' | ' . __( 'Business English · Cairo', 'yalla' ) . "\n"
		. __( 'IELTS 5.5 → 7.5', 'yalla' ) . ' | ' . __( 'The weekly mock exams were hard but honest. On the real day nothing surprised me, and I got the band my university asked for.', 'yalla' ) . ' | ' . __( 'Merve S.', 'yalla' ) . ' | ' . __( 'IELTS Intensive · Istanbul', 'yalla' ) . "\n"
		. __( 'A1 → B1 in 9 months', 'yalla' ) . ' | ' . __( 'Six people, cameras on, everybody talks. I was shy in the first class and now the speaking club is my favourite evening of the week.', 'yalla' ) . ' | ' . __( 'Julia P.', 'yalla' ) . ' | ' . __( 'General English · Berlin', 'yalla' ),
	);

	/* Plans */
	$f['plans_eb']    = array( 'plans', __( 'Small title', 'yalla' ), 'text', __( 'Ways to learn', 'yalla' ) );
	$f['plans_title'] = array( 'plans', __( 'Title', 'yalla' ), 'text', __( 'Pick the pace. Change it anytime.', 'yalla' ) );
	$f['plans_lead']  = array( 'plans', __( 'Text', 'yalla' ), 'textarea', __( 'Every plan includes the placement test, daily practice and a certificate at the end of each level.', 'yalla' ) );
	$demo             = array(
		1 => array( 'self_improvement', __( 'On your own', 'yalla' ), __( 'Recorded lessons, daily practice and monthly check-ins.', 'yalla' ), yalla_theme_money( 19 ), __( '/ month', 'yalla' ), __( 'All recorded lessons for your level', 'yalla' ) . "\n" . __( 'Daily practice on your phone', 'yalla' ) . "\n" . __( 'One check-in call a month', 'yalla' ), __( 'Start learning', 'yalla' ) ),
		2 => array( 'groups', __( 'Small group', 'yalla' ), __( 'Live classes with five classmates at your level.', 'yalla' ), yalla_theme_money( 129 ), __( '/ month', 'yalla' ), __( '2 live classes a week', 'yalla' ) . "\n" . __( 'Unlimited speaking clubs', 'yalla' ) . "\n" . __( 'Weekly marked writing', 'yalla' ) . "\n" . __( 'Everything in On your own', 'yalla' ), __( 'Join a group', 'yalla' ) ),
		3 => array( 'person', __( 'One to one', 'yalla' ), __( 'Your teacher, your goals, your timetable.', 'yalla' ), yalla_theme_money( 24 ), __( '/ lesson', 'yalla' ), __( 'Choose your teacher and times', 'yalla' ) . "\n" . __( 'Exam, work or travel focus', 'yalla' ) . "\n" . __( 'Lesson notes after every class', 'yalla' ), __( 'Book a lesson', 'yalla' ) ),
	);
	foreach ( $demo as $i => $d ) {
		/* translators: %d: plan number */
		$n                     = sprintf( __( 'Plan %d', 'yalla' ), $i ) . ': ';
		$f[ "plan{$i}_icon" ]  = array( 'plans', $n . __( 'icon', 'yalla' ), 'icon', $d[0] );
		$f[ "plan{$i}_name" ]  = array( 'plans', $n . __( 'name (empty hides the plan)', 'yalla' ), 'text', '', $d[1] );
		$f[ "plan{$i}_text" ]  = array( 'plans', $n . __( 'text', 'yalla' ), 'text', '', $d[2] );
		$f[ "plan{$i}_price" ] = array( 'plans', $n . __( 'price', 'yalla' ), 'text', '', $d[3] );
		$f[ "plan{$i}_per" ]   = array( 'plans', $n . __( 'after the price', 'yalla' ), 'text', $d[4] );
		$f[ "plan{$i}_list" ]  = array( 'plans', $n . __( 'what it includes, one a line', 'yalla' ), 'textarea', '', $d[5] );
		$f[ "plan{$i}_btn" ]   = array( 'plans', $n . __( 'button', 'yalla' ), 'text', $d[6] );
		$f[ "plan{$i}_url" ]   = array( 'plans', $n . __( 'button link (empty: the courses)', 'yalla' ), 'url', '' );
	}
	$f['plan_best']     = array( 'plans', __( 'The plan to point out (1 to 3, 0 for none)', 'yalla' ), 'number', 2 );
	$f['plan_best_txt'] = array( 'plans', __( 'Its label', 'yalla' ), 'text', __( 'Most chosen', 'yalla' ) );

	/* Certificate */
	$f['cert_eb']     = array( 'cert', __( 'Small title', 'yalla' ), 'text', __( 'Certificates', 'yalla' ) );
	$f['cert_title']  = array( 'cert', __( 'Title', 'yalla' ), 'text', __( 'Proof you can show anyone.', 'yalla' ) );
	$f['cert_points'] = array(
		'cert',
		__( 'Points, one a line: icon | title | text', 'yalla' ),
		'textarea',
		'qr_code_2 | ' . __( 'Checked in one scan', 'yalla' ) . ' | ' . __( 'Employers and universities scan the code and see it is real.', 'yalla' )
		. "\nwork | " . __( 'Ready for your CV', 'yalla' ) . ' | ' . __( 'Download a PDF or add it to your professional profile.', 'yalla' )
		. "\ntrending_up | " . __( 'One for every level', 'yalla' ) . ' | ' . __( 'Your progress from A1 to C2, each step on record.', 'yalla' ),
	);
	$f['cert_name']   = array( 'cert', __( 'Sample: name', 'yalla' ), 'text', __( 'Your name', 'yalla' ), 'Sara Yılmaz' );
	$f['cert_course'] = array( 'cert', __( 'Sample: course', 'yalla' ), 'text', __( 'English B2, Upper-Intermediate', 'yalla' ) );
	$f['cert_info']   = array( 'cert', __( 'Sample: details', 'yalla' ), 'text', __( '96 hours of live classes', 'yalla' ) );
	$f['cert_sign']   = array( 'cert', __( 'Sample: signed by', 'yalla' ), 'text', $name, 'James Whitmore' );
	$f['cert_role']   = array( 'cert', __( 'Sample: their role', 'yalla' ), 'text', __( 'Head of English', 'yalla' ) );
	$f['cert_seal']   = array( 'cert', __( 'Sample: seal', 'yalla' ), 'text', 'B2' );
	$f['cert_btn']    = array( 'cert', __( 'Button', 'yalla' ), 'text', __( 'Check a certificate', 'yalla' ) );
	$f['cert_url']    = array( 'cert', __( 'Button link (empty: the page that checks certificates)', 'yalla' ), 'url', '' );

	/* Journal and questions */
	$f['journal_eb']    = array( 'journal', __( 'Small title', 'yalla' ), 'text', __( 'Journal', 'yalla' ) );
	$f['journal_title'] = array( 'journal', __( 'Title', 'yalla' ), 'text', __( 'Little lessons, big habits.', 'yalla' ) );
	$f['faq_eb']        = array( 'faq', __( 'Small title', 'yalla' ), 'text', __( 'Questions', 'yalla' ) );
	$f['faq_title']     = array( 'faq', __( 'Title', 'yalla' ), 'text', __( 'Before you begin.', 'yalla' ) );
	$f['faq_lead']      = array( 'faq', __( 'Text', 'yalla' ), 'textarea', __( 'Still unsure? Write to us and a teacher will answer.', 'yalla' ) );

	/* Closing part and footer */
	$f['end_on']    = array( 'end', __( 'Show the closing part', 'yalla' ), 'checkbox', true );
	$f['end_title'] = array( 'end', __( 'Title', 'yalla' ), 'text', __( 'Ready for your first lesson?', 'yalla' ), __( 'Your first lesson is on us.', 'yalla' ) );
	$f['end_lead']  = array( 'end', __( 'Text', 'yalla' ), 'textarea', __( 'Find your level, meet your teacher and see if it feels right.', 'yalla' ), __( 'Join a live class this week, meet your teacher and see if it feels right. No card needed.', 'yalla' ) );
	$f['end_btn']   = array( 'end', __( 'Button', 'yalla' ), 'text', __( 'Find your level', 'yalla' ), __( 'Book a free lesson', 'yalla' ) );
	$f['end_url']   = array( 'end', __( 'Button link (empty: the placement test)', 'yalla' ), 'url', '' );
	$f['hellos']    = array( 'end', __( 'Moving greetings, one a line (empty hides them)', 'yalla' ), 'textarea', "Hello\nMerhaba\nBonjour\nHallo\nمرحبا\nHola\nCiao" );
	$f['news']      = array( 'end', __( 'Newsletter title', 'yalla' ), 'text', __( 'One tip a week', 'yalla' ) );
	$f['news_txt']  = array( 'end', __( 'Newsletter text', 'yalla' ), 'text', __( 'One short tip every Monday. Unsubscribe in one click.', 'yalla' ) );
	$f['pays']      = array( 'end', __( 'Payment marks, in order: visa, mastercard, paypal, applepay, googlepay, stripe', 'yalla' ), 'text', '', 'visa, mastercard, paypal, applepay' );

	/**
	 * The settings of the Fluent look.
	 *
	 * @param array $f key => section, label, type, default, demo value.
	 */
	$by_locale[ $locale ] = (array) apply_filters( 'yalla_fluent_fields', $f );
	return $by_locale[ $locale ];
}

/**
 * Is the sample content of the Fluent template on the site?
 *
 * @return bool
 */
function yalla_fl_demo() {
	static $on = null;
	if ( null === $on || doing_action( 'yalla_theme_tpl_content_imported' ) ) {
		$on = class_exists( '\YallaLMS\Demo\Demo' ) && 'fluent' === \YallaLMS\Demo\Demo::current_template();
	}
	/**
	 * Whether the look shows its sample numbers, quotes and prices.
	 *
	 * @param bool $on The template's sample content is on the site.
	 */
	return (bool) apply_filters( 'yalla_fluent_demo', $on );
}

/**
 * The default of a setting: the sample one while the sample content is here.
 *
 * @param string $key Key.
 * @return mixed
 */
function yalla_fl_default( $key ) {
	$f = yalla_fl_fields();
	if ( ! isset( $f[ $key ] ) ) {
		return '';
	}
	return isset( $f[ $key ][4] ) && yalla_fl_demo() ? $f[ $key ][4] : $f[ $key ][3];
}

/**
 * A setting's value.
 *
 * @param string $key Key.
 * @return mixed
 */
function yalla_fl_opt( $key ) {
	$v = get_theme_mod( 'yalla_fl_' . $key, null );
	return null === $v ? yalla_fl_default( $key ) : $v;
}

/**
 * A list setting as rows of parts.
 *
 * @param string $key   Key.
 * @param int    $parts Parts a row has at least (missing ones are empty).
 * @return array<int,string[]>
 */
function yalla_fl_rows( $key, $parts = 1 ) {
	$out = array();
	foreach ( preg_split( '/\R/u', (string) yalla_fl_opt( $key ) ) as $line ) {
		if ( '' === trim( $line ) ) {
			continue;
		}
		$out[] = array_pad( array_map( 'trim', explode( '|', $line ) ), $parts, '' );
	}
	return $out;
}

/**
 * The sections shown on the front page, in order.
 *
 * @return string[]
 */
function yalla_fl_shown() {
	$out = array();
	$i   = 0;
	foreach ( array_keys( yalla_fl_sections() ) as $key ) {
		++$i;
		if ( get_theme_mod( 'yalla_fl_' . $key . '_on', true ) ) {
			$out[ $key ] = (int) get_theme_mod( 'yalla_fl_' . $key . '_order', $i ) * 100 + $i;
		}
	}
	asort( $out );
	/**
	 * Front page sections of the Fluent look, in order.
	 *
	 * @param string[] $keys Section keys.
	 */
	return (array) apply_filters( 'yalla_fluent_sections', array_keys( $out ) );
}
