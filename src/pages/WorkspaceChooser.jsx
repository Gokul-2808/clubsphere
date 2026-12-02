import { Link } from 'react-router'
import {
  GraduationCap, Building2, ShieldCheck,
  ArrowUpRight, Globe, Sparkles
} from 'lucide-react'

const workspaces = [
  {
    title: 'Student Portal',
    description: 'Discover clubs, join communities, register for events and manage your campus activities.',
    path: '/student/dashboard',
    label: 'STUDENT EXPERIENCE',
    Icon: GraduationCap,
    color: 'student',
  },
  {
    title: 'Club Administration',
    description: 'Manage members, membership requests, events, registrations and attendance.',
    path: '/club/dashboard',
    label: 'CLUB MANAGEMENT',
    Icon: Building2,
    color: 'club',
  },
  {
    title: 'Super Administration',
    description: 'Manage the campus platform, approve clubs, monitor users and explore analytics.',
    path: '/admin/dashboard',
    label: 'PLATFORM CONTROL',
    Icon: ShieldCheck,
    color: 'admin',
  },
]

export default function WorkspaceChooser() {
  return (
    <div className="chooser-page">

      <header className="chooser-nav">
        <Link to="/" className="workspace-brand">
          <span className="workspace-logo">C</span>
          <span>club<span>sphere</span></span>
        </Link>
        <Link to="/" className="chooser-home">
          <Globe size={16} /> Public website
        </Link>
      </header>

      <section className="chooser-hero">
        <div className="chooser-eyebrow">
          <Sparkles size={15} />
          ONE CAMPUS. THREE POWERFUL EXPERIENCES.
        </div>

        <h1>
          Welcome to your
          <span> campus ecosystem.</span>
        </h1>

        <p>
          Choose a workspace to explore the ClubSphere platform.
          Each experience is designed around a different campus role.
        </p>
      </section>

      <section className="chooser-grid">

        {workspaces.map(({ title, description, path, label, Icon, color }) => (
          <article className="chooser-card" key={path}>

            <span className={`chooser-icon ${color}`}>
              <Icon size={28} />
            </span>

            <span className="chooser-card-label">{label}</span>

            <h2>{title}</h2>
            <p>{description}</p>

            <Link to={path} className="chooser-enter">
              Enter workspace <ArrowUpRight size={18} />
            </Link>

          </article>
        ))}

      </section>

      <p className="chooser-demo-note">
        Portfolio demonstration environment · Sample data is used until backend integration.
      </p>

    </div>
  )
}