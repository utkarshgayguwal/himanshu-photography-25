import {
  Aperture,
  Baby,
  BookOpen,
  Briefcase,
  CalendarCheck,
  Camera,
  Clapperboard,
  Heart,
  MessageCircle,
  PackageCheck,
  PartyPopper,
  Plane,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react'

// Data files name icons as strings so they can come from a backend. Add new ones here.
const ICONS = {
  Aperture,
  Baby,
  BookOpen,
  Briefcase,
  CalendarCheck,
  Camera,
  Clapperboard,
  Heart,
  MessageCircle,
  PackageCheck,
  PartyPopper,
  Plane,
  SlidersHorizontal,
  Sparkles,
}

export default function Icon({ name, ...props }) {
  const Component = ICONS[name] ?? Camera
  return <Component aria-hidden="true" strokeWidth={1.5} {...props} />
}
