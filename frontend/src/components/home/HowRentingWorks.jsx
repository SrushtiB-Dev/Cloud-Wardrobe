import { CalendarCheck, ShieldCheck, Sparkles, RotateCcw } from 'lucide-react';
import SectionHeader from '../common/SectionHeader';
import { HOW_IT_WORKS_STEPS } from '../../data/mockHomepageData';

const STEP_ICONS = [CalendarCheck, ShieldCheck, Sparkles, RotateCcw];

export default function HowRentingWorks() {
  return (
    <section id="how-it-works" className="py-12 sm:py-16">
      <div className="container-marketplace">
        <SectionHeader
          eyebrow="Simple & Transparent"
          title="How Renting Works"
          subtitle="Renting from a fellow customer is safe, verified, and effortless."
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {HOW_IT_WORKS_STEPS.map((item, idx) => {
            const Icon = STEP_ICONS[idx] || Sparkles;
            return (
              <div
                key={item.step}
                className="bg-white rounded-xl p-6 border border-charcoal/10 shadow-card flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="w-11 h-11 rounded-lg bg-forest/10 text-forest flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </span>
                    <span className="font-serif text-2xl font-bold text-gold/80">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="font-serif text-lg font-bold text-charcoal">{item.title}</h3>
                  <p className="text-sm text-charcoal-muted leading-relaxed mt-2">
                    {item.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
