// ALL DATA BELOW IS DEMO / SAMPLE DATA. Replace with Supabase in a later stage.
export const events = [
  { id: 'national-2027', name: 'National Basketball Championship 2027', type: 'Championship', date: '2027-02-20T10:00:00+05:00', city: 'Islamabad', venue: 'Demo Indoor Arena, Islamabad', fee: 'PKR 15,000 / team', divisions: ['Men', 'Women', 'U18'], desc: 'Demo listing for the flagship national championship: provincial and departmental teams compete across three divisions over four days.' },
  { id: 'womens-cup', name: "Women's Premier Cup", type: 'Tournament', date: '2027-03-12T10:00:00+05:00', city: 'Lahore', venue: 'Demo Sports Hall, Lahore', fee: 'PKR 8,000 / team', divisions: ['Women'], desc: 'Demo listing: a women-only knockout tournament open to club and university teams.' },
  { id: 'u18-league', name: 'Junior U18 Regional League', type: 'League', date: '2027-04-03T09:00:00+05:00', city: 'Karachi', venue: 'Demo Gymnasium, Karachi', fee: 'PKR 5,000 / team', divisions: ['U18'], desc: 'Demo listing: a regional development league for players under 18.' },
  { id: '3x3-open', name: '3x3 Open Street Series', type: 'Community', date: '2027-05-01T16:00:00+05:00', city: 'Peshawar', venue: 'Demo Open Court, Peshawar', fee: 'Free entry', divisions: ['Open'], desc: 'Demo listing: free community 3x3 day for new and casual players.' },
]
export const teams = [
  { id: 'wapda', name: 'WAPDA', city: 'Lahore', w: 9, l: 2 },
  { id: 'army', name: 'Army', city: 'Rawalpindi', w: 8, l: 3 },
  { id: 'sindh', name: 'Sindh Hawks', city: 'Karachi', w: 6, l: 5 },
  { id: 'kp', name: 'KP Falcons', city: 'Peshawar', w: 5, l: 6 },
  { id: 'isb', name: 'Islamabad United', city: 'Islamabad', w: 4, l: 7 },
  { id: 'quetta', name: 'Quetta Rising', city: 'Quetta', w: 2, l: 9 },
]
const tn = (id) => teams.find((t) => t.id === id).name
export const teamName = tn
export const matches = [
  { id: 'm1', event: 'national-2027', home: 'wapda', away: 'army', date: '2027-02-20T14:00:00+05:00', venue: 'Court A', status: 'upcoming' },
  { id: 'm2', event: 'national-2027', home: 'sindh', away: 'kp', date: '2027-02-20T16:30:00+05:00', venue: 'Court A', status: 'upcoming' },
  { id: 'm3', event: 'womens-cup', home: 'isb', away: 'quetta', date: '2027-03-12T12:00:00+05:00', venue: 'Main Hall', status: 'upcoming' },
  { id: 'm4', event: 'national-2027', home: 'army', away: 'sindh', date: '2026-11-14T15:00:00+05:00', venue: 'Court B', status: 'final', home_q: [18, 22, 15, 20], away_q: [20, 16, 18, 17] },
  { id: 'm5', event: 'u18-league', home: 'kp', away: 'wapda', date: '2026-11-15T11:00:00+05:00', venue: 'Court A', status: 'final', home_q: [12, 14, 20, 16], away_q: [19, 18, 17, 21] },
  { id: 'm6', event: 'womens-cup', home: 'quetta', away: 'isb', date: '2026-11-16T13:00:00+05:00', venue: 'Main Hall', status: 'final', home_q: [10, 12, 9, 14], away_q: [15, 16, 14, 13] },
]
// Real live scores will come from Supabase. This sample is only shown when the visitor clicks "Preview demo".
export const demoLive = { home: 'WAPDA', away: 'Army', hs: 54, as: 51, period: 'Q3 05:12' }
export const players = [
  { id: 1, name: 'Demo Player A', team: 'wapda', pos: 'Guard', ppg: 18.4, apg: 6.1 },
  { id: 2, name: 'Demo Player B', team: 'army', pos: 'Forward', ppg: 16.9, apg: 2.8 },
  { id: 3, name: 'Demo Player C', team: 'sindh', pos: 'Center', ppg: 14.2, apg: 1.9 },
  { id: 4, name: 'Demo Player D', team: 'kp', pos: 'Guard', ppg: 13.7, apg: 5.4 },
  { id: 5, name: 'Demo Player E', team: 'isb', pos: 'Forward', ppg: 12.1, apg: 3.0 },
  { id: 6, name: 'Demo Player F', team: 'quetta', pos: 'Center', ppg: 11.5, apg: 1.2 },
]
export const news = [
  { id: 1, cat: 'Championships', title: 'Demo: Registrations open for the National Championship', date: '2026-12-01', body: 'Sample article. Teams can use the demo registration flow on the event page.' },
  { id: 2, cat: 'Community', title: 'Demo: 3x3 street series announced for Peshawar', date: '2026-11-28', body: 'Sample article about free community basketball.' },
  { id: 3, cat: 'Results', title: 'Demo: Army edge Sindh Hawks in a close one', date: '2026-11-14', body: 'Sample recap, not a real report.' },
]
export const venues = [
  { id: 1, name: 'Demo Indoor Arena', kind: 'Venue', city: 'Islamabad', pos: [33.6844, 73.0479] },
  { id: 2, name: 'Demo Sports Hall', kind: 'Venue', city: 'Lahore', pos: [31.5204, 74.3587] },
  { id: 3, name: 'Demo Gymnasium', kind: 'Venue', city: 'Karachi', pos: [24.8607, 67.0011] },
  { id: 4, name: 'Demo Open Court', kind: 'Venue', city: 'Peshawar', pos: [34.0151, 71.5249] },
  { id: 5, name: 'Demo Provincial Association', kind: 'Association', city: 'Quetta', pos: [30.1798, 66.975] },
]
export const contacts = [
  { name: 'Demo Secretary General', role: 'Federation', email: 'secretary@example.com', phone: '+92 300 0000001' },
  { name: 'Demo Events Desk', role: 'Events', email: 'events@example.com', phone: '+92 300 0000002' },
  { name: 'Demo Punjab Association', role: 'Association', email: 'punjab@example.com', phone: '+92 300 0000003' },
  { name: 'Demo Media Desk', role: 'Media', email: 'media@example.com', phone: '+92 300 0000004' },
]
export const faqs = [
  ['How do teams register?', 'Open an event and press Register. In this demo no data is saved.'],
  ['Are scores on this site real?', 'No. Everything is clearly labelled demo data until live data is connected.'],
  ['Can individuals join?', 'Community events such as 3x3 are open to individuals. Check each event page.'],
  ['Who do I contact?', 'See the Contact Directory page for federation and association contacts.'],
]
export const gallery = ['Tip-off', 'Fast break', 'Trophy day', 'Junior camp', 'Street 3x3', 'Fans']
