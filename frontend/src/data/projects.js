import crystalDesktop from '../assets/projects/crystal-people-desktop.webp'
import crystalMobile from '../assets/projects/crystal-people-mobile.webp'
import brandDesktop from '../assets/projects/postyourbrand-desktop.webp'
import brandMobile from '../assets/projects/postyourbrand-mobile.webp'
import cricketDesktop from '../assets/projects/cricket-carnival-desktop.webp'
import cricketMobile from '../assets/projects/cricket-carnival-mobile.webp'
import crystalSmall from '../assets/projects/crystal-people-desktop-small.webp'
import brandSmall from '../assets/projects/postyourbrand-desktop-small.webp'
import cricketSmall from '../assets/projects/cricket-carnival-desktop-small.webp'

export const projects = [
  {
    name: 'Crystal People Lite',
    category: 'AI-assisted employee performance management',
    url: 'https://crystal-people-lite-indol.vercel.app/login',
    description:
      'A performance workspace for managers and employees. Monthly reviews, structured feedback and team insights bring the review cycle into one place.',
    tech: ['Next.js', 'React'],
    desktop: crystalDesktop,
    small: crystalSmall,
    mobile: crystalMobile,
    alt: 'Crystal People’s public manager dashboard with fictional team review data',
  },
  {
    name: 'PostYourBrand',
    category: 'Digital marketing & creative agency',
    url: 'https://postyourbrandd.netlify.app/',
    description:
      'A digital agency website that introduces its AI content, performance marketing and web development services and gives prospective clients a direct way to get in touch.',
    tech: ['React', 'JavaScript', 'CSS'],
    desktop: brandDesktop,
    small: brandSmall,
    mobile: brandMobile,
    alt: 'PostYourBrand’s creative studio homepage',
  },
  {
    name: 'Arati Gram Cricket Carnival',
    category: 'Full-stack cricket tournament management',
    url: 'https://cricket-tournament-management-syste-seven.vercel.app/',
    description:
      'A tournament home for teams, players, fixtures and standings. Spectators can follow matches and meet the organizers and sponsors from their phones.',
    tech: ['React', 'JavaScript'],
    desktop: cricketDesktop,
    small: cricketSmall,
    mobile: cricketMobile,
    alt: 'Arati Gram Cricket Carnival homepage with tournament navigation and fixtures',
  },
]
