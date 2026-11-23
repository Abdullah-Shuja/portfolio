import { skillGroups } from "../../data/skills";

// One glow colour for every card, the same blue as the hero.
export const GLOW_COLOR = "rgba(70, 90, 190, 0.55)";

// One flat list of cards: every skill, remembering which group it belongs to.
export const stops = skillGroups.flatMap((group, groupIndex) =>
  group.items.map((item) => ({ ...item, group: group.group, groupIndex }))
);