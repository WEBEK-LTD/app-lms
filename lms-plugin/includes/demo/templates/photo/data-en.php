<?php
/**
 * Starter template "Aperture" (photography and creative school): demo
 * content in English. Same format as includes/demo/data-en.php; every name
 * is invented.
 *
 * @package YallaLMS
 */

defined( 'ABSPATH' ) || exit;

return array(
	'name'        => 'Aperture',
	'guides'      => 'Field notes',
	'bank'        => 'Demo questions: Aperture',
	'categories'  => array(
		'camera' => array( 'Camera skills', 'Exposure, focus and the settings that matter, on any camera.' ),
		'seeing' => array( 'Composition and light', 'Where to stand, what to leave out and when to press the shutter.' ),
		'post'   => array( 'Editing', 'Developing your photos with a light, consistent hand.' ),
	),
	'instructors' => array(
		'yara'  => array(
			'first'    => 'Yara',
			'last'     => 'Nassar',
			'headline' => 'Documentary photographer',
			'bio'      => 'Yara photographs cities and the people who keep them running, mostly on foot and mostly with one lens. She teaches patience, light and the courage to get closer.',
		),
		'tarek' => array(
			'first'    => 'Tarek',
			'last'     => 'Hamdi',
			'headline' => 'Landscape photographer and editor',
			'bio'      => 'Tarek spends dawn on coasts and mountains and the afternoon editing. He believes most photos are improved by doing less to them, not more.',
		),
	),
	'courses'     => array(
		'know-your-camera'      => array(
			'title'        => 'Know Your Camera',
			'excerpt'      => 'Leave automatic mode: aperture, shutter speed and ISO explained with photos, not formulas.',
			'content'      => array(
				'Every camera, from a phone to a professional body, controls light in the same three ways. Once you understand them, you choose the photo instead of the camera choosing for you.',
				'Each lesson ends with a short photo walk to try one setting at a time.',
			),
			'category'     => 'camera',
			'instructor'   => 'tarek',
			'co'           => '',
			'level'        => 'beginner',
			'price'        => 0,
			'sale'         => '',
			'minutes'      => 210,
			'benefits'     => array( 'Understand aperture, shutter speed and ISO', 'Shoot in aperture priority with confidence', 'Get sharp photos in low light', 'Read the histogram' ),
			'requirements' => array( 'Any camera with manual or priority modes, or a phone with a pro mode' ),
			'audience'     => array( 'New camera owners', 'Phone photographers who want more control' ),
			'materials'    => array( 'Exposure cheat card', 'Photo walk worksheet' ),
			'topics'       => array(
				array(
					'title'   => 'The exposure triangle',
					'summary' => 'Three controls, one photo.',
					'items'   => array(
						array(
							'type'  => 'lesson',
							'slug'  => 'aperture-and-depth',
							'title' => 'Aperture and depth',
							'body'  => array(
								'The aperture is the opening in the lens. A wide aperture, such as f/2, lets in a lot of light and blurs the background. A narrow one, such as f/11, keeps more of the scene sharp.',
								'Photograph the same object at f/2, f/5.6 and f/11 and compare the background. That one exercise explains more than a chapter of theory.',
							),
						),
						array(
							'type'  => 'lesson',
							'slug'  => 'shutter-speed-and-motion',
							'title' => 'Shutter speed and motion',
							'body'  => array(
								'Shutter speed decides how movement looks. Fast speeds freeze it; slow speeds turn it into blur, such as smooth water or light trails.',
								'## A safe rule',
								'- Hand-held, keep the speed faster than 1 divided by the focal length.',
								'- For moving people, start at 1/250 s.',
								'- For water or traffic at dusk, use a tripod and try 1 s or longer.',
							),
						),
					),
				),
				array(
					'title'   => 'Putting it together',
					'summary' => 'ISO and the final check.',
					'items'   => array(
						array(
							'type'  => 'lesson',
							'slug'  => 'iso-without-fear',
							'title' => 'ISO without fear',
							'body'  => array(
								'ISO brightens the image electronically, adding grain as it rises. A sharp, slightly grainy photo is better than a clean, blurry one.',
								'Set your aperture and speed for the photo you want, then raise ISO until the exposure is right.',
							),
						),
						array(
							'type' => 'exam',
							'key'  => 'exposure-check',
						),
					),
				),
			),
		),
		'composition-and-light' => array(
			'title'        => 'Composition and Light',
			'excerpt'      => 'Learn where to stand, what to leave out and why the same place looks different at seven in the morning.',
			'content'      => array(
				'Good photos are mostly decisions made before the shutter: your position, what is in the frame and the quality of the light.',
				'This course trains your eye with simple rules, then shows you when to break them.',
			),
			'category'     => 'seeing',
			'instructor'   => 'tarek',
			'co'           => 'yara',
			'level'        => 'intermediate',
			'price'        => 800,
			'sale'         => 600,
			'minutes'      => 300,
			'benefits'     => array( 'Simplify a scene to one clear subject', 'Use lines, layers and frames', 'Read the direction and quality of light', 'Plan a shoot around the golden hour' ),
			'requirements' => array( 'Basic camera control, for example from Know Your Camera' ),
			'audience'     => array( 'Photographers whose photos are sharp but dull', 'Travellers and landscape lovers' ),
			'materials'    => array( 'Composition checklist', 'Light planning sheet' ),
			'topics'       => array(
				array(
					'title'   => 'Seeing the frame',
					'summary' => 'Subject, edges and layers.',
					'items'   => array(
						array(
							'type'  => 'lesson',
							'slug'  => 'one-clear-subject',
							'title' => 'One clear subject',
							'body'  => array(
								'Before pressing the shutter, finish this sentence: “This is a photo of…”. If you cannot, the viewer will not know either.',
								'Move closer, change your angle or choose a plainer background until the subject is obvious. Then check the edges of the frame for anything that distracts.',
							),
						),
						array(
							'type'  => 'lesson',
							'slug'  => 'lines-and-layers',
							'title' => 'Lines and layers',
							'body'  => array(
								'Roads, shorelines and walls lead the eye through a photo. A foreground, a middle and a background give it depth.',
								'Find one scene and photograph it three times: once flat, once with a leading line and once with a clear foreground.',
							),
						),
					),
				),
				array(
					'title'   => 'Light',
					'summary' => 'Direction, quality and time of day.',
					'items'   => array(
						array(
							'type'  => 'lesson',
							'slug'  => 'reading-the-light',
							'title' => 'Reading the light',
							'body'  => array(
								'Notice where the light comes from and how hard it is. Side light shows texture; back light makes outlines; soft light from clouds flatters faces and objects.',
								'The hour after sunrise and before sunset gives low, warm, soft light. Plan your important photos for those hours.',
							),
						),
						array(
							'type' => 'assignment',
							'key'  => 'golden-hour-series',
						),
					),
				),
			),
		),
		'street-photography'    => array(
			'title'        => 'Street Photography',
			'excerpt'      => 'Photograph everyday life with respect and patience, and build a small series about your own city.',
			'content'      => array(
				'Street photography is about noticing: light on a wall, a gesture, a pattern of people and places. It needs patience more than equipment.',
				'You will learn to work quietly, respect the people around you and edit a small series that tells one story.',
			),
			'category'     => 'seeing',
			'instructor'   => 'yara',
			'co'           => '',
			'level'        => 'intermediate',
			'price'        => 650,
			'sale'         => '',
			'minutes'      => 240,
			'benefits'     => array( 'Work calmly and respectfully in public', 'Wait for the moment instead of chasing it', 'Use zone focusing for quick shots', 'Edit a series of eight photos' ),
			'requirements' => array( 'A small camera or a phone' ),
			'audience'     => array( 'Curious walkers', 'Photographers who want to tell stories' ),
			'materials'    => array( 'Ethics and permission guide', 'Series planning sheet' ),
			'topics'       => array(
				array(
					'title'   => 'On the street',
					'summary' => 'Respect, patience and technique.',
					'items'   => array(
						array(
							'type'  => 'lesson',
							'slug'  => 'respect-first',
							'title' => 'Respect first',
							'body'  => array(
								'Know the law where you photograph, and go beyond it with good manners. If someone objects, smile, show the photo and delete it if they ask.',
								'Many of the best street photos have no recognisable faces at all: shadows, hands, silhouettes and people seen from behind.',
							),
						),
						array(
							'type'  => 'lesson',
							'slug'  => 'find-a-stage-and-wait',
							'title' => 'Find a stage and wait',
							'body'  => array(
								'Find a good background, such as a patch of light or a colourful wall, and wait for someone to walk into it. Patience gives you a better photo than chasing.',
								'Set your focus in advance to about three metres so you can shoot the moment it happens.',
							),
						),
					),
				),
			),
		),
		'editing-your-photos'   => array(
			'title'        => 'Editing Your Photos',
			'excerpt'      => 'A calm, repeatable editing workflow: select, correct, finish, and stop before it looks edited.',
			'content'      => array(
				'Editing should make a photo look like what you saw, not like a filter. This course gives you a simple order of steps you can repeat on every photo.',
				'It works in any editing app, including free ones on your phone.',
			),
			'category'     => 'post',
			'instructor'   => 'tarek',
			'co'           => '',
			'level'        => 'all',
			'price'        => 500,
			'sale'         => '',
			'minutes'      => 180,
			'benefits'     => array( 'Choose your best frames quickly', 'Fix exposure, white balance and crop', 'Edit a set of photos consistently', 'Export for screen and print' ),
			'requirements' => array( 'Any editing app, on a computer or a phone' ),
			'audience'     => array( 'Anyone with a folder of unedited photos' ),
			'materials'    => array( 'Editing order checklist', 'Practice raw files' ),
			'topics'       => array(
				array(
					'title'   => 'A simple workflow',
					'summary' => 'Select, correct, finish.',
					'items'   => array(
						array(
							'type'  => 'lesson',
							'slug'  => 'selecting-your-best',
							'title' => 'Selecting your best',
							'body'  => array(
								'Look through the shoot once quickly and mark the photos that make you stop. Then look only at those and keep the strongest from each moment.',
								'Most photographers keep one photo in twenty. Being strict here saves hours later.',
							),
						),
						array(
							'type'  => 'lesson',
							'slug'  => 'correct-then-finish',
							'title' => 'Correct, then finish',
							'body'  => array(
								'Correct first: straighten and crop, set the white balance, then exposure and contrast. Only then add finishing touches such as local brightening.',
								'## Stop when',
								'- Skin, sky and white walls still look natural.',
								'- You cannot point to the edit from across the room.',
								'- The photo looks like the moment you remember.',
							),
						),
					),
				),
			),
		),
	),
	'exams'       => array(
		'exposure-check' => array(
			'title'     => 'Exposure: final check',
			'content'   => 'Five questions on aperture, shutter speed and ISO. You have 10 minutes, and you need 60% to pass.',
			'settings'  => array(
				'time_limit'   => 10,
				'pass_mark'    => 60,
				'pass_message' => 'Well done. You can now leave automatic mode behind.',
				'fail_message' => 'Almost. Try the aperture and shutter exercises again, then retake the check.',
			),
			'questions' => array(
				array(
					'type'     => 'single',
					'content'  => 'Which aperture gives the most background blur?',
					'points'   => 1,
					'answers'  => array(
						array(
							'text'    => 'f/2',
							'correct' => 1,
						),
						array( 'text' => 'f/8' ),
						array( 'text' => 'f/16' ),
					),
					'settings' => array(
						'explanation' => 'A wide aperture, a small f-number, gives a shallow depth of field.',
					),
				),
				array(
					'type'     => 'matching',
					'content'  => 'Match each setting to what it mainly controls.',
					'points'   => 3,
					'answers'  => array(
						array(
							'left'  => 'Aperture',
							'right' => 'Depth of field',
						),
						array(
							'left'  => 'Shutter speed',
							'right' => 'Motion',
						),
						array(
							'left'  => 'ISO',
							'right' => 'Brightness and grain',
						),
					),
					'settings' => array(
						'partial'     => 1,
						'distractors' => array( 'White balance' ),
						'explanation' => 'Each control changes exposure and has its own side effect.',
					),
				),
				array(
					'type'     => 'true_false',
					'content'  => 'A sharp photo with some grain is usually better than a clean, blurry one.',
					'points'   => 1,
					'settings' => array(
						'correct'     => 'true',
						'explanation' => 'Grain is rarely noticed; blur ruins the photo.',
					),
				),
				array(
					'type'     => 'single',
					'content'  => 'What shutter speed should you start with for people walking?',
					'points'   => 1,
					'answers'  => array(
						array( 'text' => '1 s' ),
						array( 'text' => '1/15 s' ),
						array(
							'text'    => '1/250 s',
							'correct' => 1,
						),
					),
					'settings' => array(
						'explanation' => '1/250 s freezes normal walking movement.',
					),
				),
				array(
					'type'     => 'ordering',
					'content'  => 'Put the steps for a low-light photo in order.',
					'points'   => 2,
					'answers'  => array(
						array( 'text' => 'Choose the aperture you want' ),
						array( 'text' => 'Choose a safe shutter speed' ),
						array( 'text' => 'Raise ISO until the exposure is right' ),
					),
					'settings' => array(
						'explanation' => 'Decide the look first, then make it bright enough with ISO.',
					),
				),
			),
		),
	),
	'assignments' => array(
		'golden-hour-series' => array(
			'title'    => 'A golden hour series',
			'body'     => array(
				'Photograph one place during the hour after sunrise or before sunset. Make five photos that use the light differently: side light, back light, silhouette, reflection and a detail.',
				'## What to submit',
				'- Five photos, edited lightly.',
				'- One sentence for each: where the light came from and why you chose that frame.',
				'## How it is graded',
				'- Use of light: 4 points.',
				'- Composition: 4 points.',
				'- Consistency as a series: 2 points.',
				'You need 6 of 10 points to pass. Your instructor replies with a written critique within a week.',
			),
			'settings' => array(
				'total_points' => 10,
				'pass_points'  => 6,
				'upload_limit' => 5,
				'max_file_mb'  => 15,
				'time_value'   => 2,
				'time_unit'    => 'weeks',
				'resubmit'     => true,
				'resubmit_max' => 2,
			),
		),
	),
	'path'        => array(
		'slug'     => 'photography-foundations',
		'title'    => 'Photography foundations',
		'excerpt'  => 'Three courses, in order: your camera, composition and light, then editing.',
		'content'  => array(
			'This path takes you from automatic mode to a finished series you are proud of: first the camera, then how to see, then how to finish your photos.',
			'Every course has a photo walk or an assignment with feedback from a working photographer.',
		),
		'courses'  => array( 'know-your-camera', 'composition-and-light', 'editing-your-photos' ),
		'note'     => 'Self-paced, about 6 weeks',
		'level'    => 'Beginner to confident',
		'facts'    => array( 'Format: Online, with photo walks', 'Assessment: An exam and a reviewed series', 'Certificate: One for each course you finish', 'Support: Written critique on your photos' ),
		'outcomes' => array( 'Control the camera: Aperture, shutter speed and ISO.', 'See better: Composition and light.', 'Finish well: A calm, repeatable edit.' ),
	),
	'posts'       => array(
		array(
			'slug'    => 'choosing-your-first-lens',
			'title'   => 'Choosing your first lens',
			'excerpt' => 'One small prime lens will teach you more than a bag of zooms.',
			'author'  => 'yara',
			'body'    => array(
				'A fixed lens, such as a 35 mm or 50 mm, cannot zoom. That is its strength: you move your feet, look harder and make decisions.',
				'Prime lenses are usually smaller, lighter and brighter, which helps indoors and at night. Use one lens for a month and you will know exactly what you need next.',
			),
		),
		array(
			'slug'    => 'golden-hour-on-the-coast',
			'title'   => 'Golden hour on the coast',
			'excerpt' => 'Arrive early, stay late, and watch the light more than the screen.',
			'author'  => 'tarek',
			'body'    => array(
				'The best coastal light lasts minutes. Arrive thirty minutes before sunrise, find your composition in the blue light, and be ready when the sun touches the horizon.',
				'## Bring',
				'- A tripod for the slow exposures before sunrise.',
				'- A cloth for sea spray on the lens.',
				'- Patience, and a warm drink.',
				'Keep shooting after sunset too. The sky often turns its best colour ten minutes after most people leave.',
			),
		),
		array(
			'slug'    => 'photographing-still-water',
			'title'   => 'Photographing still water',
			'excerpt' => 'Reflections double your subject; wind takes them away. Here is how to catch them.',
			'author'  => 'tarek',
			'body'    => array(
				'Lakes are stillest early in the morning, before the wind rises. Check the forecast and go on a calm day.',
				'Get low to the water to make the reflection larger, and place the horizon in the middle for a symmetrical frame, an exception to the usual rule.',
			),
		),
	),
	'photos'      => array(
		'hero'    => 'A film camera on a dark background',
		'why'     => 'The focus scale of a camera lens',
		'about-1' => 'A film camera, slides and lenses on a wooden table',
		'about-2' => 'Mountains reflected in a still lake at dusk',
		'about-3' => 'A camera on a tripod above the clouds',
	),
	'story'       => array(
		'title'      => 'How Aperture started',
		'paragraphs' => array(
			'Aperture started as a Saturday photo walk: a dozen people, one route through the old city and a coffee afterwards to look at what everyone had made.',
			'The walks are still the heart of it. The courses give you the skills between walks, and the critiques help you see your own work clearly.',
		),
		'quote'      => 'Light first, then the frame, then the moment. The camera comes last.',
		'cite'       => 'Yara Nassar, documentary photographer',
	),
	'values'      => array(
		'title' => 'How we teach',
		'items' => array(
			array( 'Go out and shoot', 'Every lesson ends with a photo walk or an exercise.' ),
			array( 'Honest critique', 'Specific notes on your photos from working photographers.' ),
			array( 'Any camera', 'Phones welcome. Skills matter more than gear.' ),
			array( 'Respect people', 'We photograph others the way we would want to be photographed.' ),
		),
	),
	'cta'         => array(
		'title' => 'Your next photo is waiting outside.',
		'text'  => 'Start with the free camera course, or ask us which course fits your photos.',
		'btn1'  => 'Browse courses',
		'btn2'  => 'Ask a question',
	),
	'faq'         => array(
		array(
			'title' => 'Equipment',
			'items' => array(
				array( 'Can I take the courses with a phone?', 'Yes. Every course works with a phone; a few exercises are easier with a camera that has manual modes.' ),
				array( 'Should I buy a new camera first?', 'No. Learn with what you have; you will know what to buy once you know what limits you.' ),
			),
		),
		array(
			'title' => 'Critiques and certificates',
			'items' => array(
				array( 'Who gives feedback on my photos?', 'Your instructor, in writing, within a week of your submission.' ),
				array( 'Do I get a certificate?', 'Yes, for every course you finish, with an ID anyone can check online.' ),
			),
		),
		array(
			'title' => 'Payments',
			'items' => array(
				array( 'Is anything free?', 'Know Your Camera is free, and the first lesson of every course is open.' ),
				array( 'Which payment methods can I use?', 'The methods shown at checkout: cards, wallets and others offered in your country.' ),
			),
		),
	),
);
