import { Link } from 'react-router-dom';
import { ArrowLeft, Layers } from 'lucide-react';
import MainLayout from '../components/layout/MainLayout';

export default function PlaceholderRoutePage({ title, phase, description }) {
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
            <div className="mt-7">
              <Link to="/" className="btn-primary">
                <ArrowLeft className="w-4 h-4" />
                Back to Homepage
              </Link>
            </div>
          </div>
        </div>
      </section>
    </MainLayout>
  );
}
