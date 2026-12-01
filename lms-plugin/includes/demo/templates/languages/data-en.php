<?php
/**
 * Starter template "Lisan" (languages academy: Arabic, English, Turkish):
 * demo content in English. Same format as includes/demo/data-en.php; every
 * name is invented.
 *
 * @package YallaLMS
 */

defined( 'ABSPATH' ) || exit;

return array(
	'name'        => 'Lisan',
	'guides'      => 'Learning tips',
	'bank'        => 'Demo questions: Lisan',
	'categories'  => array(
		'arabic'  => array( 'Arabic', 'Modern Standard Arabic for beginners: letters, sounds and everyday sentences.' ),
		'english' => array( 'English', 'Speaking and writing English with confidence at work and in daily life.' ),
		'turkish' => array( 'Turkish', 'Turkish from the first greeting to simple conversations.' ),
	),
	'instructors' => array(
		'salma' => array(
			'first'    => 'Salma',
			'last'     => 'Youssef',
			'headline' => 'Arabic teacher',
			'bio'      => 'Salma has taught Arabic to adults from twenty countries. She starts with sounds and real phrases, and leaves grammar tables for when you are ready for them.',
		),
		'hana'  => array(
			'first'    => 'Hana',
			'last'     => 'Kamal',
			'headline' => 'English teacher',
			'bio'      => 'Hana teaches English for work: meetings, emails and presentations. Her students practise speaking from the first minute of every lesson.',
		),
		'deniz' => array(
			'first'    => 'Deniz',
			'last'     => 'Arslan',
			'headline' => 'Turkish teacher',
			'bio'      => 'Deniz grew up between Istanbul and Alexandria and teaches Turkish to Arabic and English speakers. He loves the moment a student orders tea in Turkish for the first time.',
		),
	),
	'courses'     => array(
		'arabic-for-beginners'  => array(
			'title'        => 'Arabic for Beginners',
			'excerpt'      => 'Read the letters, say the sounds and hold your first short conversations in Modern Standard Arabic.',
			'content'      => array(
				'Arabic looks hard from the outside and feels logical from the inside. In this course you learn the alphabet through sounds you already know, then build short sentences you can use the same day.',
				'Every lesson has audio, a short exercise and a phrase to use in real life.',
			),
			'category'     => 'arabic',
			'instructor'   => 'salma',
			'co'           => '',
			'level'        => 'beginner',
			'price'        => 0,
			'sale'         => '',
			'minutes'      => 300,
			'benefits'     => array( 'Read and write all 28 letters', 'Pronounce the sounds that do not exist in English', 'Introduce yourself and ask simple questions', 'Read short signs and menus' ),
			'requirements' => array( 'No Arabic needed', 'Headphones for the audio' ),
			'audience'     => array( 'Complete beginners', 'Heritage learners who speak a little but cannot read' ),
			'materials'    => array( 'Alphabet chart', 'Audio for every lesson' ),
			'topics'       => array(
				array(
					'title'   => 'Letters and sounds',
					'summary' => 'The alphabet, a few letters at a time.',
					'items'   => array(
						array(
							'type'  => 'lesson',
							'slug'  => 'the-arabic-alphabet',
							'title' => 'The Arabic alphabet in four groups',
							'body'  => array(
								'Arabic is written from right to left, and most letters join the next one. Many letters share a shape and differ only by their dots, so we learn them in families.',
								'## Today',
								'- Learn the family of ba, ta and tha.',
								'- Write each letter alone, then at the start, middle and end of a word.',
								'- Read three short words made only from letters you know.',
							),
						),
						array(
							'type'  => 'lesson',
							'slug'  => 'sounds-from-the-throat',
							'title' => 'Sounds from the throat',
							'body'  => array(
								'Letters such as ain and ha are made further back in the throat than any English sound. Listen to each one five times, then record yourself and compare.',
								'Do not worry about perfection. Clear is enough, and your ear improves faster than your mouth.',
							),
						),
					),
				),
				array(
					'title'   => 'First conversations',
					'summary' => 'Greetings, introductions and questions.',
					'items'   => array(
						array(
							'type'  => 'lesson',
							'slug'  => 'introducing-yourself',
							'title' => 'Introducing yourself',
							'body'  => array(
								'With five phrases you can start a conversation: a greeting, your name, where you are from, what you do, and “nice to meet you”.',
								'Practise them aloud with the audio until you can say them without reading. Then write them in Arabic letters.',
							),
						),
						array(
							'type' => 'exam',
							'key'  => 'arabic-check',
						),
					),
				),
			),
		),
		'english-conversation'  => array(
			'title'        => 'English Conversation for Work',
			'excerpt'      => 'Speak up in meetings, make small talk and explain your work clearly in English.',
			'content'      => array(
				'Many people read English well but freeze when they have to speak. This course gives you phrases, practice and a little courage.',
				'You will practise real situations: introducing yourself, joining a meeting, asking for help and explaining a problem.',
			),
			'category'     => 'english',
			'instructor'   => 'hana',
			'co'           => '',
			'level'        => 'intermediate',
			'price'        => 750,
			'sale'         => 600,
			'minutes'      => 360,
			'benefits'     => array( 'Make small talk without panic', 'Ask questions and interrupt politely in meetings', 'Explain a problem and a solution clearly', 'Understand fast speakers better' ),
			'requirements' => array( 'You can read simple English', 'A microphone to record yourself' ),
			'audience'     => array( 'Professionals who use English at work', 'Students preparing for interviews' ),
			'materials'    => array( 'Phrase sheets for each situation', 'Recording checklist' ),
			'topics'       => array(
				array(
					'title'   => 'Everyday conversation',
					'summary' => 'Small talk and introductions.',
					'items'   => array(
						array(
							'type'  => 'lesson',
							'slug'  => 'small-talk-that-works',
							'title' => 'Small talk that works',
							'body'  => array(
								'Small talk is a way of saying “I am friendly” before the real conversation. Safe topics are the weather, the journey, the weekend and the work you share.',
								'Ask open questions such as “How was the trip?” and add one detail about yourself in your answer. That is all a good conversation needs.',
							),
						),
						array(
							'type'  => 'lesson',
							'slug'  => 'speaking-up-in-meetings',
							'title' => 'Speaking up in meetings',
							'body'  => array(
								'You do not need perfect grammar to join a meeting; you need a way in. Learn three openers and use them.',
								'## Useful openers',
								'- “Can I add something here?”',
								'- “Just to check I understand…”',
								'- “From our side, the main point is…”',
							),
						),
					),
				),
				array(
					'title'   => 'Explaining things',
					'summary' => 'Problems, solutions and the final check.',
					'items'   => array(
						array(
							'type'  => 'lesson',
							'slug'  => 'explaining-a-problem',
							'title' => 'Explaining a problem clearly',
							'body'  => array(
								'Use a simple order: what happened, what it affects, what you suggest. Three short sentences are clearer than one long one.',
								'Record yourself explaining a real problem from your work in under one minute. Listen back and remove every sentence that is not needed.',
							),
						),
						array(
							'type' => 'exam',
							'key'  => 'english-check',
						),
					),
				),
			),
		),
		'turkish-a1'            => array(
			'title'        => 'Turkish A1: First Steps',
			'excerpt'      => 'Greetings, numbers, shopping and directions: the Turkish you need for your first week in Turkey.',
			'content'      => array(
				'Turkish uses the Latin alphabet and is written as it sounds, so you can read it from the first lesson. Its grammar is regular: once you learn a pattern, it works everywhere.',
				'This course covers the situations of a first visit or a first month of living in Turkey.',
			),
			'category'     => 'turkish',
			'instructor'   => 'deniz',
			'co'           => 'salma',
			'level'        => 'beginner',
			'price'        => 650,
			'sale'         => '',
			'minutes'      => 300,
			'benefits'     => array( 'Read Turkish aloud correctly', 'Count, shop and pay', 'Ask for and understand directions', 'Use the most common suffixes' ),
			'requirements' => array( 'No Turkish needed' ),
			'audience'     => array( 'Visitors and new residents in Turkey', 'Students planning to study in Turkey' ),
			'materials'    => array( 'Vowel harmony chart', 'Shopping phrase card' ),
			'topics'       => array(
				array(
					'title'   => 'Reading and greetings',
					'summary' => 'Sounds, letters and the first phrases.',
					'items'   => array(
						array(
							'type'  => 'lesson',
							'slug'  => 'reading-turkish-aloud',
							'title' => 'Reading Turkish aloud',
							'body'  => array(
								'Every Turkish letter has one sound. Learn the six letters that differ from English: ç, ş, ğ, ı, ö and ü.',
								'Read the names of ten Istanbul neighbourhoods aloud with the audio. You are now reading Turkish.',
							),
						),
						array(
							'type'  => 'lesson',
							'slug'  => 'vowel-harmony',
							'title' => 'Vowel harmony made simple',
							'body'  => array(
								'Turkish suffixes change their vowel to match the word. That sounds complicated, but there are only two patterns to learn for now.',
								'## Practise',
								'- ev (house) becomes evler (houses).',
								'- kitap (book) becomes kitaplar (books).',
								'- Make the plural of five words from the list.',
							),
						),
					),
				),
				array(
					'title'   => 'Out and about',
					'summary' => 'Shopping and directions.',
					'items'   => array(
						array(
							'type'  => 'lesson',
							'slug'  => 'at-the-market',
							'title' => 'At the market',
							'body'  => array(
								'Learn the numbers to one thousand, then three phrases: “How much is it?”, “Can I have one kilo?” and “Thank you, that is all.”',
								'Role-play a market visit with the audio, and then try it on your next shopping trip if you can.',
							),
						),
						array(
							'type' => 'assignment',
							'key'  => 'introduce-yourself',
						),
					),
				),
			),
		),
		'writing-clear-english' => array(
			'title'        => 'Writing Clear English',
			'excerpt'      => 'Emails, messages and short reports that are easy to read and hard to misunderstand.',
			'content'      => array(
				'Clear writing is not about big words. It is about short sentences, the right order and knowing what you want the reader to do.',
				'You will rewrite real emails and messages until they are half as long and twice as clear.',
			),
			'category'     => 'english',
			'instructor'   => 'hana',
			'co'           => '',
			'level'        => 'intermediate',
			'price'        => 550,
			'sale'         => '',
			'minutes'      => 200,
			'benefits'     => array( 'Write emails that get answered', 'Put the request in the first line', 'Cut long sentences in two', 'Choose a polite but direct tone' ),
			'requirements' => array( 'Intermediate English' ),
			'audience'     => array( 'Anyone who writes English at work' ),
			'materials'    => array( 'Email templates', 'Before and after examples' ),
			'topics'       => array(
				array(
					'title'   => 'Clear emails',
					'summary' => 'Order, length and tone.',
					'items'   => array(
						array(
							'type'  => 'lesson',
							'slug'  => 'the-first-line',
							'title' => 'The first line does the work',
							'body'  => array(
								'Busy readers decide from the first line whether to act now or later. Put your request or the main news there, then add the details.',
								'Compare “I am writing to follow up on our meeting last week regarding…” with “Could you send the signed contract by Thursday?”',
							),
						),
						array(
							'type'  => 'lesson',
							'slug'  => 'polite-and-direct',
							'title' => 'Polite and direct',
							'body'  => array(
								'Politeness in English comes from small words such as could, please and thanks, not from long sentences. You can be direct and kind at the same time.',
								'## Rewrite',
								'- Take one long email you sent this month.',
								'- Move the request to the first line.',
								'- Cut every sentence longer than twenty words in two.',
							),
						),
					),
				),
			),
		),
	),
	'exams'       => array(
		'arabic-check'  => array(
			'title'     => 'Arabic for beginners: check',
			'content'   => 'Five questions on letters, sounds and introductions. You have 10 minutes, and you need 60% to pass.',
			'settings'  => array(
				'time_limit'   => 10,
				'pass_mark'    => 60,
				'pass_message' => 'Well done. You can read and introduce yourself in Arabic.',
				'fail_message' => 'Almost. Listen to the alphabet lessons again, then try once more.',
			),
			'questions' => array(
				array(
					'type'     => 'single',
					'content'  => 'In which direction is Arabic written?',
					'points'   => 1,
					'answers'  => array(
						array( 'text' => 'Left to right' ),
						array(
							'text'    => 'Right to left',
							'correct' => 1,
						),
						array( 'text' => 'Top to bottom' ),
					),
					'settings' => array(
						'explanation' => 'Arabic is written and read from right to left; numbers are read left to right.',
					),
				),
				array(
					'type'     => 'true_false',
					'content'  => 'Many Arabic letters share a shape and differ only by their dots.',
					'points'   => 1,
					'settings' => array(
						'correct'     => 'true',
						'explanation' => 'Ba, ta and tha, for example, have the same shape with different dots.',
					),
				),
				array(
					'type'     => 'short_text',
					'content'  => 'How many letters are in the Arabic alphabet? Answer with a number.',
					'points'   => 1,
					'settings' => array(
						'accepted'    => array( '28', 'twenty-eight', 'twenty eight' ),
						'explanation' => 'There are 28 letters.',
					),
				),
				array(
					'type'     => 'matching',
					'content'  => 'Match each phrase to its meaning.',
					'points'   => 3,
					'answers'  => array(
						array(
							'left'  => 'مرحبًا',
							'right' => 'Hello',
						),
						array(
							'left'  => 'شكرًا',
							'right' => 'Thank you',
						),
						array(
							'left'  => 'تشرفنا',
							'right' => 'Nice to meet you',
						),
					),
					'settings' => array(
						'partial'     => 1,
						'distractors' => array( 'Good night' ),
						'explanation' => 'These are three of the five phrases from the introductions lesson.',
					),
				),
				array(
					'type'     => 'multiple',
					'content'  => 'Which of these sounds are made in the throat? Choose all that apply.',
					'points'   => 2,
					'answers'  => array(
						array(
							'text'    => 'ain (ع)',
							'correct' => 1,
						),
						array(
							'text'    => 'ha (ح)',
							'correct' => 1,
						),
						array( 'text' => 'ba (ب)' ),
						array( 'text' => 'mim (م)' ),
					),
					'settings' => array(
						'partial'     => 1,
						'explanation' => 'Ain and ha come from the throat; ba and mim are made with the lips.',
					),
				),
			),
		),
		'english-check' => array(
			'title'     => 'English conversation: final check',
			'content'   => 'Four questions on small talk, meetings and explaining. There is no time limit, and you need 60% to pass.',
			'settings'  => array(
				'pass_mark'    => 60,
				'pass_message' => 'Well done. Keep speaking every day.',
				'fail_message' => 'Look again at the meeting phrases, then try again.',
			),
			'questions' => array(
				array(
					'type'     => 'single',
					'content'  => 'Which is a polite way to join a discussion in a meeting?',
					'points'   => 1,
					'answers'  => array(
						array(
							'text'    => 'Can I add something here?',
							'correct' => 1,
						),
						array( 'text' => 'Stop, listen to me.' ),
						array( 'text' => 'You are wrong.' ),
					),
					'settings' => array(
						'explanation' => 'A short question asks for a turn politely.',
					),
				),
				array(
					'type'     => 'ordering',
					'content'  => 'Put the parts of a clear problem explanation in order.',
					'points'   => 2,
					'answers'  => array(
						array( 'text' => 'What happened' ),
						array( 'text' => 'What it affects' ),
						array( 'text' => 'What you suggest' ),
					),
					'settings' => array(
						'explanation' => 'Fact, impact, suggestion.',
					),
				),
				array(
					'type'     => 'true_false',
					'content'  => 'You need perfect grammar before you speak in a meeting.',
					'points'   => 1,
					'settings' => array(
						'correct'     => 'false',
						'explanation' => 'Clear and polite matters more than perfect.',
					),
				),
				array(
					'type'     => 'fill_blanks',
					'content'  => 'Just to {blank_1} I understand, you need the report by {blank_2}?',
					'points'   => 2,
					'settings' => array(
						'partial'     => 1,
						'blanks'      => array(
							'blank_1' => array( 'answers' => array( 'check', 'make sure' ) ),
							'blank_2' => array( 'answers' => array( 'Friday', 'Thursday', 'Monday', 'tomorrow' ) ),
						),
						'explanation' => '“Just to check I understand” confirms a detail without sounding rude.',
					),
				),
			),
		),
	),
	'assignments' => array(
		'introduce-yourself' => array(
			'title'    => 'Record a one-minute introduction in Turkish',
			'body'     => array(
				'Record yourself for about one minute in Turkish: say hello, your name, where you are from, what you do, and one thing you like about Turkey.',
				'## What to submit',
				'- The audio or video file.',
				'- The text you read, in Turkish.',
				'## How it is graded',
				'- Pronunciation of the six special letters: 4 points.',
				'- Correct phrases from the lessons: 4 points.',
				'- Confidence and pace: 2 points.',
				'You need 6 of 10 points to pass. Your teacher replies with spoken feedback within a week.',
			),
			'settings' => array(
				'total_points' => 10,
				'pass_points'  => 6,
				'upload_limit' => 2,
				'max_file_mb'  => 20,
				'time_value'   => 2,
				'time_unit'    => 'weeks',
				'resubmit'     => true,
				'resubmit_max' => 2,
			),
		),
	),
	'path'        => array(
		'slug'     => 'english-for-work',
		'title'    => 'English for work',
		'excerpt'  => 'Two courses, in order: speak with confidence, then write clearly.',
		'content'  => array(
			'This path takes you from understanding English to using it at work every day: first speaking in meetings and conversations, then writing emails and messages people answer.',
			'Each course has practice you record or write, and feedback from your teacher.',
		),
		'courses'  => array( 'english-conversation', 'writing-clear-english' ),
		'note'     => 'Self-paced, about 8 weeks',
		'level'    => 'Intermediate',
		'facts'    => array( 'Format: Online, at your own pace', 'Assessment: A final conversation check', 'Certificate: One for each course you finish', 'Support: Feedback on your recordings' ),
		'outcomes' => array( 'Speak up: Join meetings and conversations with confidence.', 'Write clearly: Emails that are short and get answered.' ),
	),
	'posts'       => array(
		array(
			'slug'    => 'vocabulary-that-sticks',
			'title'   => 'Vocabulary that sticks',
			'excerpt' => 'Ten words a day you use beat fifty words a day you only read.',
			'author'  => 'salma',
			'body'    => array(
				'Words stay when you use them. Reading a long list feels productive, but most of it is gone by the weekend.',
				'## A simple routine',
				'- Choose ten words from something you read or heard today.',
				'- Write one real sentence about your own life with each.',
				'- Say the sentences aloud the next morning without looking.',
				'Review the old sentences once a week. The words you still forget are the ones to practise again.',
			),
		),
		array(
			'slug'    => 'speak-a-little-every-day',
			'title'   => 'Speak a little every day',
			'excerpt' => 'Five minutes of speaking daily does more than an hour once a week.',
			'author'  => 'hana',
			'body'    => array(
				'Speaking is a physical skill: your mouth and your memory need practice together. Short, frequent practice works best.',
				'Describe your day aloud while you make tea. Record a voice message in the language to a friend, or to yourself. Read one paragraph aloud before bed.',
				'You will hear mistakes. That is the point: you can only fix what you hear.',
			),
		),
		array(
			'slug'    => 'learning-with-a-map',
			'title'   => 'Learning with a map',
			'excerpt' => 'Plan an imaginary trip and you will learn more than any textbook chapter.',
			'author'  => 'deniz',
			'body'    => array(
				'Open a map of a city where the language is spoken. Choose a hotel, a café, a market and a museum, and plan how to go between them.',
				'Write the directions in the language. Look up how to buy a ticket, order a meal and ask the way. You are learning the exact phrases you will need.',
				'When you travel for real, you will feel you have been there before.',
			),
		),
	),
	'photos'      => array(
		'hero'    => 'A globe with a compass rose',
		'why'     => 'Letter tiles spelling words matter',
		'about-1' => 'Books and a plant by a sunny window',
		'about-2' => 'A row of books on a shelf',
		'about-3' => 'A colourful old street with cafés',
	),
	'story'       => array(
		'title'      => 'How Lisan started',
		'paragraphs' => array(
			'Lisan means tongue, and also language. It started as a conversation club in a café, where people swapped an hour of their own language for an hour of someone else’s.',
			'We kept the conversations and added what learners asked for: a clear path, short lessons, recordings and a teacher who corrects you kindly.',
		),
		'quote'      => 'A language is learned by speaking it badly, then a little better, every day.',
		'cite'       => 'Salma Youssef, Arabic teacher',
	),
	'values'      => array(
		'title' => 'How we teach',
		'items' => array(
			array( 'Speak from day one', 'Every lesson ends with something you say aloud.' ),
			array( 'Native teachers', 'Teachers who grew up with the language they teach.' ),
			array( 'Real situations', 'Markets, meetings and messages, not textbook dialogues.' ),
			array( 'Kind corrections', 'Mistakes are how you learn, and we treat them that way.' ),
		),
	),
	'cta'         => array(
		'title' => 'Say your first sentence today.',
		'text'  => 'Start with the free Arabic course, or ask us which level fits you.',
		'btn1'  => 'Browse courses',
		'btn2'  => 'Find my level',
	),
	'faq'         => array(
		array(
			'title' => 'Levels',
			'items' => array(
				array( 'How do I know my level?', 'Send us a short message in the language and we will suggest where to start.' ),
				array( 'Can I learn two languages at once?', 'You can, but one at a time is faster. Start the second when the first feels comfortable.' ),
			),
		),
		array(
			'title' => 'Lessons',
			'items' => array(
				array( 'Is there audio for every lesson?', 'Yes, recorded by your teacher, so you hear the language as it is spoken.' ),
				array( 'Do I talk to a real teacher?', 'Your recordings and written work get feedback from a teacher.' ),
				array( 'How long are the lessons?', 'Most take ten to fifteen minutes, so you can practise every day.' ),
			),
		),
		array(
			'title' => 'Payments',
			'items' => array(
				array( 'Is anything free?', 'Arabic for Beginners is free, and the first lesson of every course is open.' ),
				array( 'Which payment methods can I use?', 'The methods shown at checkout: cards, wallets and others offered in your country.' ),
			),
		),
	),
);
