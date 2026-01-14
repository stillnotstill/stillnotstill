import { useState, useEffect } from 'react';
import { api } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import type { Profile as ProfileType } from '../types';

export default function Profile() {
  const { user, logout, refreshUser } = useAuth();
  const [profile, setProfile] = useState<ProfileType | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [editBio, setEditBio] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const data = await api.getProfile() as ProfileType;
      setProfile(data);
      setEditBio(data.bio);
    } catch (err) {
      console.error('Failed to load profile:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveBio = async () => {
    setSaving(true);
    try {
      await api.updateProfile({ bio: editBio });
      setProfile(prev => prev ? { ...prev, bio: editBio } : null);
      setEditing(false);
      await refreshUser();
    } catch (err) {
      console.error('Failed to save:', err);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="empty-state">
        <h2>Profile not found</h2>
      </div>
    );
  }

  return (
    <div>
      <div className="card text-center" style={{ marginBottom: '1.5rem' }}>
        <div
          style={{
            width: 100,
            height: 100,
            borderRadius: '50%',
            background: 'linear-gradient(135deg, var(--color-primary), var(--color-secondary))',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            fontWeight: 700,
            fontSize: '2.5rem',
            margin: '0 auto 1rem',
          }}
        >
          {profile.display_name[0].toUpperCase()}
        </div>
        <h1 style={{ marginBottom: '0.25rem' }}>{profile.display_name}, {profile.age}</h1>
        <p>{profile.location}</p>
        <div
          style={{
            display: 'inline-block',
            padding: '0.25rem 0.75rem',
            background: profile.is_complete ? 'var(--color-success)' : 'var(--color-warning)',
            color: 'white',
            borderRadius: '1rem',
            fontSize: '0.75rem',
            fontWeight: 500,
            marginTop: '0.5rem',
          }}
        >
          {profile.is_complete ? 'Profile Complete' : 'Profile Incomplete'}
        </div>
      </div>

      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h3>About Me</h3>
          <button
            className="btn btn-secondary"
            style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}
            onClick={() => setEditing(!editing)}
          >
            {editing ? 'Cancel' : 'Edit'}
          </button>
        </div>
        {editing ? (
          <>
            <textarea
              className="form-textarea"
              value={editBio}
              onChange={(e) => setEditBio(e.target.value)}
              maxLength={2000}
            />
            <button
              className="btn btn-primary mt-1"
              onClick={handleSaveBio}
              disabled={saving}
            >
              {saving ? 'Saving...' : 'Save'}
            </button>
          </>
        ) : (
          <p style={{ color: 'var(--color-text)' }}>{profile.bio}</p>
        )}
      </div>

      {profile.core_values && profile.core_values.length > 0 && (
        <div className="card">
          <h3 style={{ marginBottom: '0.75rem' }}>My Values</h3>
          <div className="checkbox-group">
            {profile.core_values.map(v => (
              <span key={v} className="checkbox-item selected" style={{ cursor: 'default' }}>
                {v}
              </span>
            ))}
          </div>
        </div>
      )}

      {profile.interests && profile.interests.length > 0 && (
        <div className="card">
          <h3 style={{ marginBottom: '0.75rem' }}>My Interests</h3>
          <div className="checkbox-group">
            {profile.interests.map(i => (
              <span key={i} className="checkbox-item" style={{ cursor: 'default' }}>
                {i}
              </span>
            ))}
          </div>
        </div>
      )}

      {profile.life_goals && (
        <div className="card">
          <h3 style={{ marginBottom: '0.75rem' }}>Life Goals</h3>
          <div style={{ display: 'grid', gap: '0.5rem' }}>
            {profile.life_goals.relationship_type && (
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--color-text-secondary)' }}>Looking for</span>
                <span style={{ fontWeight: 500 }}>{profile.life_goals.relationship_type}</span>
              </div>
            )}
            {profile.life_goals.wants_children && (
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--color-text-secondary)' }}>Children</span>
                <span style={{ fontWeight: 500 }}>{profile.life_goals.wants_children}</span>
              </div>
            )}
            {profile.life_goals.career_ambition && (
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--color-text-secondary)' }}>Career ambition</span>
                <span style={{ fontWeight: 500 }}>{profile.life_goals.career_ambition}</span>
              </div>
            )}
          </div>
        </div>
      )}

      {profile.communication_style && (
        <div className="card">
          <h3 style={{ marginBottom: '0.75rem' }}>Communication Style</h3>
          <div style={{ display: 'grid', gap: '0.5rem' }}>
            {profile.communication_style.love_language && (
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--color-text-secondary)' }}>Love language</span>
                <span style={{ fontWeight: 500 }}>{profile.communication_style.love_language}</span>
              </div>
            )}
            {profile.communication_style.texting_style && (
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--color-text-secondary)' }}>Texting style</span>
                <span style={{ fontWeight: 500 }}>{profile.communication_style.texting_style.replace('_', ' ')}</span>
              </div>
            )}
            {profile.communication_style.conflict_style && (
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--color-text-secondary)' }}>Conflict style</span>
                <span style={{ fontWeight: 500 }}>{profile.communication_style.conflict_style.replace(/_/g, ' ')}</span>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="card">
        <h3 style={{ marginBottom: '0.75rem' }}>Account</h3>
        <p style={{ marginBottom: '1rem' }}>{user?.email}</p>
        <button className="btn btn-danger btn-block" onClick={logout}>
          Sign Out
        </button>
      </div>
    </div>
  );
}
