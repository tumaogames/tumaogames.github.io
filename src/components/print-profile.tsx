import { games, history, studio, github, email } from "@/data"

// Keep the recruiting handout independent of active filters and closed accordions.
export function PrintProfile() {
  return (
    <article className="print-profile">
      <h1>Art Zolina III</h1>
      <strong>Game Developer &amp; Web Engineer · Kalibo, Philippines</strong>
      <p>
        <a href={"mailto:" + email}>{email}</a> · +63 961 158 0511 ·{" "}
        <a href={github}>github.com/tumaogames</a>
      </p>
      <h2>Profile</h2>
      <p>
        I have 10+ years of experience in games and web development. My current work connects six
        Unity games to a browser platform with shared accounts and real-time multiplayer rooms.
      </p>
      <p>
        <b>Tools</b> · Unity, C#, WebGL, Phaser, TypeScript, React, Next.js, Supabase, Colyseus
      </p>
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
      <h2>Experience</h2>
      {history.map(([date, role, company]) => (
        <div className="paper-job" key={company}>
          <span>{date}</span>
          <b>{role}</b>
          <span>{company}</span>
        </div>
      ))}
      <h2>Education</h2>
      <p>
        Aklan State University · Bachelor of Architecture, 2013 · Associate in Drafting Technology,
        2007
      </p>
      <p className="paper-foot">
        <a href="https://tumaogames.github.io/">tumaogames.github.io</a> · Project notes, 3D renders
        and contact details
      </p>
    </article>
  )
}
