import { slug, toLocal } from './shared.jsx'

const EVENT_TYPES = ['Championship', 'Tournament', 'League', 'Community']
const NEWS_CATS = ['Championships', 'Results', 'Community', 'Announcements']
const CITIES = ['Karachi', 'Lahore', 'Islamabad', 'Rawalpindi', 'Peshawar', 'Quetta', 'Faisalabad', 'Multan', 'Hyderabad', 'Sargodha', 'Other']
const DIVS = ['Men', 'Women', 'U18', 'Open']

export const CONFIGS = {
  events: {
    label: 'Events', single: 'Event', order: ['date', true], key: 'id',
    fields: [
      { k: 'name', label: 'Event name', type: 'text', req: true, hint: 'Include the year, e.g. National Championship 2027' },
      { k: 'type', label: 'Type', type: 'select', req: true, options: EVENT_TYPES },
      { k: 'date', label: 'Start date and time', type: 'datetime-local', req: true, hint: 'Choose the date, then the time including AM or PM.' },
      { k: 'city', label: 'City', type: 'select', req: true, options: CITIES },
      { k: 'venue', label: 'Venue', type: 'text', req: true },
      { k: 'fee', label: 'Entry fee', type: 'text', hint: 'e.g. PKR 5,000 / team, or Free entry' },
      { k: 'divisions', label: 'Divisions', type: 'checks', options: DIVS },
      { k: 'descr', label: 'Description', type: 'textarea', hint: 'One or two sentences for the event page.' },
    ],
    validate: (f, { rows, editing }) => {
      const e = {}
      if ((f.name || '').trim().length < 3) e.name = 'Enter an event name (at least 3 characters).'
      else if (!editing && rows.some((r) => r.id === slug(f.name))) e.name = 'An event with this name exists. Add the year or a short qualifier.'
      if (!f.type) e.type = 'Choose a type.'
      if (!f.date || isNaN(new Date(f.date))) e.date = 'Pick a complete date and time, including AM or PM.'
      else if (!editing && new Date(f.date) < new Date()) e.date = 'This date is in the past. Choose a future date.'
      if (!f.city) e.city = 'Choose a city.'
      if (!(f.venue || '').trim()) e.venue = 'Enter the venue.'
      return e
    },
    toRow: (f) => ({ id: slug(f.name), name: f.name.trim(), type: f.type, date: new Date(f.date).toISOString(), city: f.city, venue: f.venue.trim(), fee: (f.fee || '').trim(), divisions: f.divisions || [], descr: (f.descr || '').trim() }),
    fromRow: (r) => ({ name: r.name, type: r.type, date: toLocal(r.date), city: r.city, venue: r.venue, fee: r.fee || '', divisions: r.divisions || [], descr: r.descr || '' }),
    show: (r) => [r.name, `${new Date(r.date).toLocaleDateString('en-PK', { dateStyle: 'medium' })} · ${r.city}`],
  },
  news: {
    label: 'News', single: 'Article', order: ['date', false], key: 'id',
    fields: [
      { k: 'title', label: 'Headline', type: 'text', req: true },
      { k: 'cat', label: 'Category', type: 'select', req: true, options: NEWS_CATS },
      { k: 'date', label: 'Publish date', type: 'date', hint: 'Leave empty to use today.' },
      { k: 'body', label: 'Article text', type: 'textarea', req: true },
    ],
    validate: (f) => {
      const e = {}
      if ((f.title || '').trim().length < 5) e.title = 'Enter a headline (at least 5 characters).'
      if (!f.cat) e.cat = 'Choose a category.'
      if (!(f.body || '').trim()) e.body = 'Write the article text.'
      return e
    },
    toRow: (f) => ({ title: f.title.trim(), cat: f.cat, body: f.body.trim(), date: f.date || new Date().toISOString().slice(0, 10) }),
    fromRow: (r) => ({ title: r.title, cat: r.cat, date: r.date || '', body: r.body || '' }),
    show: (r) => [r.title, `${r.cat} · ${r.date}`],
  },
  teams: {
    label: 'Teams', single: 'Team', order: ['name', true], key: 'id',
    fields: [
      { k: 'name', label: 'Team name', type: 'text', req: true },
      { k: 'city', label: 'City', type: 'select', req: true, options: CITIES },
    ],
    validate: (f, { rows, editing }) => {
      const e = {}
      if ((f.name || '').trim().length < 2) e.name = 'Enter a team name.'
      else if (!editing && rows.some((r) => r.id === slug(f.name))) e.name = 'A team with this name already exists.'
      if (!f.city) e.city = 'Choose a city.'
      return e
    },
    toRow: (f) => ({ id: slug(f.name), name: f.name.trim(), city: f.city }),
    fromRow: (r) => ({ name: r.name, city: r.city }),
    show: (r) => [r.name, r.city],
  },
}