import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { ArrowRight, Sparkles } from 'lucide-react';

export function CallToAction() {
  const { user } = useAuth();

  return (
    <section className="py-24 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 gradient-hero opacity-95" />
      <div className="absolute inset-0 pattern-heritage opacity-10" />

      <div className="relative z-10 container mx-auto px-4">
        <div className="max-w-3xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-white/10 rounded-full px-4 py-2 mb-6">
            <Sparkles className="w-4 h-4 text-heritage-gold" />
            <span className="text-primary-foreground/90 text-sm font-medium">
              Start Your Family Archive Today
            </span>
          </div>

          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-primary-foreground mb-6">
            Every Family Has a Story Worth Preserving
          </h2>

          <p className="text-primary-foreground/80 text-lg mb-8 max-w-2xl mx-auto">
            Don't let precious memories fade. Start documenting your family's rich history 
            and create a lasting legacy for generations to come.
          </p>

          <Link to={user ? "/members" : "/auth"}>
            <Button 
              variant="gold" 
              size="xl" 
              className="gap-2 text-lg"
            >
              {user ? "Go to Family Members" : "Get Started Free"}
              <ArrowRight className="w-5 h-5" />
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
