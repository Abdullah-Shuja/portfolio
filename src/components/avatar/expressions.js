// Facial moods built from the few expression targets that are kept in the model.
// smile = mouthSmile, cheek = cheekSquint, browIn = browInnerUp,
// browOut = browOuterUp, squint = eyeSquint.
export const MOODS = {
  calm: { smile: 0.08, cheek: 0, browIn: 0.03, browOut: 0, squint: 0 },
  warm: { smile: 0.18, cheek: 0.1, browIn: 0.05, browOut: 0, squint: 0.05 },
  curious: { smile: 0.05, cheek: 0, browIn: 0.35, browOut: 0.25, squint: 0 },
  surprised: { smile: 0.04, cheek: 0, browIn: 0.6, browOut: 0.5, squint: 0 },
  thinking: { smile: 0, cheek: 0, browIn: 0.15, browOut: 0.2, squint: 0.3 },
  happy: { smile: 0.22, cheek: 0.25, browIn: 0.1, browOut: 0.1, squint: 0.15 },
}

// Starts with "happy" so the first seconds match the waving hello.
export const MOOD_ORDER = [
  'happy', 'warm', 'curious', 'calm', 'thinking', 'warm', 'surprised', 'calm',
]
export const MOOD_SECONDS = 4.5