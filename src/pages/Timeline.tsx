import { useState, useEffect } from 'react';
import { Layout } from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import type { FamilyEvent } from '@/lib/supabase-types';
import {
  Search,
  Plus,
  Calendar,
  MapPin,
  Baby,
  Heart,
  Cross,
  Users,
  Trophy,
  Plane,
  Star,
} from 'lucide-react';

const eventTypes = [
  { value: 'birth', label: 'Birth', icon: Baby, color: 'bg-green-500' },
  { value: 'death', label: 'Death', icon: Cross, color: 'bg-gray-500' },
  { value: 'wedding', label: 'Wedding', icon: Heart, color: 'bg-pink-500' },
  { value: 'meeting', label: 'Clan Meeting', icon: Users, color: 'bg-blue-500' },
  { value: 'achievement', label: 'Achievement', icon: Trophy, color: 'bg-amber-500' },
  { value: 'migration', label: 'Migration', icon: Plane, color: 'bg-purple-500' },
  { value: 'milestone', label: 'Milestone', icon: Star, color: 'bg-heritage-gold' },
];

export default function Timeline() {
  const [events, setEvents] = useState<FamilyEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState('all');
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const { user } = useAuth();

  const [newEvent, setNewEvent] = useState({
    title: '',
    description: '',
    event_type: 'milestone',
    event_date: '',
    location: '',
    significance: '',
  });

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      const { data, error } = await supabase
        .from('family_events')
        .select('*')
        .order('event_date', { ascending: false });

      if (error) throw error;
      setEvents((data as FamilyEvent[]) || []);
    } catch (error) {
      console.error('Error fetching events:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    if (!newEvent.title.trim() || !newEvent.event_date) {
      toast.error('Title and date are required');
      return;
    }

    try {
      const { error } = await supabase.from('family_events').insert({
        ...newEvent,
        created_by: user.id,
      });

      if (error) throw error;
      toast.success('Event added successfully!');
      setAddDialogOpen(false);
      setNewEvent({
        title: '',
        description: '',
        event_type: 'milestone',
        event_date: '',
        location: '',
        significance: '',
      });
      fetchEvents();
    } catch (error: any) {
      toast.error(error.message || 'Failed to add event');
    }
  };

  const filteredEvents = events.filter((event) => {
    const matchesSearch =
      event.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      event.description?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = selectedType === 'all' || event.event_type === selectedType;
    return matchesSearch && matchesType;
  });

  // Group events by year
  const eventsByYear = filteredEvents.reduce((acc, event) => {
    const year = new Date(event.event_date).getFullYear();
    if (!acc[year]) acc[year] = [];
    acc[year].push(event);
    return acc;
  }, {} as Record<number, FamilyEvent[]>);

  const getEventConfig = (type: string) => {
    return eventTypes.find((t) => t.value === type) || eventTypes[6];
  };

  return (
    <Layout>
      {/* Header */}
      <section className="bg-secondary/50 border-b border-border py-12">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Calendar className="w-5 h-5 text-primary" />
                <span className="text-sm font-medium text-muted-foreground">Family History</span>
              </div>
              <h1 className="font-display text-3xl sm:text-4xl font-bold text-foreground">
                Events Timeline
              </h1>
              <p className="text-muted-foreground mt-2">
                {events.length} events chronicled
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="relative flex-1 md:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search events..."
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
                      Add Event
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-lg">
                    <DialogHeader>
                      <DialogTitle className="font-display">Add Family Event</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleAddEvent} className="space-y-4">
                      <div>
                        <Label>Title *</Label>
                        <Input
                          value={newEvent.title}
                          onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })}
                          placeholder="Enter event title"
                          required
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label>Event Date *</Label>
                          <Input
                            type="date"
                            value={newEvent.event_date}
                            onChange={(e) => setNewEvent({ ...newEvent, event_date: e.target.value })}
                            required
                          />
                        </div>
                        <div>
                          <Label>Event Type</Label>
                          <Select
                            value={newEvent.event_type}
                            onValueChange={(v) => setNewEvent({ ...newEvent, event_type: v })}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {eventTypes.map((type) => (
                                <SelectItem key={type.value} value={type.value}>
                                  {type.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <div>
                        <Label>Location</Label>
                        <Input
                          value={newEvent.location}
                          onChange={(e) => setNewEvent({ ...newEvent, location: e.target.value })}
                          placeholder="Where did it happen?"
                        />
                      </div>
                      <div>
                        <Label>Description</Label>
                        <Textarea
                          value={newEvent.description}
                          onChange={(e) => setNewEvent({ ...newEvent, description: e.target.value })}
                          placeholder="Describe what happened..."
                          rows={3}
                        />
                      </div>
                      <div>
                        <Label>Significance</Label>
                        <Textarea
                          value={newEvent.significance}
                          onChange={(e) => setNewEvent({ ...newEvent, significance: e.target.value })}
                          placeholder="Why is this event important?"
                          rows={2}
                        />
                      </div>
                      <Button type="submit" variant="hero" className="w-full">
                        Add Event
                      </Button>
                    </form>
                  </DialogContent>
                </Dialog>
              )}
            </div>
          </div>

          {/* Type Filters */}
          <div className="flex flex-wrap gap-2 mt-6">
            <Button
              variant={selectedType === 'all' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSelectedType('all')}
            >
              All
            </Button>
            {eventTypes.map((type) => (
              <Button
                key={type.value}
                variant={selectedType === type.value ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedType(type.value)}
                className="gap-2"
              >
                <type.icon className="w-3.5 h-3.5" />
                {type.label}
              </Button>
            ))}
          </div>
        </div>
      </section>

      {/* Timeline */}
      <section className="py-12">
        <div className="container mx-auto px-4 max-w-4xl">
          {loading ? (
            <div className="space-y-8">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="flex gap-4">
                  <div className="w-20 h-8 bg-muted rounded animate-pulse" />
                  <div className="flex-1 h-32 bg-muted rounded-lg animate-pulse" />
                </div>
              ))}
            </div>
          ) : filteredEvents.length === 0 ? (
            <div className="text-center py-16">
              <div className="w-20 h-20 mx-auto rounded-full bg-secondary flex items-center justify-center mb-4">
                <Calendar className="w-10 h-10 text-muted-foreground" />
              </div>
              <h3 className="font-display text-xl font-semibold text-foreground mb-2">
                {searchQuery || selectedType !== 'all' ? 'No events found' : 'No events yet'}
              </h3>
              <p className="text-muted-foreground mb-6">
                {searchQuery || selectedType !== 'all'
                  ? 'Try adjusting your search or filters'
                  : 'Start chronicling your family history by adding events'}
              </p>
            </div>
          ) : (
            <div className="relative">
              {/* Timeline line */}
              <div className="absolute left-[88px] top-0 bottom-0 w-0.5 bg-border hidden md:block" />

              {Object.entries(eventsByYear)
                .sort(([a], [b]) => Number(b) - Number(a))
                .map(([year, yearEvents]) => (
                  <div key={year} className="mb-12">
                    {/* Year marker */}
                    <div className="flex items-center gap-4 mb-6">
                      <div className="w-20 text-right">
                        <span className="font-display text-2xl font-bold text-primary">
                          {year}
                        </span>
                      </div>
                      <div className="hidden md:block w-4 h-4 rounded-full bg-primary relative z-10" />
                    </div>

                    {/* Events for this year */}
                    <div className="space-y-4 md:pl-28">
                      {yearEvents.map((event, index) => {
                        const config = getEventConfig(event.event_type);
                        const Icon = config.icon;
                        return (
                          <Card
                            key={event.id}
                            className="overflow-hidden hover:shadow-card transition-shadow animate-fade-in-up"
                            style={{ animationDelay: `${index * 50}ms` }}
                          >
                            <div className="flex">
                              {/* Event type indicator */}
                              <div className={`w-1.5 ${config.color}`} />
                              <CardContent className="flex-1 p-5">
                                <div className="flex items-start justify-between gap-4">
                                  <div className="flex items-start gap-4">
                                    <div
                                      className={`w-10 h-10 rounded-lg ${config.color} flex items-center justify-center flex-shrink-0`}
                                    >
                                      <Icon className="w-5 h-5 text-white" />
                                    </div>
                                    <div>
                                      <h3 className="font-display text-lg font-semibold text-foreground">
                                        {event.title}
                                      </h3>
                                      <div className="flex flex-wrap items-center gap-3 mt-1 text-sm text-muted-foreground">
                                        <div className="flex items-center gap-1">
                                          <Calendar className="w-3.5 h-3.5" />
                                          {new Date(event.event_date).toLocaleDateString('en-US', {
                                            month: 'long',
                                            day: 'numeric',
                                          })}
                                        </div>
                                        {event.location && (
                                          <div className="flex items-center gap-1">
                                            <MapPin className="w-3.5 h-3.5" />
                                            {event.location}
                                          </div>
                                        )}
                                      </div>
                                      {event.description && (
                                        <p className="text-muted-foreground mt-3 leading-relaxed">
                                          {event.description}
                                        </p>
                                      )}
                                      {event.significance && (
                                        <p className="text-sm text-primary/80 mt-2 italic">
                                          "{event.significance}"
                                        </p>
                                      )}
                                    </div>
                                  </div>
                                  <Badge variant="secondary" className="flex-shrink-0">
                                    {config.label}
                                  </Badge>
                                </div>
                              </CardContent>
                            </div>
                          </Card>
                        );
                      })}
                    </div>
                  </div>
                ))}
            </div>
          )}
        </div>
      </section>
    </Layout>
  );
}
