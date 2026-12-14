import AnnouncementBar from './AnnouncementBar';
import Navbar from './Navbar';
import CategoryNav from './CategoryNav';
import Footer from './Footer';
import MobileBottomNav from './MobileBottomNav';

export default function MainLayout({ children }) {
  return (
    <div className="min-h-screen flex flex-col bg-ivory text-charcoal">
      <AnnouncementBar />
      <Navbar />
      <CategoryNav />
      <main className="flex-1">{children}</main>
      <Footer />
      <MobileBottomNav />
    </div>
  );
}
