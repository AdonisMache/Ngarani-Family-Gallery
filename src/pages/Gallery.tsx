import { useState, useEffect } from 'react';
import { Layout } from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import type { MediaGallery as MediaGalleryType } from '@/lib/supabase-types';
import {
  Search,
  Plus,
  Image as ImageIcon,
  Video,
  Music,
  FileText,
  Calendar,
  MapPin,
  X,
  Upload,
} from 'lucide-react';

const categories = ['All', 'events', 'persons', 'places', 'documents', 'achievements'];
const mediaTypes = ['photo', 'video', 'audio', 'document'];

export default function Gallery() {
  const [media, setMedia] = useState<MediaGalleryType[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedMedia, setSelectedMedia] = useState<MediaGalleryType | null>(null);
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const { user } = useAuth();

  const [newMedia, setNewMedia] = useState({
    title: '',
    description: '',
    media_type: 'photo',
    file_url: '',
    category: 'events',
    date_taken: '',
    location: '',
  });

  useEffect(() => {
    fetchMedia();
  }, []);

  const fetchMedia = async () => {
    try {
      const { data, error } = await supabase
        .from('media_gallery')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setMedia((data as MediaGalleryType[]) || []);
    } catch (error) {
      console.error('Error fetching media:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddMedia = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    if (!newMedia.title.trim() || !newMedia.file_url.trim()) {
      toast.error('Title and URL are required');
      return;
    }

    try {
      const { error } = await supabase.from('media_gallery').insert({
        ...newMedia,
        date_taken: newMedia.date_taken || null,
        uploaded_by: user.id,
      });

      if (error) throw error;
      toast.success('Media added successfully!');
      setAddDialogOpen(false);
      setNewMedia({
        title: '',
        description: '',
        media_type: 'photo',
        file_url: '',
        category: 'events',
        date_taken: '',
        location: '',
      });
      fetchMedia();
    } catch (error: any) {
      toast.error(error.message || 'Failed to add media');
    }
  };

  const filteredMedia = media.filter((item) => {
    const matchesSearch =
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.tags?.some((tag) => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const getMediaIcon = (type: string) => {
    switch (type) {
      case 'video':
        return Video;
      case 'audio':
        return Music;
      case 'document':
        return FileText;
      default:
        return ImageIcon;
    }
  };

  return (
    <Layout>
      {/* Header */}
      <section className="bg-secondary/50 border-b border-border py-12">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <ImageIcon className="w-5 h-5 text-primary" />
                <span className="text-sm font-medium text-muted-foreground">Media Archive</span>
              </div>
              <h1 className="font-display text-3xl sm:text-4xl font-bold text-foreground">
                Family Gallery
              </h1>
              <p className="text-muted-foreground mt-2">
                {media.length} items in your family archive
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="relative flex-1 md:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search media..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              {user && (
                <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
                  <DialogTrigger asChild>
                    <Button variant="hero" className="gap-2">
                      <Plus className="w-4 h-4" />
                      Add Media
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-lg">
                    <DialogHeader>
                      <DialogTitle className="font-display">Add Media</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleAddMedia} className="space-y-4">
                      <div>
                        <Label>Title *</Label>
                        <Input
                          value={newMedia.title}
                          onChange={(e) => setNewMedia({ ...newMedia, title: e.target.value })}
                          placeholder="Enter title"
                          required
                        />
                      </div>
                      <div>
                        <Label>File URL *</Label>
                        <Input
                          value={newMedia.file_url}
                          onChange={(e) => setNewMedia({ ...newMedia, file_url: e.target.value })}
                          placeholder="Enter URL to media file"
                          required
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label>Type</Label>
                          <Select
                            value={newMedia.media_type}
                            onValueChange={(v) => setNewMedia({ ...newMedia, media_type: v })}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {mediaTypes.map((type) => (
                                <SelectItem key={type} value={type}>
                                  {type.charAt(0).toUpperCase() + type.slice(1)}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label>Category</Label>
                          <Select
                            value={newMedia.category}
                            onValueChange={(v) => setNewMedia({ ...newMedia, category: v })}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {categories.slice(1).map((cat) => (
                                <SelectItem key={cat} value={cat}>
                                  {cat.charAt(0).toUpperCase() + cat.slice(1)}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label>Date Taken</Label>
                          <Input
                            type="date"
                            value={newMedia.date_taken}
                            onChange={(e) => setNewMedia({ ...newMedia, date_taken: e.target.value })}
                          />
                        </div>
                        <div>
                          <Label>Location</Label>
                          <Input
                            value={newMedia.location}
                            onChange={(e) => setNewMedia({ ...newMedia, location: e.target.value })}
                            placeholder="Where was it taken?"
                          />
                        </div>
                      </div>
                      <div>
                        <Label>Description</Label>
                        <Textarea
                          value={newMedia.description}
                          onChange={(e) => setNewMedia({ ...newMedia, description: e.target.value })}
                          placeholder="Add a description..."
                          rows={3}
                        />
                      </div>
                      <Button type="submit" variant="hero" className="w-full gap-2">
                        <Upload className="w-4 h-4" />
                        Add Media
                      </Button>
                    </form>
                  </DialogContent>
                </Dialog>
              )}
            </div>
          </div>

          {/* Category Filters */}
          <div className="flex flex-wrap gap-2 mt-6">
            {categories.map((category) => (
              <Button
                key={category}
                variant={selectedCategory === category ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedCategory(category)}
              >
                {category === 'All' ? category : category.charAt(0).toUpperCase() + category.slice(1)}
              </Button>
            ))}
          </div>
        </div>
      </section>

      {/* Gallery Grid */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {[...Array(12)].map((_, i) => (
                <div key={i} className="aspect-square bg-muted rounded-lg animate-pulse" />
              ))}
            </div>
          ) : filteredMedia.length === 0 ? (
            <div className="text-center py-16">
              <div className="w-20 h-20 mx-auto rounded-full bg-secondary flex items-center justify-center mb-4">
                <ImageIcon className="w-10 h-10 text-muted-foreground" />
              </div>
              <h3 className="font-display text-xl font-semibold text-foreground mb-2">
                {searchQuery || selectedCategory !== 'All' ? 'No media found' : 'No media yet'}
              </h3>
              <p className="text-muted-foreground mb-6">
                {searchQuery || selectedCategory !== 'All'
                  ? 'Try adjusting your search or filters'
                  : 'Start building your gallery by adding photos and videos'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {filteredMedia.map((item, index) => {
                const Icon = getMediaIcon(item.media_type);
                return (
                  <Card
                    key={item.id}
                    className="group overflow-hidden cursor-pointer hover:shadow-card transition-all animate-fade-in-up"
                    style={{ animationDelay: `${index * 30}ms` }}
                    onClick={() => setSelectedMedia(item)}
                  >
                    <div className="aspect-square relative bg-secondary">
                      {item.media_type === 'photo' ? (
                        <img
                          src={item.file_url}
                          alt={item.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = '/placeholder.svg';
                          }}
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Icon className="w-16 h-16 text-muted-foreground/30" />
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                        <div className="absolute bottom-3 left-3 right-3">
                          <p className="text-white font-medium truncate">{item.title}</p>
                          {item.date_taken && (
                            <p className="text-white/70 text-xs">
                              {new Date(item.date_taken).getFullYear()}
                            </p>
                          )}
                        </div>
                      </div>
                      <Badge className="absolute top-2 right-2 bg-background/80">
                        {item.media_type}
                      </Badge>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Media Detail Modal */}
      <Dialog open={!!selectedMedia} onOpenChange={() => setSelectedMedia(null)}>
        <DialogContent className="max-w-4xl">
          {selectedMedia && (
            <div className="space-y-4">
              <DialogHeader>
                <DialogTitle className="font-display text-xl">{selectedMedia.title}</DialogTitle>
              </DialogHeader>

              <div className="relative aspect-video bg-muted rounded-lg overflow-hidden">
                {selectedMedia.media_type === 'photo' ? (
                  <img
                    src={selectedMedia.file_url}
                    alt={selectedMedia.title}
                    className="w-full h-full object-contain"
                  />
                ) : selectedMedia.media_type === 'video' ? (
                  <video src={selectedMedia.file_url} controls className="w-full h-full" />
                ) : selectedMedia.media_type === 'audio' ? (
                  <div className="flex items-center justify-center h-full">
                    <audio src={selectedMedia.file_url} controls className="w-full max-w-md" />
                  </div>
                ) : (
                  <div className="flex items-center justify-center h-full">
                    <a
                      href={selectedMedia.file_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary hover:underline"
                    >
                      View Document
                    </a>
                  </div>
                )}
              </div>

              {selectedMedia.description && (
                <p className="text-muted-foreground">{selectedMedia.description}</p>
              )}

              <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                {selectedMedia.date_taken && (
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    {new Date(selectedMedia.date_taken).toLocaleDateString()}
                  </div>
                )}
                {selectedMedia.location && (
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4" />
                    {selectedMedia.location}
                  </div>
                )}
                {selectedMedia.category && (
                  <Badge variant="secondary">{selectedMedia.category}</Badge>
                )}
              </div>

              {selectedMedia.tags && selectedMedia.tags.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {selectedMedia.tags.map((tag, i) => (
                    <Badge key={i} variant="outline">
                      {tag}
                    </Badge>
                  ))}
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </Layout>
  );
}
