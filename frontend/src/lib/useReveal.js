import { useMedia } from './useMedia'

/**
 * Timing for things that animate in on scroll.
 * Phones scroll in fast flicks, so there it starts before the element is on screen and finishes quickly:
 * nothing should be blank when someone gets to it. Wider screens keep the slower reveal.
 */
export function useReveal(amount) {
  const phone = useMedia('(max-width: 767px)')
  return phone
    ? { phone, speed: 0.45, viewport: { once: true, amount: 0, margin: '0px 0px 40% 0px' } }
    : { phone, speed: 1, viewport: { once: true, amount } }
}
