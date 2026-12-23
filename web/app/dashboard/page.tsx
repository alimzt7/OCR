import { HeroSection } from "../_components/hero-section";
import { OcrWorkspace } from "../_components/ocr-workspace";
import { SidebarNavigation, TopBar } from "../_components/sidebar-navigation";
import { SiteFooter } from "../_components/site-footer";

export default function DashboardPage() {
  return (
    <div className="min-h-screen bg-[#dfece1] text-[#12352d]">
      <SidebarNavigation />
      <div className="lg:pr-[250px]">
        <TopBar />
        <main
          id="top"
          className="mx-auto max-w-[1180px] px-5 pb-20 pt-8 sm:px-8 sm:pt-11 xl:px-12"
        >
          <HeroSection />
          <OcrWorkspace />
          <SiteFooter />
        </main>
      </div>
    </div>
  );
}
