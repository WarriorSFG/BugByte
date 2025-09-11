import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  Camera, 
  Brain, 
  Satellite, 
  Database, 
  Navigation, 
  Target,
  ArrowRight,
  Layers,
  LineChart,
  Shield
} from "lucide-react";

const FeaturesSection = () => {
  const features = [
    {
      icon: Camera,
      title: "Hyperspectral Imaging",
      description: "Advanced spectral analysis from drones, satellites, and handheld sensors",
      details: [
        "NDVI, GNDVI, SAVI, NDWI indices",
        "Noise reduction algorithms", 
        "Band selection optimization",
        "Real-time processing"
      ],
      gradient: "gradient-earth"
    },
    {
      icon: Brain,
      title: "AI Model Suite",
      description: "CNN and LSTM models for classification and temporal pattern analysis",
      details: [
        "Crop disease classification",
        "Nutrient deficiency detection",
        "Pest outbreak prediction",
        "Drought stress forecasting"
      ],
      gradient: "gradient-tech"
    },
    {
      icon: Database,
      title: "Data Fusion Platform",
      description: "Intelligent integration of spectral and environmental data streams",
      details: [
        "Multi-sensor correlation",
        "Historical data alignment",
        "Real-time data processing",
        "Cloud-based storage"
      ],
      gradient: "gradient-sky"
    },
    {
      icon: Target,
      title: "Precision Actions",
      description: "Targeted recommendations for optimal resource utilization",
      details: [
        "Variable rate irrigation",
        "Selective pesticide application",
        "Nutrient zone mapping",
        "Harvest optimization"
      ],
      gradient: "gradient-field"
    }
  ];

  const capabilities = [
    { icon: Layers, title: "Multi-spectral Analysis", description: "Process data from multiple spectral bands simultaneously" },
    { icon: LineChart, title: "Temporal Modeling", description: "Track changes over time to predict future conditions" },
    { icon: Shield, title: "Early Detection", description: "Identify issues before they become visible to the naked eye" },
    { icon: Navigation, title: "Real-time Processing", description: "Get insights as data streams in from sensors" }
  ];

  return (
    <section id="features" className="py-20 bg-muted/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
            Advanced Agricultural Intelligence
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Cutting-edge technology modules that transform raw field data into actionable farming insights
          </p>
        </div>

        {/* Main Features Grid */}
        <div className="grid md:grid-cols-2 gap-8 mb-16">
          {features.map((feature, index) => (
            <Card key={index} className="group shadow-crop hover:shadow-tech transition-spring hover:scale-105">
              <CardHeader>
                <div className={`w-16 h-16 bg-${feature.gradient} rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-spring`}>
                  <feature.icon className="w-8 h-8 text-white" />
                </div>
                <CardTitle className="text-2xl text-foreground">{feature.title}</CardTitle>
                <CardDescription className="text-base">{feature.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3 mb-6">
                  {feature.details.map((detail, idx) => (
                    <li key={idx} className="flex items-center gap-3 text-muted-foreground">
                      <ArrowRight className="w-4 h-4 text-primary flex-shrink-0" />
                      {detail}
                    </li>
                  ))}
                </ul>
                <Button variant="outline" className="w-full group-hover:bg-primary group-hover:text-primary-foreground transition-smooth">
                  Learn More
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Capabilities Row */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {capabilities.map((capability, index) => (
            <Card key={index} className="text-center shadow-earth hover:shadow-crop transition-spring">
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-gradient-earth rounded-lg flex items-center justify-center mb-4 mx-auto">
                  <capability.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="font-semibold text-foreground mb-2">{capability.title}</h3>
                <p className="text-sm text-muted-foreground">{capability.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* CTA Section */}
        <div className="text-center bg-gradient-field rounded-2xl p-12 shadow-crop">
          <div className="max-w-3xl mx-auto">
            <h3 className="text-3xl md:text-4xl font-bold text-white mb-6">
              Free AI-Powered Agriculture Platform
            </h3>
            <p className="text-xl text-white/90 mb-8">
              Complete access to precision agriculture tools - no subscription fees, just grant location access to get started
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button variant="sky" size="lg" className="text-lg px-8 py-4">
                <Navigation className="w-5 h-5 mr-2" />
                Get Started Now
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;