import { useState, useEffect } from 'react';
import { api } from '../utils/api';
import type { Match } from '../types';

export default function Discover() {
  const [matches, setMatches] = useState<Match[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    loadMatches();
  }, []);

  const loadMatches = async () => {
    try {
      const data = await api.discover() as Match[];
      setMatches(data);
    } catch (err) {
      console.error('Failed to load matches:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (interested: boolean) => {
    if (!currentMatch) return;

    setActionLoading(true);
    try {
      const response = await api.matchAction(currentMatch.profile.id, interested) as { status: string; message: string };
      setMessage(response.message);

      // Move to next match
      setTimeout(() => {
        setCurrentIndex(prev => prev + 1);
        setMessage('');
      }, response.status === 'mutual_match' ? 2000 : 500);
    } catch (err) {
      console.error('Action failed:', err);
    } finally {
      setActionLoading(false);
    }
  };

  const currentMatch = matches[currentIndex];

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner" />
      </div>
    );
  }

  if (!currentMatch) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">&#128149;</div>
        <h2>No more profiles</h2>
        <p>
          {matches.length === 0
            ? "We don't have any compatible matches for you right now. Check back later!"
            : "You've seen everyone! Check back later for new profiles."}
        </p>
        <button onClick={loadMatches} className="btn btn-primary mt-2">
          Refresh
        </button>
      </div>
    );
  }

  const { profile, compatibility } = currentMatch;

  return (
    <div>
      {message && (
        <div
          className="card text-center"
          style={{
            background: message.includes('match') ? 'var(--color-success)' : 'var(--color-primary)',
            color: 'white',
            marginBottom: '1rem',
          }}
        >
          {message}
        </div>
      )}

      <div className="match-card">
        <div className="match-header">
          <div className="match-name">{profile.display_name}, {profile.age}</div>
          <div className="match-meta">{profile.location}</div>
        </div>

        <div className="match-body">
          {/* Compatibility Score */}
          <div className="compatibility-score">
            <div className="score-circle">
              <span className="score-value">{Math.round(compatibility.overall_score)}%</span>
            </div>
            <p style={{ fontWeight: 500, marginBottom: '0.5rem' }}>Compatibility Score</p>

            <div className="score-breakdown">
              <div className="score-item">
                <div className="score-item-label">Values</div>
                <div className="score-item-value">{Math.round(compatibility.values_score)}%</div>
              </div>
              <div className="score-item">
                <div className="score-item-label">Personality</div>
                <div className="score-item-value">{Math.round(compatibility.personality_score)}%</div>
              </div>
              <div className="score-item">
                <div className="score-item-label">Lifestyle</div>
                <div className="score-item-value">{Math.round(compatibility.lifestyle_score)}%</div>
              </div>
              <div className="score-item">
                <div className="score-item-label">Communication</div>
                <div className="score-item-value">{Math.round(compatibility.communication_score)}%</div>
              </div>
            </div>
          </div>

          {/* Why you might be compatible */}
          {compatibility.compatibility_reasons.length > 0 && (
            <div className="match-reasons">
              <h3 style={{ marginBottom: '0.5rem' }}>Why you might be compatible</h3>
              {compatibility.compatibility_reasons.map((reason, i) => (
                <div key={i} className="match-reason">
                  <span>&#10003;</span>
                  <span>{reason}</span>
                </div>
              ))}
            </div>
          )}

          {/* Bio */}
          <div className="match-bio">
            <h3 style={{ marginBottom: '0.5rem' }}>About {profile.display_name}</h3>
            <p style={{ color: 'var(--color-text)' }}>{profile.bio}</p>
          </div>

          {/* Values */}
          {profile.core_values && profile.core_values.length > 0 && (
            <div style={{ marginBottom: '1rem' }}>
              <h3 style={{ marginBottom: '0.5rem' }}>Values</h3>
              <div className="checkbox-group">
                {profile.core_values.map(v => (
                  <span key={v} className="checkbox-item selected" style={{ cursor: 'default' }}>
                    {v}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Interests */}
          {profile.interests && profile.interests.length > 0 && (
            <div style={{ marginBottom: '1rem' }}>
              <h3 style={{ marginBottom: '0.5rem' }}>Interests</h3>
              <div className="checkbox-group">
                {profile.interests.map(i => (
                  <span key={i} className="checkbox-item" style={{ cursor: 'default' }}>
                    {i}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Prompts */}
          {profile.prompts && profile.prompts.length > 0 && (
            <div>
              {profile.prompts.map((prompt, i) => (
                <div key={i} className="card" style={{ background: 'var(--color-bg)' }}>
                  <p style={{ fontWeight: 500, marginBottom: '0.5rem' }}>{prompt.question}</p>
                  <p style={{ color: 'var(--color-text)' }}>{prompt.answer}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="match-actions">
        <button
          onClick={() => handleAction(false)}
          className="btn btn-secondary"
          disabled={actionLoading}
        >
          Pass
        </button>
        <button
          onClick={() => handleAction(true)}
          className="btn btn-success"
          disabled={actionLoading}
        >
          Interested
        </button>
      </div>

      <p className="text-center mt-2" style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>
        {currentIndex + 1} of {matches.length} compatible profiles
      </p>
    </div>
  );
}
