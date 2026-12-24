// The task chain: carry the vale's lanterns back to life. Each stage
// names a landmark, shows a route on the map, and pays out starshards
// and a line of story when the player arrives and presses E.

export const QUESTS = [
  { target: 'town', title: 'A Parcel for Brindle',
    text: 'Take the harbor parcel north-east to Brindle Market.',
    done: 'Marta the postkeeper stamps it twice. "One lantern lit." ' },
  { target: 'windmill', title: 'Sails Over Wheat',
    text: 'Climb Windmill Hill and oil the great axle.',
    done: 'The sails sigh and turn. Flour dust sparkles like snow.' },
  { target: 'shrine', title: 'Bells Above the Pines',
    text: 'Ring the ice bells at the Frozen Shrine.',
    done: 'Each bell answers in a different key. The pines listen.' },
  { target: 'falls', title: 'The Twice-Sky Lake',
    text: 'Skim a flat stone across Mirrormere Falls.',
    done: 'Seven skips. The lake keeps the stone and returns the sky.' },
  { target: 'observatory', title: 'The Copper Eye',
    text: 'Deliver the star chart to the Copper Observatory.',
    done: 'Astronomer Pell charts a shard falling over the ruins.' },
  { target: 'ruins', title: 'Ember Beacon',
    text: 'Light the old beacon in the Ember Ruins.',
    done: 'The beacon blooms amber. Every road in the vale glows.' },
  { target: 'dunes', title: 'Bells Under Sand',
    text: 'Dig where the buried bell tolls in the Amber Dunes.',
    done: 'A glass bell, warm as noon. The dunes approve.' },
  { target: 'harbor', title: 'Home Lantern',
    text: 'Bring the glass bell back to Lantern Harbor.',
    done: 'Hung above the dock, it rings for every boat. The vale is lit.' },
];

export const NPCS = [
  { name: 'Marta', role: 'postkeeper', x: 1980, y: 2310, color: '#c94f6d',
    lines: ['Roads remember feet, dear. Follow the pale route.',
            'Starshards sing near landmarks. Listen with your eyes.'] },
  { name: 'Old Fen', role: 'ferryman', x: 700, y: 2860, color: '#3e7cb1',
    lines: ['Press E by my sail-cart and the vale shrinks.',
            'She floats, she rolls, she only complains on hills.'] },
  { name: 'Pell', role: 'astronomer', x: 3920, y: 1120, color: '#7b5ea7',
    lines: ['The copper eye sees shards before they land.',
            'M at any time: a map is a promise you can fold.'] },
  { name: 'Sister Wren', role: 'bellkeeper', x: 1240, y: 580, color: '#e8e3d9',
    lines: ['Cold is just quiet wearing a coat.',
            'Sprint with Shift, but save breath for the climb.'] },
];

// Starshards: twelve collectibles tucked near landmarks and roads.
export const SHARDS = [
  [900, 2650], [1700, 2150], [1500, 1300], [1000, 800], [2300, 1500],
  [2900, 700], [3600, 1000], [3700, 2100], [3100, 2400], [4200, 2800],
  [2400, 2750], [600, 1900],
].map(([x, y], i) => ({ id: i, x, y, taken: false }));
