import { TreePine, Heart } from 'lucide-react';
import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="bg-heritage-sepia text-heritage-cream py-12 mt-auto">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-lg gradient-hero flex items-center justify-center">
                <TreePine className="w-5 h-5 text-primary-foreground" />
              </div>
              <span className="font-display text-xl font-semibold">
                Ngarani Family Heritage
              </span>
            </div>
            <p className="text-heritage-cream/80 text-sm leading-relaxed">
              Preserving memories, honoring ancestors, and connecting generations through our shared family history.
            </p>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h4 className="font-display text-lg font-semibold">Quick Links</h4>
            <div className="flex flex-col gap-2">
              <Link to="/members" className="text-heritage-cream/80 hover:text-heritage-gold transition-colors text-sm">
                Family Members
              </Link>
              <Link to="/family-tree" className="text-heritage-cream/80 hover:text-heritage-gold transition-colors text-sm">
                Family Tree
              </Link>
              <Link to="/gallery" className="text-heritage-cream/80 hover:text-heritage-gold transition-colors text-sm">
                Photo Gallery
              </Link>
              <Link to="/timeline" className="text-heritage-cream/80 hover:text-heritage-gold transition-colors text-sm">
                Events Timeline
              </Link>
            </div>
          </div>

          {/* Legacy Quote */}
          <div className="space-y-4">
            <h4 className="font-display text-lg font-semibold">Our Legacy</h4>
            <blockquote className="text-heritage-cream/80 italic text-sm border-l-2 border-heritage-gold/50 pl-4">
              "A family tree can wither if nobody tends its roots."
            </blockquote>
            <p className="text-heritage-cream/60 text-xs">
              — African Proverb
            </p>
          </div>
        </div>

        <div className="ornament-line mt-8 mb-6 opacity-30" />

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-heritage-cream/60">
          <p>© {new Date().getFullYear()} Ngarani Family Heritage Platform. All rights reserved.</p>
          <p className="flex items-center gap-1">
            Made with <Heart className="w-4 h-4 text-heritage-gold fill-heritage-gold" /> for generations to come
          </p>
        </div>
      </div>
    </footer>
  );
}
