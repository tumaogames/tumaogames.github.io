import { Assembly } from "@/components/ui/assembly"
import { useRef, useState } from "react"
import {
  ArrowUpRight,
  ArrowRight,
  ArrowLeft,
  Maximize2,
  Users,
  UserRound,
  Plus,
} from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
} from "@/components/ui/dialog"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { art, studio, games, work, type Game, type Work } from "@/data"

const outside = { target: "_blank", rel: "noopener noreferrer" }

function Cover({ game, frame = true }: { game: Game; frame?: boolean }) {
  return (
    <div className={"cover " + game.slug}>
      {frame && <Assembly />}
      <img src={art(game.slug)} alt="" loading="lazy" width="1024" height="576" />
    </div>
  )
}
function GameCard({ game }: { game: Game }) {
  const triggerRef = useRef<HTMLButtonElement | null>(null)
  const href = studio + "/games/" + game.slug
  return (
    <Card className="game tile">
      <Dialog>
        <a
          href={href}
          {...outside}
          className="game-link"
          aria-label={(game.multi ? "Multiplayer" : "Single-player") + " View game — " + game.title}
        >
          <Cover game={game} />
          <Badge className="mode">
            {game.multi ? <Users /> : <UserRound />}
            {game.multi ? "Multiplayer" : "Single-player"}
          </Badge>
          <span className="inspect">
            View game <ArrowUpRight />
          </span>
        </a>
        <CardContent>
          <div className="flex items-center justify-between gap-2">
            <h3>
              <a {...outside} href={href}>
                {game.title}
                <ArrowUpRight />
              </a>
            </h3>
          </div>
          <p>{game.intro}</p>
          <div className="card-foot">
            <span>{game.genre}</span>
            <DialogTrigger asChild>
              <Button
                ref={triggerRef}
                variant="ghost"
                size="sm"
                className="notes-trigger"
                aria-label={"Project notes for " + game.title}
              >
                Project notes <Plus />
              </Button>
            </DialogTrigger>
          </div>
        </CardContent>
        <DialogContent
          className="notes"
          onCloseAutoFocus={(e) => {
            e.preventDefault()
            triggerRef.current?.focus()
          }}
        >
          <Cover game={game} frame={false} />
          <div className="notes-content">
            <span className="mono">
              {game.genre} / {game.multi ? "Multiplayer" : "Single-player"}
            </span>
            <DialogTitle>{game.title}</DialogTitle>
            <h3>{game.focus}</h3>
            <DialogDescription>{game.notes}</DialogDescription>
            <ul className="notes-highlights">
              {game.highlights.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <div className="chips">
              {game.capabilities.map((capability) => (
                <Badge variant="secondary" key={capability}>
                  {capability}
                </Badge>
              ))}
            </div>
            <div className="notes-foot">
              <Button asChild className="cta">
                <a {...outside} href={href}>
                  View game <ArrowUpRight />
                </a>
              </Button>
              <small>Free account required to play.</small>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </Card>
  )
}

export function Games() {
  const [filter, setFilter] = useState("All")
  const list = games.filter((g) => filter === "All" || g.multi === (filter === "Multiplayer"))
  const counts: Record<string, number> = {
    All: games.length,
    Multiplayer: games.filter((g) => g.multi).length,
    "Single-player": games.filter((g) => !g.multi).length,
  }
  return (
    <section className="wrap block-section games" id="games" aria-labelledby="games-title">
      <span id="projects-section" className="anchor" />
      <div className="section-heading">
        <h2 id="games-title">Latest games</h2>
        <ToggleGroup
          className="filter"
          type="single"
          value={filter}
          onValueChange={(value) => value && setFilter(value)}
          aria-label="Filter games"
          spacing={1}
        >
          {["All", "Multiplayer", "Single-player"].map((f) => (
            <ToggleGroupItem value={f} key={f} data-count={counts[f]}>
              {f}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>
      <div className="grid12" aria-live="polite">
        {list.map((g) => (
          <GameCard key={g.slug} game={g} />
        ))}
      </div>
      <div className="aside">
        <span>
          Preview any game without signing in. A free Tumaogames account is required to play.
        </span>
        <a className="link" href={studio + "/games"} {...outside}>
          Visit Tumaogames <ArrowUpRight />
        </a>
      </div>
    </section>
  )
}

function Collection({ items }: { items: Work[] }) {
  const trigger = useRef<HTMLButtonElement | null>(null)
  const [index, setIndex] = useState(0)
  const active = items[index]
  const move = (delta: number) => setIndex((i) => (i + delta + items.length) % items.length)
  return (
    <Dialog>
      <div className={"grid12 gallery" + (items.length === 2 ? " gallery-pair" : "")}>
        {items.map((item, i) => (
          <DialogTrigger asChild key={item.image}>
            <button
              className={
                "piece" +
                (item.group === "3D" ? " render" : "") +
                " fit-" +
                (item.fit ?? "cover")
              }
              onClick={(e) => {
                trigger.current = e.currentTarget
                setIndex(i)
              }}
            >
              <span className="thumb">
                <Assembly />
                <img src={item.image} alt="" loading="lazy" />
                <Maximize2 />
              </span>
              <span className="piece-name">
                {item.title}
                <span className="mono">{item.group}</span>
              </span>
            </button>
          </DialogTrigger>
        ))}
      </div>
      <DialogContent
        className="viewer"
        onCloseAutoFocus={(e) => {
          e.preventDefault()
          trigger.current?.focus()
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") move(1)
          if (e.key === "ArrowLeft") move(-1)
        }}
      >
        <img key={active.full} src={active.full} alt={active.title} />
        <div className="viewer-foot">
          <div>
            <DialogTitle>{active.title}</DialogTitle>
            <DialogDescription aria-live="polite">
              {active.group} · {index + 1} of {items.length}
              <span className="viewer-keys" aria-hidden="true">
                {" "}
                · ← / →
              </span>
            </DialogDescription>
          </div>
          <div className="viewer-controls">
            {active.href && (
              <Button variant="outline" size="sm" asChild className="viewer-link">
                <a {...outside} href={active.href}>
                  {active.title.includes("Android") ? "Browser edition" : "View project"}
                  <ArrowUpRight />
                </a>
              </Button>
            )}
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="icon-lg"
                onClick={() => move(-1)}
                aria-label="Previous image"
              >
                <ArrowLeft />
              </Button>
              <Button
                variant="outline"
                size="icon-lg"
                onClick={() => move(1)}
                aria-label="Next image"
              >
                <ArrowRight />
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export function WorkSection() {
  const picks = ["Algebraic Odyssey", "Breddas", "Brick courtyard house"].map((title) =>
    work.find((w) => w.title === title)!,
  )
  return (
    <section className="wrap block-section" id="work" aria-labelledby="work-title">
      <div className="section-heading">
        <h2 id="work-title">Selected work</h2>
        <a href="single.html" className="link">
          Full gallery <ArrowRight />
        </a>
      </div>
      <article className="platform grid12">
        <div>
          <span className="mono">Platform engineering</span>
          <h3>Tumaogames</h3>
          <p>
            I built the browser platform behind these six games. Players discover games, access their
            accounts and enjoy multiplayer experiences through a unified destination.
          </p>
          <div className="platform-stats">
            <div>
              <strong>6</strong>
              <span>Original titles</span>
            </div>
            <div>
              <strong>3 + 3</strong>
              <span>Multiplayer &amp; solo</span>
            </div>
            <div>
              <strong>1 hub</strong>
              <span>Unified player accounts</span>
            </div>
          </div>
          <div className="chips">
            {["Browser gaming", "Platform engineering", "Multiplayer experiences", "Account experience", "Game discovery"].map((t) => (
              <Badge key={t} variant="secondary">
                {t}
              </Badge>
            ))}
          </div>
          <a className="link" href="play.html">
            Games &amp; partnerships <ArrowRight />
          </a>
        </div>
        <div className="portal-frame" aria-hidden="true">
          <div className="portal-bar">
            <span className="portal-dots">
              <i />
              <i />
              <i />
            </span>
            <span className="portal-url">tumaogames.com/games</span>
          </div>
          <div className="worlds">
            {games.slice(0, 3).map((g) => (
              <span key={g.slug} className={"world-card " + g.slug}>
                <img src={art(g.slug)} alt="" loading="lazy" />
              </span>
            ))}
          </div>
        </div>
        <Assembly />
      </article>
      <Collection items={picks} />
    </section>
  )
}
export function Gallery() {
  return (
    <section className="wrap subpage">
      <span className="mono breadcrumb">
        <a href="index.html">Art Zolina III</a>
        <span aria-hidden="true">/</span>
        <span>Archive</span>
      </span>
      <h1>Project gallery</h1>
      <p>
        Earlier games, websites and 3D studies. Open an image to see the original render or
        screenshot.
      </p>
      <Tabs defaultValue="Games">
        <TabsList aria-label="Project type">
          {["Games", "Web", "3D"].map((t) => (
            <TabsTrigger
              key={t}
              value={t}
              data-count={work.filter((w) => w.group === t).length}
            >
              {t === "3D" ? "3D renders" : t}
            </TabsTrigger>
          ))}
        </TabsList>
        {["Games", "Web", "3D"].map((t) => (
          <TabsContent key={t} value={t}>
            <Collection items={work.filter((w) => w.group === t)} />
          </TabsContent>
        ))}
      </Tabs>
    </section>
  )
}
