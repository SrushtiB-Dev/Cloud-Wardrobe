import MainLayout from '../components/layout/MainLayout';
import HeroCarousel from '../components/common/HeroCarousel';
import ShopByCategory from '../components/home/ShopByCategory';
import TrendingNow from '../components/home/TrendingNow';
import ShopByOccasion from '../components/home/ShopByOccasion';
import NewlyAdded from '../components/home/NewlyAdded';
import HowRentingWorks from '../components/home/HowRentingWorks';
import LendYourClothes from '../components/home/LendYourClothes';
import TestimonialsSection from '../components/home/TestimonialsSection';
import NewsletterSection from '../components/home/NewsletterSection';
import { HERO_BANNERS } from '../data/mockHomepageData';

export default function HomePage() {
  return (
    <MainLayout>
      <HeroCarousel slides={HERO_BANNERS} />
      <ShopByCategory />
      <TrendingNow />
      <ShopByOccasion />
      <NewlyAdded />
      <HowRentingWorks />
      <LendYourClothes />
      <TestimonialsSection />
      <NewsletterSection />
    </MainLayout>
  );
}
