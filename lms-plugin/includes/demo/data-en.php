<?php
/**
 * Demo content in English. Written for a generic design academy; every name
 * is invented. Lesson bodies: a line starting with "## " is a heading, lines
 * starting with "- " form a list, anything else is a paragraph.
 *
 * @package YallaLMS
 */

defined( 'ABSPATH' ) || exit;

return array(
	'guides'      => 'Guides',
	'bank'        => 'Demo questions',
	'categories'  => array(
		'interiors'    => array( 'Interiors', 'Rooms, furniture, light and materials for homes and small workspaces.' ),
		'architecture' => array( 'Architecture', 'Drawing, climate and the basics of how buildings are put together.' ),
		'photography'  => array( 'Photography', 'Photographing rooms and buildings clearly, with the camera you already have.' ),
		'writing'      => array( 'Design writing', 'Briefs, project descriptions and the words that help design get built.' ),
	),
	'instructors' => array(
		'leen' => array(
			'first'    => 'Leen',
			'last'     => 'Haddad',
			'headline' => 'Interior designer',
			'bio'      => 'Leen designs homes and small workspaces and has taught interior design for twelve years. She cares about rooms that work on an ordinary Tuesday, not only in photographs.',
		),
		'sami' => array(
			'first'    => 'Sami',
			'last'     => 'Rashed',
			'headline' => 'Architect',
			'bio'      => 'Sami is an architect who works on housing and small public buildings. He teaches drawing by hand and climate-aware design, and still starts every project with a pencil.',
		),
	),
	'courses'     => array(
		'reading-a-room'             => array(
			'title'        => 'Reading a Room: Foundations of Interior Design',
			'excerpt'      => 'Learn to look at a room the way a designer does: light, movement, proportion and what to keep.',
			'content'      => array(
				'Most rooms go wrong before anyone picks a colour. Furniture is bought before the walls are measured, and sofas end up across the only path to the window. This course teaches the habit that prevents those mistakes: looking carefully first.',
				'You will observe a real room, measure it, draw a sketch plan and use that plan to decide where people walk and where furniture goes. Every lesson ends with something to try in your own home.',
				'At the end, a short timed exam checks that the ideas have stuck. Take it as many times as you need.',
			),
			'category'     => 'interiors',
			'instructor'   => 'leen',
			'co'           => '',
			'level'        => 'beginner',
			'price'        => 650,
			'sale'         => 450,
			'minutes'      => 300,
			'benefits'     => array( 'Read a room’s light, movement and proportions before changing anything', 'Measure a room and draw a clean, usable sketch plan', 'Plan furniture around how people actually move', 'Explain your design choices in plain words' ),
			'requirements' => array( 'No design experience needed', 'A tape measure, a pencil and squared paper' ),
			'audience'     => array( 'People planning to redesign their own home', 'Beginners thinking about a career in interiors' ),
			'materials'    => array( 'Measured sketch worksheet', 'Furniture clearance checklist' ),
			'topics'       => array(
				array(
					'title'   => 'Looking before designing',
					'summary' => 'What to notice in a room before you move a single chair.',
					'items'   => array(
						array(
							'type'  => 'lesson',
							'slug'  => 'how-to-read-a-room',
							'title' => 'How to read a room',
							'body'  => array(
								'Every room already tells you how it wants to be used. Before choosing colours or furniture, spend twenty minutes simply observing. Stand in the doorway, then in each corner, and note what you see first, where the light falls and which spots feel comfortable or awkward.',
								'## Four things to note',
								'- Light: where daylight enters, at what time of day, and which corners stay dark.',
								'- Movement: the paths people take between doors, windows and furniture.',
								'- Fixed elements: radiators, sockets, doors, columns and anything that cannot move.',
								'- Feeling: whether the room feels open, cramped, cold or calm, and why.',
								'Write these notes on a simple sketch of the room. You are not designing yet; you are collecting evidence. Most weak interiors come from decisions made before anyone looked properly.',
								'By the end of this course you will turn these notes into a plan. For now, practise on the room you are sitting in.',
							),
						),
						array(
							'type'  => 'lesson',
							'slug'  => 'measuring-and-drawing-what-is-there',
							'title' => 'Measuring and drawing what is there',
							'body'  => array(
								'A good design starts with an accurate drawing. Measure each wall from corner to corner at about waist height, then measure doors, windows and their distance from the nearest corner. Note the ceiling height in at least two places, because older buildings are rarely level.',
								'Draw the room on squared paper, at a scale where one square equals 10 or 25 centimetres. Mark doors with their swing, windows with their sill height, and every socket and switch. Write the measurements on the drawing itself rather than in a separate list.',
								'## Check your drawing',
								'- Add up the parts of each wall and compare them with the total length.',
								'- Measure both diagonals. If they differ, the room is not square, and your drawing should show it.',
								'- Photograph each wall straight on as a reference.',
								'A clear sketch plan saves money later: furniture, curtains and lighting are all ordered from these numbers.',
							),
						),
					),
				),
				array(
					'title'   => 'Space and proportion',
					'summary' => 'How movement and scale decide where furniture goes.',
					'items'   => array(
						array(
							'type'  => 'lesson',
							'slug'  => 'circulation-how-people-move',
							'title' => 'Circulation: how people move',
							'body'  => array(
								'Circulation is the space people need to move through a room comfortably. Draw the main routes on your plan: from the door to the window, to the sofa, to the next room. These lines should stay clear and as straight as possible.',
								'As a working rule, keep main routes at least 90 centimetres wide and leave about 45 centimetres between a sofa and a coffee table. Around a dining table, allow 75 to 90 centimetres behind each chair so people can sit down and stand up without squeezing past.',
								'When a room feels cluttered, the problem is often not the amount of furniture but furniture placed across a route. Moving one piece out of a path can make a room feel twice as large.',
							),
						),
						array(
							'type'  => 'lesson',
							'slug'  => 'scale-proportion-and-furniture',
							'title' => 'Scale, proportion and furniture',
							'body'  => array(
								'Scale is the size of an object compared with the room; proportion is how the parts relate to each other. A large sofa can suit a small room if it is low and simple, while a small, busy piece can look lost in a large one.',
								'Start with the largest piece, usually a bed, sofa or table, and place it where circulation allows. Then add pieces in decreasing size. Watch the heights too: a room where everything sits at the same level feels flat, so mix a tall bookcase or plant with lower pieces.',
								'## A quick test',
								'Cut paper shapes of your furniture at the same scale as your plan and move them around. It takes ten minutes and prevents the most expensive mistake in interiors: buying a piece that does not fit.',
							),
						),
					),
				),
				array(
					'title'   => 'Check your understanding',
					'summary' => 'A short timed exam on the ideas in this course.',
					'items'   => array(
						array(
							'type' => 'exam',
							'key'  => 'room-check',
						),
					),
				),
			),
		),
		'light-and-colour-at-home'   => array(
			'title'        => 'Light and Colour at Home',
			'excerpt'      => 'Plan daylight, lamps and colour together so rooms feel right from morning to night.',
			'content'      => array(
				'Light and colour cannot be chosen separately. The same paint looks warm at noon and grey at dusk, and a good lamp can rescue a room with poor daylight. This course treats them as one decision.',
				'You will record how daylight moves through a room, plan three layers of artificial light and build a colour palette that works under all of them.',
			),
			'category'     => 'interiors',
			'instructor'   => 'leen',
			'co'           => 'sami',
			'level'        => 'intermediate',
			'price'        => 450,
			'sale'         => '',
			'minutes'      => 240,
			'benefits'     => array( 'Read how daylight changes a room through the day', 'Plan three layers of artificial light', 'Choose colour temperature and brightness for each room', 'Build a calm, consistent colour palette' ),
			'requirements' => array( 'Basic knowledge of room layouts, for example from Reading a Room', 'A phone camera to record light at different times' ),
			'audience'     => array( 'Homeowners who want rooms that feel good after dark', 'Junior designers who want to plan lighting with confidence' ),
			'materials'    => array( 'Room lighting planner', 'Paint sample log' ),
			'topics'       => array(
				array(
					'title'   => 'Daylight first',
					'summary' => 'Understand the light you get for free before adding any lamp.',
					'items'   => array(
						array(
							'type'  => 'lesson',
							'slug'  => 'where-the-light-comes-from',
							'title' => 'Where the light comes from',
							'body'  => array(
								'Daylight is the most important light in a home, and it changes all day. In the northern hemisphere, a north-facing room gets soft, even light; a south-facing room gets strong, warm light that moves across the floor; east and west rooms are bright for part of the day and dim for the rest.',
								'Spend one day photographing the same room from the same spot at 9:00, 13:00 and 17:00. Compare the pictures: where does the light reach, where are the shadows, and when does the room need help?',
								'## What to record',
								'- The direction each window faces.',
								'- Glare on screens, floors or shiny surfaces.',
								'- The darkest corner at each time.',
								'These photos will guide every lighting and colour decision in the rest of the course.',
							),
						),
						array(
							'type'  => 'lesson',
							'slug'  => 'choosing-window-treatments',
							'title' => 'Choosing window treatments',
							'body'  => array(
								'Curtains and blinds control daylight, privacy and heat. Sheer fabrics soften strong sun without making a room dark; heavier curtains block light and keep warmth in. Blinds are precise but can look hard if they are the only layer.',
								'Hang curtain rails wider and higher than the window frame, about 15 to 25 centimetres on each side and close to the ceiling. When the curtains are open, the fabric then sits beside the glass instead of covering it, and the window looks larger.',
								'In hot climates, think about heat before style. Pale linings reflect sun, and shading outside the glass, such as shutters or awnings, works better than anything inside.',
							),
						),
					),
				),
				array(
					'title'   => 'Lamps and colour',
					'summary' => 'Layer artificial light and choose colours that work in it.',
					'items'   => array(
						array(
							'type'  => 'lesson',
							'slug'  => 'layering-lamps',
							'title' => 'Layering lamps',
							'body'  => array(
								'Good lighting uses three layers. Ambient light fills the room evenly; task light helps you read, cook or work; accent light picks out a picture, a plant or the texture of a wall. A room lit from a single ceiling point feels flat because it has only the first layer.',
								'Choose colour temperature on purpose. Around 2700 K feels warm and suits living rooms and bedrooms; 3000 K is a good all-round choice; 4000 K is cooler and works in kitchens and workspaces. Very different temperatures in one room usually look accidental.',
								'## A simple plan',
								'- One ambient source on a dimmer.',
								'- One task light where each activity happens.',
								'- One or two accent lights at eye level or lower.',
							),
						),
						array(
							'type'  => 'lesson',
							'slug'  => 'building-a-colour-palette',
							'title' => 'Building a colour palette',
							'body'  => array(
								'A calm palette has a clear structure. One main colour covers most surfaces, usually the walls; a secondary colour appears in larger furniture or fabrics; an accent colour shows up in small amounts. A common starting ratio is 60, 30 and 10 percent.',
								'Always test paint on site. Paint two large samples on different walls and look at them in morning light, afternoon light and under your lamps. A colour that looks warm grey in the shop can turn green or blue at home.',
								'Keep a sample log: the paint name, the wall, the time of day and what you saw. When you decide, you will be choosing from evidence, not from a small card under shop lighting.',
							),
						),
					),
				),
			),
		),
		'drawing-plans-and-sections' => array(
			'title'        => 'Drawing Plans and Sections by Hand',
			'excerpt'      => 'Draw clear plans and sections to scale with a pencil, a ruler and a few conventions.',
			'content'      => array(
				'A hand drawing is still the fastest way to think about a space and to explain it to someone else. This course covers the tools, the scales and the conventions that make a drawing readable by any builder or designer.',
				'You will draw a real room in plan, cut a section through it and submit your plan for feedback from your instructor.',
			),
			'category'     => 'architecture',
			'instructor'   => 'sami',
			'co'           => '',
			'level'        => 'beginner',
			'price'        => 650,
			'sale'         => 550,
			'minutes'      => 360,
			'benefits'     => array( 'Use a scale ruler and line weights correctly', 'Read and draw standard plan symbols', 'Draw a floor plan of a real room to scale', 'Cut and draw a simple building section' ),
			'requirements' => array( 'No drawing experience needed', 'A3 paper, HB and 2H pencils, a scale ruler and a set square' ),
			'audience'     => array( 'Students preparing for architecture or interior design studies', 'Anyone who wants to explain a space clearly to a builder' ),
			'materials'    => array( 'Plan symbols sheet', 'Line weight practice page' ),
			'topics'       => array(
				array(
					'title'   => 'Tools and conventions',
					'summary' => 'The kit, the scales and the line weights every drawing uses.',
					'items'   => array(
						array(
							'type'  => 'lesson',
							'slug'  => 'the-drawing-kit',
							'title' => 'The drawing kit',
							'body'  => array(
								'You need very little to draw well: two pencils (a harder 2H for light construction lines and an HB for final lines), a scale ruler, a set square, an eraser and smooth A3 paper. A clean, flat table and good light matter more than expensive tools.',
								'A scale ruler lets you draw a real building on paper. At 1:50, one centimetre on paper equals 50 centimetres in reality, which suits rooms and small houses. At 1:100, one centimetre equals one metre, which is useful for whole floors.',
								'## Before every drawing',
								'- Tape the paper down at the corners.',
								'- Sharpen both pencils.',
								'- Write the scale and the north direction in a corner.',
								'These habits seem small, but they are what make a drawing readable by someone else.',
							),
						),
						array(
							'type'  => 'lesson',
							'slug'  => 'line-weights-and-symbols',
							'title' => 'Line weights and symbols',
							'body'  => array(
								'Line weight tells the reader what is near and what is far. In a plan, walls that are cut through are drawn with the heaviest line; furniture and floor patterns are lighter; things above the cut, such as beams, are shown as dashed lines.',
								'Doors are drawn open, with a quarter circle showing their swing. Windows are shown as thin parallel lines within the wall thickness. Stairs have an arrow pointing up from the level you are on.',
								'Practise by drawing the same plan three times with different line weights. You will see how much more clearly the strongest version reads from a distance.',
							),
						),
					),
				),
				array(
					'title'   => 'Plans and sections',
					'summary' => 'Draw a real room in plan, then cut through it.',
					'items'   => array(
						array(
							'type'  => 'lesson',
							'slug'  => 'drawing-a-floor-plan-to-scale',
							'title' => 'Drawing a floor plan to scale',
							'body'  => array(
								'A plan is a horizontal cut through a building about one metre above the floor, seen from above. Start from your measured sketch, choose a scale (1:50 suits a single room) and lightly draw the inside face of each wall with the 2H pencil.',
								'Add the wall thickness, then place the openings: doors with their swing and windows with their frames. Only when everything is in place should you darken the cut walls with the HB pencil. Finish with furniture, dimensions and a title.',
								'## Common mistakes',
								'- Forgetting the wall thickness, which makes rooms look larger than they are.',
								'- Drawing doors closed, so their swing clashes with furniture.',
								'- Leaving out the scale, which makes the drawing useless to anyone else.',
							),
						),
						array(
							'type'  => 'lesson',
							'slug'  => 'cutting-a-section',
							'title' => 'Cutting a section',
							'body'  => array(
								'A section is a vertical cut through a building, as if you sliced it with a knife and looked at the cut face. It shows ceiling heights, floor levels, window heights and how spaces stack above each other.',
								'Choose where to cut on your plan and mark it with a line and two arrows showing the direction you are looking. Project the walls and openings up from the plan, then draw the floor and ceiling levels from your measurements.',
								'Sections reveal what plans hide: a low beam, a step between rooms, a window sill too high to see out of when seated. Draw one through every room you design.',
							),
						),
					),
				),
				array(
					'title'   => 'Practice',
					'summary' => 'An assignment and a short quiz to check your drawings.',
					'items'   => array(
						array(
							'type' => 'assignment',
							'key'  => 'measured-plan',
						),
						array(
							'type' => 'exam',
							'key'  => 'drawing-quiz',
						),
					),
				),
			),
		),
		'buildings-and-climate'      => array(
			'title'        => 'Buildings and Climate: Designing for Heat and Shade',
			'excerpt'      => 'A free introduction to how orientation, shade and moving air keep buildings comfortable.',
			'content'      => array(
				'Long before air conditioning, builders kept homes comfortable with orientation, thick walls, courtyards and shade. Those ideas still work, cost little and make any design better.',
				'This free course explains how the sun moves, how heat travels through walls and how air can be guided through a building. It suits anyone who designs, renovates or simply wants a cooler home.',
			),
			'category'     => 'architecture',
			'instructor'   => 'sami',
			'co'           => '',
			'level'        => 'all',
			'price'        => 0,
			'sale'         => '',
			'minutes'      => 150,
			'benefits'     => array( 'Explain how the sun’s path changes through the year', 'Use shade, walls and courtyards to reduce heat', 'Plan cross ventilation on a simple floor plan' ),
			'requirements' => array( 'Curiosity; no experience needed' ),
			'audience'     => array( 'Architecture and interior design students', 'Homeowners planning a renovation in a hot climate' ),
			'materials'    => array( 'Sun path notes' ),
			'topics'       => array(
				array(
					'title'   => 'Sun and shade',
					'summary' => 'Work with the sun’s path instead of against it.',
					'items'   => array(
						array(
							'type'  => 'lesson',
							'slug'  => 'following-the-sun',
							'title' => 'Following the sun',
							'body'  => array(
								'The sun rises in the east and sets in the west, but its height in the sky changes with the seasons. In summer it climbs high at midday; in winter it stays low and reaches deeper into rooms. Good buildings use this difference instead of fighting it.',
								'In the northern hemisphere, a horizontal overhang above a south-facing window blocks the high summer sun but lets the low winter sun in. East and west windows are harder: the sun is low in the morning and afternoon, so vertical fins, shutters or planting work better there.',
								'Spend a week noticing where the sun enters your home at different times. That simple observation is the starting point of climate-aware design.',
							),
						),
						array(
							'type'  => 'lesson',
							'slug'  => 'shade-walls-and-courtyards',
							'title' => 'Shade, walls and courtyards',
							'body'  => array(
								'Thick walls of stone, brick or earth absorb heat during the day and release it slowly at night. In hot, dry climates this delay keeps interiors cooler during the hottest hours. Light-coloured outer surfaces reflect more sunlight and absorb less heat.',
								'Courtyards have been used for centuries to create shade and gather cool air. A small, tall courtyard stays shaded most of the day; with a little water and planting, its air can be noticeably cooler than the street outside.',
								'## Ideas you can use today',
								'- Shade windows from the outside, not only with curtains.',
								'- Plant trees or climbers on the west side.',
								'- Use pale colours on roofs and exposed walls.',
							),
						),
					),
				),
				array(
					'title'   => 'Air and materials',
					'summary' => 'Let air carry heat out of the building.',
					'items'   => array(
						array(
							'type'  => 'lesson',
							'slug'  => 'moving-air-through-a-building',
							'title' => 'Moving air through a building',
							'body'  => array(
								'Air moves from higher pressure to lower pressure. When wind meets a building, it pushes on one side and pulls on the other. Openings on opposite walls let air cross a room; this is called cross ventilation.',
								'Warm air also rises. A high opening near the ceiling lets hot air escape, while a low opening on the shaded side draws cooler air in. This stack effect works even without wind, especially in stairwells and double-height spaces.',
								'On your plan, draw arrows for the usual wind direction and check whether air can actually cross each room. Internal doors, tall furniture and closed fanlights often block the route.',
							),
						),
					),
				),
			),
		),
		'photographing-interiors'    => array(
			'title'        => 'Photographing Interiors with Your Phone',
			'excerpt'      => 'Take clear, honest photos of rooms with the phone you already have.',
			'content'      => array(
				'You do not need a professional camera to photograph a room well. You need a prepared room, a level phone, good window light and a light touch when editing.',
				'This free course walks through each step, from clearing surfaces to the final edit, and ends with a short exam.',
			),
			'category'     => 'photography',
			'instructor'   => 'leen',
			'co'           => '',
			'level'        => 'beginner',
			'price'        => 0,
			'sale'         => '',
			'minutes'      => 180,
			'benefits'     => array( 'Prepare a room so it photographs well', 'Keep vertical lines straight', 'Use window light instead of flash', 'Edit for accuracy, not drama' ),
			'requirements' => array( 'A phone with a camera', 'A free photo editing app' ),
			'audience'     => array( 'Designers who want to document their work', 'Owners and hosts photographing their own spaces' ),
			'materials'    => array( 'Shot list template' ),
			'topics'       => array(
				array(
					'title'   => 'Preparing the shot',
					'summary' => 'Most of a good photo happens before you press the button.',
					'items'   => array(
						array(
							'type'  => 'lesson',
							'slug'  => 'preparing-the-room',
							'title' => 'Preparing the room',
							'body'  => array(
								'Good interior photos are mostly prepared before you pick up the phone. Clear small objects from surfaces, straighten cushions and rugs, and hide cables. Leave a few personal touches, such as a book or a plant, so the room still feels lived in.',
								'Turn off ceiling lights that mix colours, and open the curtains fully. Walk around the room and choose two or three angles that show how it is used: usually one from the doorway, one from a corner and one detail.',
								'## A short checklist',
								'- Wipe the phone lens.',
								'- Clean windows and mirrors.',
								'- Check what is reflected in glass and screens.',
							),
						),
						array(
							'type'  => 'lesson',
							'slug'  => 'height-lines-and-lenses',
							'title' => 'Height, lines and lenses',
							'body'  => array(
								'Hold the phone at about chest height, roughly 1.2 to 1.4 metres, and keep it level. Tilting it up or down makes walls lean, the most common mistake in interior photos. Turn on the grid in your camera settings and line up a vertical edge with it.',
								'Wide lenses help in small rooms but stretch furniture near the edges. Step back as far as you can and use the standard lens first. Use the ultra-wide only when the room really needs it, and keep important furniture away from the edges of the frame.',
								'Take each angle in both horizontal and vertical format. Websites and social media often need different shapes.',
							),
						),
					),
				),
				array(
					'title'   => 'Light and editing',
					'summary' => 'Use the light you have and edit with restraint.',
					'items'   => array(
						array(
							'type'  => 'lesson',
							'slug'  => 'working-with-window-light',
							'title' => 'Working with window light',
							'body'  => array(
								'Soft daylight from windows is the best light for interiors. Shoot on a bright, overcast day or when direct sun is not hitting the room. Stand with the window beside you or behind you, rarely in front of you.',
								'If the window is very bright, tap a mid-tone area such as a wall and lower the exposure slightly, so the view outside is not completely white. Avoid the flash: it creates hard shadows and makes the room look flat.',
								'Take three versions of each shot at different exposures. Later you can choose the one where both the room and the view look natural.',
							),
						),
						array(
							'type'  => 'lesson',
							'slug'  => 'a-light-honest-edit',
							'title' => 'A light, honest edit',
							'body'  => array(
								'Editing should make the photo look the way the room looked to your eyes, not better than it is. Start by straightening the image and correcting vertical lines. Then adjust the white balance so white walls look white, not yellow or blue.',
								'Lift the shadows a little and bring the highlights down so windows keep some detail. Add only a touch of contrast and saturation. Someone who visits the room after seeing your photos should find it familiar.',
								'## The edit, in order',
								'- Straighten and crop.',
								'- White balance.',
								'- Exposure, highlights and shadows.',
								'- Small contrast and colour adjustments.',
							),
						),
					),
				),
				array(
					'title'   => 'Check your understanding',
					'summary' => 'Five questions on preparing, shooting and editing.',
					'items'   => array(
						array(
							'type' => 'exam',
							'key'  => 'photo-check',
						),
					),
				),
			),
		),
		'writing-a-design-brief'     => array(
			'title'        => 'Writing a Clear Design Brief',
			'excerpt'      => 'Turn conversations with a client into a one-page brief that guides the whole project.',
			'content'      => array(
				'Most disagreements in a design project trace back to a missing or vague brief. A clear one-page brief gives the client, the designer and the builder the same picture of what success looks like.',
				'This short course shows how to ask the right questions, separate needs from wishes and write a brief that people actually read.',
			),
			'category'     => 'writing',
			'instructor'   => 'sami',
			'co'           => '',
			'level'        => 'all',
			'price'        => 450,
			'sale'         => '',
			'minutes'      => 120,
			'benefits'     => array( 'Ask the questions that reveal what a client really needs', 'Separate needs, wishes and limits', 'Write a one-page brief a whole team can follow' ),
			'requirements' => array( 'None' ),
			'audience'     => array( 'Designers starting to work with clients', 'Clients who want to explain their project clearly' ),
			'materials'    => array( 'One-page brief template', 'Client interview questions' ),
			'topics'       => array(
				array(
					'title'   => 'Before you write',
					'summary' => 'Understand the purpose of a brief and gather what goes in it.',
					'items'   => array(
						array(
							'type'  => 'lesson',
							'slug'  => 'what-a-brief-is-for',
							'title' => 'What a brief is for',
							'body'  => array(
								'A design brief is a short document that says what a project must achieve, for whom and within which limits. It is written before design starts and used to check every decision afterwards. Without one, a project drifts towards whatever the loudest person wants that week.',
								'A good brief can be read in five minutes. It is not a wish list and not a description of the final design: it describes the problem, not the solution.',
								'Everyone involved, client, designer and builder, should be able to read it and agree that it is right. If they cannot, it is better to find out now than halfway through the project.',
							),
						),
						array(
							'type'  => 'lesson',
							'slug'  => 'asking-the-right-questions',
							'title' => 'Asking the right questions',
							'body'  => array(
								'Clients often describe solutions: a bigger kitchen, a new colour, an open plan. Your job is to find the need behind each request. Ask how they use the space today, what frustrates them and what a good day in the finished space would look like.',
								'## Useful questions',
								'- Who uses this space, and when?',
								'- What works well now and must be kept?',
								'- What is the budget, and is it fixed?',
								'- When must the work be finished, and why then?',
								'Write the answers down in the client’s own words. Quotes are powerful in a brief because they remind everyone what the client actually said.',
							),
						),
					),
				),
				array(
					'title'   => 'Writing it down',
					'summary' => 'A structure you can reuse on every project.',
					'items'   => array(
						array(
							'type'  => 'lesson',
							'slug'  => 'structure-of-a-one-page-brief',
							'title' => 'Structure of a one-page brief',
							'body'  => array(
								'Use the same structure every time, so clients and colleagues know where to look. Start with one sentence describing the project, then describe the people who will use the space and how.',
								'## Six headings',
								'- Project: one sentence.',
								'- Users: who, how many and when.',
								'- Needs: what the space must do.',
								'- Wishes: what would be good to have.',
								'- Limits: budget, time, rules and anything that cannot change.',
								'- Success: how you will know the project worked.',
								'Keep needs and wishes apart. When budget or time gets tight, wishes go first, and everyone will already have agreed which ones they are.',
							),
						),
					),
				),
			),
		),
	),
	'exams'       => array(
		'room-check'   => array(
			'title'     => 'Reading a room: final check',
			'content'   => 'Seven questions on observing, measuring and planning a room. You have 15 minutes, and you need 70% to pass.',
			'settings'  => array(
				'time_limit'   => 15,
				'pass_mark'    => 70,
				'pass_message' => 'Well done. You now look at rooms the way a designer does.',
				'fail_message' => 'Not quite yet. Look again at the lessons on circulation and scale, then try once more.',
			),
			'questions' => array(
				array(
					'type'     => 'single',
					'content'  => 'Before choosing furniture or colours, what should you do first in a room?',
					'points'   => 1,
					'answers'  => array(
						array( 'text' => 'Buy the largest piece of furniture' ),
						array(
							'text'    => 'Observe the light, movement and fixed elements',
							'correct' => 1,
						),
						array( 'text' => 'Paint the walls a neutral colour' ),
						array( 'text' => 'Take out all the existing furniture' ),
					),
					'settings' => array(
						'hint'        => 'Think back to the first lesson.',
						'explanation' => 'Observation comes first. Most weak interiors come from decisions made before anyone looked properly.',
					),
				),
				array(
					'type'     => 'multiple',
					'content'  => 'Which of these are fixed elements you should mark on your plan? Choose all that apply.',
					'points'   => 2,
					'answers'  => array(
						array(
							'text'    => 'Radiators',
							'correct' => 1,
						),
						array(
							'text'    => 'Sockets and switches',
							'correct' => 1,
						),
						array(
							'text'    => 'Door swings',
							'correct' => 1,
						),
						array( 'text' => 'Cushions' ),
					),
					'settings' => array(
						'partial'     => 1,
						'hint'        => 'Fixed means it cannot be moved easily.',
						'explanation' => 'Anything that cannot be moved easily shapes the layout. Cushions can be moved in seconds.',
					),
				),
				array(
					'type'     => 'true_false',
					'content'  => 'If the two diagonals of a room have different lengths, the room is not square.',
					'points'   => 1,
					'settings' => array(
						'correct'     => 'true',
						'explanation' => 'In a true rectangle both diagonals are equal. A difference shows that the walls do not meet at right angles.',
					),
				),
				array(
					'type'     => 'fill_blanks',
					'content'  => 'Keep main routes at least {blank_1} centimetres wide, and leave about {blank_2} centimetres between a sofa and a coffee table.',
					'points'   => 2,
					'settings' => array(
						'partial'     => 1,
						'hint'        => 'Both numbers are in the lesson on circulation.',
						'explanation' => 'Main routes need at least 90 cm; 45 cm between sofa and table leaves room for legs and a tray.',
						'blanks'      => array(
							'blank_1' => array( 'answers' => array( '90' ) ),
							'blank_2' => array( 'answers' => array( '45' ) ),
						),
					),
				),
				array(
					'type'     => 'matching',
					'content'  => 'Match each term to its meaning.',
					'points'   => 3,
					'answers'  => array(
						array(
							'left'  => 'Circulation',
							'right' => 'The space people need to move through a room',
						),
						array(
							'left'  => 'Scale',
							'right' => 'An object’s size compared with the room',
						),
						array(
							'left'  => 'Proportion',
							'right' => 'How the parts of something relate to each other',
						),
					),
					'settings' => array(
						'partial'     => 1,
						'distractors' => array( 'The colour of the walls' ),
						'explanation' => 'Circulation is about movement; scale compares an object with the room; proportion compares parts with each other.',
					),
				),
				array(
					'type'     => 'ordering',
					'content'  => 'Put these steps in the order used in this course.',
					'points'   => 2,
					'answers'  => array(
						array( 'text' => 'Observe the room' ),
						array( 'text' => 'Measure and draw a sketch plan' ),
						array( 'text' => 'Mark the circulation routes' ),
						array( 'text' => 'Place the largest piece of furniture' ),
					),
					'settings' => array(
						'hint'        => 'You cannot plan routes on a plan you have not drawn yet.',
						'explanation' => 'Look, measure, plan the routes, then furnish, starting with the largest piece.',
					),
				),
				array(
					'type'     => 'short_text',
					'content'  => 'Which tool do you use to measure the walls of a room? Answer in one or two words.',
					'points'   => 1,
					'settings' => array(
						'accepted'    => array( 'tape measure', 'measuring tape', 'tape', 'laser measure' ),
						'hint'        => 'It is on the list of things you need for this course.',
						'explanation' => 'A tape measure, or a laser measure, is all you need for a sketch plan.',
					),
				),
			),
		),
		'drawing-quiz' => array(
			'title'     => 'Drawing conventions quiz',
			'content'   => 'Five questions on scales, line weights and symbols. There is no time limit, and you need 60% to pass.',
			'settings'  => array(
				'pass_mark'    => 60,
				'pass_message' => 'Well done. Your drawings will be easy for anyone to read.',
				'fail_message' => 'Look again at the lesson on line weights and symbols, then try once more.',
			),
			'questions' => array(
				array(
					'type'     => 'single',
					'content'  => 'At a scale of 1:50, how long is a 4 metre wall on paper?',
					'points'   => 1,
					'answers'  => array(
						array( 'text' => '4 cm' ),
						array(
							'text'    => '8 cm',
							'correct' => 1,
						),
						array( 'text' => '20 cm' ),
						array( 'text' => '50 cm' ),
					),
					'settings' => array(
						'hint'        => 'Convert the wall to centimetres first.',
						'explanation' => '4 metres is 400 cm, and 400 divided by 50 is 8 cm.',
					),
				),
				array(
					'type'     => 'true_false',
					'content'  => 'In a plan, walls that are cut through are drawn with the lightest line.',
					'points'   => 1,
					'settings' => array(
						'correct'     => 'false',
						'explanation' => 'Cut walls take the heaviest line, so the layout reads at a glance.',
					),
				),
				array(
					'type'     => 'matching',
					'content'  => 'Match each drawing symbol to what it shows.',
					'points'   => 4,
					'answers'  => array(
						array(
							'left'  => 'A quarter circle at an opening',
							'right' => 'A door and its swing',
						),
						array(
							'left'  => 'Thin parallel lines inside a wall',
							'right' => 'A window',
						),
						array(
							'left'  => 'A dashed line',
							'right' => 'Something above the cut, such as a beam',
						),
						array(
							'left'  => 'An arrow on a stair',
							'right' => 'The way up',
						),
					),
					'settings' => array(
						'partial'     => 1,
						'explanation' => 'These four symbols appear on almost every plan.',
					),
				),
				array(
					'type'     => 'ordering',
					'content'  => 'Put the steps for drawing a floor plan in order.',
					'points'   => 2,
					'answers'  => array(
						array( 'text' => 'Lightly draw the inside face of the walls' ),
						array( 'text' => 'Add the wall thickness' ),
						array( 'text' => 'Place the doors and windows' ),
						array( 'text' => 'Darken the cut walls' ),
						array( 'text' => 'Add furniture, dimensions and a title' ),
					),
					'settings' => array(
						'hint'        => 'Darken lines only when everything is in place.',
						'explanation' => 'Work from light construction lines to the final heavy lines, and finish with the details.',
					),
				),
				array(
					'type'     => 'short_text',
					'content'  => 'What do we call a vertical cut through a building that shows heights and levels? Answer in one word.',
					'points'   => 1,
					'settings' => array(
						'accepted'    => array( 'section', 'a section', 'cross section', 'cross-section' ),
						'explanation' => 'A section is the vertical cut; a plan is the horizontal one.',
					),
				),
			),
		),
		'photo-check'  => array(
			'title'     => 'Interior photography check',
			'content'   => 'Five questions on preparing, shooting and editing interior photos. You need 70% to pass.',
			'settings'  => array(
				'pass_mark'    => 70,
				'pass_message' => 'Well done. Your next room photos will look clean and honest.',
				'fail_message' => 'Look again at the lessons on height and editing, then try once more.',
			),
			'questions' => array(
				array(
					'type'     => 'single',
					'content'  => 'At about what height should you usually hold the phone for interior photos?',
					'points'   => 1,
					'answers'  => array(
						array( 'text' => 'At floor level' ),
						array(
							'text'    => 'About 1.2 to 1.4 metres, at chest height',
							'correct' => 1,
						),
						array( 'text' => 'Above your head' ),
					),
					'settings' => array(
						'explanation' => 'Chest height shows furniture naturally and keeps vertical lines straight when the phone is level.',
					),
				),
				array(
					'type'     => 'multiple',
					'content'  => 'Which of these help a room photograph well? Choose all that apply.',
					'points'   => 2,
					'answers'  => array(
						array(
							'text'    => 'Clearing small objects from surfaces',
							'correct' => 1,
						),
						array(
							'text'    => 'Opening the curtains fully',
							'correct' => 1,
						),
						array( 'text' => 'Using the flash' ),
						array(
							'text'    => 'Hiding cables',
							'correct' => 1,
						),
					),
					'settings' => array(
						'partial'     => 1,
						'hint'        => 'One of these makes the room look flat.',
						'explanation' => 'Flash creates hard shadows. The other three are part of preparing the room.',
					),
				),
				array(
					'type'     => 'true_false',
					'content'  => 'Tilting the phone upwards makes vertical walls look as if they lean.',
					'points'   => 1,
					'settings' => array(
						'correct'     => 'true',
						'explanation' => 'Keep the phone level and use the grid to keep walls upright.',
					),
				),
				array(
					'type'     => 'fill_blanks',
					'content'  => 'Stand with the window beside you or {blank_1} you, and adjust the white {blank_2} so white walls look white.',
					'points'   => 2,
					'settings' => array(
						'partial'     => 1,
						'blanks'      => array(
							'blank_1' => array( 'answers' => array( 'behind' ) ),
							'blank_2' => array( 'answers' => array( 'balance' ) ),
						),
						'hint'        => 'The second word is a setting in every editing app.',
						'explanation' => 'Light from beside or behind you lights the room evenly; white balance fixes yellow or blue walls.',
					),
				),
				array(
					'type'     => 'ordering',
					'content'  => 'Put the editing steps in order.',
					'points'   => 2,
					'answers'  => array(
						array( 'text' => 'Straighten and crop' ),
						array( 'text' => 'Adjust the white balance' ),
						array( 'text' => 'Set exposure, highlights and shadows' ),
						array( 'text' => 'Make small contrast and colour adjustments' ),
					),
					'settings' => array(
						'explanation' => 'Fix the geometry first, then the colour, then the light, and finish with small adjustments.',
					),
				),
			),
		),
	),
	'assignments' => array(
		'measured-plan' => array(
			'title'    => 'Draw a measured plan of one room',
			'body'     => array(
				'Choose one room you can measure, such as a bedroom, a kitchen or a small office. Measure it as shown in the lessons, then draw a plan at 1:50 on A3 paper.',
				'## What to submit',
				'- A photo or scan of your plan, with the scale, a north arrow and a title.',
				'- One photo of the room taken from the doorway.',
				'## How it is graded',
				'- Accurate measurements and scale: 4 points.',
				'- Line weights and symbols: 3 points.',
				'- Clarity and presentation: 3 points.',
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
		'slug'     => 'interior-design-essentials',
		'title'    => 'Interior design essentials',
		'excerpt'  => 'Three courses, in order: from reading a room, to light and colour, to photographing the finished result.',
		'content'  => array(
			'This path takes you from your first careful look at a room to photos you can proudly share. Each course builds on the one before, so take them in order.',
			'Work at your own pace. Each course has its own lessons and certificate, and two of them end with a short exam.',
		),
		'courses'  => array( 'reading-a-room', 'light-and-colour-at-home', 'photographing-interiors' ),
		'note'     => 'Self-paced, start any time',
		'level'    => 'Beginner to confident',
		'facts'    => array( 'Format: Online, at your own pace', 'Assessment: Exams in two of the courses', 'Certificate: One for each course you finish', 'Support: Ask questions under every lesson' ),
		'outcomes' => array( 'Read a room: Notice light, movement and fixed elements before designing.', 'Plan light and colour: Layer lamps and choose a palette that works all day.', 'Show your work: Photograph finished rooms clearly and honestly.' ),
	),
	'posts'       => array(
		array(
			'slug'    => 'how-to-choose-your-first-design-course',
			'title'   => 'How to choose your first design course',
			'excerpt' => 'Start from the project you want to finish, not from the course title.',
			'author'  => 'leen',
			'body'    => array(
				'The best first course is the one that helps you finish something real. Before you browse, write down one project you would like to complete in the next three months: a bedroom you want to rearrange, a set of drawings for a small extension, or better photos of your own work.',
				'Then read course outlines, not just titles. Look at the lessons and the final exercise. A good beginner course ends with you making something, and it tells you exactly what that is.',
				'## Three questions to ask',
				'- Does the course end with a project or an exam that matches my goal?',
				'- Can I try the first lesson for free?',
				'- Is the instructor someone who does this work today?',
				'Finally, be realistic about time. Two short sessions a week that you actually keep are worth more than an ambitious plan you drop after a fortnight.',
			),
		),
		array(
			'slug'    => 'a-weekly-routine-for-learning-online',
			'title'   => 'A weekly routine for learning online',
			'excerpt' => 'Short, regular sessions work better than long weekends. Here is a routine that holds up.',
			'author'  => 'sami',
			'body'    => array(
				'Learning online gives you freedom, and freedom makes it easy to postpone. The students who finish courses rarely have more time than others; they have a routine.',
				'Pick two fixed slots of 30 to 45 minutes each week, for example Monday and Thursday evening. In the first, watch or read one lesson and take notes by hand. In the second, do the exercise from that lesson in your own space.',
				'## Keep it light',
				'- Keep a single notebook for the whole course.',
				'- End each session by writing the next small step.',
				'- If you miss a slot, do ten minutes rather than nothing.',
				'Once a month, look back at your notes and exercises. Seeing how far you have come is the best reason to keep going.',
			),
		),
		array(
			'slug'    => 'what-to-put-on-a-portfolio-page',
			'title'   => 'What to put on a portfolio page',
			'excerpt' => 'One project, told clearly, is worth more than twenty thumbnails.',
			'author'  => 'leen',
			'body'    => array(
				'A portfolio page is read in under a minute. In that time, the reader wants to understand what the problem was, what you did and how it turned out. A wall of thumbnails answers none of those questions.',
				'Choose your three strongest projects and give each one a page. Start with a single sentence about the brief, then show a plan or sketch, then two or three photos of the result. Add a short note on what you would do differently next time; it shows you think about your work.',
				'## A simple order',
				'- The brief, in one sentence.',
				'- Your process: a plan, a sketch or a material board.',
				'- The result: two or three honest photos.',
				'- What you learned.',
				'Keep the design of the page itself quiet. The work should be the loudest thing on it.',
			),
		),
	),
	'photos'      => array(
		'hero'    => 'A bright room with tall doors open onto a garden balcony',
		'why'     => 'Concrete stairs with open risers',
		'about-1' => 'A dining room with a chandelier in soft daylight',
		'about-2' => 'Gilded arches seen from below',
		'about-3' => 'The edge of a modern building against the sky',
	),
	'name'        => 'Atelier',
	'story'       => array(
		'title'      => 'How the studio started',
		'paragraphs' => array(
			'The academy began as an evening class in a small design studio: eight people, one long table and a rule that every session ended with a drawing on the wall.',
			'Today the lessons are online, but the rule holds. Every course ends with something you make, reviewed by a designer or architect who still does this work every week.',
		),
		'quote'      => 'Look carefully, draw honestly, and the design follows.',
		'cite'       => 'Leen Haddad, interior designer',
	),
	'values'      => array(
		'title' => 'What we believe',
		'items' => array(
			array( 'Look before you design', 'Every course starts by observing a real room or building.' ),
			array( 'Practitioners teach', 'Our instructors design and build for a living.' ),
			array( 'Drawings over words', 'A clear sketch settles more questions than a long meeting.' ),
			array( 'Honest feedback', 'Specific notes on your work, written down and kind.' ),
		),
	),
	'cta'         => array(
		'title' => 'Your first room starts here.',
		'text'  => 'Try a free lesson from any course, or ask us which one fits the project you have in mind.',
		'btn1'  => 'Browse courses',
		'btn2'  => 'Ask a question',
	),
	'faq'         => array(
		array(
			'title' => 'Courses',
			'items' => array(
				array( 'Do I need design experience?', 'No. The beginner courses start from observing and measuring a room, and tell you what you need before the first lesson.' ),
				array( 'What do I need at home?', 'A tape measure, a pencil and squared paper for most courses. The photography course works with a phone camera.' ),
				array( 'How long do I keep access?', 'As long as the course page says; most courses have lifetime access, including future updates.' ),
			),
		),
		array(
			'title' => 'Exams and certificates',
			'items' => array(
				array( 'Are the exams timed?', 'Some are. The course page shows the time limit and pass mark, and you can retake an exam.' ),
				array( 'Can an employer check my certificate?', 'Yes. Every certificate has an ID and a public link that shows it is genuine.' ),
			),
		),
		array(
			'title' => 'Payments',
			'items' => array(
				array( 'Which payment methods can I use?', 'The methods shown at checkout: cards, wallets and others offered in your country.' ),
				array( 'Can I try before I pay?', 'Yes. The first lesson of every course is free to watch.' ),
			),
		),
	),
);
