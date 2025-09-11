import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Leaf, Cpu, Satellite, MapPin, Navigation } from "lucide-react";
import heroImage from "@/assets/hero-agriculture.jpg";

const HeroSection = () => {
  const [isLocating, setIsLocating] = useState(false);
  const [locationGranted, setLocationGranted] = useState(false);

  const handleLocationAccess = () => {
    setIsLocating(true);
    
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          console.log('Location granted:', position.coords);
          setLocationGranted(true);
          setIsLocating(false);
          // Here you would typically initialize the platform with location data
        },
        (error) => {
          console.error('Location access denied:', error);
          setIsLocating(false);
          // Handle location denial gracefully
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
      );
    } else {
      setIsLocating(false);
      alert('Geolocation is not supported by this browser.');
    }
  };
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-gradient-field">
      {/* Background Image */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-20"
        style={{ backgroundImage: `url(${heroImage})` }}
      />
      
      {/* Overlay Gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/80 via-primary/60 to-primary-dark/80" />
      
      {/* Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <div className="mb-8">
          <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 leading-tight">
            AI-Driven 
            <span className="bg-gradient-sky bg-clip-text text-transparent"> Precision</span>
            <br />Agriculture
          </h1>
          <p className="text-xl md:text-2xl text-white/90 mb-8 max-w-4xl mx-auto leading-relaxed">
            Revolutionizing farming with hyperspectral imaging, IoT sensors, and advanced AI models. 
            From reactive firefighting to proactive, data-driven crop management.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-6 justify-center mb-12">
          <Button 
            variant="hero" 
            size="lg" 
            className="text-lg px-8 py-4"
            onClick={handleLocationAccess}
            disabled={isLocating}
          >
            {isLocating ? (
              <>
                <Navigation className="w-5 h-5 mr-2 animate-spin" />
                Locating...
              </>
            ) : locationGranted ? (
              <>
                <MapPin className="w-5 h-5 mr-2" />
                Enter Platform
              </>
            ) : (
              <>
                <Navigation className="w-5 h-5 mr-2" />
                Grant Location Access
              </>
            )}
          </Button>
          <Button variant="sky" size="lg" className="text-lg px-8 py-4">
            <Satellite className="w-5 h-5 mr-2" />
            Learn More
          </Button>
        </div>

        {/* Feature Cards */}
        <div className="grid md:grid-cols-3 gap-6 mt-16">
          <Card className="p-6 bg-white/95 backdrop-blur-sm shadow-crop hover:shadow-tech transition-spring hover:scale-105">
            <div className="w-12 h-12 bg-gradient-earth rounded-lg flex items-center justify-center mb-4 mx-auto">
              <Leaf className="w-6 h-6 text-white" />
            </div>
            <h3 className="text-xl font-semibold text-foreground mb-3">Hyperspectral Analysis</h3>
            <p className="text-muted-foreground">
              Advanced imaging technology detects crop stress, diseases, and nutrient deficiencies before they're visible to the naked eye.
            </p>
          </Card>

          <Card className="p-6 bg-white/95 backdrop-blur-sm shadow-crop hover:shadow-tech transition-spring hover:scale-105">
            <div className="w-12 h-12 bg-gradient-tech rounded-lg flex items-center justify-center mb-4 mx-auto">
              <Cpu className="w-6 h-6 text-white" />
            </div>
            <h3 className="text-xl font-semibold text-foreground mb-3">AI-Powered Insights</h3>
            <p className="text-muted-foreground">
              CNN and LSTM models analyze temporal patterns to predict pest outbreaks and optimize resource allocation.
            </p>
          </Card>

          <Card className="p-6 bg-white/95 backdrop-blur-sm shadow-crop hover:shadow-tech transition-spring hover:scale-105">
            <div className="w-12 h-12 bg-gradient-sky rounded-lg flex items-center justify-center mb-4 mx-auto">
              <Satellite className="w-6 h-6 text-white" />
            </div>
            <h3 className="text-xl font-semibold text-foreground mb-3">IoT Integration</h3>
            <p className="text-muted-foreground">
              Real-time environmental monitoring through soil moisture, temperature, and humidity sensors across your fields.
            </p>
          </Card>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;