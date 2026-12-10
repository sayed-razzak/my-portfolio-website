import {
  FiCode,
  FiCpu,
  FiDatabase,
  FiGitBranch,
  FiLayers,
  FiTerminal,
} from 'react-icons/fi'
import portrait from '../assets/profile.jpg'

const additions = {
  Frontend: [],
  Backend: [],
  'Machine Learning': [
    'CNN',
    'NLP',
    'TensorFlow',
    'Keras',
    'Scikit-learn',
    'OCR',
  ],
  Tools: ['Google Colab'],
  Languages: ['Java'],
  Databases: ['MySQL', 'SQLite'],
}
const icons = {
  Frontend: FiLayers,
  Backend: FiTerminal,
  'Machine Learning': FiCpu,
  Tools: FiGitBranch,
  Languages: FiCode,
  Databases: FiDatabase,
}
const timeline = [
  [
    'Expected 2026',
    'B.Tech in Computer Science & Engineering',
    'Durgapur Institute of Advance Technology and Management',
  ],
  [
    'Diploma',
    'M.B.C Institute of Engineering and Technology',
    'Diploma in engineering',
  ],
  [
    '45-day training',
    'AI/ML Bootcamp',
    'CTTC Bhubaneswar · Data preprocessing, model building and a weather prediction project.',
  ],
  [
    'Training',
    'Google Cloud Bootcamp',
    'GeeksforGeeks · Cloud services and deployment fundamentals.',
  ],
]
export default function Profile({ profile }) {
  const stack = new Map(profile.tech_stack.map((g) => [g.category, g.items]))
  for (const [group, items] of Object.entries(additions))
    stack.set(group, [...new Set([...(stack.get(group) || []), ...items])])
  return (
    <>
      <section className="section wrap about" id="about">
        <div className="portrait" data-reveal>
          <img src={portrait} alt={profile.name} loading="lazy" />
          <span>{profile.name}</span>
        </div>
        <div className="bio" data-reveal>
          <p className="kicker">About me</p>
          <h2>
            Behind the <em>code.</em>
          </h2>
          <p className="bio-role">{profile.role}</p>
          <p>{profile.about}</p>
        </div>
        <div className="education">
          <div>
            <p className="kicker">Background</p>
            <h3>
              Education
              <br />& training.
            </h3>
          </div>
          <ol className="timeline">
            {timeline.map(([date, title, sub]) => (
              <li key={title} data-reveal>
                <small>{date}</small>
                <h4>{title}</h4>
                <p>{sub}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <section className="section wrap" id="skills">
        <div className="section-head" data-reveal>
          <div>
            <p className="kicker">Skills</p>
            <h2>
              My <em>toolkit.</em>
            </h2>
          </div>
        </div>
        <div className="skill-grid">
          {[...stack].map(([group, items]) => {
            const Icon = icons[group] || FiCode
            return (
              <article className="skill-card" key={group} data-reveal>
                <Icon />
                <h3>{group}</h3>
                <ul className="tags">
                  {items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </article>
            )
          })}
        </div>
      </section>
    </>
  )
}
