// Lantern Tide — species, spots, baits and gear. Every number here is a
// gameplay decision the player can feel: where a fish lives, when it feeds,
// what it takes, and how hard it pulls once hooked.

export const VIEW = { w: 1280, h: 720, waterY: 402, panelX: 896 };

export const PHASES = [
  { id: "dusk", label: "Dusk", sky: ["#2b2a5e", "#7a3b69", "#e8845c"], sun: "#ffb36b", glow: 0.55, hot: 0, tide: "Ebb tide floods the shallows", aurora: 0 },
  { id: "twilight", label: "Twilight", sky: ["#141a3d", "#3c2a63", "#a34a6b"], sun: "#ff9d76", glow: 0.8, hot: 1, tide: "Lantern light pulls hunters to the dock", aurora: 0.18 },
  { id: "night", label: "Night", sky: ["#060b26", "#12204d", "#1d3a63"], sun: "#f4ead2", glow: 1, hot: 2, tide: "Aurora veil — legends stir in the deep", aurora: 0.65 },
  { id: "deepnight", label: "Deep Night", sky: ["#03061a", "#0a1738", "#12305a"], sun: "#eef2ff", glow: 1, hot: 2, tide: "Aurora at full veil — Old Lanternjaw feeds", aurora: 1 },
];

export const SPOTS = [
  {
    id: "reeds", name: "Reed Shallows", short: "REEDS", depth: "0–2 m", cast: [0.18, 0.46],
    blurb: "Warm shallows. Quick bites, small fish, honest coins.",
    water: ["#1d6f7a", "#0d4258"], accent: "#7fe3c3",
  },
  {
    id: "dock", name: "Lantern Dock", short: "DOCK", depth: "2–5 m", cast: [0.42, 0.72],
    blurb: "Lantern light draws hunters. Bigger fish, longer fights.",
    water: ["#175d7d", "#0a3350"], accent: "#ffd166",
  },
  {
    id: "moonpool", name: "Moonpool Deep", short: "MOONPOOL", depth: "5–9 m", cast: [0.68, 0.97],
    blurb: "Cold, dark, patient. The legends feed after dark.",
    water: ["#103f6e", "#061f3d"], accent: "#9db8ff",
  },
];

export const BAITS = [
  { id: "worm", name: "River Worm", key: "1", blurb: "All nibble it", lure: 1, rare: 0 },
  { id: "grub", name: "Glow Grub", key: "2", blurb: "Night feeders", lure: 0.82, rare: 0.55 },
  { id: "spoon", name: "Silver Spoon", key: "3", blurb: "Hunters strike", lure: 0.7, rare: 0.9 },
];

// pull = fight strength, surge = how often it runs, window = hook window (s),
// fake = how many decoy nibbles it makes before the true bite.
export const SPECIES = [
  { id: "perch", name: "Ember Perch", spot: 0, bait: "worm", phase: [0, 1, 2, 3], kg: [0.2, 0.9], coins: 14, pull: 0.55, surge: 0.25, window: 0.85, fake: 1, body: "#e8873a", belly: "#ffd9a0", fin: "#b84f1d", pattern: "bars", rarity: "Common" },
  { id: "dace", name: "Silver Dace", spot: 0, bait: "worm", phase: [0, 1, 2], kg: [0.15, 0.6], coins: 11, pull: 0.45, surge: 0.35, window: 0.7, fake: 2, body: "#b9d6e8", belly: "#f2f8fc", fin: "#6f9db8", pattern: "stripe", rarity: "Common" },
  { id: "frogfish", name: "Reed Croaker", spot: 0, bait: "grub", phase: [1, 2, 3], kg: [0.4, 1.4], coins: 26, pull: 0.7, surge: 0.2, window: 0.95, fake: 0, body: "#5da85f", belly: "#d8edb0", fin: "#356b3a", pattern: "spots", rarity: "Uncommon" },
  { id: "trout", name: "Lantern Trout", spot: 1, bait: "spoon", phase: [0, 1, 2], kg: [0.8, 2.6], coins: 42, pull: 0.95, surge: 0.55, window: 0.75, fake: 1, body: "#d96c7b", belly: "#ffe3d3", fin: "#8e3348", pattern: "spots", rarity: "Uncommon" },
  { id: "pike", name: "Dock Pike", spot: 1, bait: "spoon", phase: [1, 2, 3], kg: [1.5, 4.5], coins: 68, pull: 1.25, surge: 0.7, window: 0.65, fake: 0, body: "#4f7d5a", belly: "#e8e4b8", fin: "#2c4f36", pattern: "chevrons", rarity: "Rare" },
  { id: "catfish", name: "Mudwhisker", spot: 1, bait: "worm", phase: [2, 3], kg: [2, 6], coins: 74, pull: 1.35, surge: 0.35, window: 1.05, fake: 2, body: "#5a5f8e", belly: "#c9cbe8", fin: "#34385e", pattern: "whiskers", rarity: "Rare" },
  { id: "eel", name: "Glass Eel", spot: 2, bait: "grub", phase: [2, 3], kg: [0.6, 1.8], coins: 88, pull: 1.1, surge: 0.85, window: 0.6, fake: 3, body: "#a8e6e0", belly: "#eafffb", fin: "#4fa8a0", pattern: "glowline", rarity: "Rare" },
  { id: "koi", name: "Moon Koi", spot: 2, bait: "grub", phase: [1, 2, 3], kg: [2.5, 7], coins: 140, pull: 1.55, surge: 0.6, window: 0.8, fake: 1, body: "#f2f0e6", belly: "#ffffff", fin: "#d94f3d", pattern: "koi", rarity: "Legendary" },
  { id: "leviathan", name: "Old Lanternjaw", spot: 2, bait: "spoon", phase: [3], kg: [6, 14], coins: 260, pull: 1.95, surge: 0.8, window: 0.7, fake: 0, body: "#2e4a6b", belly: "#9fc3dd", fin: "#16293f", pattern: "lanternjaw", rarity: "Legendary" },
  // The Species Atlas: eighteen more, six to a water, so every spot/bait/hour
  // combination has its own quarry and the log fills with new names all night.
  { id: "gudgeon", name: "Copper Gudgeon", spot: 0, bait: "worm", phase: [0, 1, 2], kg: [0.1, 0.5], coins: 9, pull: 0.4, surge: 0.3, window: 0.8, fake: 1, body: "#c97b4a", belly: "#f4d7ae", fin: "#8a4f26", pattern: "stripe", rarity: "Common" },
  { id: "minnow", name: "Firefly Minnow", spot: 0, bait: "grub", phase: [1, 2, 3], kg: [0.08, 0.35], coins: 16, pull: 0.38, surge: 0.5, window: 0.62, fake: 2, body: "#e8d44d", belly: "#fff6c8", fin: "#b89a1e", pattern: "glowline", rarity: "Common" },
  { id: "roach", name: "Reed Roach", spot: 0, bait: "worm", phase: [0, 1], kg: [0.3, 1.1], coins: 18, pull: 0.6, surge: 0.28, window: 0.9, fake: 1, body: "#9fb86a", belly: "#eef3d0", fin: "#64783c", pattern: "bars", rarity: "Common" },
  { id: "loach", name: "Mudribbon Loach", spot: 0, bait: "worm", phase: [2, 3], kg: [0.4, 1.6], coins: 30, pull: 0.75, surge: 0.22, window: 1.0, fake: 2, body: "#8a6a4a", belly: "#e3cfa8", fin: "#5c442a", pattern: "chevrons", rarity: "Uncommon" },
  { id: "stickle", name: "Thornback Stickle", spot: 0, bait: "spoon", phase: [0, 1, 2], kg: [0.2, 0.8], coins: 34, pull: 0.85, surge: 0.65, window: 0.66, fake: 0, body: "#4a9e8e", belly: "#d0f0e4", fin: "#2a6b5e", pattern: "bars", rarity: "Uncommon" },
  { id: "heronbait", name: "Ghost Shiner", spot: 0, bait: "grub", phase: [3], kg: [0.5, 1.9], coins: 58, pull: 0.95, surge: 0.7, window: 0.6, fake: 3, body: "#dfe8f2", belly: "#ffffff", fin: "#9db4c8", pattern: "glowline", rarity: "Rare" },
  { id: "bream", name: "Lantern Bream", spot: 1, bait: "worm", phase: [0, 1, 2], kg: [0.7, 2.4], coins: 36, pull: 0.8, surge: 0.3, window: 0.95, fake: 1, body: "#d9a441", belly: "#ffe9b8", fin: "#9c6f1e", pattern: "bars", rarity: "Common" },
  { id: "chub", name: "Dockside Chub", spot: 1, bait: "worm", phase: [0, 1], kg: [0.9, 3.0], coins: 44, pull: 1.0, surge: 0.45, window: 0.8, fake: 1, body: "#7a9e6a", belly: "#e8f0d0", fin: "#4c6b3e", pattern: "stripe", rarity: "Uncommon" },
  { id: "grayling", name: "Sailfin Grayling", spot: 1, bait: "grub", phase: [1, 2], kg: [0.6, 2.0], coins: 52, pull: 0.9, surge: 0.6, window: 0.7, fake: 2, body: "#8e7ac8", belly: "#e6def8", fin: "#5c4a94", pattern: "spots", rarity: "Uncommon" },
  { id: "burbot", name: "Cellar Burbot", spot: 1, bait: "worm", phase: [3], kg: [1.8, 5.5], coins: 82, pull: 1.3, surge: 0.3, window: 1.1, fake: 2, body: "#6a5a3a", belly: "#d8c8a0", fin: "#453a22", pattern: "whiskers", rarity: "Rare" },
  { id: "zander", name: "Night Zander", spot: 1, bait: "spoon", phase: [2, 3], kg: [1.6, 5.0], coins: 86, pull: 1.4, surge: 0.75, window: 0.64, fake: 0, body: "#5a7a8e", belly: "#d8e6ee", fin: "#38505e", pattern: "chevrons", rarity: "Rare" },
  { id: "tench", name: "Velvet Tench", spot: 1, bait: "grub", phase: [1, 2, 3], kg: [1.0, 3.4], coins: 56, pull: 1.05, surge: 0.38, window: 0.88, fake: 1, body: "#3e7a52", belly: "#c8e8ce", fin: "#244a30", pattern: "spots", rarity: "Uncommon" },
  { id: "char", name: "Aurora Char", spot: 2, bait: "grub", phase: [2, 3], kg: [1.2, 4.2], coins: 96, pull: 1.3, surge: 0.62, window: 0.72, fake: 1, body: "#3ab8a8", belly: "#d8fff4", fin: "#1e7a6e", pattern: "glowline", rarity: "Rare" },
  { id: "ling", name: "Moonpool Ling", spot: 2, bait: "worm", phase: [2, 3], kg: [2.2, 7.5], coins: 104, pull: 1.45, surge: 0.4, window: 1.0, fake: 2, body: "#4a5a9e", belly: "#cdd8f8", fin: "#2c3866", pattern: "whiskers", rarity: "Rare" },
  { id: "sturgeon", name: "Old Sturgeon", spot: 2, bait: "worm", phase: [3], kg: [5, 16], coins: 170, pull: 1.75, surge: 0.35, window: 1.05, fake: 1, body: "#7a7f8e", belly: "#e2e4ea", fin: "#4c505c", pattern: "chevrons", rarity: "Rare" },
  { id: "opah", name: "Ember Opah", spot: 2, bait: "spoon", phase: [1, 2], kg: [1.8, 6.0], coins: 118, pull: 1.5, surge: 0.68, window: 0.68, fake: 0, body: "#d95a3a", belly: "#ffd9c0", fin: "#94361c", pattern: "spots", rarity: "Rare" },
  { id: "vendace", name: "Starlight Vendace", spot: 2, bait: "grub", phase: [1, 2, 3], kg: [0.5, 1.7], coins: 64, pull: 0.85, surge: 0.8, window: 0.58, fake: 3, body: "#b8c8e8", belly: "#ffffff", fin: "#7a92b8", pattern: "stripe", rarity: "Uncommon" },
  { id: "serpent", name: "Veil Serpent", spot: 2, bait: "spoon", phase: [3], kg: [4, 12], coins: 220, pull: 1.85, surge: 0.9, window: 0.66, fake: 2, body: "#2a8e7a", belly: "#c8f4e4", fin: "#175c4c", pattern: "glowline", rarity: "Legendary" },
];

export const UPGRADES = [
  { id: "rod", name: "Bamboo Rod → Cedar Rod", cost: 90, blurb: "Reel 35% faster", icon: "rod" },
  { id: "line", name: "Silk Line", cost: 110, blurb: "Tension cap +30, fewer snaps", icon: "line" },
  { id: "lantern", name: "Bright Lantern", cost: 80, blurb: "Hook window +0.35s, see shadows", icon: "lantern" },
  { id: "creel", name: "Big Creel + Thermos", cost: 70, blurb: "+6 casts tonight", icon: "creel" },
];

export const GOAL = { coins: 420, catches: 10, casts: 18 };
