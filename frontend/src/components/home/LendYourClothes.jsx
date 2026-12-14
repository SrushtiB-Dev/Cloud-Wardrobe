import PromoBanner from '../common/PromoBanner';

export default function LendYourClothes() {
  return (
    <section className="py-6 sm:py-10">
      <div className="container-marketplace">
        <PromoBanner
          eyebrow="Monetize Your Wardrobe"
          title="Lend Your Clothes & Earn 90% of Every Rental"
          description="Have designer ethnic wear, formal suits, or occasion outfits sitting in your closet? List them on Cloud-Wardrobe in minutes. One customer account lets you both rent and lend."
          ctaText="Start Lending Today"
          ctaLink="/dashboard?tab=add-clothing"
          image="https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=900&q=80"
          highlights={[
            'Only 10% platform commission on rental charges',
            'Security deposit protects every booking',
            'Admin-approved listings build renter trust',
            'Accept or decline rental requests anytime',
          ]}
        />
      </div>
    </section>
  );
}
