import Footer from "@/components/publicPage/Footer";
import Navbar from "@/components/publicPage/Navbar/Navbar";
import { Metadata } from "next";

export default async function MainLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="h-full antialiased scroll-smooth">
      <Navbar />
      {children}
      <Footer />
    </div>
  );
}

export const metadata: Metadata = {
  title: "Portfolio",
  description:
    "Explore Aboli's architectural portfolio featuring thoughtfully designed spaces and modern design concepts",
};
