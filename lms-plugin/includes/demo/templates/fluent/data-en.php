<?php
/**
 * Starter template "Fluent" (a school of English and other languages): demo
 * content in English. Same format as includes/demo/data-en.php, with what the
 * Fluent look of the Yalla theme adds to a course's ticket ('ticket') and a
 * teacher's card ('hello', 'tags'); every name is invented.
 *
 * @package YallaLMS
 */

defined( 'ABSPATH' ) || exit;

return array(
	'name'        => 'Fluent',
	'guides'      => 'Learning tips',
	'bank'        => 'Demo questions: Fluent',
	'categories'  => array(
		'general'   => array( 'General English', 'Speaking, listening, reading and writing, one level at a time.' ),
		'exams'     => array( 'IELTS & TOEFL', 'Exam courses with full mock tests and marked writing.' ),
		'business'  => array( 'Business English', 'Meetings, email and presentations at work.' ),
		'young'     => array( 'Kids & teens', 'Small groups for young learners, with notes for parents.' ),
		'languages' => array( 'Other languages', 'Turkish and more, from the first word.' ),
	),
	'instructors' => array(
		'james' => array(
			'first'    => 'James',
			'last'     => 'Whitmore',
			'headline' => 'Head of English · British English',
			'bio'      => 'James has taught English for fifteen years and leads the exam courses. He likes clear answers, short lessons and long conversations.',
			'hello'    => 'Hello',
			'tags'     => 'IELTS, Business, B2–C2',
		),
		'lina'  => array(
			'first'    => 'Lina',
			'last'     => 'Mansour',
			'headline' => 'English · American English',
			'bio'      => 'Lina runs the speaking clubs. Her rule is simple: everyone talks in the first five minutes.',
			'hello'    => 'Hi there',
			'tags'     => 'Speaking, B1–C1, Also Arabic',
		),
		'elif'  => array(
			'first'    => 'Elif',
			'last'     => 'Kaya',
			'headline' => 'Turkish · Istanbul',
			'bio'      => 'Elif teaches Turkish the way people speak it on the ferry, at the market and on the phone.',
			'hello'    => 'Merhaba',
			'tags'     => 'Turkish, A1–B2, Also English',
		),
		'marc'  => array(
			'first'    => 'Marc',
			'last'     => 'Bernard',
			'headline' => 'English and French · Lyon',
			'bio'      => 'Marc teaches English for work and French for travellers. He collects good opening lines for meetings.',
			'hello'    => 'Bonjour',
			'tags'     => 'Business, French, A1–C1',
		),
		'kate'  => array(
			'first'    => 'Kate',
			'last'     => 'Anderson',
			'headline' => 'English · Kids and teens',
			'bio'      => 'Kate turns grammar into games. Parents get a short note after every class.',
			'hello'    => 'Hey!',
			'tags'     => 'Kids, A1–B1',
		),
		'sofia' => array(
			'first'    => 'Sofía',
			'last'     => 'Ruiz',
			'headline' => 'English and Spanish · Madrid',
			'bio'      => 'Sofía teaches writing. She believes a good email can be read once and answered at once.',
			'hello'    => 'Hola',
			'tags'     => 'Writing, Spanish, A1–B2',
		),
	),
	'courses'     => array(
		'english-b1'            => array(
			'title'        => 'English B1, Intermediate',
			'excerpt'      => 'Talk about plans, stories and opinions with confidence.',
			'content'      => array(
				'At B1 you stop repeating phrases and start saying what you mean. This course takes you there with two live classes a week and ten minutes of practice a day.',
				'Every unit ends with something you say aloud: a story, an opinion or a plan.',
			),
			'category'     => 'general',
			'instructor'   => 'james',
			'co'           => 'lina',
			'level'        => 'intermediate',
			'price'        => 129,
			'sale'         => '',
			'minutes'      => 600,
			'benefits'     => array(
				'Tell a story in the past without stopping',
				'Give an opinion and a reason for it',
				'Make plans and change them politely',
				'Follow a normal conversation between two people',
			),
			'requirements' => array( 'A2, or the placement test', 'A quiet place and headphones' ),
			'audience'     => array( 'Learners who understand a lot and speak a little', 'People who use English on trips and at work' ),
			'materials'    => array( 'Workbook for each unit', 'Recordings of every class' ),
			'ticket'       => array(
				'level'  => 'B1 → B2',
				'length' => '10 weeks',
				'when'   => 'Mon & Wed 19:00',
				'group'  => 'Group of 6',
				'flag'   => '',
			),
			'topics'       => array(
				array(
					'title'   => 'Telling stories',
					'summary' => 'What happened, in what order.',
					'items'   => array(
						array(
							'type'  => 'lesson',
							'slug'  => 'past-simple-or-past-continuous',
							'title' => 'Past simple or past continuous?',
							'body'  => array(
								'Use the past simple for what happened, and the past continuous for what was going on around it: “I was waiting for the bus when it started to rain.”',
								'## Try it',
								'- Think of something that happened this week.',
								'- Say what you were doing before it.',
								'- Say what happened, in three short sentences.',
							),
						),
						array(
							'type'  => 'lesson',
							'slug'  => 'linking-a-story',
							'title' => 'Linking a story',
							'body'  => array(
								'Four words carry most stories: first, then, suddenly and in the end. Use one in each sentence and people will follow you easily.',
								'Record yourself for one minute. Listen once for the order of the story, and once for the verbs.',
							),
						),
					),
				),
				array(
					'title'   => 'Opinions and plans',
					'summary' => 'Saying what you think, and what you’ll do.',
					'items'   => array(
						array(
							'type'  => 'lesson',
							'slug'  => 'giving-an-opinion',
							'title' => 'Giving an opinion kindly',
							'body'  => array(
								'“I see your point, but…” keeps a conversation open. Start with something you agree with, then give your own view and one reason.',
								'Practise with three topics you know well: food, work and your city.',
							),
						),
						array(
							'type' => 'exam',
							'key'  => 'b1-check',
						),
					),
				),
			),
		),
		'ielts-intensive'       => array(
			'title'        => 'IELTS Intensive, band 7',
			'excerpt'      => 'Mock exams every week and marked writing for all four parts.',
			'content'      => array(
				'Eight weeks of focused work for learners who need a band 7 or higher. You sit a mock exam every week and get your writing back with notes.',
				'We practise the exam and the English behind it, because the first without the second doesn’t last.',
			),
			'category'     => 'exams',
			'instructor'   => 'james',
			'co'           => 'sofia',
			'level'        => 'expert',
			'price'        => 189,
			'sale'         => '',
			'minutes'      => 960,
			'benefits'     => array(
				'Know every question type in the four parts',
				'Plan and write a Task 2 essay in 40 minutes',
				'Speak for two minutes from one card',
				'Manage your time in Reading',
			),
			'requirements' => array( 'B2, or the placement test', 'Six hours a week for study' ),
			'audience'     => array( 'Students applying to universities', 'Professionals who need a score for a visa' ),
			'materials'    => array( 'Eight full mock exams', 'Marked essays with notes' ),
			'ticket'       => array(
				'level'  => 'B2+',
				'length' => '8 weeks',
				'when'   => 'Tue & Thu 18:30',
				'group'  => 'Group of 6',
				'flag'   => 'New',
			),
			'topics'       => array(
				array(
					'title'   => 'Reading and listening',
					'summary' => 'Question types and time.',
					'items'   => array(
						array(
							'type'  => 'lesson',
							'slug'  => 'skim-first',
							'title' => 'Skim first, then look for the answer',
							'body'  => array(
								'Read the title, the first line of each paragraph and the last paragraph. Two minutes of skimming saves ten minutes of searching.',
								'## In the exam',
								'- 20 minutes for each passage, and no more.',
								'- Leave the question that stops you and come back.',
								'- Every answer is in the text. Don’t use what you already know.',
							),
						),
					),
				),
				array(
					'title'   => 'Writing and speaking',
					'summary' => 'What examiners look for.',
					'items'   => array(
						array(
							'type'  => 'lesson',
							'slug'  => 'task-2-in-four-paragraphs',
							'title' => 'Task 2 in four paragraphs',
							'body'  => array(
								'Introduction, first idea, second idea, conclusion. One idea in each body paragraph, with a reason and an example, is worth more than five ideas in a row.',
								'Spend five minutes on the plan. Essays with a plan are easier to read, and to mark.',
							),
						),
						array(
							'type'  => 'lesson',
							'slug'  => 'the-two-minute-card',
							'title' => 'The two-minute card',
							'body'  => array(
								'Use the minute of preparation to write four words, not four sentences. Each word is the start of thirty seconds.',
								'If you finish early, say how you felt about it. There is always something to add there.',
							),
						),
						array(
							'type' => 'assignment',
							'key'  => 'opinion-essay',
						),
					),
				),
			),
		),
		'english-for-meetings'  => array(
			'title'        => 'English for meetings and email',
			'excerpt'      => 'Run a meeting, write clearly and negotiate without notes.',
			'content'      => array(
				'Your English is good, and work still feels harder than it should. This course gives you the phrases, the tone and the practice.',
				'Bring your own meetings and emails. We work on the real ones.',
			),
			'category'     => 'business',
			'instructor'   => 'marc',
			'co'           => '',
			'level'        => 'intermediate',
			'price'        => 149,
			'sale'         => '',
			'minutes'      => 720,
			'benefits'     => array(
				'Open, lead and close a meeting',
				'Interrupt politely and bring people back to the point',
				'Write emails that get answers',
				'Agree on a price without losing the client',
			),
			'requirements' => array( 'B1, or the placement test' ),
			'audience'     => array( 'People who work with clients abroad', 'Managers of teams in more than one country' ),
			'materials'    => array( 'Phrase bank for meetings', 'Email templates you can edit' ),
			'ticket'       => array(
				'level'  => 'B1 → C1',
				'length' => '12 weeks',
				'when'   => 'Sat 10:00',
				'group'  => 'Group of 6',
				'flag'   => '',
			),
			'topics'       => array(
				array(
					'title'   => 'In the meeting',
					'summary' => 'Starting, leading and ending.',
					'items'   => array(
						array(
							'type'  => 'lesson',
							'slug'  => 'three-ways-to-join-in',
							'title' => 'Three ways to join in',
							'body'  => array(
								'You don’t need perfect grammar to join a meeting. You need a way in.',
								'## Useful openers',
								'- “Can I add something here?”',
								'- “Just to check I understand…”',
								'- “From our side, the main point is…”',
							),
						),
						array(
							'type'  => 'lesson',
							'slug'  => 'closing-with-actions',
							'title' => 'Closing with actions',
							'body'  => array(
								'End every meeting with who does what, and by when. One sentence for each person is enough: “Sara sends the draft by Thursday.”',
								'Write the same three sentences in an email within the hour.',
							),
						),
					),
				),
				array(
					'title'   => 'In writing',
					'summary' => 'Short, clear and kind.',
					'items'   => array(
						array(
							'type'  => 'lesson',
							'slug'  => 'emails-people-answer',
							'title' => 'Emails people answer',
							'body'  => array(
								'Put the question in the first line and the reason after it. Most people read on a phone, between two other things.',
								'Read your email aloud before you send it. If you run out of breath, the sentence is too long.',
							),
						),
					),
				),
			),
		),
		'young-speakers'        => array(
			'title'        => 'Young Speakers, ages 9 to 12',
			'excerpt'      => 'Games, short stories and a lot of speaking, with progress notes for parents.',
			'content'      => array(
				'Children learn a language by using it for something else: a game, a story, a secret. That is how these classes work.',
				'Groups are small, and parents get a short note after every class.',
			),
			'category'     => 'young',
			'instructor'   => 'kate',
			'co'           => '',
			'level'        => 'beginner',
			'price'        => 99,
			'sale'         => '',
			'minutes'      => 720,
			'benefits'     => array( 'Talk about family, school and friends', 'Follow a short story', 'Ask questions and wait for the answer', 'Read simple texts aloud' ),
			'requirements' => array( 'Letters and numbers in English', 'A parent nearby for the first class' ),
			'audience'     => array( 'Children aged 9 to 12' ),
			'materials'    => array( 'Picture cards to print', 'A story for every week' ),
			'ticket'       => array(
				'level'  => 'A1 → A2',
				'length' => '12 weeks',
				'when'   => 'Sat 11:00',
				'group'  => 'Group of 6',
				'flag'   => '',
			),
			'topics'       => array(
				array(
					'title'   => 'Me and my world',
					'summary' => 'Family, school and friends.',
					'items'   => array(
						array(
							'type'  => 'lesson',
							'slug'  => 'twenty-questions',
							'title' => 'Twenty questions',
							'body'  => array(
								'Think of an animal. Your friend asks questions, and you can only say yes or no. Is it big? Can it fly? Does it live in the sea?',
								'Play it at home at dinner. Parents have to answer in English too.',
							),
						),
						array(
							'type'  => 'lesson',
							'slug'  => 'my-day-in-pictures',
							'title' => 'My day in pictures',
							'body'  => array( 'Draw four pictures of your day. Then tell the story: I get up, I go to school, I play, I sleep.' ),
						),
					),
				),
				array(
					'title'   => 'Story time',
					'summary' => 'Listening, then telling.',
					'items'   => array(
						array(
							'type'  => 'lesson',
							'slug'  => 'the-lost-key',
							'title' => 'The lost key',
							'body'  => array( 'Listen to the story once with your eyes closed. Then put the five pictures in order and tell it in your own words.' ),
						),
					),
				),
			),
		),
		'evening-speaking-club' => array(
			'title'        => 'Evening Speaking Club',
			'excerpt'      => 'A new topic every night, with learners from other countries.',
			'content'      => array(
				'An hour of relaxed conversation with a teacher who keeps it moving. Come when you can: every evening is on its own.',
				'You’ll talk about food, films, cities and small problems, with people who learn English for their own reasons.',
			),
			'category'     => 'general',
			'instructor'   => 'lina',
			'co'           => '',
			'level'        => 'all',
			'price'        => 39,
			'sale'         => '',
			'minutes'      => 300,
			'benefits'     => array( 'Speak without preparing', 'Understand different accents', 'Ask questions that keep people talking' ),
			'requirements' => array( 'A2 or higher' ),
			'audience'     => array( 'Anyone who learns and never gets to speak' ),
			'materials'    => array( 'A topic card for each evening' ),
			'ticket'       => array(
				'level'  => 'A2 → C1',
				'length' => 'Ongoing',
				'when'   => 'Every evening',
				'group'  => 'Drop in',
				'flag'   => '',
			),
			'topics'       => array(
				array(
					'title'   => 'How the club works',
					'summary' => 'Before your first evening.',
					'items'   => array(
						array(
							'type'  => 'lesson',
							'slug'  => 'your-first-evening',
							'title' => 'Your first evening',
							'body'  => array(
								'Turn your camera on, say your name and where you are, and answer the first question. That is the hard part, and it takes a minute.',
								'If you miss a word, ask. Everyone here does.',
							),
						),
						array(
							'type'  => 'lesson',
							'slug'  => 'keeping-a-conversation-going',
							'title' => 'Keeping a conversation going',
							'body'  => array( 'Answer, add one detail, and give a question back. “I live in Izmir, near the sea. What about you?” That is all a good conversation needs.' ),
						),
					),
				),
			),
		),
		'turkish-from-zero'     => array(
			'title'        => 'Turkish from zero, A1',
			'excerpt'      => 'Live in Turkey with confidence: shops, transport, neighbours.',
			'content'      => array(
				'Turkish is written as it sounds, so you can read it from the first lesson. Its grammar is regular: once you learn a pattern, it works everywhere.',
				'This course covers a first visit, or a first month of living in Turkey.',
			),
			'category'     => 'languages',
			'instructor'   => 'elif',
			'co'           => '',
			'level'        => 'beginner',
			'price'        => 109,
			'sale'         => '',
			'minutes'      => 480,
			'benefits'     => array( 'Read Turkish aloud correctly', 'Count, shop and pay', 'Ask for directions and understand them', 'Say who you are and where you live' ),
			'requirements' => array( 'No Turkish needed' ),
			'audience'     => array( 'Visitors and new residents', 'Students who plan to study in Turkey' ),
			'materials'    => array( 'Vowel chart', 'Shopping phrase card' ),
			'ticket'       => array(
				'level'  => 'A1',
				'length' => '8 weeks',
				'when'   => 'Mon & Thu 18:00',
				'group'  => 'Group of 6',
				'flag'   => '',
			),
			'topics'       => array(
				array(
					'title'   => 'Reading and greetings',
					'summary' => 'Sounds, letters and first phrases.',
					'items'   => array(
						array(
							'type'  => 'lesson',
							'slug'  => 'six-new-letters',
							'title' => 'Six new letters',
							'body'  => array(
								'Every Turkish letter has one sound. Learn the six that English doesn’t have: ç, ş, ğ, ı, ö and ü.',
								'Read the names of ten Istanbul neighbourhoods aloud. You are now reading Turkish.',
							),
						),
						array(
							'type'  => 'lesson',
							'slug'  => 'at-the-shop',
							'title' => 'At the shop',
							'body'  => array(
								'Three sentences are enough for most shops: “Bu ne kadar?” (How much is this?), “Bir tane alayım” (I’ll take one) and “Kolay gelsin” (a kind word for someone at work).',
							),
						),
					),
				),
				array(
					'title'   => 'Getting around',
					'summary' => 'Streets, ferries and buses.',
					'items'   => array(
						array(
							'type'  => 'lesson',
							'slug'  => 'asking-the-way',
							'title' => 'Asking the way',
							'body'  => array( '“Affedersiniz, iskele nerede?” means “Excuse me, where is the pier?” Change the one word and you can ask for anything.' ),
						),
					),
				),
			),
		),
		'clear-writing'         => array(
			'title'        => 'Clear Writing in English',
			'excerpt'      => 'Emails, reports and essays that sound natural and correct.',
			'content'      => array(
				'Good writing is mostly cutting. In six weeks you’ll write six short texts, and get each one back with notes.',
				'We look at order first, then sentences, then words.',
			),
			'category'     => 'general',
			'instructor'   => 'sofia',
			'co'           => '',
			'level'        => 'intermediate',
			'price'        => 89,
			'sale'         => '',
			'minutes'      => 360,
			'benefits'     => array( 'Plan a text before you write it', 'Write sentences people read once', 'Correct your own mistakes', 'Choose the right tone' ),
			'requirements' => array( 'B1 or higher' ),
			'audience'     => array( 'Students and people who write at work' ),
			'materials'    => array( 'Checklist for correcting your text', 'Six marked texts' ),
			'ticket'       => array(
				'level'  => 'B2',
				'length' => '6 weeks',
				'when'   => 'Wed 20:00',
				'group'  => 'Group of 8',
				'flag'   => '',
			),
			'topics'       => array(
				array(
					'title'   => 'Order and sentences',
					'summary' => 'From the idea to the page.',
					'items'   => array(
						array(
							'type'  => 'lesson',
							'slug'  => 'one-idea-one-paragraph',
							'title' => 'One idea, one paragraph',
							'body'  => array(
								'If a paragraph needs “also” twice, it holds two ideas. Split it.',
								'Give each paragraph a first sentence that could stand alone. Read only the first sentences: do they tell the story?',
							),
						),
						array(
							'type'  => 'lesson',
							'slug'  => 'cut-a-third',
							'title' => 'Cut a third',
							'body'  => array( 'Write your text, leave it for an hour and take out a third of the words. Start with very, really, in order to and the fact that.' ),
						),
					),
				),
			),
		),
	),
	'exams'       => array(
		'b1-check' => array(
			'title'     => 'English B1: check',
			'content'   => 'Five questions on stories, opinions and plans. You have 10 minutes, and you need 60% to pass.',
			'settings'  => array(
				'time_limit'   => 10,
				'pass_mark'    => 60,
				'pass_message' => 'Well done. You’re ready for the next unit.',
				'fail_message' => 'Almost. Look at the two lessons on stories again, then try once more.',
			),
			'questions' => array(
				array(
					'type'     => 'single',
					'content'  => 'I ___ for the bus when it started to rain.',
					'points'   => 1,
					'answers'  => array(
						array(
							'text' => 'waited',
						),
						array(
							'text'    => 'was waiting',
							'correct' => 1,
						),
						array(
							'text' => 'have waited',
						),
					),
					'settings' => array(
						'explanation' => 'The waiting was going on when something else happened.',
					),
				),
				array(
					'type'     => 'single',
					'content'  => 'Which answer keeps the conversation open?',
					'points'   => 1,
					'answers'  => array(
						array(
							'text' => 'No, you are wrong.',
						),
						array(
							'text'    => 'I see your point, but I’d rather stay.',
							'correct' => 1,
						),
						array(
							'text' => 'Whatever.',
						),
					),
					'settings' => array(
						'explanation' => 'Start with something you accept, then give your own view.',
					),
				),
				array(
					'type'     => 'true_false',
					'content'  => '“In the end” introduces the first thing that happened.',
					'points'   => 1,
					'settings' => array(
						'correct'     => 'false',
						'explanation' => 'It introduces the last one.',
					),
				),
				array(
					'type'     => 'single',
					'content'  => 'We ___ dinner at eight tomorrow. The table is booked.',
					'points'   => 1,
					'answers'  => array(
						array(
							'text'    => 'are having',
							'correct' => 1,
						),
						array(
							'text' => 'have had',
						),
						array(
							'text' => 'had',
						),
					),
					'settings' => array(
						'explanation' => 'A plan with a time and a booking: present continuous.',
					),
				),
				array(
					'type'     => 'fill_blanks',
					'content'  => 'First we missed the train, {blank_1} we found a taxi.',
					'points'   => 1,
					'settings' => array(
						'partial'     => 1,
						'blanks'      => array(
							'blank_1' => array(
								'answers' => array( 'then', 'so then', 'and then' ),
							),
						),
						'explanation' => '“Then” brings in the next step of a story.',
					),
				),
			),
		),
	),
	'assignments' => array(
		'opinion-essay' => array(
			'title'    => 'Write a Task 2 essay',
			'body'     => array(
				'Some people think children should start a foreign language at primary school. Others think it’s better to wait. Discuss both views and give your own opinion.',
				'## What to send',
				'- 250 to 300 words, in four paragraphs.',
				'- Your plan, in a few words, above the essay.',
				'## How it’s marked',
				'- Answering the question: 3 points.',
				'- Order and paragraphs: 3 points.',
				'- Words and grammar: 4 points.',
				'You need 6 of 10 points to pass. Your teacher’s notes come back within a week.',
			),
			'settings' => array(
				'total_points' => 10,
				'pass_points'  => 6,
				'upload_limit' => 1,
				'max_file_mb'  => 10,
				'time_value'   => 1,
				'time_unit'    => 'weeks',
				'resubmit'     => true,
				'resubmit_max' => 2,
			),
		),
	),
	'path'        => array(
		'slug'     => 'from-b1-to-work',
		'title'    => 'From B1 to work',
		'excerpt'  => 'Two courses, in order: speak with confidence, then use it at work.',
		'content'  => array(
			'This path takes you from everyday English to English at work: first the B1 course, then meetings and email.',
			'Take them one after the other, with a week off between them.',
		),
		'courses'  => array( 'english-b1', 'english-for-meetings' ),
		'note'     => 'Live classes, about 22 weeks',
		'level'    => 'Intermediate',
		'facts'    => array(
			'Format: Live classes in groups of 6',
			'Assessment: A check at the end of each unit',
			'Certificate: One for each course you finish',
			'Support: Notes from your teacher every week',
		),
		'outcomes' => array( 'Speak up: Join meetings and conversations with confidence.', 'Write clearly: Emails that are short and get answered.' ),
	),
	'posts'       => array(
		array(
			'slug'    => 'remember-20-new-words-a-week',
			'title'   => 'How to remember 20 new words a week without flashcard fatigue',
			'excerpt' => 'Words stay when you use them. Here is a routine that takes ten minutes.',
			'author'  => 'lina',
			'body'    => array(
				'Reading a long list feels productive, but most of it is gone by the weekend. Words stay when you use them for something.',
				'## A ten-minute routine',
				'- Choose four words from something you read or heard today.',
				'- Write one true sentence about your life with each.',
				'- Say the sentences aloud the next morning, without looking.',
				'On Friday, tell someone about your week and use as many of them as you can. The ones you forget are next week’s first four.',
			),
		),
		array(
			'slug'    => 'reading-section-four-question-types',
			'title'   => 'Reading section: the 4 question types that cost most people a band',
			'excerpt' => 'They aren’t the hardest questions. They’re the ones people rush.',
			'author'  => 'james',
			'body'    => array(
				'Most points in the Reading part are lost to time, not to English. Four question types take more of it than they should.',
				'## The four',
				'- True, false or not given: “not given” means the text is silent, not that you’re unsure.',
				'- Matching headings: read the first and the last line of the paragraph, then choose.',
				'- Sentence completion: check the grammar of the gap before you look for the word.',
				'- Matching information: leave it for last. By then you know the text.',
				'Practise one type at a time for a week. Mixed practice comes after.',
			),
		),
		array(
			'slug'    => 'small-talk-in-a-cafe',
			'title'   => 'Small talk in a café: phrases that sound natural, not textbook',
			'excerpt' => 'Three openers, two answers and a kind way to end it.',
			'author'  => 'marc',
			'body'    => array(
				'Small talk is a way of saying “I’m friendly” before the real conversation. It has very few words, and you can learn them all today.',
				'## To start',
				'- “Is this seat free?”',
				'- “It’s busy today, isn’t it?”',
				'- “What’s good here?”',
				'Answer with one detail about yourself, and give a question back. To end it: “I’ll let you get on. Enjoy your coffee.”',
			),
		),
	),
	'photos'      => array(
		'hero'    => 'Hands typing on a laptop',
		'why'     => 'Pens and a notebook on a desk',
		'about-1' => 'A desk in a home office',
		'about-2' => 'A row of books on a shelf',
		'about-3' => 'Coffee and biscuits on a café table',
	),
	'story'       => array(
		'title'      => 'How Fluent started',
		'paragraphs' => array(
			'Fluent began as a Tuesday conversation table in a café. Six people, one teacher, no books. People came back every week, and they started bringing friends.',
			'We kept the table and the number six. We added what learners asked for: clear levels, short daily practice and a teacher who corrects you kindly and honestly.',
		),
		'quote'      => 'Nobody becomes fluent in silence. You speak badly, then a little better, every day.',
		'cite'       => 'James Whitmore, Head of English',
	),
	'values'      => array(
		'title' => 'How we teach',
		'items' => array(
			array( 'Six people, no more', 'Everyone speaks in every class.' ),
			array( 'Ten minutes a day', 'Small steps you can keep, on your phone.' ),
			array( 'Kind and honest', 'We correct what matters and say why.' ),
			array( 'One level at a time', 'You always know where you are and what comes next.' ),
		),
	),
	'cta'         => array(
		'title' => 'Your first lesson is on us.',
		'text'  => 'Take the placement test, then join a live class this week.',
		'btn1'  => 'Browse courses',
		'btn2'  => 'Write to us',
	),
	'faq'         => array(
		array(
			'title' => 'Levels',
			'items' => array(
				array(
					'How do I know which level to start at?',
					'Take the free placement test. It takes about five minutes and places you from A1 to C2. A teacher can also check your speaking in your first class.',
				),
				array( 'How long does one level take?', 'Most learners need 10 to 12 weeks with two classes a week and a little practice every day.' ),
			),
		),
		array(
			'title' => 'Classes',
			'items' => array(
				array( 'What if I miss a live class?', 'Every class is recorded, and the notes are posted the same day. You can also join another group’s class that week.' ),
				array( 'Can I change my plan or pause?', 'Yes. Switch between plans or pause for up to a month from your account.' ),
				array( 'Do you prepare for IELTS and TOEFL?', 'Yes, with intensive courses, full mock exams and marked writing.' ),
				array( 'Which languages besides English?', 'Turkish, German, French, Spanish, Arabic and Italian, each from A1.' ),
			),
		),
		array(
			'title' => 'Payments',
			'items' => array(
				array( 'Is anything free?', 'The placement test and your first live class.' ),
				array( 'How can I pay?', 'With the methods shown at checkout: cards, wallets and others offered in your country.' ),
			),
		),
	),
);
