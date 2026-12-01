<?php
/**
 * Starter template "Terminal" (programming and tech bootcamp): demo content
 * in English. Same format as includes/demo/data-en.php; every name is
 * invented.
 *
 * @package YallaLMS
 */

defined( 'ABSPATH' ) || exit;

return array(
	'name'        => 'Terminal',
	'guides'      => 'Guides',
	'bank'        => 'Demo questions: Terminal',
	'categories'  => array(
		'web'   => array( 'Web development', 'HTML, CSS and JavaScript: building pages that work on every screen.' ),
		'data'  => array( 'Data and Python', 'Python for working with files, tables and simple analysis.' ),
		'tools' => array( 'Developer tools', 'Git, the terminal and the habits of working in a team.' ),
	),
	'instructors' => array(
		'omar' => array(
			'first'    => 'Omar',
			'last'     => 'Saleh',
			'headline' => 'Front-end developer',
			'bio'      => 'Omar has built web interfaces for banks, shops and small studios for ten years. He teaches the way he reviews code: patiently, line by line, and always asking what the user sees.',
		),
		'dina' => array(
			'first'    => 'Dina',
			'last'     => 'Farouk',
			'headline' => 'Data engineer',
			'bio'      => 'Dina moves data between systems for a logistics company and teaches Python to people who have never programmed. She believes the best first program is one that saves you an hour this week.',
		),
	),
	'courses'     => array(
		'web-foundations-html-css' => array(
			'title'        => 'Web Foundations: HTML and CSS',
			'excerpt'      => 'Build and publish a clean, responsive page from a blank file, and understand every line you write.',
			'content'      => array(
				'Every website you use is built on two plain-text languages. This course teaches them properly: HTML for structure and meaning, CSS for layout and style.',
				'You will build one personal page from scratch, make it work on phones and large screens, and publish it. No frameworks and no copy-pasting code you do not understand.',
			),
			'category'     => 'web',
			'instructor'   => 'omar',
			'co'           => '',
			'level'        => 'beginner',
			'price'        => 0,
			'sale'         => '',
			'minutes'      => 240,
			'benefits'     => array( 'Write semantic HTML that screen readers and search engines understand', 'Lay out pages with Flexbox and Grid', 'Make a page work from phone to desktop', 'Publish a page online' ),
			'requirements' => array( 'A computer with a modern browser', 'A free code editor such as VS Code' ),
			'audience'     => array( 'Complete beginners', 'Designers who want to build what they draw' ),
			'materials'    => array( 'Starter files for every lesson', 'HTML and CSS cheat sheet' ),
			'topics'       => array(
				array(
					'title'   => 'Structure with HTML',
					'summary' => 'Elements, meaning and a page skeleton you can reuse.',
					'items'   => array(
						array(
							'type'  => 'lesson',
							'slug'  => 'your-first-html-page',
							'title' => 'Your first HTML page',
							'body'  => array(
								'An HTML page is a text file that describes content: this is a heading, this is a paragraph, this is a link. The browser reads that description and draws it.',
								'## The skeleton',
								'- The doctype tells the browser to use modern rules.',
								'- The head holds the title, the language and the links to styles.',
								'- The body holds everything a visitor sees.',
								'Create a file called index.html, write the skeleton, add one heading and one paragraph, and open it in your browser. You have just built a web page.',
							),
						),
						array(
							'type'  => 'lesson',
							'slug'  => 'semantic-html',
							'title' => 'Semantic HTML: say what things are',
							'body'  => array(
								'A div can hold anything, which is exactly why it says nothing. Elements such as header, nav, main, article and footer tell browsers, screen readers and search engines what each part of the page is for.',
								'Rewrite your page so every block uses the most specific element that fits. Then turn off the styles and read the page top to bottom: it should still make sense.',
							),
						),
					),
				),
				array(
					'title'   => 'Layout with CSS',
					'summary' => 'Boxes, spacing and layouts that adapt to the screen.',
					'items'   => array(
						array(
							'type'  => 'lesson',
							'slug'  => 'flexbox-and-grid',
							'title' => 'Flexbox and Grid in practice',
							'body'  => array(
								'Use Flexbox to line things up in one direction, such as a menu or a row of buttons. Use Grid when you think in rows and columns at once, such as a gallery or a page layout.',
								'## A responsive rule of thumb',
								'Start with the phone layout, a single column, then add a media query that switches to columns when there is room. Your page now works everywhere without two separate designs.',
							),
						),
						array(
							'type' => 'exam',
							'key'  => 'html-css-check',
						),
					),
				),
			),
		),
		'javascript-from-zero'     => array(
			'title'        => 'JavaScript from Zero',
			'excerpt'      => 'Variables, functions, events and the DOM: make your pages respond to people.',
			'content'      => array(
				'JavaScript turns a page into something you can use: a menu that opens, a form that checks itself, a list that filters as you type.',
				'You will learn the language through small, useful features, and finish by building a to-do list that saves to the browser.',
			),
			'category'     => 'web',
			'instructor'   => 'omar',
			'co'           => 'dina',
			'level'        => 'beginner',
			'price'        => 900,
			'sale'         => 700,
			'minutes'      => 420,
			'benefits'     => array( 'Read and write modern JavaScript', 'Respond to clicks, typing and form submissions', 'Change the page through the DOM', 'Debug with the browser console' ),
			'requirements' => array( 'Basic HTML and CSS, for example from Web Foundations' ),
			'audience'     => array( 'Beginners who know a little HTML', 'Anyone who wants to build interactive pages' ),
			'materials'    => array( 'Exercise files', 'Console debugging checklist' ),
			'topics'       => array(
				array(
					'title'   => 'The language',
					'summary' => 'Values, variables and functions.',
					'items'   => array(
						array(
							'type'  => 'lesson',
							'slug'  => 'values-and-variables',
							'title' => 'Values and variables',
							'body'  => array(
								'A program works with values: numbers, text, true or false, lists and objects. A variable is a name for a value so you can use it again.',
								'Use const by default and let when the value must change. Open the browser console, create a few variables and print them. Getting comfortable in the console is the most useful habit in this course.',
							),
						),
						array(
							'type'  => 'lesson',
							'slug'  => 'functions-that-do-one-thing',
							'title' => 'Functions that do one thing',
							'body'  => array(
								'A function is a named piece of work: give it inputs, get a result. Good functions are short and do one thing, so their name says exactly what happens.',
								'## Practice',
								'- Write a function that adds tax to a price.',
								'- Write one that turns a name into initials.',
								'- Call each with three different inputs and check the results.',
							),
						),
					),
				),
				array(
					'title'   => 'The page',
					'summary' => 'Events and the DOM.',
					'items'   => array(
						array(
							'type'  => 'lesson',
							'slug'  => 'events-and-the-dom',
							'title' => 'Events and the DOM',
							'body'  => array(
								'The DOM is the browser’s live model of your page. Select an element, listen for an event such as a click, and change the element in response.',
								'Build a button that shows and hides a menu. Then make it accessible: update aria-expanded and let the Escape key close the menu.',
							),
						),
						array(
							'type' => 'assignment',
							'key'  => 'todo-app',
						),
					),
				),
			),
		),
		'python-for-data'          => array(
			'title'        => 'Python for Data',
			'excerpt'      => 'Read files, clean tables and answer real questions with a few lines of Python.',
			'content'      => array(
				'Most office work involves tables: sales, attendance, stock. Python lets you read them, clean them and answer questions in seconds instead of hours.',
				'This course starts from the first line of Python and ends with a short report built from a real spreadsheet.',
			),
			'category'     => 'data',
			'instructor'   => 'dina',
			'co'           => '',
			'level'        => 'intermediate',
			'price'        => 1200,
			'sale'         => '',
			'minutes'      => 480,
			'benefits'     => array( 'Write clear Python scripts', 'Read and write CSV files', 'Clean messy data step by step', 'Summarise a table into a short report' ),
			'requirements' => array( 'Comfort with spreadsheets', 'Python installed, or a free online notebook' ),
			'audience'     => array( 'Office workers who live in spreadsheets', 'Students starting with data' ),
			'materials'    => array( 'Sample data files', 'Python quick reference' ),
			'topics'       => array(
				array(
					'title'   => 'Python basics',
					'summary' => 'Enough Python to work with data.',
					'items'   => array(
						array(
							'type'  => 'lesson',
							'slug'  => 'lists-loops-and-dictionaries',
							'title' => 'Lists, loops and dictionaries',
							'body'  => array(
								'Three structures carry most data work: a list holds items in order, a loop does something with each item, and a dictionary looks values up by name.',
								'Load a list of ten prices, loop over it to find the total and the largest, and store the result in a dictionary with clear keys.',
							),
						),
						array(
							'type'  => 'lesson',
							'slug'  => 'reading-a-csv-file',
							'title' => 'Reading a CSV file',
							'body'  => array(
								'A CSV file is a table saved as text, one row per line. Python’s csv module reads it row by row, with the header names as keys.',
								'## Clean as you read',
								'- Strip spaces from every value.',
								'- Turn numbers stored as text into numbers.',
								'- Skip empty rows, and count how many you skipped.',
							),
						),
					),
				),
				array(
					'title'   => 'Answering questions',
					'summary' => 'From a table to a short report.',
					'items'   => array(
						array(
							'type'  => 'lesson',
							'slug'  => 'grouping-and-summaries',
							'title' => 'Grouping and summaries',
							'body'  => array(
								'Questions such as “sales by month” or “students by city” are grouping problems: walk through the rows, add each one to its group, then summarise each group.',
								'Write the answer as a short report: three numbers and one sentence each. A clear sentence is worth more than a large chart nobody reads.',
							),
						),
						array(
							'type' => 'exam',
							'key'  => 'python-check',
						),
					),
				),
			),
		),
		'git-and-teamwork'         => array(
			'title'        => 'Git and Teamwork',
			'excerpt'      => 'Commit, branch, review and merge: work on the same code with other people without fear.',
			'content'      => array(
				'Git keeps the history of your code and lets a team work on it at the same time. It is also the first tool every employer expects you to know.',
				'You will learn the everyday commands, then practise a real team workflow with branches and pull requests.',
			),
			'category'     => 'tools',
			'instructor'   => 'omar',
			'co'           => '',
			'level'        => 'all',
			'price'        => 400,
			'sale'         => '',
			'minutes'      => 180,
			'benefits'     => array( 'Save work with clear commits', 'Use branches for every change', 'Review code kindly and usefully', 'Resolve a merge conflict calmly' ),
			'requirements' => array( 'Any programming course, or some code of your own' ),
			'audience'     => array( 'New developers joining a team', 'Freelancers who want a safety net' ),
			'materials'    => array( 'Git command card', 'Pull request checklist' ),
			'topics'       => array(
				array(
					'title'   => 'Everyday Git',
					'summary' => 'The commands you use every day.',
					'items'   => array(
						array(
							'type'  => 'lesson',
							'slug'  => 'commits-that-tell-a-story',
							'title' => 'Commits that tell a story',
							'body'  => array(
								'A commit is a saved step in your project’s history. Small commits with clear messages let anyone, including you in six months, understand why the code changed.',
								'Write messages in the imperative: “Add search to the course list”, not “changes”. One idea per commit.',
							),
						),
						array(
							'type'  => 'lesson',
							'slug'  => 'branches-and-pull-requests',
							'title' => 'Branches and pull requests',
							'body'  => array(
								'Make a branch for every change, push it, and open a pull request. The pull request is where the team reads your change, asks questions and agrees before it joins the main code.',
								'## Reviewing well',
								'- Start with what works.',
								'- Ask questions rather than give orders.',
								'- Keep each comment about the code, never the person.',
							),
						),
					),
				),
			),
		),
	),
	'exams'       => array(
		'html-css-check' => array(
			'title'     => 'HTML and CSS check',
			'content'   => 'Five questions on structure and layout. You have 10 minutes, and you need 60% to pass.',
			'settings'  => array(
				'time_limit'   => 10,
				'pass_mark'    => 60,
				'pass_message' => 'Well done. Your pages are built on solid ground.',
				'fail_message' => 'Almost. Look again at semantic HTML and layout, then try once more.',
			),
			'questions' => array(
				array(
					'type'     => 'single',
					'content'  => 'Which element should hold the main navigation links of a site?',
					'points'   => 1,
					'answers'  => array(
						array( 'text' => 'div' ),
						array(
							'text'    => 'nav',
							'correct' => 1,
						),
						array( 'text' => 'span' ),
						array( 'text' => 'section' ),
					),
					'settings' => array(
						'explanation' => 'nav tells browsers and screen readers that the links inside are the site’s navigation.',
					),
				),
				array(
					'type'     => 'multiple',
					'content'  => 'Which of these belong in the head of a page? Choose all that apply.',
					'points'   => 2,
					'answers'  => array(
						array(
							'text'    => 'The page title',
							'correct' => 1,
						),
						array(
							'text'    => 'Links to stylesheets',
							'correct' => 1,
						),
						array( 'text' => 'The main heading' ),
						array( 'text' => 'The footer' ),
					),
					'settings' => array(
						'partial'     => 1,
						'explanation' => 'The head describes the page; visible content such as headings and footers goes in the body.',
					),
				),
				array(
					'type'     => 'true_false',
					'content'  => 'Grid is the better choice when you lay out content in rows and columns at the same time.',
					'points'   => 1,
					'settings' => array(
						'correct'     => 'true',
						'explanation' => 'Flexbox works in one direction; Grid handles both rows and columns.',
					),
				),
				array(
					'type'     => 'fill_blanks',
					'content'  => 'A responsive page starts with the {blank_1} layout and adds columns with a media {blank_2}.',
					'points'   => 2,
					'settings' => array(
						'partial'     => 1,
						'blanks'      => array(
							'blank_1' => array( 'answers' => array( 'phone', 'mobile' ) ),
							'blank_2' => array( 'answers' => array( 'query' ) ),
						),
						'explanation' => 'Mobile first, then a media query adds columns when there is room.',
					),
				),
				array(
					'type'     => 'ordering',
					'content'  => 'Put the parts of a page skeleton in order, from top to bottom.',
					'points'   => 1,
					'answers'  => array(
						array( 'text' => 'Doctype' ),
						array( 'text' => 'html element' ),
						array( 'text' => 'head' ),
						array( 'text' => 'body' ),
					),
					'settings' => array(
						'explanation' => 'Doctype first, then html, which holds the head and then the body.',
					),
				),
			),
		),
		'python-check'   => array(
			'title'     => 'Python for data: final check',
			'content'   => 'Five questions on lists, files and summaries. You have 15 minutes, and you need 70% to pass.',
			'settings'  => array(
				'time_limit'   => 15,
				'pass_mark'    => 70,
				'pass_message' => 'Well done. You can now turn a table into answers.',
				'fail_message' => 'Not yet. Review the lessons on CSV files and grouping, then try again.',
			),
			'questions' => array(
				array(
					'type'     => 'single',
					'content'  => 'Which structure looks a value up by its name?',
					'points'   => 1,
					'answers'  => array(
						array( 'text' => 'A list' ),
						array(
							'text'    => 'A dictionary',
							'correct' => 1,
						),
						array( 'text' => 'A loop' ),
						array( 'text' => 'A string' ),
					),
					'settings' => array(
						'explanation' => 'A dictionary maps keys (names) to values.',
					),
				),
				array(
					'type'     => 'true_false',
					'content'  => 'Every value read from a CSV file arrives as text, even when it looks like a number.',
					'points'   => 1,
					'settings' => array(
						'correct'     => 'true',
						'explanation' => 'CSV is plain text, so numbers must be converted before you calculate with them.',
					),
				),
				array(
					'type'     => 'matching',
					'content'  => 'Match each task to the tool that does it.',
					'points'   => 3,
					'answers'  => array(
						array(
							'left'  => 'Do something with every row',
							'right' => 'A loop',
						),
						array(
							'left'  => 'Keep items in order',
							'right' => 'A list',
						),
						array(
							'left'  => 'Read a table saved as text',
							'right' => 'The csv module',
						),
					),
					'settings' => array(
						'partial'     => 1,
						'distractors' => array( 'A media query' ),
						'explanation' => 'Loops repeat, lists keep order, and the csv module reads tables.',
					),
				),
				array(
					'type'     => 'short_text',
					'content'  => 'Which keyword starts a loop over every item in a list? Answer in one word.',
					'points'   => 1,
					'settings' => array(
						'accepted'    => array( 'for' ),
						'explanation' => 'for item in items: repeats the block once for every item.',
					),
				),
				array(
					'type'     => 'single',
					'content'  => 'What is the clearest way to share the answer to “sales by month”?',
					'points'   => 1,
					'answers'  => array(
						array( 'text' => 'Send the full table' ),
						array(
							'text'    => 'A few numbers with one sentence each',
							'correct' => 1,
						),
						array( 'text' => 'The Python script' ),
					),
					'settings' => array(
						'explanation' => 'A short report with clear sentences is what people read and act on.',
					),
				),
			),
		),
	),
	'assignments' => array(
		'todo-app' => array(
			'title'    => 'Build a to-do list that remembers',
			'body'     => array(
				'Build a small to-do list page: add an item, mark it done, delete it, and keep the list after the page reloads using localStorage.',
				'## What to submit',
				'- A link to your published page, or a zip of the files.',
				'- Two sentences on the hardest bug you fixed.',
				'## How it is graded',
				'- It works: adding, completing, deleting and saving: 6 points.',
				'- Clean, readable code: 2 points.',
				'- Usable with the keyboard: 2 points.',
				'You need 6 of 10 points to pass. Your instructor replies with a code review within a week.',
			),
			'settings' => array(
				'total_points' => 10,
				'pass_points'  => 6,
				'upload_limit' => 2,
				'max_file_mb'  => 10,
				'time_value'   => 2,
				'time_unit'    => 'weeks',
				'resubmit'     => true,
				'resubmit_max' => 2,
			),
		),
	),
	'path'        => array(
		'slug'     => 'front-end-developer',
		'title'    => 'Front-end developer',
		'excerpt'  => 'Three courses, in order: HTML and CSS, JavaScript, then Git for working in a team.',
		'content'  => array(
			'This path follows the order a working developer would teach: first structure and layout, then behaviour, then the tools to work with others.',
			'Each course ends with something you build. Together they make a small portfolio you can show an employer.',
		),
		'courses'  => array( 'web-foundations-html-css', 'javascript-from-zero', 'git-and-teamwork' ),
		'note'     => 'Part-time, about 10 weeks',
		'level'    => 'Beginner to job-ready basics',
		'facts'    => array( 'Format: Online, evenings and weekends', 'Assessment: An exam and a reviewed project', 'Certificate: One for each course you finish', 'Support: Code review from your instructor' ),
		'outcomes' => array( 'Build pages: Semantic, responsive HTML and CSS.', 'Add behaviour: JavaScript that responds to people.', 'Work in a team: Branches, pull requests and reviews.' ),
	),
	'posts'       => array(
		array(
			'slug'    => 'how-to-read-an-error-message',
			'title'   => 'How to read an error message',
			'excerpt' => 'Error messages are not insults. They are directions, if you read them in the right order.',
			'author'  => 'dina',
			'body'    => array(
				'Beginners often see a red error and start changing code at random. Instead, read the message slowly: it usually tells you what went wrong, where, and sometimes why.',
				'## Read it in this order',
				'- The last line: the type of error and a short description.',
				'- The file name and line number.',
				'- The line of your own code closest to the top of the list.',
				'Then change one thing, run the code again and see if the message changes. A different error is progress.',
			),
		),
		array(
			'slug'    => 'a-daily-practice-routine-for-coders',
			'title'   => 'A daily practice routine for coders',
			'excerpt' => 'Thirty minutes a day beats a whole Saturday. Here is how to use them.',
			'author'  => 'omar',
			'body'    => array(
				'Programming is a skill of the hands as much as the head. Short, daily practice builds it faster than long sessions once a week.',
				'Spend ten minutes re-typing something you built yesterday without looking, fifteen minutes on one new small exercise, and five minutes writing down what confused you.',
				'Keep the list of confusions. Once a week, pick one and look it up properly. In a month you will have answered thirty questions you used to skip.',
			),
		),
		array(
			'slug'    => 'your-first-portfolio-project',
			'title'   => 'Your first portfolio project',
			'excerpt' => 'Build something small that solves a real problem for a real person.',
			'author'  => 'omar',
			'body'    => array(
				'Employers do not need to see ten tutorial projects. They want one project that shows how you think: the problem, the choices you made and what you would change.',
				'Pick a small, real problem: a price list for a relative’s shop, a timetable for your study group, a page for a local football team. Build it, publish it and write half a page about it.',
				'## Write about',
				'- Who it is for and what it helps them do.',
				'- One decision you made and why.',
				'- What you would build next.',
			),
		),
	),
	'photos'      => array(
		'hero'    => 'A laptop keyboard glowing in a dark room',
		'why'     => 'Hands typing on a laptop keyboard',
		'about-1' => 'A laptop on a wooden desk seen from above',
		'about-2' => 'Hands typing on a laptop by a window',
		'about-3' => 'A computer motherboard close up',
	),
	'story'       => array(
		'title'      => 'How the bootcamp started',
		'paragraphs' => array(
			'Terminal began as a weekend study group of six people in a borrowed office, each trying to change careers and none able to afford a full-time course.',
			'We kept what worked: short lessons, a real project every week and code review from developers who do this for a living. Then we put it online so it fits around a job.',
		),
		'quote'      => 'Nobody learns to code by watching. You learn by shipping small things often.',
		'cite'       => 'Omar Saleh, front-end developer',
	),
	'values'      => array(
		'title' => 'How we teach',
		'items' => array(
			array( 'Build every week', 'Each course ends with a project you can show.' ),
			array( 'Review, not grades', 'Line-by-line feedback from working developers.' ),
			array( 'Fits around a job', 'Evening and weekend pace, lessons you can pause.' ),
			array( 'Plain words', 'We explain jargon the first time we use it.' ),
		),
	),
	'cta'         => array(
		'title' => 'Write your first line tonight.',
		'text'  => 'Start with the free HTML and CSS course, or ask us which path fits your goal.',
		'btn1'  => 'Browse courses',
		'btn2'  => 'Ask a question',
	),
	'faq'         => array(
		array(
			'title' => 'Getting started',
			'items' => array(
				array( 'I have never programmed. Can I join?', 'Yes. Web Foundations starts from a blank file and assumes nothing.' ),
				array( 'What computer do I need?', 'Any laptop from the last few years with a modern browser. Every tool we use is free.' ),
				array( 'How many hours a week?', 'About five to eight hours to keep pace with a cohort; self-paced courses wait for you.' ),
			),
		),
		array(
			'title' => 'Projects and certificates',
			'items' => array(
				array( 'Who reviews my projects?', 'Your instructor, in writing, usually within a week.' ),
				array( 'Will the certificate get me a job?', 'A certificate shows you finished; your projects show what you can do. We help you with both.' ),
			),
		),
		array(
			'title' => 'Payments',
			'items' => array(
				array( 'Is anything free?', 'Web Foundations is free, and the first lesson of every course is open to everyone.' ),
				array( 'Which payment methods can I use?', 'The methods shown at checkout: cards, wallets and others offered in your country.' ),
			),
		),
	),
);
