import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { 
  Activity, 
  Droplets, 
  Thermometer, 
  Sprout, 
  AlertTriangle, 
  TrendingUp,
  MapPin,
  BarChart3
} from "lucide-react";

const DashboardSection = () => {
  return (
    <section id="platform" className="py-20 bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
            Intelligent Farm Management
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Monitor crop health, predict issues, and optimize resources with our comprehensive AI-driven dashboard
          </p>
        </div>

        {/* Dashboard Grid */}
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Crop Health Overview */}
          <Card className="lg:col-span-2 shadow-crop">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="w-5 h-5 text-primary" />
                Crop Health Map
              </CardTitle>
              <CardDescription>Real-time hyperspectral analysis across all field zones</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-64 bg-gradient-to-br from-success/20 to-warning/20 rounded-lg relative overflow-hidden mb-4">
                {/* Simulated Heat Map */}
                <div className="absolute inset-4 grid grid-cols-8 gap-1">
                  {Array.from({ length: 64 }, (_, i) => {
                    const healthScore = Math.random();
                    const color = healthScore > 0.7 ? 'bg-success' : 
                                 healthScore > 0.4 ? 'bg-warning' : 'bg-destructive';
                    return (
                      <div 
                        key={i}
                        className={`${color} opacity-60 rounded-sm`}
                        style={{ opacity: healthScore }}
                      />
                    );
                  })}
                </div>
                <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm rounded-lg p-3">
                  <div className="flex items-center gap-2 text-sm">
                    <div className="w-3 h-3 bg-success rounded-full"></div>
                    <span>Healthy</span>
                    <div className="w-3 h-3 bg-warning rounded-full ml-2"></div>
                    <span>Stress</span>
                    <div className="w-3 h-3 bg-destructive rounded-full ml-2"></div>
                    <span>Critical</span>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-success">85%</div>
                  <div className="text-sm text-muted-foreground">Healthy Zones</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-warning">12%</div>
                  <div className="text-sm text-muted-foreground">Stressed Areas</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-destructive">3%</div>
                  <div className="text-sm text-muted-foreground">Critical Zones</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Environmental Sensors */}
          <div className="space-y-6">
            <Card className="shadow-earth">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Droplets className="w-5 h-5 text-accent-foreground" />
                  Soil Moisture
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Zone A</span>
                    <Badge variant="secondary">68%</Badge>
                  </div>
                  <Progress value={68} className="h-2" />
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Zone B</span>
                    <Badge variant="destructive">32%</Badge>
                  </div>
                  <Progress value={32} className="h-2" />
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Zone C</span>
                    <Badge variant="default">75%</Badge>
                  </div>
                  <Progress value={75} className="h-2" />
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-earth">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Thermometer className="w-5 h-5 text-destructive" />
                  Temperature
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-foreground mb-2">24°C</div>
                <div className="text-sm text-muted-foreground mb-4">Optimal range: 22-26°C</div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Min today: 18°C</span>
                    <span>Max today: 28°C</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* AI Insights Row */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mt-8">
          <Card className="shadow-tech">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <AlertTriangle className="w-8 h-8 text-warning" />
                <Badge variant="secondary">3 Active</Badge>
              </div>
              <h3 className="font-semibold text-foreground mb-2">Pest Alerts</h3>
              <p className="text-sm text-muted-foreground">
                High humidity detected in Zone B - increased pest risk
              </p>
            </CardContent>
          </Card>

          <Card className="shadow-tech">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <Sprout className="w-8 h-8 text-success" />
                <Badge variant="default">Optimal</Badge>
              </div>
              <h3 className="font-semibold text-foreground mb-2">Growth Stage</h3>
              <p className="text-sm text-muted-foreground">
                Crops entering flowering stage - adjust irrigation schedule
              </p>
            </CardContent>
          </Card>

          <Card className="shadow-tech">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <TrendingUp className="w-8 h-8 text-primary" />
                <Badge variant="default">+12%</Badge>
              </div>
              <h3 className="font-semibold text-foreground mb-2">Yield Prediction</h3>
              <p className="text-sm text-muted-foreground">
                AI models predict 12% yield increase over last season
              </p>
            </CardContent>
          </Card>

          <Card className="shadow-tech">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <BarChart3 className="w-8 h-8 text-accent-foreground" />
                <Badge variant="secondary">Live</Badge>
              </div>
              <h3 className="font-semibold text-foreground mb-2">Data Streams</h3>
              <p className="text-sm text-muted-foreground">
                127 sensors active across 45 hectares
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="text-center mt-12">
          <Button variant="hero" size="lg">
            <MapPin className="w-5 h-5 mr-2" />
            Access Full Platform
          </Button>
        </div>
      </div>
    </section>
  );
};

export default DashboardSection;