import { AVATAR_URL } from './avatarConfig'

// Downloads the model and the 3D code in the background while the browser is
// idle, using the same cache the avatar itself uses (so it is never downloaded twice).
export function prefetchAvatar() {
  const run = () => {
    Promise.all([import('./AvatarScene'), import('@react-three/drei')])
      .then(([, drei]) => drei.useGLTF.preload(AVATAR_URL))
      .catch(() => {})
  }
  if ('requestIdleCallback' in window) requestIdleCallback(run, { timeout: 1500 })
  else setTimeout(run, 1000)
}