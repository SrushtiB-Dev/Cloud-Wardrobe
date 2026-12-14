import { useState } from 'react';
import { Mail, CheckCircle2 } from 'lucide-react';

export default function NewsletterSection() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitted(true);
    setEmail('');
  };

  return (
    <section className="py-12 sm:py-16">
      <div className="container-marketplace">
        <div className="bg-white rounded-2xl border border-charcoal/10 shadow-card p-7 sm:p-10 lg:p-12 text-center max-w-4xl mx-auto">
          <span className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-forest/10 text-forest mb-4">
            <Mail className="w-5 h-5" />
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-charcoal">
            Join the Cloud-Wardrobe Edit
          </h2>
          <p className="text-sm sm:text-base text-charcoal-muted mt-2 max-w-xl mx-auto">
            Get early access to newly approved designer drops, festive rental offers, and lender
            tips.
          </p>

          {submitted ? (
            <div className="mt-6 inline-flex items-center gap-2 bg-forest/10 text-forest px-5 py-3 rounded-lg text-sm font-medium">
              <CheckCircle2 className="w-4 h-4" />
              <span>Thank you for subscribing! Watch your inbox for curated drops.</span>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="mt-6 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 max-w-lg mx-auto"
            >
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                aria-label="Email address for newsletter"
                className="flex-1 px-4 py-3 bg-ivory border border-charcoal/15 rounded-lg text-sm text-charcoal placeholder:text-charcoal-light focus:outline-none focus:border-forest"
              />
              <button type="submit" className="btn-primary py-3 px-6 shrink-0">
                Subscribe
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
