import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { TreePine, Users, Image, ChevronRight } from 'lucide-react';
import heroBg from '@/assets/hero-bg.jpg';

export function HeroSection() {
  return (
    <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden">
      {/* Background */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url(${heroBg})` }}
      >
        <div className="absolute inset-0 gradient-sepia" />
      </div>

      {/* Content */}
      <div className="relative z-10 container mx-auto px-4 py-20">
        <div className="max-w-4xl mx-auto text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 bg-heritage-gold/20 border border-heritage-gold/30 rounded-full px-4 py-2 mb-8 animate-fade-in-up">
            <TreePine className="w-4 h-4 text-heritage-gold" />
            <span className="text-heritage-cream/90 text-sm font-medium">
              Preserving Family Legacy
            </span>
          </div>

          {/* Title */}
          <h1 className="font-display text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold text-heritage-cream mb-6 leading-tight animate-fade-in-up delay-100">
            Honor Your
            <span className="block text-gradient-gold">Ancestral Heritage</span>
          </h1>

          {/* Subtitle */}
          <p className="text-lg sm:text-xl text-heritage-cream/80 mb-10 max-w-2xl mx-auto leading-relaxed animate-fade-in-up delay-200">
            A digital sanctuary to preserve, organize, and celebrate your family's history. 
            Store memories, build your family tree, and pass down stories to future generations.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-in-up delay-300">
            <Link to="/members">
              <Button variant="hero" size="xl" className="gap-2">
                <Users className="w-5 h-5" />
                Explore Family
                <ChevronRight className="w-5 h-5" />
              </Button>
            </Link>
            <Link to="/gallery">
              <Button 
                variant="outline" 
                size="xl" 
                className="gap-2 border-heritage-cream/30 text-heritage-cream hover:bg-heritage-cream/10 hover:border-heritage-cream/50"
              >
                <Image className="w-5 h-5" />
                View Gallery
              </Button>
            </Link>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-8 mt-16 max-w-lg mx-auto animate-fade-in-up delay-400">
            {[
              { label: 'Members', value: '∞' },
              { label: 'Generations', value: '∞' },
              { label: 'Memories', value: '∞' },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="font-display text-3xl font-bold text-heritage-gold">
                  {stat.value}
                </div>
                <div className="text-heritage-cream/60 text-sm mt-1">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Decorative elements */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-background to-transparent" />
    </section>
  );
}
