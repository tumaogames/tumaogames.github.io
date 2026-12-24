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
  Gamepad2,
  Globe,
  Box,
  Clock,
  Briefcase,
  KeyRound,
  Rocket,
  Handshake,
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
  ["Gallery", "single.html"],
]
const businessNav = [
  ["Portfolio", "index.html"],
  ["Games", "#games"],
  ["Partnerships", "#business"],
  ["Gallery", "single.html"],
]
function Header({ page }: { page: Page }) {
  const [active, setActive] = useState(page === "play" ? "games" : "home-section")
  const pendingSection = useRef<string | null>(null)
  const home = page === "index"
  const biz = page === "play"
  useEffect(() => {
    if (!home && !biz) return
    const ids = home ? mainNav.filter(([, id]) => !id.endsWith(".html")).map(([, id]) => id) : ["games", "business"]
    const targets = ids.map((id) => document.getElementById(id)).filter((el): el is HTMLElement => !!el)
    const update = () => {
      const current = targets
        .filter((t) => t.getBoundingClientRect().top <= window.innerHeight * 0.36)
        .at(-1)
      setActive(current?.id || (home ? "home-section" : ""))
    }
    update()
    window.addEventListener("scroll", update, { passive: true })
    return () => window.removeEventListener("scroll", update)
  }, [home, biz])
  const nav = (mobile: boolean) => (
    <nav aria-label="Primary" className={mobile ? "drawer" : "desktop-nav"}>
      {(biz ? businessNav : mainNav).map(([label, id]) => {
        const isPageLink = id.endsWith(".html")
        const href = isPageLink ? id : biz ? id : (home ? "" : "index.html") + "#" + id
        const targetId = id.startsWith("#") ? id.slice(1) : id
        const current =
          page === "single" && id === "single.html"
            ? "page"
            : (home || biz) && !isPageLink && active === targetId
              ? "location"
              : undefined
        const a = (
          <a
            key={id}
            href={href}
            onClick={() => {
              if (mobile && href.startsWith("#")) pendingSection.current = href.slice(1)
            }}
            aria-current={current}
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
          <Button className="print-action" variant="outline" size="sm" onClick={() => window.print()}>
            <Printer />
            Print profile
          </Button>
          <Button className="cv-action" variant="outline" size="sm" asChild>
            <a href={resume} download>
              <Download />
              Download CV
            </a>
          </Button>
        </div>
      </div>
      <Accordion type="multiple" defaultValue={[history[0][2], history[1][2]]}>
        {history.map(([date, role, company, description]) => {
          const current = date === "Current" || date.includes("Present")
          return (
            <AccordionItem value={company} key={company}>
              <AccordionTrigger>
                <span className="job-row">
                  <span className="job-date">
                    {date}
                    {current && <span className="active-pill">Active</span>}
                  </span>
                  <strong>{role}</strong>
                  <span className="job-company">{company}</span>
                </span>
              </AccordionTrigger>
              <AccordionContent>
                <p>{description}</p>
              </AccordionContent>
            </AccordionItem>
          )
        })}
      </Accordion>
    </section>
  )
}

function About() {
  const expertise = [
    {
      label: "Gameplay",
      icon: Gamepad2,
      skills: ["Game mechanics", "Simulation", "Browser gaming"],
    },
    {
      label: "Web & multiplayer",
      icon: Globe,
      skills: ["Platform engineering", "Responsive interfaces", "Real-time experiences"],
    },
    {
      label: "Design",
      icon: Box,
      skills: ["3D modeling", "Architectural visualization", "Visual design"],
    },
  ]
  return (
    <section id="about-section" className="wrap block-section grid12 bio">
      <figure className="profile">
        <Assembly />
        <img
          src="portfolio-assets/art/art-zolina.jpg"
          alt="Art Zolina III"
          loading="lazy"
          width="600"
          height="800"
        />
        <figcaption className="profile-caption mono">
          <span>Art Zolina III</span>
          <span>B.S. Architecture</span>
        </figcaption>
      </figure>
      <div className="about-copy">
        <h2>About me</h2>
        <Location />
        <p>
          I studied architecture and drafting at Aklan State University. These days I use the same
          skills to create thoughtful game environments and visual experiences.
        </p>
        <p>
          I’ve led game development teams, taught game development and built storefront features. At Tumaogames
          I work on both sides of the Play button, from the account flow to what happens inside the
          arena.
        </p>
        <div id="services-section">
          <h3 id="skills-section">Areas of expertise</h3>
          <dl>
            {expertise.map(({ label, icon: Icon, skills }) => (
              <div key={label}>
                <dt>
                  <Icon aria-hidden="true" />
                  {label}
                </dt>
                <dd>
                  <span className="skill-pills">
                    {skills.map((skill) => (
                      <span className="skill-pill" key={skill}>
                        {skill}
                      </span>
                    ))}
                  </span>
                </dd>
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
      <div className="wrap grid12 contact-grid">
        <div className="contact-main">
          <span className="status mono">
            <i />
            Available for work
          </span>
          <h2>Let’s talk</h2>
          <p>
            Hiring for a game or web project? Send me the role, the team and what you’re building.
          </p>
          <a className="address" href={"mailto:" + email}>
            <Mail aria-hidden="true" />
            {email}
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
        </div>
        <aside className="contact-panel" aria-label="Availability and direct channels">
          <span className="mono">Direct details</span>
          <dl className="contact-details">
            <div>
              <dt>
                <Clock aria-hidden="true" /> Location &amp; time
              </dt>
              <dd>Kalibo, Philippines · UTC+8</dd>
            </div>
            <div>
              <dt>
                <Briefcase aria-hidden="true" /> Open for
              </dt>
              <dd>Game development, web engineering, and studio partnerships</dd>
            </div>
            <div>
              <dt>
                <Phone aria-hidden="true" /> Phone
              </dt>
              <dd>
                <a className="link" href="tel:+639611580511">
                  +63 961 158 0511
                </a>
              </dd>
            </div>
          </dl>
          <div className="contact-links">
            <a className="link" href={resume} download>
              Download CV <Download />
            </a>
            <a className="link" href="play.html#business">
              Studio partnerships <ArrowRight />
            </a>
          </div>
        </aside>
      </div>
    </section>
  )
}

function PlayPage() {
  const tracks = [
    {
      topic: "Licensing",
      icon: KeyRound,
      summary: "Bring an existing Tumaogames title to your web portal, arcade network, or curated catalog.",
    },
    {
      topic: "Publishing",
      icon: Rocket,
      summary: "Co-publish upcoming browser games and reach new player communities across regions.",
    },
    {
      topic: "Partnerships",
      icon: Handshake,
      summary: "Sponsor a release, commission tailored game integrations, or collaborate on new experiences.",
    },
  ]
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
        <div className="section-heading">
          <h2>Partnerships</h2>
        </div>
        <p className="lead">
          Interested in distributing a title, licensing a game or sponsoring a release? Include the
          game, your audience and your preferred platform in your email.
        </p>
        <div className="grid12 partner-grid">
          {tracks.map(({ topic, icon: Icon, summary }) => (
            <article className="partner-card" key={topic}>
              <span className="partner-icon" aria-hidden="true">
                <Icon />
              </span>
              <h3>{topic}</h3>
              <p>{summary}</p>
              <Button variant="outline" asChild className="cta partner-cta">
                <a href={mail("Tumaogames — " + topic)}>
                  Discuss {topic.toLowerCase()} <ArrowUpRight />
                </a>
              </Button>
            </article>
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
