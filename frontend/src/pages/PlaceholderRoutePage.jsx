import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Layers, LogOut } from 'lucide-react';
import MainLayout from '../components/layout/MainLayout';
import { useAuth } from '../context/AuthContext';

export default function PlaceholderRoutePage({ title, phase, description }) {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <MainLayout>
      <section className="py-16 sm:py-24">
        <div className="container-marketplace max-w-2xl text-center">
          <div className="bg-white rounded-2xl border border-charcoal/10 shadow-card p-8 sm:p-12">
            <span className="inline-flex items-center gap-1.5 bg-forest/10 text-forest text-xs font-semibold px-3 py-1 rounded-full mb-4">
              <Layers className="w-3.5 h-3.5" />
              Scheduled for {phase}
            </span>
            <h1 className="font-serif text-3xl font-bold text-charcoal">{title}</h1>
            <p className="text-sm sm:text-base text-charcoal-muted mt-3 leading-relaxed">
              {description}
            </p>

            {isAuthenticated && user && (
              <div className="mt-5 p-4 rounded-xl bg-ivory border border-charcoal/10 text-sm text-charcoal">
                Signed in as <span className="font-semibold">{user.name}</span> ({user.email}) •{' '}
                <span className="uppercase text-xs font-bold text-forest">{user.role}</span>
              </div>
            )}

            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <Link to="/" className="btn-primary">
                <ArrowLeft className="w-4 h-4" />
                Back to Homepage
              </Link>
              {isAuthenticated && (
                <button type="button" onClick={handleLogout} className="btn-secondary">
                  <LogOut className="w-4 h-4" />
                  Sign Out
                </button>
              )}
            </div>
          </div>
        </div>
      </section>
    </MainLayout>
  );
}
