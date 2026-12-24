import { Button } from "@/components/ui/button"
import { profiles } from "@/lib/profiles"

export function SocialLinks() {
  return (
    <nav className="networks" aria-label="Social profiles">
      {profiles.map(({ name, url, path }) => (
        <Button key={name} variant="ghost" asChild className="network">
          <a href={url} target="_blank" rel="noopener noreferrer">
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" width="19" height="19">
              <path d={path} />
            </svg>
            <span>{name}</span>
          </a>
        </Button>
      ))}
    </nav>
  )
}
