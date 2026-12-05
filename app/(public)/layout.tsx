import Footer from '@/components/publicPage/Footer';
import Navbar from '@/components/publicPage/Navbar/Navbar';

export default async function MainLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="h-full antialiased scroll-smooth">
      <Navbar />
      {children}
      <Footer />
    </div>
  );
}
