import { FiArrowUpRight, FiLock } from 'react-icons/fi'
import { projects } from '../data/projects'

export default function Projects() {
  return (
    <section className="section wrap" id="projects">
      <div className="section-head" data-reveal>
        <div>
          <p className="kicker">Portfolio</p>
          <h2>
            Selected <em>work.</em>
          </h2>
        </div>
        <span className="count">03 projects</span>
      </div>
      <div className="work-list">
        {projects.map((p, i) => (
          <article className={'project project-' + i} key={p.name} data-reveal>
            <a
              className="project-visual"
              href={p.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={p.name + ' at ' + new URL(p.url).hostname + ' (opens in a new tab)'}
            >
              <div className="browser-frame">
                <div className="browser-bar">
                  <i />
                  <i />
                  <i />
                  <span>
                    <FiLock />
                    {new URL(p.url).hostname}
                  </span>
                </div>
                <img
                  src={p.desktop}
                  srcSet={p.small + ' 680w, ' + p.desktop + ' 1440w'}
                  sizes="(max-width:760px) 70vw, 42vw"
                  alt={p.alt}
                  width="1440"
                  height="900"
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <div className="phone-frame">
                <img
                  src={p.mobile}
                  width="390"
                  height="844"
                  alt=""
                  loading="lazy"
                  decoding="async"
                />
              </div>
            </a>
            <div className="project-info">
              <span className="project-number">Project / 0{i + 1}</span>
              <h3>{p.name}</h3>
              <p className="category">{p.category}</p>
              <p>{p.description}</p>
              <ul className="tags">
                {p.tech.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
              <a
                className="text-link"
                href={p.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                Visit live site <FiArrowUpRight />
              </a>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
