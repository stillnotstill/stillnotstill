import { Link } from 'react-router-dom';

export default function Landing() {
  return (
    <div className="text-center" style={{ paddingTop: '3rem' }}>
      <h1 style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>Resonance</h1>
      <p style={{ fontSize: '1.25rem', maxWidth: '400px', margin: '0 auto 2rem' }}>
        A dating app that actually wants you to find love.
      </p>

      <div className="card" style={{ textAlign: 'left', marginBottom: '2rem' }}>
        <h3 style={{ marginBottom: '1rem' }}>Our Philosophy</h3>
        <ul style={{ listStyle: 'none', padding: 0 }}>
          <li style={{ padding: '0.5rem 0', display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
            <span style={{ color: 'var(--color-success)' }}>&#10003;</span>
            <span><strong>Genuine matching</strong> - We optimize for compatibility, not engagement</span>
          </li>
          <li style={{ padding: '0.5rem 0', display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
            <span style={{ color: 'var(--color-success)' }}>&#10003;</span>
            <span><strong>No artificial scarcity</strong> - See all your compatible matches</span>
          </li>
          <li style={{ padding: '0.5rem 0', display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
            <span style={{ color: 'var(--color-success)' }}>&#10003;</span>
            <span><strong>Transparent scoring</strong> - Know why you're matched</span>
          </li>
          <li style={{ padding: '0.5rem 0', display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
            <span style={{ color: 'var(--color-success)' }}>&#10003;</span>
            <span><strong>Privacy first</strong> - We never sell your data</span>
          </li>
        </ul>
      </div>

      <div className="card" style={{ textAlign: 'left', marginBottom: '2rem' }}>
        <h3 style={{ marginBottom: '1rem' }}>How We Match</h3>
        <p style={{ marginBottom: '1rem' }}>
          Our algorithm weighs what actually matters for long-term relationships:
        </p>
        <div style={{ display: 'grid', gap: '0.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>Values & Life Goals</span>
            <span style={{ fontWeight: 600 }}>30%</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>Personality Compatibility</span>
            <span style={{ fontWeight: 600 }}>25%</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>Lifestyle Match</span>
            <span style={{ fontWeight: 600 }}>20%</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>Communication Style</span>
            <span style={{ fontWeight: 600 }}>15%</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>Shared Interests</span>
            <span style={{ fontWeight: 600 }}>10%</span>
          </div>
        </div>
        <p style={{ fontSize: '0.875rem', marginTop: '1rem', fontStyle: 'italic' }}>
          Note: Shared hobbies are nice, but they don't predict relationship success - that's why they're weighted lowest.
        </p>
      </div>

      <div className="flex gap-2" style={{ justifyContent: 'center' }}>
        <Link to="/register" className="btn btn-primary">
          Get Started
        </Link>
        <Link to="/login" className="btn btn-secondary">
          Sign In
        </Link>
      </div>
    </div>
  );
}
