import { useState, useEffect } from 'react';
import { Sparkles, ChevronLeft, ChevronRight } from 'lucide-react';
import { ANNOUNCEMENTS } from '../../data/mockHomepageData';

export default function AnnouncementBar() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % ANNOUNCEMENTS.length);
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  const prevSlide = () =>
    setIndex((prev) => (prev - 1 + ANNOUNCEMENTS.length) % ANNOUNCEMENTS.length);
  const nextSlide = () => setIndex((prev) => (prev + 1) % ANNOUNCEMENTS.length);

  return (
    <div className="bg-forest text-ivory text-xs sm:text-sm py-2 px-4 border-b border-gold/25">
      <div className="container-marketplace flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={prevSlide}
          aria-label="Previous announcement"
          className="p-1 text-ivory/75 hover:text-gold transition-colors hidden sm:inline-flex"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
        </button>

        <p className="flex items-center justify-center gap-2 text-center mx-auto font-medium tracking-wide truncate">
          <Sparkles className="w-3.5 h-3.5 text-gold shrink-0" />
          <span className="truncate">{ANNOUNCEMENTS[index]}</span>
        </p>

        <button
          type="button"
          onClick={nextSlide}
          aria-label="Next announcement"
          className="p-1 text-ivory/75 hover:text-gold transition-colors hidden sm:inline-flex"
        >
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
