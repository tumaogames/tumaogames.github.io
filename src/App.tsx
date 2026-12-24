import { SocialLinks } from "@/components/social-links"
import { Assembly } from "@/components/ui/assembly"
import { MotionProvider, MotionSwitch } from "@/components/motion"
import { SoundProvider, SoundSwitch, useSound } from "@/components/sound"
import { PrintProfile } from "@/components/print-profile"
import { useState, useEffect, useRef } from "react"
import {
  ArrowUpRight,
  ArrowUp,
  Check,
  Mail,
  Copy,
  Menu,
  Download,
  ArrowRight,
  Phone,
  Printer,
} from "lucide-react"
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetDescription,
  SheetTrigger,
  SheetClose,
} from "@/components/ui/sheet"
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/accordion"
import { Button } from "@/components/ui/button"
import { Games, Gallery, WorkSection } from "@/components/showcase"
import { Hero, Location } from "@/components/scene"
import { email, mail, studio, history, resume, type Page } from "@/data"

const mainNav = [
  ["Home", "home-section"],
  ["Games", "games"],
  ["Work", "work"],
  ["Experience", "resume-section"],
  ["About", "about-section"],
]
const businessNav = [
  ["Portfolio", "index.html"],
  ["Games", "#games"],
  ["Partnerships", "#business"],
]
function Header({ page }: { page: Page }) {
  const [active, setActive] = useState("home-section")
  const pendingSection = useRef<string | null>(null)
  const home = page === "index"
  const biz = page === "play"
  useEffect(() => {
    if (!home) return
    const targets = mainNav.map(([, id]) => document.getElementById(id)!)
    const update = () => {
      const current = targets
        .filter((t) => t.getBoundingClientRect().top <= window.innerHeight * 0.36)
        .at(-1)
      setActive(current?.id || "home-section")
    }
    update()
    window.addEventListener("scroll", update, { passive: true })
    return () => window.removeEventListener("scroll", update)
  }, [home])
  const nav = (mobile: boolean) => (
    <nav aria-label="Primary" className={mobile ? "drawer" : "desktop-nav"}>
      {(biz ? businessNav : mainNav).map(([label, id]) => {
        const href = biz ? id : (home ? "" : "index.html") + "#" + id
        const a = (
          <a
            key={id}
            href={href}
            onClick={() => {
              if (mobile && href.startsWith("#")) pendingSection.current = href.slice(1)
            }}
            aria-current={home && active === id ? "location" : undefined}
          >
            {label}
          </a>
        )
        return mobile ? (
          <SheetClose asChild key={id}>
            {a}
          </SheetClose>
        ) : (
          a
        )
      })}
      {mobile && !biz && (
        <SheetClose asChild>
          <a href="play.html">Partnerships</a>
        </SheetClose>
      )}
    </nav>
  )
  return (
    <header className="top">
      <div className="wrap bar">
        <a
          className="mark"
          aria-label="Art Zolina III home"
          href={home ? "#home-section" : "index.html"}
        >
          <img width="66" height="40" src="portfolio-assets/az.svg" alt="" />
        </a>
        {nav(false)}
        <div className="flex items-center gap-2 header-controls">
          {!home && <MotionSwitch />}
          <SoundSwitch />
          <Button asChild variant="outline" className="talk">
            <a
              aria-label={biz ? "Partner with us" : "Let’s talk"}
              href={
                biz
                  ? mail("Tumaogames partnership")
                  : (home ? "" : "index.html") + "#contact-section"
              }
            >
              <span className="talk-label-full" aria-hidden="true">{biz ? "Partner with us" : "Let’s talk"}</span>
              <span className="talk-label-short" aria-hidden="true">{biz ? "Partner" : "Talk"}</span>
              <ArrowUpRight />
            </a>
          </Button>
          <Sheet>
            <SheetTrigger asChild>
              <Button className="menu" variant="ghost" size="icon-lg" aria-label="Open navigation">
                <Menu />
              </Button>
            </SheetTrigger>
            <SheetContent
              className="menu-panel"
              onCloseAutoFocus={(event) => {
                // A section link transfers focus to its destination. Escape still returns to the menu trigger.
                const id = pendingSection.current
                pendingSection.current = null
                if (!id) return
                const section = document.getElementById(id)
                if (!section) return
                event.preventDefault()
                requestAnimationFrame(() => {
                  section.tabIndex = -1
                  section.focus({ preventScroll: true })
                  section.scrollIntoView({ block: "start" })
                })
              }}
            >
              <SheetTitle>Art Zolina III</SheetTitle>
              <SheetDescription>Game Developer &amp; Web Engineer</SheetDescription>
              {nav(true)}
              <Button asChild className="cta">
                <a href={resume} download>
                  Download CV <Download />
                </a>
              </Button>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  )
}

function Experience() {
  return (
    <section id="resume-section" className="block-section wrap">
      <div className="section-heading">
        <h2>Experience</h2>
        <div className="actions">
          <Button className="print-action" variant="ghost" onClick={() => window.print()}>
            <Printer />
            Print profile
          </Button>
          <a className="link" href={resume} download>
            Download CV <Download />
          </a>
        </div>
      </div>
      <Accordion type="single" collapsible defaultValue={history[0][2]}>
        {history.map(([date, role, company, description]) => (
          <AccordionItem value={company} key={company}>
            <AccordionTrigger>
              <span className="job-row">
                <span>{date}</span>
                <strong>{role}</strong>
                <span>{company}</span>
              </span>
            </AccordionTrigger>
            <AccordionContent>
              <p>{description}</p>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  )
}

function About() {
  return (
    <section id="about-section" className="wrap block-section grid12 bio">
      <div className="profile">
        <Assembly />
        <img
          src="portfolio-assets/art/art-zolina.jpg"
          alt="Art Zolina III"
          loading="lazy"
          width="600"
          height="800"
        />
      </div>
      <div className="about-copy">
        <h2>About me</h2>
        <Location />
        <p>
          I studied architecture and drafting at Aklan State University. These days I use the same
          skills to lay out game worlds, from the turn of a tower defense path to the walk from a
          street to a doorway in Eldoria.
        </p>
        <p>
          I’ve led game development teams, taught game development and built storefront features. At Tumaogames
          I work on both sides of the Play button, from the account flow to what happens inside the
          arena.
        </p>
        <div id="services-section">
          <h3 id="skills-section">Areas of expertise</h3>
          <dl>
            {[
              ["Gameplay", "Game mechanics, simulation, browser gaming"],
              ["Web & multiplayer", "Platform engineering, responsive interfaces, real-time experiences"],
              ["Design", "3D modeling, architectural visualization, visual design"],
            ].map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  )
}
function Contact() {
  const {confirm}=useSound()
  const [copy, setCopy] = useState("")
  useEffect(() => {
    if (!copy) return
    const timer = setTimeout(() => setCopy(""), 3200)
    return () => clearTimeout(timer)
  }, [copy])
  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(email)
      setCopy("Copied")
      confirm()
    } catch {
      setCopy("Select the email above to copy it.")
    }
  }
  return (
    <section id="contact-section" className="contact">
      <div className="wrap">
        <span className="status mono">
          <i />
          Available for work
        </span>
        <h2>Let’s talk</h2>
        <p>
          Hiring for a game or web project? Send me the role, the team and what you’re building.
        </p>
        <a className="address" href={"mailto:" + email}>
          {email}
          <ArrowUpRight />
        </a>
        <div className="actions">
          <Button className="cta" asChild>
            <a href={mail("Game or web development opportunity")}>
              <Mail />
              Email me
            </a>
          </Button>
          <Button className="cta" variant="outline" onClick={copyEmail} data-sound="confirm">
            {copy === "Copied" ? <Check /> : <Copy />}
            <span aria-live="polite">{copy === "Copied" ? copy : "Copy email"}</span>
          </Button>
        </div>
        {copy && copy !== "Copied" && <span role="status">{copy}</span>}
        <div className="socials">
          <a className="link" href="tel:+639611580511">
            <Phone />
            +63 961 158 0511
          </a>
        </div>
      </div>
    </section>
  )
}

function PlayPage() {
  return (
    <>
      <section className="wrap subpage studio">
        <div>
          <span className="mono">Independent studio / Philippines</span>
          <h1>Tumaogames</h1>
          <p>
            Explore six browser games, from multiplayer arenas to puzzles inspired by Filipino
            folklore.
          </p>
          <div className="actions">
            <Button className="cta" asChild>
              <a href="#games">
                Browse games <ArrowRight />
              </a>
            </Button>
            <Button variant="outline" className="cta" asChild>
              <a href="#business">Licensing &amp; publishing</a>
            </Button>
          </div>
        </div>
      </section>
      <Games />
      <section className="wrap block-section" id="business">
        <h2>Partnerships</h2>
        <p className="lead">
          Interested in distributing a title, licensing a game or sponsoring a release? Include the
          game, your audience and your preferred platform in your email.
        </p>
        <div className="actions">
          {["Licensing", "Publishing", "Partnerships"].map((topic) => (
            <Button key={topic} variant="outline" asChild className="cta">
              <a href={mail("Tumaogames — " + topic)}>
                {topic} <ArrowUpRight />
              </a>
            </Button>
          ))}
        </div>
        <div className="aside">
          <a href={"mailto:" + email}>{email}</a>
          <a href="single.html" className="link">
            Earlier releases <ArrowRight />
          </a>
        </div>
      </section>
    </>
  )
}

export function App({ page }: { page: Page }) {
  return (
    <SoundProvider>
    <MotionProvider>
      <div id="home">
        <a href="#main" className="skip">
          Skip to content
        </a>
        <Header page={page} />
        <main id="main">
          {page === "index" ? (
            <>
              <Hero />
              <Games />
              <WorkSection />
              <Experience />
              <About />
              <Contact />
            </>
          ) : page === "play" ? (
            <PlayPage />
          ) : (
            <Gallery />
          )}
        </main>
        <Footer />
        {page === "index" && <PrintProfile />}
      </div>
    </MotionProvider>
    </SoundProvider>
  )
}
export function Footer() {
  return (
    <footer>
      <div className="wrap">
        <div className="footer-head">
          <a className="signature" href="index.html#home-section">
            <img src="portfolio-assets/az.svg" width="52" height="32" alt="" />
            Art Zolina III
          </a>
          <SocialLinks />
        </div>
        <div className="bottom">
          <span>© 2026 Art Zolina III</span>
          <a href={studio}>Tumaogames</a>
          <a href="play.html#business">Partnerships</a>
          <a href="single.html">Gallery</a>
          <a className="link" href="#home">
            Back to top <ArrowUp />
          </a>
        </div>
        <div className="legal">
          <span>Offline game privacy policies</span>
          <a href="pigorcbusters-privacy.html">PigOrcBusters</a>
          <a href="confetti-flip-privacy.html">Confetti Flip</a>
        </div>
      </div>
    </footer>
  )
}
