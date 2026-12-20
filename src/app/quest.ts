export const story: [string, number, number, string, number, string][] = [
  [
    "The Last Beacon",
    0,
    0,
    "Awaken the beacon",
    0,
    "Seven years ago the sky split and my sister Elia vanished into the light. Today, her voice called me back to the Vale.",
  ],
  [
    "A Voice in Glass",
    68,
    -84,
    "Reach the glass shrine",
    0,
    "The flame burns cold. Inside it, Elia whispers: “Rowan, do not trust the king. Find the glass that remembers.”",
  ],
  [
    "The Hollow Watch",
    -56,
    -175,
    "Break the watch",
    3,
    "A memory moves in the glass. Soldiers in black drag Elia across a bridge. One turns. He has no face.",
  ],
  [
    "Embers of Home",
    -220,
    -90,
    "Light the hearth",
    0,
    "An empty breastplate falls at my feet. The crest is ours. What happened to the men of the West Watch?",
  ],
  [
    "The Drowned Road",
    -330,
    85,
    "Recover the ferry bell",
    2,
    "A charred letter waits in the hearth. “The king took our names for his spell. Only the ferryman still knows them.”",
  ],
  [
    "A Debt of Names",
    -515,
    220,
    "Ring the western bell",
    0,
    "Inside the bell, hundreds of names are carved in a familiar hand. Elia has been keeping them safe.",
  ],
  [
    "The Stolen Choir",
    -320,
    390,
    "Free the choir",
    4,
    "The sound carries over the water. A thousand voices reply from beneath the southern hills.",
  ],
  [
    "Crown of Thorns",
    -90,
    510,
    "Claim the broken crown",
    3,
    "The freed voices sing of three gold splinters. United, they can undo the spell that binds the Vale.",
  ],
  [
    "A Knife of Light",
    140,
    350,
    "Temper your blade",
    0,
    "The first splinter cuts my palm. Power rushes into my sword. For an instant, I see through my sister’s eyes.",
  ],
  [
    "The Eastern Gate",
    350,
    465,
    "Defeat the gatekeepers",
    4,
    "Elia sits upon the throne. The king kneels before her, weeping. The vision goes dark.",
  ],
  [
    "The Exiled King",
    555,
    255,
    "Hear the king’s confession",
    0,
    "A trail of old blood leads east. Among the ruins stands the ghost of our king.",
  ],
  [
    "Pact of Ash",
    440,
    25,
    "Unseal the pact",
    3,
    "“She offered her name to stop the fracture,” he says. “I gave her my people instead. I could not lose another child.”",
  ],
  [
    "Blood of the Vale",
    630,
    -215,
    "Win the second splinter",
    5,
    "The pact bears our mother’s seal. Elia and I are heirs to a kingdom made of ghosts.",
  ],
  [
    "The Long Winter",
    405,
    -380,
    "Kindle the frost tower",
    0,
    "The second splinter pulses like a heartbeat. Snow turns to rain. A path opens in the north.",
  ],
  [
    "A Thousand Faces",
    215,
    -590,
    "Release the lost guard",
    5,
    "The king’s guard have waited seven years for someone to speak their names. I lift the bell.",
  ],
  [
    "The Empty Throne",
    -80,
    -480,
    "Search the old court",
    0,
    "The last guard kneels. “She broke the crown to keep the sky apart. Something hungry is waiting on the other side.”",
  ],
  [
    "Into the Maw",
    -375,
    -595,
    "Take the final splinter",
    6,
    "The throne is a door. A shadow reaches through, wearing my face. It knows where the last splinter lies.",
  ],
  [
    "Brother and Sister",
    -580,
    -335,
    "Call out to Elia",
    0,
    "Three splinters fit together in my hand. A crown, or a key? The glass begins to sing again.",
  ],
  [
    "The Hunger",
    -315,
    -250,
    "Slay the Hollow King",
    7,
    "“Break the crown, Rowan. Give the names back. I can hold the door until dawn.” Beyond her, the shadow rises.",
  ],
  [
    "A Sky Made Whole",
    0,
    -320,
    "Shatter the crown",
    0,
    "The shadow falls. The tower trembles. I take my sister’s hand, and together we raise the blade.",
  ],
  [
    "The Unbound Vale",
    0,
    0,
    "Explore the Vale",
    0,
    "At dawn, the sky closes. In every village people wake with their names on their lips. Elia laughs for the first time in seven years. Our journey is ours again.",
  ],
];
export const fresh = () => ({
  x: 0,
  z: 46,
  stage: 0,
  hp: 100,
  shards: [] as number[],
  time: 0,
  yaw: 0,
  kills: 0,
});
export type Save = ReturnType<typeof fresh>;
export const relics = Array.from({ length: 36 }, (_, i) => {
  const [, x, z] = story[i % 20];
  return [x + Math.sin(i * 4) * 38, z + Math.cos(i * 4) * 38];
});
export type Input = {
  keys: Set<string>;
  dx: number;
  dy: number;
  stick: number[];
  action: string;
  paused: boolean;
  quality: number;
  speed: number;
};
