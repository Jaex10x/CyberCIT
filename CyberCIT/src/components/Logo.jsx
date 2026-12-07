import Icon from './Icon.jsx'

export default function Logo({ dark = false, href = '#top' }) {
  return (
    <a href={href} className={`logo${dark ? ' logo--dark' : ''}`} aria-label="CyberCIT home">
      <span className="logo-mark">
        <Icon name="shieldCheck" size={22} />
      </span>
      <span className="logo-word">
        <span className="logo-word-accent">Cyber</span>CIT
      </span>
    </a>
  )
}
