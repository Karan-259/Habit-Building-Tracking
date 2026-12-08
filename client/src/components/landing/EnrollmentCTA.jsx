import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';

export default function EnrollmentCTA() {
  const [email, setEmail] = useState('');
  const [demoLoading, setDemoLoading] = useState(false);
  const { user, loginDemo } = useAuth();
  const navigate = useNavigate();

  function handleEnrollSubmit(e) {
    e.preventDefault();
    if (user) {
      navigate('/dashboard');
      return;
    }
    const query = email.trim() ? `?email=${encodeURIComponent(email.trim())}` : '';
    navigate(`/register${query}`);
  }

  async function handleDemoClick() {
    setDemoLoading(true);
    try {
      await loginDemo();
      navigate('/dashboard');
    } finally {
      setDemoLoading(false);
    }
  }

  return (
    <section id="enroll" style={{ padding: '40px 0 64px' }}>
      <div className="container">
        <div
          className="card"
          style={{
            padding: '36px 28px',
            background: 'linear-gradient(135deg, #0F172A 0%, #1E1B4B 100%)',
            borderColor: '#312E81',
            color: '#ffffff',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 24,
          }}
        >
          <div style={{ maxWidth: 460 }}>
            <h2 style={{ fontSize: '1.75rem', margin: '0 0 8px', color: '#fff' }}>
              Start tracking your habits today
            </h2>
            <p style={{ margin: 0, fontSize: '0.95rem', color: '#CBD5E1' }}>
              Create a free account or open the pre-seeded demo workspace.
            </p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, flex: '1 1 320px', maxWidth: 460 }}>
            <form onSubmit={handleEnrollSubmit} style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              {!user && (
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="input"
                  style={{ flex: '1 1 200px', background: '#fff' }}
                />
              )}
              <button type="submit" className="btn btn-primary">
                {user ? 'Go to Dashboard' : 'Create Account'}
                <ArrowRight size={16} />
              </button>
              {!user && (
                <button
                  type="button"
                  onClick={handleDemoClick}
                  disabled={demoLoading}
                  className="btn btn-secondary"
                >
                  {demoLoading ? 'Loading...' : 'Demo'}
                </button>
              )}
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
