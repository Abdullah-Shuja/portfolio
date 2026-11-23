import { TURN } from "./galaxyConfig";

const clamp01 = (value) => Math.min(1, Math.max(0, value));

// How a card looks, depending on how many cards it is ahead (+) or behind (-) of the camera.
// No blur on purpose: blurring big layers every frame is slow on weak graphics cards.
export function cardLook(distance) {
  return {
    opacity: distance >= 0 ? clamp01(1 - distance * 0.6) : clamp01(1 + distance * 2),
    turn: Math.max(-1, Math.min(1, distance)) * -TURN,
  };
}