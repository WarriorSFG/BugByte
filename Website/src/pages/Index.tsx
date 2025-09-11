import NavigationHeader from "@/components/NavigationHeader";
import HeroSection from "@/components/HeroSection";
import DashboardSection from "@/components/DashboardSection";
import FeaturesSection from "@/components/FeaturesSection";

const Index = () => {
  return (
    <div className="min-h-screen">
      <NavigationHeader />
      <HeroSection />
      <DashboardSection />
      <FeaturesSection />
    </div>
  );
};

export default Index;
