import * as demo from './demoData'
import { supabase } from './supabase'

async function load(table, fallback, map = (r) => r) {
  if (!supabase) return fallback
  const { data, error } = await supabase.from(table).select('*')
  if (error || !data?.length) return fallback
  return data.map(map)
}

export const events = await load('events', demo.events, (r) => ({ ...r, desc: r.descr }))
export const matches = await load('matches', demo.matches)
export const players = await load('players', demo.players)
export const news = await load('news', demo.news)
export const venues = await load('venues', demo.venues, (r) => ({ ...r, pos: [r.lat, r.lng] }))
export const contacts = await load('contacts', demo.contacts)

export const teamName = (id) => teams.find((t) => t.id === id)?.name ?? id
export const demoLive = demo.demoLive
export const faqs = demo.faqs
export const gallery = demo.gallery

const defaultTeams = [
  { id: 'kbha', name: 'Karachi Basketball Association', city: 'Karachi' },
  { id: 'rdba', name: 'Rawalpindi Division',            city: 'Rawalpindi' },
  { id: 'fdba', name: 'Faisalabad Division',            city: 'Faisalabad' },
  { id: 'qdba', name: 'Quetta Division',                city: 'Quetta' },
  { id: 'pdba', name: 'Peshawar Division',              city: 'Peshawar' },
  { id: 'ldba', name: 'Lahore Division',                city: 'Lahore' },
  { id: 'hdba', name: 'Hyderabad Division',             city: 'Hyderabad' },
  { id: 'sdba', name: 'Sargodha Division',              city: 'Sargodha' },
  { id: 'mdba', name: 'Multan Division',                city: 'Multan' },
]

export const teams = await load('teams', defaultTeams)

export const teamDetails = {
  kbha: {
    logo: '/assets/logos/karachi.png',
    instagram: '@karachibasketball',
    yearFounded: 1950,
    about: 'Karachi Basketball Association keeps the sport vibrant in Pakistan\'s largest city, running league and 3x3 events across the metropolitan area.',
    images: [
      '/assets/teams/karachi-1.jpg',
      '/assets/teams/karachi-2.jpg',
      '/assets/teams/karachi-3.jpg',
    ],
  },
  rdba: {
    logo: '/assets/logos/rawalpindi.png',
    instagram: '@rdbabasketball',
    yearFounded: 1960,
    about: 'Rawalpindi Division Basketball Association regularly fields competitive teams in national events and develops young talent across the district.',
    images: [
      '/assets/teams/rawalpindi-1.jpg',
      '/assets/teams/rawalpindi-2.jpg',
    ],
  },
  fdba: {
    logo: '/assets/logos/faisalabad.png',
    instagram: '@fdba.official',
    yearFounded: 1960,
    about: 'Faisalabad Division Basketball Association promotes the game in the textile heartland, with strong school and club circuits.',
    images: [
      '/assets/teams/faisalabad-1.jpg',
      '/assets/teams/faisalabad-2.jpg',
    ],
  },
  qdba: {
    logo: '/assets/logos/quetta.png',
    instagram: '@quettabasketball',
    yearFounded: 1960,
    about: 'Quetta Division Basketball Association oversees basketball in the provincial capital region, hosting divisional championships.',
    images: ['/assets/teams/quetta-1.jpg'],
  },
  pdba: {
    logo: '/assets/logos/peshawar.png',
    instagram: '@peshawarbasketball',
    yearFounded: 1960,
    about: 'Peshawar Division Basketball Association is a key feeder for KP provincial teams and runs regular inter-club tournaments.',
    images: [
      '/assets/teams/peshawar-1.jpg',
      '/assets/teams/peshawar-2.jpg',
    ],
  },
  ldba: {
    logo: '/assets/logos/lahore.png',
    instagram: '@lahorebasketball',
    yearFounded: 1960,
    about: 'Lahore Division Basketball Association is one of the strongest divisional units, with Lahore teams regularly topping national pools.',
    images: [
      '/assets/teams/lahore-1.jpg',
      '/assets/teams/lahore-2.jpg',
      '/assets/teams/lahore-3.jpg',
    ],
  },
  hdba: {
    logo: '/assets/logos/hyderabad.png',
    instagram: '@hyderabadbasketball',
    yearFounded: 1960,
    about: 'Hyderabad Division Basketball Association keeps the sport active in interior Sindh with a growing youth programme.',
    images: ['/assets/teams/hyderabad-1.jpg'],
  },
  sdba: {
    logo: '/assets/logos/sargodha.png',
    instagram: '@sargodhabasketball',
    yearFounded: 1960,
    about: 'Sargodha Division Basketball Association competes in national divisional championships and runs local leagues.',
    images: ['/assets/teams/sargodha-1.jpg'],
  },
  mdba: {
    logo: '/assets/logos/multan.png',
    instagram: '@multanbasketball',
    yearFounded: 1960,
    about: 'Multan Division Basketball Association promotes basketball in South Punjab with school and college outreach.',
    images: [
      '/assets/teams/multan-1.jpg',
      '/assets/teams/multan-2.jpg',
    ],
  },
}