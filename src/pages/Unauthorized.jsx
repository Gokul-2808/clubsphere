
import { Link } from 'react-router'
import { ShieldAlert } from 'lucide-react'

export default function Unauthorized() {
  return (
    <main className="cs-route-loading">
      <div style={{ textAlign: 'center', maxWidth: '420px' }}>
        <ShieldAlert
          size={48}
          color="#6366f1"
          style={{ margin: '0 auto 16px' }}
        />

        <h1 style={{ fontSize: '28px', marginBottom: '10px' }}>
          Access Denied
        </h1>

        <p style={{ color: '#64748b', marginBottom: '22px' }}>
          Your account does not have permission to access this workspace.
        </p>

        <Link to="/" style={{ color: '#6366f1', fontWeight: 600 }}>
          Return to Home
        </Link>
      </div>
    </main>
  )
}
