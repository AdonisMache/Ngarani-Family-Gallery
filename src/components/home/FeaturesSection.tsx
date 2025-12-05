import { Users, TreePine, Image, Calendar, Search, Shield } from 'lucide-react';

const features = [
  {
    icon: Users,
    title: 'Member Profiles',
    description: 'Create detailed profiles for each family member with photos, biographies, and life stories.',
  },
  {
    icon: TreePine,
    title: 'Family Tree',
    description: 'Visualize relationships across generations with an interactive family tree diagram.',
  },
  {
    icon: Image,
    title: 'Media Gallery',
    description: 'Store unlimited photos, videos, documents, and precious family memories.',
  },
  {
    icon: Calendar,
    title: 'Events Timeline',
    description: 'Chronicle important family events, milestones, and historical moments.',
  },
  {
    icon: Search,
    title: 'Smart Search',
    description: 'Find any family member, photo, or document instantly with powerful search.',
  },
  {
    icon: Shield,
    title: 'Secure & Private',
    description: 'Your family data is protected with enterprise-grade security and privacy controls.',
  },
];

export function FeaturesSection() {
  return (
    <section className="py-24 bg-background pattern-heritage">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-foreground mb-4">
            Everything You Need to
            <span className="text-primary"> Preserve Your Legacy</span>
          </h2>
          <div className="ornament-line w-24 mx-auto mb-4" />
          <p className="text-muted-foreground text-lg">
            A comprehensive platform designed to honor and preserve your family's heritage for generations.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <div
                key={feature.title}
                className="group p-6 rounded-xl bg-card border border-border hover:border-primary/30 shadow-soft hover:shadow-card transition-all duration-300 animate-fade-in-up"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="w-12 h-12 rounded-lg gradient-hero flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <Icon className="w-6 h-6 text-primary-foreground" />
                </div>
                <h3 className="font-display text-xl font-semibold text-foreground mb-2">
                  {feature.title}
                </h3>
                <p className="text-muted-foreground leading-relaxed">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
