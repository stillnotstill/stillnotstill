import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../utils/api';
import type { Match, Conversation } from '../types';

export default function Matches() {
  const [matches, setMatches] = useState<Match[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'matches' | 'messages'>('matches');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [matchesData, convoData] = await Promise.all([
        api.getMatches() as Promise<Match[]>,
        api.getConversations() as Promise<Conversation[]>,
      ]);
      setMatches(matchesData);
      setConversations(convoData);
    } catch (err) {
      console.error('Failed to load data:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner" />
      </div>
    );
  }

  return (
    <div>
      <h1 style={{ marginBottom: '1rem' }}>Connections</h1>

      {/* Tabs */}
      <div className="flex gap-1" style={{ marginBottom: '1.5rem' }}>
        <button
          className={`btn ${tab === 'matches' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setTab('matches')}
        >
          Matches ({matches.length})
        </button>
        <button
          className={`btn ${tab === 'messages' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setTab('messages')}
        >
          Messages ({conversations.filter(c => c.unread_count > 0).length} new)
        </button>
      </div>

      {/* Matches Tab */}
      {tab === 'matches' && (
        <>
          {matches.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">&#128149;</div>
              <h2>No matches yet</h2>
              <p>Keep exploring! When you and someone else both express interest, you'll see them here.</p>
              <Link to="/discover" className="btn btn-primary mt-2">
                Discover People
              </Link>
            </div>
          ) : (
            <div>
              {matches.map(match => (
                <Link
                  key={match.profile.id}
                  to={`/messages/${match.profile.id}`}
                  style={{ textDecoration: 'none', color: 'inherit' }}
                >
                  <div className="card" style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                    <div
                      style={{
                        width: 60,
                        height: 60,
                        borderRadius: '50%',
                        background: 'linear-gradient(135deg, var(--color-primary), var(--color-secondary))',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'white',
                        fontWeight: 600,
                        fontSize: '1.5rem',
                      }}
                    >
                      {match.profile.display_name[0].toUpperCase()}
                    </div>
                    <div style={{ flex: 1 }}>
                      <h3>{match.profile.display_name}, {match.profile.age}</h3>
                      <p style={{ fontSize: '0.875rem' }}>{match.profile.location}</p>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div
                        style={{
                          background: 'var(--color-success)',
                          color: 'white',
                          padding: '0.25rem 0.5rem',
                          borderRadius: '1rem',
                          fontSize: '0.75rem',
                          fontWeight: 600,
                        }}
                      >
                        {Math.round(match.compatibility.overall_score)}% match
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </>
      )}

      {/* Messages Tab */}
      {tab === 'messages' && (
        <>
          {conversations.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">&#128172;</div>
              <h2>No conversations yet</h2>
              <p>Start a conversation with one of your matches!</p>
            </div>
          ) : (
            <div>
              {conversations.map(convo => (
                <Link
                  key={convo.user.id}
                  to={`/messages/${convo.user.id}`}
                  style={{ textDecoration: 'none', color: 'inherit' }}
                >
                  <div
                    className="card"
                    style={{
                      display: 'flex',
                      gap: '1rem',
                      alignItems: 'center',
                      background: convo.unread_count > 0 ? 'var(--color-bg)' : 'var(--color-surface)',
                    }}
                  >
                    <div
                      style={{
                        width: 50,
                        height: 50,
                        borderRadius: '50%',
                        background: 'linear-gradient(135deg, var(--color-primary), var(--color-secondary))',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'white',
                        fontWeight: 600,
                      }}
                    >
                      {convo.user.display_name[0].toUpperCase()}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <h3 style={{ fontSize: '1rem' }}>{convo.user.display_name}</h3>
                      {convo.last_message && (
                        <p
                          style={{
                            fontSize: '0.875rem',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}
                        >
                          {convo.last_message.content}
                        </p>
                      )}
                    </div>
                    {convo.unread_count > 0 && (
                      <div
                        style={{
                          background: 'var(--color-secondary)',
                          color: 'white',
                          width: 24,
                          height: 24,
                          borderRadius: '50%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '0.75rem',
                          fontWeight: 600,
                        }}
                      >
                        {convo.unread_count}
                      </div>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
