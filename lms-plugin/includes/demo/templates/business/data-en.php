<?php
/**
 * Starter template "Ledger" (business and marketing): demo content in
 * English. Same format as includes/demo/data-en.php; every name is invented.
 *
 * @package YallaLMS
 */

defined( 'ABSPATH' ) || exit;

return array(
	'name'        => 'Ledger',
	'guides'      => 'Guides',
	'bank'        => 'Demo questions: Ledger',
	'categories'  => array(
		'marketing' => array( 'Marketing', 'Finding customers, telling them clearly what you offer, and measuring what works.' ),
		'finance'   => array( 'Money and finance', 'Cash flow, pricing and the numbers every owner should read.' ),
		'sales'     => array( 'Sales', 'Honest conversations that turn interest into orders.' ),
	),
	'instructors' => array(
		'nour'  => array(
			'first'    => 'Nour',
			'last'     => 'Mansour',
			'headline' => 'Marketing consultant',
			'bio'      => 'Nour has helped more than a hundred small shops, clinics and studios find their first thousand customers. She prefers a clear sentence to a clever slogan.',
		),
		'karim' => array(
			'first'    => 'Karim',
			'last'     => 'Aziz',
			'headline' => 'Accountant and business owner',
			'bio'      => 'Karim runs an accounting practice for small businesses and owns two cafés. He teaches money the way he wishes someone had taught him: with real receipts and no jargon.',
		),
	),
	'courses'     => array(
		'marketing-fundamentals'   => array(
			'title'        => 'Marketing Fundamentals for Small Businesses',
			'excerpt'      => 'Know who you serve, say what you offer in one sentence, and pick the two channels worth your time.',
			'content'      => array(
				'Most small businesses do not have a marketing problem; they have a clarity problem. Customers cannot tell who the business is for or why it is different.',
				'This course helps you write that down, choose where to say it, and measure whether it worked, without a large budget.',
			),
			'category'     => 'marketing',
			'instructor'   => 'nour',
			'co'           => '',
			'level'        => 'beginner',
			'price'        => 0,
			'sale'         => '',
			'minutes'      => 210,
			'benefits'     => array( 'Describe your ideal customer in plain words', 'Write a one-sentence offer', 'Choose two marketing channels and ignore the rest', 'Measure results with three simple numbers' ),
			'requirements' => array( 'A business, or a clear idea for one' ),
			'audience'     => array( 'Owners of shops, clinics, studios and services', 'Anyone starting a side business' ),
			'materials'    => array( 'Customer profile worksheet', 'Monthly marketing tracker' ),
			'topics'       => array(
				array(
					'title'   => 'Who and what',
					'summary' => 'Your customer and your offer.',
					'items'   => array(
						array(
							'type'  => 'lesson',
							'slug'  => 'who-is-your-customer',
							'title' => 'Who is your customer?',
							'body'  => array(
								'“Everyone” is not a customer. Think of the best three customers you have had and write down what they have in common: where they live, what problem brought them, how they found you.',
								'That description is your ideal customer. Every message you write from now on is written to that person.',
							),
						),
						array(
							'type'  => 'lesson',
							'slug'  => 'a-one-sentence-offer',
							'title' => 'A one-sentence offer',
							'body'  => array(
								'Complete this sentence: “We help [customer] get [result] without [pain].” For example: “We help busy parents get healthy lunches to school without cooking every morning.”',
								'## Test it',
								'- Read it to someone who does not know your business.',
								'- Ask them to repeat it back in their own words.',
								'- If they cannot, make it simpler.',
							),
						),
					),
				),
				array(
					'title'   => 'Where and how much',
					'summary' => 'Channels and measurement.',
					'items'   => array(
						array(
							'type'  => 'lesson',
							'slug'  => 'choosing-two-channels',
							'title' => 'Choosing two channels',
							'body'  => array(
								'You cannot be everywhere. Pick the two places where your customer already spends attention: a WhatsApp group, Instagram, Google Maps, a local market, a school gate.',
								'Track three numbers each month: how many people saw you, how many asked, how many bought. Drop a channel that brings nothing after three months.',
							),
						),
						array(
							'type' => 'exam',
							'key'  => 'marketing-check',
						),
					),
				),
			),
		),
		'small-business-finance'   => array(
			'title'        => 'Small Business Finance',
			'excerpt'      => 'Read your numbers, protect your cash and know whether each product makes money.',
			'content'      => array(
				'Profitable businesses still close when the cash runs out. This course shows you how to see trouble weeks before it arrives.',
				'You will build a simple monthly cash plan and work out the real cost and margin of what you sell.',
			),
			'category'     => 'finance',
			'instructor'   => 'karim',
			'co'           => '',
			'level'        => 'beginner',
			'price'        => 850,
			'sale'         => 650,
			'minutes'      => 300,
			'benefits'     => array( 'Separate profit from cash', 'Build a 12-week cash plan', 'Calculate the margin of every product', 'Spot the costs that grow quietly' ),
			'requirements' => array( 'A spreadsheet program', 'Last month’s sales and expenses, even if rough' ),
			'audience'     => array( 'Owners who do their own books', 'Managers who want to read the numbers' ),
			'materials'    => array( 'Cash plan template', 'Product margin calculator' ),
			'topics'       => array(
				array(
					'title'   => 'Cash and profit',
					'summary' => 'Two different questions.',
					'items'   => array(
						array(
							'type'  => 'lesson',
							'slug'  => 'profit-is-not-cash',
							'title' => 'Profit is not cash',
							'body'  => array(
								'Profit tells you whether the business makes money over time. Cash tells you whether you can pay rent on Thursday. A business can be profitable on paper and still miss Thursday.',
								'Customers who pay late, stock bought in advance and loan repayments all move cash without changing profit. Watch both.',
							),
						),
						array(
							'type'  => 'lesson',
							'slug'  => 'a-twelve-week-cash-plan',
							'title' => 'A twelve-week cash plan',
							'body'  => array(
								'List the cash you expect to come in and go out each week for the next twelve weeks. Start with what is certain: rent, salaries, supplier bills.',
								'## Read the plan',
								'- Find the lowest week. That is when you are most exposed.',
								'- Decide now what you would do if sales were 20% lower.',
								'- Update the plan every Monday. It takes ten minutes.',
							),
						),
					),
				),
				array(
					'title'   => 'Margins',
					'summary' => 'Which products pay for the rest.',
					'items'   => array(
						array(
							'type'  => 'lesson',
							'slug'  => 'what-a-product-really-costs',
							'title' => 'What a product really costs',
							'body'  => array(
								'The real cost of a product is more than its materials: packaging, delivery, payment fees and the time it takes all count. Add them up for your three best sellers.',
								'Margin is the price minus the real cost, divided by the price. A popular product with a thin margin can keep you busy and poor at the same time.',
							),
						),
						array(
							'type' => 'assignment',
							'key'  => 'cash-plan',
						),
					),
				),
			),
		),
		'sales-conversations'      => array(
			'title'        => 'Sales Conversations',
			'excerpt'      => 'Ask better questions, listen more than you talk, and close without pressure.',
			'content'      => array(
				'Good selling feels like good service: you find out what the customer needs and show them honestly whether you can help.',
				'This course gives you a simple conversation structure for calls, WhatsApp chats and meetings, and practice for the hard moments.',
			),
			'category'     => 'sales',
			'instructor'   => 'nour',
			'co'           => 'karim',
			'level'        => 'intermediate',
			'price'        => 700,
			'sale'         => '',
			'minutes'      => 240,
			'benefits'     => array( 'Open a conversation without a script', 'Ask questions that reveal the real need', 'Answer price objections calmly', 'Follow up without being pushy' ),
			'requirements' => array( 'Something to sell, or a role that sells' ),
			'audience'     => array( 'Owners who sell their own work', 'New sales and support staff' ),
			'materials'    => array( 'Conversation guide', 'Follow-up message templates' ),
			'topics'       => array(
				array(
					'title'   => 'The conversation',
					'summary' => 'Questions first, offer second.',
					'items'   => array(
						array(
							'type'  => 'lesson',
							'slug'  => 'questions-that-open-up',
							'title' => 'Questions that open up',
							'body'  => array(
								'Questions that start with what, how and why invite a real answer. “What made you look for this now?” tells you more than “Are you interested?”',
								'Ask, then stay quiet. Most people fill a silence with the information you need.',
							),
						),
						array(
							'type'  => 'lesson',
							'slug'  => 'handling-the-price-question',
							'title' => 'Handling the price question',
							'body'  => array(
								'When a customer says it is too expensive, they usually mean they are not yet sure it is worth it. Do not discount straight away; ask what they are comparing it with.',
								'## A calm answer',
								'- Repeat back what they need.',
								'- Show how your offer meets that need.',
								'- Offer a smaller option rather than a lower price.',
							),
						),
					),
				),
				array(
					'title'   => 'After the conversation',
					'summary' => 'Follow-up and the final check.',
					'items'   => array(
						array(
							'type'  => 'lesson',
							'slug'  => 'following-up-well',
							'title' => 'Following up well',
							'body'  => array(
								'Most sales happen after the second or third contact. Send a short message within a day that repeats the customer’s need and the next step.',
								'Then follow up once a week, each time with something useful, until they decide. A clear “no” is better than silence.',
							),
						),
						array(
							'type' => 'exam',
							'key'  => 'sales-check',
						),
					),
				),
			),
		),
		'content-and-social-media' => array(
			'title'        => 'Content and Social Media',
			'excerpt'      => 'Plan a month of useful posts in one afternoon, and write them in your own voice.',
			'content'      => array(
				'Posting every day is not a strategy. This course helps you plan fewer, better posts that answer your customers’ real questions.',
				'You will leave with a one-month content plan and five posts ready to publish.',
			),
			'category'     => 'marketing',
			'instructor'   => 'nour',
			'co'           => '',
			'level'        => 'all',
			'price'        => 500,
			'sale'         => '',
			'minutes'      => 150,
			'benefits'     => array( 'Turn customer questions into posts', 'Plan a month in one afternoon', 'Write short, clear captions', 'Reuse one idea in three formats' ),
			'requirements' => array( 'A business account on one social network' ),
			'audience'     => array( 'Owners who manage their own social media', 'Junior marketers' ),
			'materials'    => array( 'Monthly content calendar', 'Caption checklist' ),
			'topics'       => array(
				array(
					'title'   => 'Plan and write',
					'summary' => 'From questions to a calendar.',
					'items'   => array(
						array(
							'type'  => 'lesson',
							'slug'  => 'posts-from-customer-questions',
							'title' => 'Posts from customer questions',
							'body'  => array(
								'Write down every question customers asked you this month. Each one is a post: answer it clearly, once, in public.',
								'Group the questions into four themes, one for each week. Your calendar is done.',
							),
						),
						array(
							'type'  => 'lesson',
							'slug'  => 'captions-in-your-own-voice',
							'title' => 'Captions in your own voice',
							'body'  => array(
								'Write as you would talk to a good customer in your shop. Start with the useful part, keep sentences short, and end with one clear next step.',
								'## Before you post',
								'- Is the first line worth reading on its own?',
								'- Could you remove one sentence?',
								'- Is there exactly one call to action?',
							),
						),
					),
				),
			),
		),
	),
	'exams'       => array(
		'marketing-check' => array(
			'title'     => 'Marketing fundamentals: final check',
			'content'   => 'Five questions on customers, offers and channels. You have 10 minutes, and you need 60% to pass.',
			'settings'  => array(
				'time_limit'   => 10,
				'pass_mark'    => 60,
				'pass_message' => 'Well done. You can explain your business clearly.',
				'fail_message' => 'Almost. Look again at the lessons on your customer and your offer.',
			),
			'questions' => array(
				array(
					'type'     => 'single',
					'content'  => 'Where should you start when describing your ideal customer?',
					'points'   => 1,
					'answers'  => array(
						array( 'text' => 'With everyone who might buy' ),
						array(
							'text'    => 'With what your three best customers have in common',
							'correct' => 1,
						),
						array( 'text' => 'With your competitors’ customers' ),
					),
					'settings' => array(
						'explanation' => 'Real customers you already serve well are the best guide.',
					),
				),
				array(
					'type'     => 'fill_blanks',
					'content'  => 'We help [customer] get [{blank_1}] without [{blank_2}].',
					'points'   => 2,
					'settings' => array(
						'partial'     => 1,
						'blanks'      => array(
							'blank_1' => array( 'answers' => array( 'result' ) ),
							'blank_2' => array( 'answers' => array( 'pain' ) ),
						),
						'explanation' => 'The one-sentence offer names the customer, the result and the pain you remove.',
					),
				),
				array(
					'type'     => 'true_false',
					'content'  => 'A small business should be active on every social network.',
					'points'   => 1,
					'settings' => array(
						'correct'     => 'false',
						'explanation' => 'Two channels where your customers already are beat five you cannot keep up.',
					),
				),
				array(
					'type'     => 'multiple',
					'content'  => 'Which three numbers does the course suggest tracking each month? Choose all that apply.',
					'points'   => 2,
					'answers'  => array(
						array(
							'text'    => 'How many people saw you',
							'correct' => 1,
						),
						array(
							'text'    => 'How many asked',
							'correct' => 1,
						),
						array(
							'text'    => 'How many bought',
							'correct' => 1,
						),
						array( 'text' => 'How many followers your competitor has' ),
					),
					'settings' => array(
						'partial'     => 1,
						'explanation' => 'Seen, asked and bought show where people drop off.',
					),
				),
				array(
					'type'     => 'short_text',
					'content'  => 'After how many months should you drop a channel that brings nothing? Answer with a number.',
					'points'   => 1,
					'settings' => array(
						'accepted'    => array( '3', 'three' ),
						'explanation' => 'Three months is long enough to see a pattern.',
					),
				),
			),
		),
		'sales-check'     => array(
			'title'     => 'Sales conversations: final check',
			'content'   => 'Four questions on questions, objections and follow-up. There is no time limit, and you need 60% to pass.',
			'settings'  => array(
				'pass_mark'    => 60,
				'pass_message' => 'Well done. Your customers will feel listened to.',
				'fail_message' => 'Review the lesson on the price question, then try again.',
			),
			'questions' => array(
				array(
					'type'     => 'single',
					'content'  => 'Which question tells you most about a customer’s need?',
					'points'   => 1,
					'answers'  => array(
						array( 'text' => 'Are you interested?' ),
						array(
							'text'    => 'What made you look for this now?',
							'correct' => 1,
						),
						array( 'text' => 'Shall I send the price?' ),
					),
					'settings' => array(
						'explanation' => 'Open questions invite a real answer.',
					),
				),
				array(
					'type'     => 'ordering',
					'content'  => 'Put the calm answer to a price objection in order.',
					'points'   => 2,
					'answers'  => array(
						array( 'text' => 'Repeat back what they need' ),
						array( 'text' => 'Show how the offer meets that need' ),
						array( 'text' => 'Offer a smaller option' ),
					),
					'settings' => array(
						'explanation' => 'Understand, connect, then adjust the offer rather than the price.',
					),
				),
				array(
					'type'     => 'true_false',
					'content'  => 'Most sales happen in the first conversation.',
					'points'   => 1,
					'settings' => array(
						'correct'     => 'false',
						'explanation' => 'Most happen after the second or third contact, which is why follow-up matters.',
					),
				),
				array(
					'type'     => 'matching',
					'content'  => 'Match each moment to the right move.',
					'points'   => 3,
					'answers'  => array(
						array(
							'left'  => 'The customer goes quiet',
							'right' => 'Wait and let them speak',
						),
						array(
							'left'  => '“It is too expensive”',
							'right' => 'Ask what they compare it with',
						),
						array(
							'left'  => 'The day after a call',
							'right' => 'Send a short summary and next step',
						),
					),
					'settings' => array(
						'partial'     => 1,
						'distractors' => array( 'Offer a discount at once' ),
						'explanation' => 'Silence, objections and follow-up each have a calm, useful response.',
					),
				),
			),
		),
	),
	'assignments' => array(
		'cash-plan' => array(
			'title'    => 'Build your twelve-week cash plan',
			'body'     => array(
				'Use the template to build a twelve-week cash plan for your business, or for an invented café if you do not have one yet.',
				'## What to submit',
				'- The completed spreadsheet.',
				'- Three sentences: your lowest week, why, and what you would do about it.',
				'## How it is graded',
				'- Complete and realistic figures: 5 points.',
				'- The lowest week is found and explained: 3 points.',
				'- A sensible action: 2 points.',
				'You need 6 of 10 points to pass. Your instructor replies with written feedback within a week.',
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
		'slug'     => 'grow-a-small-business',
		'title'    => 'Grow a small business',
		'excerpt'  => 'Three courses, in order: marketing, money, then sales.',
		'content'  => array(
			'This path follows the questions every owner meets: who are my customers, am I actually making money, and how do I turn interest into orders?',
			'Each course gives you worksheets you use in your own business the same week.',
		),
		'courses'  => array( 'marketing-fundamentals', 'small-business-finance', 'sales-conversations' ),
		'note'     => 'Self-paced, about 6 weeks',
		'level'    => 'Owners and first managers',
		'facts'    => array( 'Format: Online, at your own pace', 'Assessment: Two exams and a reviewed cash plan', 'Certificate: One for each course you finish', 'Support: Ask questions under every lesson' ),
		'outcomes' => array( 'Be clear: Know your customer and your offer.', 'Be safe: Plan cash and know your margins.', 'Be heard: Sell through honest conversations.' ),
	),
	'posts'       => array(
		array(
			'slug'    => 'a-one-page-business-plan',
			'title'   => 'A one-page business plan',
			'excerpt' => 'If it does not fit on one page, you are not sure yet. That is useful to know.',
			'author'  => 'karim',
			'body'    => array(
				'A long business plan is written for a bank. A one-page plan is written for you, and you will actually read it again.',
				'## Answer six questions',
				'- Who is the customer?',
				'- What do we offer them?',
				'- How do they find us?',
				'- What does one sale bring in, and cost?',
				'- How much cash do we need to reach the next three months?',
				'- What would make us stop or change course?',
			),
		),
		array(
			'slug'    => 'pricing-your-first-service',
			'title'   => 'Pricing your first service',
			'excerpt' => 'Start from your costs and your customer, not from the cheapest competitor.',
			'author'  => 'karim',
			'body'    => array(
				'New owners often copy the lowest price they can find. That price may belong to someone with lower costs, or someone about to close.',
				'Add up the real cost of delivering the service, including your time, and decide the smallest margin you can live with. Then look at what your customer is comparing you with.',
				'Test the price on a few customers and listen. Raising a price later is harder than starting at the right one.',
			),
		),
		array(
			'slug'    => 'the-weekly-review',
			'title'   => 'The weekly review',
			'excerpt' => 'Thirty minutes every Monday, with a coffee and three numbers.',
			'author'  => 'nour',
			'body'    => array(
				'Owners are busy every day and still lose track of the week. A short weekly review fixes that.',
				'Look at last week’s sales, cash and customer messages. Write one thing that went well, one that did not, and one decision for this week.',
				'Keep the notes in one place. After three months you will see patterns no one else could show you.',
			),
		),
	),
	'photos'      => array(
		'hero'    => 'An office with tall windows over a city skyline',
		'why'     => 'Two people shaking hands',
		'about-1' => 'A tidy desk with a lamp by a window',
		'about-2' => 'An office building facade with an autumn tree',
		'about-3' => 'Modern office buildings around a square',
	),
	'story'       => array(
		'title'      => 'How Ledger started',
		'paragraphs' => array(
			'Ledger started with a monthly breakfast for local shop owners, where an accountant and a marketer answered whatever questions people brought.',
			'The same questions came back every month, so we turned the answers into short courses with worksheets owners could use the same day.',
		),
		'quote'      => 'Know your customer, know your numbers, and say clearly what you do.',
		'cite'       => 'Karim Aziz, accountant',
	),
	'values'      => array(
		'title' => 'What we believe',
		'items' => array(
			array( 'Use it on Monday', 'Every lesson ends with something you apply that week.' ),
			array( 'Practitioners teach', 'Our instructors run businesses and serve clients.' ),
			array( 'Plain numbers', 'Money explained with real receipts, not jargon.' ),
			array( 'Honest selling', 'Good sales feel like good service.' ),
		),
	),
	'cta'         => array(
		'title' => 'Your next good decision starts here.',
		'text'  => 'Start with the free marketing course, or ask us which path fits your business.',
		'btn1'  => 'Browse courses',
		'btn2'  => 'Ask a question',
	),
	'faq'         => array(
		array(
			'title' => 'Courses',
			'items' => array(
				array( 'Do I need a business already?', 'No. Every exercise works with an idea or an invented business, though using your own is more useful.' ),
				array( 'Do I need accounting software?', 'No. A spreadsheet is enough for every course.' ),
				array( 'Can my team take the courses?', 'Yes. Each person needs their own account so their progress and certificate are theirs.' ),
			),
		),
		array(
			'title' => 'Certificates',
			'items' => array(
				array( 'Do I get a certificate?', 'Yes, for every course you finish, with an ID anyone can check online.' ),
			),
		),
		array(
			'title' => 'Payments',
			'items' => array(
				array( 'Which payment methods can I use?', 'The methods shown at checkout: cards, wallets and others offered in your country.' ),
				array( 'Can I get an invoice for my company?', 'Yes. Add your company details at checkout and the invoice comes with your order email.' ),
			),
		),
	),
);
