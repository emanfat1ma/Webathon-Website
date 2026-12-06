import * as demo from './demoData'
import { supabase } from './supabase'

async function load(table, fallback, map = (r) => r) {
  if (!supabase) return fallback
  const { data, error } = await supabase.from(table).select('*')
  if (error || !data?.length) return fallback
  return data.map(map)
}

export const events = await load('events', demo.events, (r) => ({ ...r, desc: r.descr }))
export const teams = await load('teams', demo.teams)
export const matches = await load('matches', demo.matches)
export const players = await load('players', demo.players)
export const news = await load('news', demo.news)
export const venues = await load('venues', demo.venues, (r) => ({ ...r, pos: [r.lat, r.lng] }))
export const contacts = await load('contacts', demo.contacts)

export const teamName = (id) => teams.find((t) => t.id === id)?.name ?? id
export const demoLive = demo.demoLive
export const faqs = demo.faqs
export const gallery = demo.gallery