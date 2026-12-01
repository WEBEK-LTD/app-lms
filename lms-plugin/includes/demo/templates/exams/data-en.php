<?php
/**
 * Starter template "Revision" (exam preparation and tutoring for the final
 * years of high school): demo content in English. Same format as
 * includes/demo/data-en.php; every name is invented.
 *
 * @package YallaLMS
 */

defined( 'ABSPATH' ) || exit;

return array(
	'name'        => 'Revision',
	'guides'      => 'Study tips',
	'bank'        => 'Demo questions: Revision',
	'categories'  => array(
		'maths'   => array( 'Mathematics', 'Algebra, calculus and the question types that appear every year.' ),
		'science' => array( 'Science', 'Physics explained with worked examples and exam practice.' ),
		'skills'  => array( 'Languages and study skills', 'English for exams, planning and revising well.' ),
	),
	'instructors' => array(
		'mona' => array(
			'first'    => 'Mona',
			'last'     => 'Ibrahim',
			'headline' => 'Mathematics teacher',
			'bio'      => 'Mona has taught final-year mathematics for fifteen years and marked national exams for six. She shows every step, and then shows it again a different way.',
		),
		'adel' => array(
			'first'    => 'Adel',
			'last'     => 'Fathy',
			'headline' => 'Physics teacher',
			'bio'      => 'Adel turns physics into pictures and short stories before he turns it into equations. His students say they finally see what the formulas mean.',
		),
	),
	'courses'     => array(
		'maths-final-year'   => array(
			'title'        => 'Mathematics: Final-Year Revision',
			'excerpt'      => 'Algebra and calculus revised topic by topic, with worked examples and timed practice.',
			'content'      => array(
				'This course revises the topics that carry most of the marks, in the order they build on each other. Every lesson has a worked example and three practice questions.',
				'Finish with a timed practice exam marked the way examiners mark.',
			),
			'category'     => 'maths',
			'instructor'   => 'mona',
			'co'           => '',
			'level'        => 'intermediate',
			'price'        => 600,
			'sale'         => 450,
			'minutes'      => 480,
			'benefits'     => array( 'Solve equations and inequalities quickly', 'Differentiate and integrate common functions', 'Show working that earns method marks', 'Manage your time in the exam' ),
			'requirements' => array( 'Final-year students or those one year before', 'A calculator allowed in your exam' ),
			'audience'     => array( 'Students revising for the final exam', 'Parents looking for structured revision' ),
			'materials'    => array( 'Formula sheet', 'Practice paper with answers' ),
			'topics'       => array(
				array(
					'title'   => 'Algebra',
					'summary' => 'The foundations every other topic needs.',
					'items'   => array(
						array(
							'type'  => 'lesson',
							'slug'  => 'solving-equations-step-by-step',
							'title' => 'Solving equations step by step',
							'body'  => array(
								'Every equation is solved the same way: do the same thing to both sides until the unknown is alone. Write one step per line so the examiner can follow you.',
								'## Worked example',
								'- 3x + 5 = 20',
								'- 3x = 15 (subtract 5 from both sides)',
								'- x = 5 (divide both sides by 3)',
								'Check by putting 5 back into the original equation: 3 × 5 + 5 = 20.',
							),
						),
						array(
							'type'  => 'lesson',
							'slug'  => 'quadratics-three-ways',
							'title' => 'Quadratics three ways',
							'body'  => array(
								'A quadratic can be solved by factorising, completing the square or the formula. Factorise when the numbers are friendly, use the formula when they are not.',
								'Practise one question each way, then choose the quickest method for the next five questions.',
							),
						),
					),
				),
				array(
					'title'   => 'Calculus',
					'summary' => 'Derivatives and the final check.',
					'items'   => array(
						array(
							'type'  => 'lesson',
							'slug'  => 'derivatives-in-practice',
							'title' => 'Derivatives in practice',
							'body'  => array(
								'The derivative tells you the rate of change: the slope of the curve at a point. For x to the power n, bring the power down and reduce it by one.',
								'Exam questions often ask for the maximum or minimum: set the derivative to zero and solve.',
							),
						),
						array(
							'type' => 'exam',
							'key'  => 'maths-practice',
						),
					),
				),
			),
		),
		'physics-essentials' => array(
			'title'        => 'Physics Essentials',
			'excerpt'      => 'Motion, forces and electricity explained with pictures first and equations second.',
			'content'      => array(
				'Physics questions are easier when you can picture what is happening. Each lesson starts with a diagram, then the equation, then exam-style questions.',
				'You will build a one-page summary for each topic as you go.',
			),
			'category'     => 'science',
			'instructor'   => 'adel',
			'co'           => 'mona',
			'level'        => 'intermediate',
			'price'        => 600,
			'sale'         => '',
			'minutes'      => 420,
			'benefits'     => array( 'Choose the right equation of motion', 'Draw and use free-body diagrams', 'Solve circuit questions with Ohm’s law', 'Write units correctly every time' ),
			'requirements' => array( 'Basic algebra' ),
			'audience'     => array( 'Final-year science students' ),
			'materials'    => array( 'Equation sheet', 'Topic summary templates' ),
			'topics'       => array(
				array(
					'title'   => 'Motion and forces',
					'summary' => 'Pictures, then equations.',
					'items'   => array(
						array(
							'type'  => 'lesson',
							'slug'  => 'equations-of-motion',
							'title' => 'Equations of motion',
							'body'  => array(
								'List what you know (initial speed, final speed, acceleration, time, distance) and what you need. Pick the equation that contains exactly those.',
								'Always write the units. A correct number with the wrong unit loses marks.',
							),
						),
						array(
							'type'  => 'lesson',
							'slug'  => 'free-body-diagrams',
							'title' => 'Free-body diagrams',
							'body'  => array(
								'Draw the object as a box and every force as an arrow starting on it: weight down, normal force up, friction against the motion.',
								'Add the forces in each direction. If they balance, the object is still or moving at a constant speed.',
							),
						),
					),
				),
				array(
					'title'   => 'Electricity',
					'summary' => 'Circuits and Ohm’s law.',
					'items'   => array(
						array(
							'type'  => 'lesson',
							'slug'  => 'ohms-law-and-circuits',
							'title' => 'Ohm’s law and circuits',
							'body'  => array(
								'Voltage equals current times resistance. In series, resistances add up; in parallel, the total is smaller than the smallest one.',
								'Redraw complicated circuits as simple boxes before you calculate anything.',
							),
						),
						array(
							'type' => 'assignment',
							'key'  => 'topic-summary',
						),
					),
				),
			),
		),
		'english-for-exams'  => array(
			'title'        => 'English for Exams',
			'excerpt'      => 'Reading, grammar and essay writing practised the way the exam asks for them.',
			'content'      => array(
				'English exams reward clear structure and careful reading. This course shows you what each question type wants and how to give it.',
				'Every lesson ends with a short timed task.',
			),
			'category'     => 'skills',
			'instructor'   => 'mona',
			'co'           => '',
			'level'        => 'intermediate',
			'price'        => 450,
			'sale'         => '',
			'minutes'      => 300,
			'benefits'     => array( 'Find answers in reading passages faster', 'Avoid the most common grammar mistakes', 'Plan an essay in five minutes', 'Write clear paragraphs' ),
			'requirements' => array( 'Final-year English level' ),
			'audience'     => array( 'Final-year students' ),
			'materials'    => array( 'Essay planning sheet', 'Grammar checklist' ),
			'topics'       => array(
				array(
					'title'   => 'Reading and writing',
					'summary' => 'Question types and essays.',
					'items'   => array(
						array(
							'type'  => 'lesson',
							'slug'  => 'reading-questions-first',
							'title' => 'Read the questions first',
							'body'  => array(
								'Read the questions before the passage, and underline the key word in each. Then read the passage once, marking where each answer is.',
								'Answer in your own words unless the question says “quote”.',
							),
						),
						array(
							'type'  => 'lesson',
							'slug'  => 'a-five-minute-essay-plan',
							'title' => 'A five-minute essay plan',
							'body'  => array(
								'Spend five minutes planning before you write. Your plan needs one main idea, three supporting points and an example for each.',
								'## A clear structure',
								'- Introduction: answer the question in one sentence.',
								'- Three paragraphs: one point and one example each.',
								'- Conclusion: repeat your answer in new words.',
							),
						),
					),
				),
			),
		),
		'study-skills'       => array(
			'title'        => 'Study Skills for the Final Year',
			'excerpt'      => 'Plan your revision, remember more and stay calm in the exam room.',
			'content'      => array(
				'Students who do well are rarely those who study longest. They plan, test themselves and rest. This short course shows you how.',
				'It is free, and it helps with every subject.',
			),
			'category'     => 'skills',
			'instructor'   => 'adel',
			'co'           => '',
			'level'        => 'all',
			'price'        => 0,
			'sale'         => '',
			'minutes'      => 120,
			'benefits'     => array( 'Build a weekly revision timetable', 'Use self-testing instead of re-reading', 'Handle exam nerves', 'Sleep and eat well in exam weeks' ),
			'requirements' => array( 'None' ),
			'audience'     => array( 'Students in any year', 'Parents who want to help' ),
			'materials'    => array( 'Weekly timetable template' ),
			'topics'       => array(
				array(
					'title'   => 'Revising well',
					'summary' => 'Planning and memory.',
					'items'   => array(
						array(
							'type'  => 'lesson',
							'slug'  => 'test-yourself',
							'title' => 'Test yourself, do not re-read',
							'body'  => array(
								'Re-reading feels like studying but leaves little behind. Closing the book and writing down what you remember is harder and works far better.',
								'After each topic, write three questions about it. Answer them the next day, and again a week later.',
							),
						),
						array(
							'type'  => 'lesson',
							'slug'  => 'calm-in-the-exam-room',
							'title' => 'Calm in the exam room',
							'body'  => array(
								'Read the whole paper first and start with a question you can do. Early marks calm you down for the harder ones.',
								'If you freeze, put the pen down, breathe slowly four times and reread the question. Then write anything you know about it.',
							),
						),
					),
				),
			),
		),
	),
	'exams'       => array(
		'maths-practice' => array(
			'title'     => 'Mathematics practice exam',
			'content'   => 'Five questions on algebra and calculus. You have 20 minutes, and you need 50% to pass, as in the real exam.',
			'settings'  => array(
				'time_limit'   => 20,
				'pass_mark'    => 50,
				'pass_message' => 'Well done. Keep practising under time pressure.',
				'fail_message' => 'Review the worked examples, then try the practice exam again.',
			),
			'questions' => array(
				array(
					'type'     => 'single',
					'content'  => 'Solve 3x + 5 = 20.',
					'points'   => 1,
					'answers'  => array(
						array( 'text' => 'x = 3' ),
						array(
							'text'    => 'x = 5',
							'correct' => 1,
						),
						array( 'text' => 'x = 15' ),
						array( 'text' => 'x = 25/3' ),
					),
					'settings' => array(
						'explanation' => 'Subtract 5, then divide by 3: x = 5.',
					),
				),
				array(
					'type'     => 'short_text',
					'content'  => 'What is the derivative of x²? Write it like 2x.',
					'points'   => 1,
					'settings' => array(
						'accepted'    => array( '2x', '2*x', '2 x' ),
						'explanation' => 'Bring the power down and reduce it by one: 2x.',
					),
				),
				array(
					'type'     => 'multiple',
					'content'  => 'Which are solutions of x² − 5x + 6 = 0? Choose all that apply.',
					'points'   => 2,
					'answers'  => array(
						array(
							'text'    => 'x = 2',
							'correct' => 1,
						),
						array(
							'text'    => 'x = 3',
							'correct' => 1,
						),
						array( 'text' => 'x = 6' ),
						array( 'text' => 'x = −1' ),
					),
					'settings' => array(
						'partial'     => 1,
						'explanation' => 'It factorises as (x − 2)(x − 3) = 0.',
					),
				),
				array(
					'type'     => 'true_false',
					'content'  => 'At a maximum or minimum point, the derivative equals zero.',
					'points'   => 1,
					'settings' => array(
						'correct'     => 'true',
						'explanation' => 'The slope of the curve is flat at a turning point.',
					),
				),
				array(
					'type'     => 'ordering',
					'content'  => 'Put the steps for finding a minimum in order.',
					'points'   => 2,
					'answers'  => array(
						array( 'text' => 'Differentiate the function' ),
						array( 'text' => 'Set the derivative equal to zero' ),
						array( 'text' => 'Solve for x' ),
						array( 'text' => 'Check it is a minimum' ),
					),
					'settings' => array(
						'explanation' => 'Differentiate, set to zero, solve, then check the nature of the point.',
					),
				),
			),
		),
	),
	'assignments' => array(
		'topic-summary' => array(
			'title'    => 'A one-page physics summary',
			'body'     => array(
				'Make a one-page summary of motion and forces: the key diagram, the equations with their units, and one worked example in your own handwriting.',
				'## What to submit',
				'- A photo or scan of your page.',
				'## How it is graded',
				'- Correct equations and units: 4 points.',
				'- A clear diagram: 3 points.',
				'- A correct worked example: 3 points.',
				'You need 6 of 10 points to pass. Your teacher replies with written feedback within a week.',
			),
			'settings' => array(
				'total_points' => 10,
				'pass_points'  => 6,
				'upload_limit' => 2,
				'max_file_mb'  => 10,
				'time_value'   => 1,
				'time_unit'    => 'weeks',
				'resubmit'     => true,
				'resubmit_max' => 2,
			),
		),
	),
	'path'        => array(
		'slug'     => 'final-year-plan',
		'title'    => 'Final-year plan',
		'excerpt'  => 'Three courses in the order we recommend: study skills, mathematics, then physics.',
		'content'  => array(
			'Start with the free study skills course to plan your year, then revise mathematics, which physics depends on, and finish with physics.',
			'Each course ends with practice under exam conditions.',
		),
		'courses'  => array( 'study-skills', 'maths-final-year', 'physics-essentials' ),
		'note'     => 'Self-paced, start any time before the exam',
		'level'    => 'Final school year',
		'facts'    => array( 'Format: Online, at your own pace', 'Assessment: A timed practice exam and a marked summary', 'Certificate: One for each course you finish', 'Support: Ask your teacher under every lesson' ),
		'outcomes' => array( 'Plan: A revision timetable you can keep.', 'Practise: Exam questions under time pressure.', 'Understand: Mathematics and physics step by step.' ),
	),
	'posts'       => array(
		array(
			'slug'    => 'a-revision-timetable-that-works',
			'title'   => 'A revision timetable that works',
			'excerpt' => 'Plan less per day than you think, and protect one evening a week.',
			'author'  => 'adel',
			'body'    => array(
				'Most timetables fail because they are too ambitious. Plan two or three focused sessions a day of 45 minutes, with breaks.',
				'## Build it in this order',
				'- Write the exam dates.',
				'- Give each subject time in proportion to how hard it is for you.',
				'- Put the hardest subject at the time of day you feel sharpest.',
				'- Keep one evening a week free. You will need it.',
			),
		),
		array(
			'slug'    => 'how-to-use-past-papers',
			'title'   => 'How to use past papers',
			'excerpt' => 'Past papers are for practice under real conditions, not for reading the answers.',
			'author'  => 'mona',
			'body'    => array(
				'Do each past paper as if it were the real exam: timed, with only the allowed tools, and without looking at the answers.',
				'Then mark it strictly with the marking scheme and write down every mistake in a separate notebook. That notebook becomes your best revision material.',
			),
		),
		array(
			'slug'    => 'exam-week-checklist',
			'title'   => 'The exam week checklist',
			'excerpt' => 'Small things that make a big difference in the last seven days.',
			'author'  => 'mona',
			'body'    => array(
				'The last week is for review, not for new topics. Go through your mistake notebook and your one-page summaries.',
				'## Every day',
				'- Sleep at the same time.',
				'- Do one timed set of questions.',
				'- Prepare your pens, calculator and ID the night before.',
			),
		),
	),
	'photos'      => array(
		'hero'    => 'Pencils on a green chalkboard',
		'why'     => 'A clipboard with lined paper and a pen',
		'about-1' => 'An empty classroom with stools and a backpack',
		'about-2' => 'An open book with reading glasses',
		'about-3' => 'Letter tiles spelling education and school',
	),
	'story'       => array(
		'title'      => 'How Revision started',
		'paragraphs' => array(
			'Revision started in a small classroom where two teachers gave free evening sessions before the final exams. Every year the room got more crowded.',
			'We moved online so every student could get the same clear explanations and practice, wherever they live and whatever their timetable.',
		),
		'quote'      => 'Understand it once, practise it often, and the exam becomes familiar.',
		'cite'       => 'Mona Ibrahim, mathematics teacher',
	),
	'values'      => array(
		'title' => 'How we teach',
		'items' => array(
			array( 'Every step shown', 'Worked examples with nothing skipped.' ),
			array( 'Real exam practice', 'Timed papers marked the way examiners mark.' ),
			array( 'Teachers who mark', 'Our teachers know what earns marks and what loses them.' ),
			array( 'Calm preparation', 'A plan, enough sleep and no last-minute panic.' ),
		),
	),
	'cta'         => array(
		'title' => 'Start revising today, not the week before.',
		'text'  => 'Begin with the free study skills course, or ask a teacher where to start.',
		'btn1'  => 'Browse courses',
		'btn2'  => 'Talk to a teacher',
	),
	'faq'         => array(
		array(
			'title' => 'For students',
			'items' => array(
				array( 'Which curriculum do you follow?', 'The topics of the national final-year exam. Each course page lists exactly what it covers.' ),
				array( 'Can I ask my teacher questions?', 'Yes, under every lesson. Teachers answer within two school days.' ),
				array( 'Are the practice exams like the real ones?', 'They follow the same question types, timing and marking.' ),
			),
		),
		array(
			'title' => 'For parents',
			'items' => array(
				array( 'Can I follow my child’s progress?', 'Your child’s dashboard shows lessons completed and practice exam results.' ),
				array( 'Is it safe for teenagers?', 'Questions are moderated, and students only see their teachers and course content.' ),
			),
		),
		array(
			'title' => 'Payments',
			'items' => array(
				array( 'Is anything free?', 'Study Skills is free, and the first lesson of every course is open.' ),
				array( 'Which payment methods can I use?', 'The methods shown at checkout: cards, wallets and others offered in your country.' ),
			),
		),
	),
);
