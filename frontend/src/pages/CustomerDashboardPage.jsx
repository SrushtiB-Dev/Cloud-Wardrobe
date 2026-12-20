import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  User,
  Edit3,
  Heart,
  ShoppingBag,
  Calendar,
  Clock,
  History,
  CreditCard,
  PlusCircle,
  Shirt,
  CheckCircle2,
  XCircle,
  Inbox,
  Settings,
  IndianRupee,
  FileText,
  Mail,
  Phone,
  MapPin,
} from 'lucide-react';
import MainLayout from '../components/layout/MainLayout';
import ProfileEditor from '../components/dashboard/ProfileEditor';
import WishlistSection from '../components/dashboard/WishlistSection';
import CartSection from '../components/dashboard/CartSection';
import AddListingForm from '../components/dashboard/AddListingForm';
import MyListingsSection from '../components/dashboard/MyListingsSection';
import RentalsSection from '../components/dashboard/RentalsSection';
import OwnerRequestsSection from '../components/dashboard/OwnerRequestsSection';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useShop } from '../context/ShopContext';

const RENT_SECTIONS = [
  { id: 'my-requests', label: 'My Rental Requests', icon: Clock },
  { id: 'active-rentals', label: 'Active Rentals', icon: Calendar },
  { id: 'upcoming-rentals', label: 'Upcoming Rentals', icon: CheckCircle2 },
  { id: 'rental-history', label: 'Rental History', icon: History },
  { id: 'payments-refunds', label: 'Payments & Refunds', icon: CreditCard },
  { id: 'wishlist', label: 'Wishlist', icon: Heart },
  { id: 'cart', label: 'Cart', icon: ShoppingBag },
];

const LEND_SECTIONS = [
  { id: 'add-listing', label: 'Add New Listing', icon: PlusCircle },
  { id: 'my-listings', label: 'My Listed Clothes', icon: Shirt },
  { id: 'pending-approval', label: 'Pending Approval', icon: Clock },
  { id: 'approved-listings', label: 'Approved Listings', icon: CheckCircle2 },
  { id: 'rejected-listings', label: 'Rejected Listings', icon: XCircle },
  { id: 'incoming-requests', label: 'Incoming Rental Requests', icon: Inbox },
  { id: 'manage-rentals', label: 'Manage Rentals', icon: Settings },
  { id: 'my-earnings', label: 'My Earnings', icon: IndianRupee },
  { id: 'payout-history', label: 'Payout History', icon: FileText },
];

function EmptyDashboardState({ icon: Icon, title, description, ctaText, ctaTo, onCtaClick }) {
  return (
    <div className="bg-white rounded-2xl border border-charcoal/10 p-10 text-center shadow-card">
      <span className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-forest/10 text-forest mb-3">
        <Icon className="w-6 h-6" />
      </span>
      <h3 className="font-serif text-xl font-bold text-charcoal">{title}</h3>
      <p className="text-sm text-charcoal-muted mt-1.5 max-w-md mx-auto leading-relaxed">
        {description}
      </p>
      {ctaText && ctaTo && (
        <Link to={ctaTo} className="btn-primary mt-5">
          {ctaText}
        </Link>
      )}
      {ctaText && onCtaClick && (
        <button type="button" onClick={onCtaClick} className="btn-primary mt-5">
          {ctaText}
        </button>
      )}
    </div>
  );
}

export default function CustomerDashboardPage() {
  const { user } = useAuth();
  const { wishlistCount, cartCount } = useShop();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialTab = searchParams.get('tab') === 'lend' ? 'lend' : 'rent';
  const [activeTab, setActiveTab] = useState(initialTab);
  const [activeSection, setActiveSection] = useState(() => {
    const sec = searchParams.get('section');
    if (sec) return sec;
    return initialTab === 'lend' ? 'add-listing' : 'wishlist';
  });
  const [editingProfile, setEditingProfile] = useState(false);
  const [listedCount, setListedCount] = useState(0);

  useEffect(() => {
    let active = true;
    api
      .get('/products/my/listings', { params: { limit: 1 } })
      .then(({ data }) => {
        if (active && data?.pagination) {
          setListedCount(data.pagination.total || 0);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  // Sync URL query params if user navigates via Navbar ("Lend Clothes")
  useEffect(() => {
    const tabParam = searchParams.get('tab');
    const sectionParam = searchParams.get('section');
    if (tabParam === 'lend' || tabParam === 'rent') {
      setActiveTab(tabParam);
      if (sectionParam) {
        setActiveSection(sectionParam);
      } else {
        setActiveSection(tabParam === 'lend' ? 'add-listing' : 'wishlist');
      }
    }
  }, [searchParams]);

  const switchTab = (tab) => {
    const defaultSection = tab === 'lend' ? 'add-listing' : 'wishlist';
    setActiveTab(tab);
    setActiveSection(defaultSection);
    setSearchParams({ tab, section: defaultSection });
  };

  const selectSection = (sectionId) => {
    setActiveSection(sectionId);
    setSearchParams({ tab: activeTab, section: sectionId });
  };

  const initials = (user?.name || 'CW')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const locationSummary = [user?.address?.city, user?.address?.state].filter(Boolean).join(', ');
  const currentSections = activeTab === 'rent' ? RENT_SECTIONS : LEND_SECTIONS;

  return (
    <MainLayout>
      <div className="container-marketplace py-6 sm:py-10 space-y-6">
        {/* Top Overview Card */}
        <section className="bg-white rounded-2xl border border-charcoal/10 shadow-card p-5 sm:p-7">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            {/* Profile Summary */}
            <div className="flex items-start sm:items-center gap-4">
              {user?.profileImage ? (
                <img
                  src={user.profileImage}
                  alt={user.name}
                  className="w-16 h-16 rounded-full object-cover border-2 border-gold shrink-0"
                />
              ) : (
                <div className="w-16 h-16 rounded-full bg-forest text-ivory font-serif text-xl font-bold flex items-center justify-center border-2 border-gold shrink-0">
                  {initials}
                </div>
              )}

              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="font-serif text-2xl sm:text-3xl font-bold text-charcoal">
                    {user?.name}
                  </h1>
                  <span className="text-[11px] font-bold uppercase tracking-wider bg-forest/10 text-forest px-2.5 py-0.5 rounded-full">
                    Customer • Rent &amp; Lend
                  </span>
                </div>

                <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm text-charcoal-muted">
                  <span className="inline-flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-forest" />
                    {user?.email}
                  </span>
                  {user?.phone && (
                    <span className="inline-flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-forest" />
                      {user.phone}
                    </span>
                  )}
                  {locationSummary && (
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-forest" />
                      {locationSummary}
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setEditingProfile((prev) => !prev)}
                  className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-forest hover:text-gold-dark underline underline-offset-4"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  {editingProfile ? 'Close Profile Editor' : 'Edit Profile'}
                </button>
              </div>
            </div>

            {/* Quick Stats (Actual Data Only) */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 shrink-0">
              <div className="bg-ivory rounded-xl p-3.5 border border-charcoal/10 text-center">
                <p className="text-xl font-bold text-forest">0</p>
                <p className="text-[11px] font-medium text-charcoal-muted">Active Rentals</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('rent');
                  setActiveSection('wishlist');
                  setSearchParams({ tab: 'rent', section: 'wishlist' });
                }}
                className="bg-ivory rounded-xl p-3.5 border border-charcoal/10 text-center hover:border-forest transition-colors"
              >
                <p className="text-xl font-bold text-forest">{wishlistCount}</p>
                <p className="text-[11px] font-medium text-charcoal-muted">Wishlist Items</p>
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('rent');
                  setActiveSection('cart');
                  setSearchParams({ tab: 'rent', section: 'cart' });
                }}
                className="bg-ivory rounded-xl p-3.5 border border-charcoal/10 text-center hover:border-forest transition-colors"
              >
                <p className="text-xl font-bold text-forest">{cartCount}</p>
                <p className="text-[11px] font-medium text-charcoal-muted">Cart Items</p>
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('lend');
                  setActiveSection('my-listings');
                  setSearchParams({ tab: 'lend', section: 'my-listings' });
                }}
                className="bg-ivory rounded-xl p-3.5 border border-charcoal/10 text-center hover:border-forest transition-colors"
              >
                <p className="text-xl font-bold text-forest">{listedCount}</p>
                <p className="text-[11px] font-medium text-charcoal-muted">Listed Outfits</p>
              </button>
            </div>
          </div>
        </section>

        {/* Inline Edit Profile Panel */}
        {editingProfile && <ProfileEditor onClose={() => setEditingProfile(false)} />}

        {/* Unified RENT / LEND Main Tabs */}
        <div className="bg-white rounded-2xl border border-charcoal/10 shadow-card p-2 inline-flex w-full sm:w-auto gap-2">
          <button
            type="button"
            onClick={() => switchTab('rent')}
            className={`flex-1 sm:flex-initial px-6 py-2.5 rounded-xl text-sm font-bold tracking-wide transition-all ${
              activeTab === 'rent'
                ? 'bg-forest text-white shadow-sm'
                : 'text-charcoal hover:bg-ivory'
            }`}
          >
            RENT CLOTHES
          </button>
          <button
            type="button"
            onClick={() => switchTab('lend')}
            className={`flex-1 sm:flex-initial px-6 py-2.5 rounded-xl text-sm font-bold tracking-wide transition-all ${
              activeTab === 'lend'
                ? 'bg-forest text-white shadow-sm'
                : 'text-charcoal hover:bg-ivory'
            }`}
          >
            LEND CLOTHES
          </button>
        </div>

        {/* Sub-navigation + Active Section Content */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Sub-section Navigation */}
          <aside className="lg:col-span-3 bg-white rounded-2xl border border-charcoal/10 shadow-card p-3">
            <p className="px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-charcoal-light">
              {activeTab === 'rent' ? 'Renting Workspace' : 'Lending Workspace'}
            </p>
            <nav className="flex lg:flex-col gap-1 overflow-x-auto no-scrollbar pb-1 lg:pb-0">
              {currentSections.map(({ id, label, icon: Icon }) => {
                const isActive = activeSection === id;
                const badge =
                  id === 'wishlist'
                    ? wishlistCount
                    : id === 'cart'
                    ? cartCount
                    : null;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => selectSection(id)}
                    className={`flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-medium whitespace-nowrap transition-colors ${
                      isActive
                        ? 'bg-forest/10 text-forest font-semibold'
                        : 'text-charcoal hover:bg-ivory'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{label}</span>
                    </span>
                    {badge > 0 && (
                      <span className="bg-gold text-charcoal text-[10px] font-bold px-2 py-0.5 rounded-full">
                        {badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </aside>

          {/* Main Section Panel */}
          <div className="lg:col-span-9">
            {/* RENT SECTIONS */}
            {activeTab === 'rent' && activeSection === 'wishlist' && <WishlistSection />}
            {activeTab === 'rent' && activeSection === 'cart' && <CartSection />}
            {activeTab === 'rent' && activeSection === 'my-requests' && (
              <RentalsSection
                group="requests"
                emptyTitle="No Pending or Accepted Requests"
                emptyDescription="Submit a rental request on any approved outfit to track owner approval and payment readiness here."
              />
            )}
            {activeTab === 'rent' && activeSection === 'active-rentals' && (
              <RentalsSection
                group="active"
                emptyTitle="No Active Rentals"
                emptyDescription="Outfits you are currently wearing during an active rental period will appear here."
              />
            )}
            {activeTab === 'rent' && activeSection === 'upcoming-rentals' && (
              <RentalsSection
                group="upcoming"
                emptyTitle="No Upcoming Confirmed Rentals"
                emptyDescription="Confirmed rentals (after Phase 7 payment verification) will appear here with dispatch tracking."
              />
            )}
            {activeTab === 'rent' && activeSection === 'rental-history' && (
              <RentalsSection
                group="history"
                emptyTitle="No Past Rentals Yet"
                emptyDescription="Completed, cancelled, and declined rental requests will be recorded here."
              />
            )}
            {activeTab === 'rent' && activeSection === 'payments-refunds' && (
              <EmptyDashboardState
                icon={CreditCard}
                title="No Payments or Refunds Yet"
                description="Razorpay rental payments and refundable security deposit statuses will appear here once checkout is enabled in Phase 7."
              />
            )}

            {/* LEND SECTIONS */}
            {activeTab === 'lend' && activeSection === 'add-listing' && (
              <AddListingForm
                onSuccess={() => {
                  setListedCount((c) => c + 1);
                  selectSection('my-listings');
                }}
              />
            )}
            {activeTab === 'lend' && activeSection === 'my-listings' && (
              <MyListingsSection
                statusFilter="all"
                onAddNewClick={() => selectSection('add-listing')}
                onListingsLoaded={setListedCount}
              />
            )}
            {activeTab === 'lend' && activeSection === 'pending-approval' && (
              <MyListingsSection
                statusFilter="pending"
                onAddNewClick={() => selectSection('add-listing')}
              />
            )}
            {activeTab === 'lend' && activeSection === 'approved-listings' && (
              <MyListingsSection
                statusFilter="approved"
                onAddNewClick={() => selectSection('add-listing')}
              />
            )}
            {activeTab === 'lend' && activeSection === 'rejected-listings' && (
              <MyListingsSection
                statusFilter="rejected"
                onAddNewClick={() => selectSection('add-listing')}
              />
            )}
            {activeTab === 'lend' && activeSection === 'incoming-requests' && (
              <OwnerRequestsSection
                group="incoming"
                emptyTitle="No Incoming Rental Requests"
                emptyDescription="When fellow customers request to rent your approved outfits, you can accept or decline them here."
              />
            )}
            {activeTab === 'lend' && activeSection === 'manage-rentals' && (
              <OwnerRequestsSection
                group="managed"
                emptyTitle="No Managed Rentals Yet"
                emptyDescription="Accepted, confirmed, active, and completed rentals for your listed outfits will appear here."
              />
            )}
            {activeTab === 'lend' && activeSection === 'my-earnings' && (
              <div className="bg-white rounded-2xl border border-charcoal/10 p-6 sm:p-8 shadow-card space-y-4">
                <h3 className="font-serif text-xl font-bold text-charcoal">My Earnings</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="bg-ivory rounded-xl p-4 border border-charcoal/10">
                    <p className="text-xs text-charcoal-muted">Gross Rental Earnings</p>
                    <p className="text-2xl font-bold text-charcoal mt-1">₹0</p>
                  </div>
                  <div className="bg-ivory rounded-xl p-4 border border-charcoal/10">
                    <p className="text-xs text-charcoal-muted">Pending Net Earnings (90%)</p>
                    <p className="text-2xl font-bold text-forest mt-1">₹0</p>
                  </div>
                  <div className="bg-ivory rounded-xl p-4 border border-charcoal/10">
                    <p className="text-xs text-charcoal-muted">Settled Payouts</p>
                    <p className="text-2xl font-bold text-gold-dark mt-1">₹0</p>
                  </div>
                </div>
                <p className="text-xs text-charcoal-muted">
                  Cloud-Wardrobe charges a 10% platform commission on successful rental charges only
                  (excluding security deposits and delivery). Real earnings tracking will populate
                  after Phase 6.
                </p>
              </div>
            )}
            {activeTab === 'lend' && activeSection === 'payout-history' && (
              <EmptyDashboardState
                icon={FileText}
                title="No Payouts Recorded Yet"
                description="Admin-settled payouts with reference numbers and settlement dates will appear here."
              />
            )}
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
