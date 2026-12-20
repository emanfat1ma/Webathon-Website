// SocialFloater.jsx  (render once in App.jsx, next to <LiveFloater />)
import { Instagram, Youtube } from 'lucide-react'

const LINKS = [
  { name: 'Instagram', handle: '@pbbf.connect', href: 'https://instagram.com', Icon: Instagram, hover: 'hover:bg-gradient-to-br hover:from-[#d6249f] hover:via-[#fd5949] hover:to-[#fdc468]' },
  { name: 'YouTube', handle: 'PBBF Connect TV', href: 'https://youtube.com', Icon: Youtube, hover: 'hover:bg-[#e5000f]' },
]

export default function SocialFooter() {
  return (
    <nav aria-label="Social media"
      className="fixed bottom-4 left-3 z-40 flex flex-col gap-2 md:left-4">
      {LINKS.map(({ name, handle, href, Icon, hover }) => (
        <a key={name} href={href} target="_blank" rel="noreferrer" aria-label={`${name}: ${handle}`}
          className={`group flex h-11 items-center overflow-hidden rounded-full border border-white/15 bg-ink/90 text-white shadow-lg backdrop-blur transition-all duration-300 hover:border-transparent focus-visible:outline focus-visible:outline-2 focus-visible:outline-hoop ${hover}`}>
          <span className="grid h-11 w-11 shrink-0 place-items-center"><Icon size={20} /></span>
          <span className="max-w-0 overflow-hidden whitespace-nowrap text-xs font-bold uppercase tracking-wider opacity-0 transition-all duration-300 group-hover:max-w-[160px] group-hover:pr-4 group-hover:opacity-100 group-focus-visible:max-w-[160px] group-focus-visible:pr-4 group-focus-visible:opacity-100">
            {handle}
          </span>
        </a>
      ))}
    </nav>
  )
}