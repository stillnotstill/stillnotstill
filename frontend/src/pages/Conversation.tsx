import { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../utils/api';
import type { Profile, Message } from '../types';
import { useAuth } from '../context/AuthContext';

interface ConversationData {
  other_user: Profile;
  messages: Message[];
  unread_count: number;
}

export default function Conversation() {
  const { userId } = useParams<{ userId: string }>();
  const { user } = useAuth();
  const [conversation, setConversation] = useState<ConversationData | null>(null);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (userId) {
      loadConversation();
    }
  }, [userId]);

  useEffect(() => {
    scrollToBottom();
  }, [conversation?.messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const loadConversation = async () => {
    try {
      const data = await api.getConversation(parseInt(userId!)) as ConversationData;
      setConversation(data);
    } catch (err) {
      console.error('Failed to load conversation:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !userId) return;

    setSending(true);
    try {
      const message = await api.sendMessage(parseInt(userId), newMessage.trim()) as Message;
      setConversation(prev => prev ? {
        ...prev,
        messages: [...prev.messages, message],
      } : null);
      setNewMessage('');
    } catch (err) {
      console.error('Failed to send message:', err);
    } finally {
      setSending(false);
    }
  };

  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner" />
      </div>
    );
  }

  if (!conversation) {
    return (
      <div className="empty-state">
        <h2>Conversation not found</h2>
        <Link to="/matches" className="btn btn-primary mt-2">
          Back to Matches
        </Link>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 200px)' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
        <Link to="/matches" className="btn btn-secondary" style={{ padding: '0.5rem 1rem' }}>
          Back
        </Link>
        <div style={{ flex: 1 }}>
          <h2 style={{ margin: 0 }}>{conversation.other_user.display_name}</h2>
          <p style={{ margin: 0, fontSize: '0.875rem' }}>{conversation.other_user.location}</p>
        </div>
      </div>

      {/* Messages */}
      <div
        className="card"
        style={{
          flex: 1,
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          padding: 0,
        }}
      >
        <div className="messages-list" style={{ flex: 1 }}>
          {conversation.messages.length === 0 ? (
            <div className="text-center" style={{ padding: '2rem' }}>
              <p>No messages yet. Say hi!</p>
              <p style={{ fontSize: '0.875rem', marginTop: '0.5rem' }}>
                Tip: Ask about something from their profile to start a meaningful conversation.
              </p>
            </div>
          ) : (
            conversation.messages.map(msg => (
              <div
                key={msg.id}
                className={`message ${msg.sender_id === user?.id ? 'message-sent' : 'message-received'}`}
              >
                <div>{msg.content}</div>
                <div className="message-time">{formatTime(msg.created_at)}</div>
              </div>
            ))
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <form onSubmit={handleSend} className="message-input">
          <input
            type="text"
            className="form-input"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Type a message..."
            disabled={sending}
          />
          <button type="submit" className="btn btn-primary" disabled={sending || !newMessage.trim()}>
            Send
          </button>
        </form>
      </div>
    </div>
  );
}
