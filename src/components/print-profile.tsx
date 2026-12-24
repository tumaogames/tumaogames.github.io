import { games, history, cvPreviousHistory, cvCredential, studio, github, email } from "@/data"

// One source for both the printable profile and the downloadable CV.
function PaperJob({ date, role, company, description }: {
  date: string
  role: string
  company: string
  description?: string
}) {
  return (
    <div className="paper-job">
      <span>{date}</span>
      <b>{role}</b>
      <span>{company}</span>
      {description && <p>{description}</p>}
    </div>
  )
}

export function PrintProfile() {
  const current = history.slice(0, 2)
  return (
    <article className="print-profile">
      <section className="paper-page">
        <h1>Art Zolina III</h1>
        <strong>Game Developer &amp; Web Engineer · Kalibo, Philippines</strong>
        <p>
          <a href={"mailto:" + email}>{email}</a> · +63 961 158 0511 ·{" "}
          <a href={github}>github.com/tumaogames</a>
        </p>
        <div className="paper-summary">
          <h2>Profile</h2>
          <p>
            I have 10+ years of experience in games and web development. My current work connects six
            original browser games to a shared player platform and multiplayer experience.
          </p>
          <p>
            <b>Expertise</b> · Gameplay, platform engineering, multiplayer experiences, 3D modeling,
            responsive interfaces
          </p>
        </div>
        <section className="paper-current" aria-labelledby="paper-current-title">
          <h2 id="paper-current-title">Current experience</h2>
          {current.map(([date, role, company, description]) => (
            <PaperJob key={company} date={date} role={role} company={company} description={description} />
          ))}
        </section>
        <h2>
          Selected games · <a href={studio + "/games"}>tumaogames.com/games</a>
        </h2>
        <div className="paper-games">
          {games.map((g) => (
            <div key={g.slug}>
              <a href={studio + "/games/" + g.slug}>{g.title}</a> · {g.genre}
              <p>{g.intro}</p>
            </div>
          ))}
        </div>
        <p className="paper-foot">
          <a href="https://tumaogames.github.io/">tumaogames.github.io</a> · Project notes, 3D renders
          and contact details
        </p>
      </section>
      <section className="paper-page paper-continued">
        <h1>Art Zolina III</h1>
        <strong>Professional experience continued</strong>
        <h2>Previous roles</h2>
        {cvPreviousHistory.map(([date, role, company]) => (
          <PaperJob key={company} date={date} role={role} company={company} />
        ))}
        <h2>Education</h2>
        <p>Aklan State University · Bachelor of Science in Architecture, 2013</p>
        <p>Aklan State University · Associate in Drafting Technology, 2007</p>
        <h2>Professional credential</h2>
        <p><a href={cvCredential}>Credential verification</a></p>
        <p className="paper-foot">
          <a href="https://tumaogames.github.io/">tumaogames.github.io</a>
        </p>
      </section>
    </article>
  )
}
