import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Layout } from '@/components/layout/Layout';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { supabase } from '@/integrations/supabase/client';
import type { FamilyMember, MediaGallery, FamilyEvent } from '@/lib/supabase-types';
import {
  Search as SearchIcon,
  User,
  Image,
  Calendar,
  Users,
  MapPin,
  Briefcase,
} from 'lucide-react';

export default function Search() {
  const [query, setQuery] = useState('');
  const [members, setMembers] = useState<FamilyMember[]>([]);
  const [media, setMedia] = useState<MediaGallery[]>([]);
  const [events, setEvents] = useState<FamilyEvent[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('all');

  useEffect(() => {
    if (query.length >= 2) {
      performSearch();
    } else {
      setMembers([]);
      setMedia([]);
      setEvents([]);
    }
  }, [query]);

  const performSearch = async () => {
    setLoading(true);
    try {
      const searchTerm = `%${query}%`;

      const [membersRes, mediaRes, eventsRes] = await Promise.all([
        supabase
          .from('family_members')
          .select('*')
          .or(`full_name.ilike.${searchTerm},nickname.ilike.${searchTerm},clan_house.ilike.${searchTerm},occupation.ilike.${searchTerm}`)
          .limit(20),
        supabase
          .from('media_gallery')
          .select('*')
          .or(`title.ilike.${searchTerm},description.ilike.${searchTerm}`)
          .limit(20),
        supabase
          .from('family_events')
          .select('*')
          .or(`title.ilike.${searchTerm},description.ilike.${searchTerm},location.ilike.${searchTerm}`)
          .limit(20),
      ]);

      setMembers((membersRes.data as FamilyMember[]) || []);
      setMedia((mediaRes.data as MediaGallery[]) || []);
      setEvents((eventsRes.data as FamilyEvent[]) || []);
    } catch (error) {
      console.error('Search error:', error);
    } finally {
      setLoading(false);
    }
  };

  const totalResults = members.length + media.length + events.length;

  return (
    <Layout>
      {/* Search Header */}
      <section className="bg-secondary/50 border-b border-border py-12">
        <div className="container mx-auto px-4 max-w-3xl">
          <div className="text-center mb-8">
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-foreground mb-2">
              Search the Archive
            </h1>
            <p className="text-muted-foreground">
              Find members, photos, events, and more
            </p>
          </div>

          <div className="relative">
            <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name, place, event..."
              className="pl-12 h-14 text-lg"
              autoFocus
            />
          </div>

          {query.length >= 2 && !loading && (
            <p className="text-center text-sm text-muted-foreground mt-4">
              {totalResults} results found for "{query}"
            </p>
          )}
        </div>
      </section>

      {/* Results */}
      <section className="py-8">
        <div className="container mx-auto px-4 max-w-5xl">
          {query.length < 2 ? (
            <div className="text-center py-16">
              <div className="w-20 h-20 mx-auto rounded-full bg-secondary flex items-center justify-center mb-4">
                <SearchIcon className="w-10 h-10 text-muted-foreground" />
              </div>
              <h3 className="font-display text-xl font-semibold text-foreground mb-2">
                Start Searching
              </h3>
              <p className="text-muted-foreground">
                Enter at least 2 characters to search
              </p>
            </div>
          ) : loading ? (
            <div className="text-center py-16">
              <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
              <p className="text-muted-foreground">Searching...</p>
            </div>
          ) : totalResults === 0 ? (
            <div className="text-center py-16">
              <div className="w-20 h-20 mx-auto rounded-full bg-secondary flex items-center justify-center mb-4">
                <SearchIcon className="w-10 h-10 text-muted-foreground" />
              </div>
              <h3 className="font-display text-xl font-semibold text-foreground mb-2">
                No results found
              </h3>
              <p className="text-muted-foreground">Try different keywords or check spelling</p>
            </div>
          ) : (
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="mb-6">
                <TabsTrigger value="all" className="gap-2">
                  All
                  <Badge variant="secondary" className="ml-1">
                    {totalResults}
                  </Badge>
                </TabsTrigger>
                <TabsTrigger value="members" className="gap-2">
                  <User className="w-4 h-4" />
                  Members
                  <Badge variant="secondary" className="ml-1">
                    {members.length}
                  </Badge>
                </TabsTrigger>
                <TabsTrigger value="media" className="gap-2">
                  <Image className="w-4 h-4" />
                  Media
                  <Badge variant="secondary" className="ml-1">
                    {media.length}
                  </Badge>
                </TabsTrigger>
                <TabsTrigger value="events" className="gap-2">
                  <Calendar className="w-4 h-4" />
                  Events
                  <Badge variant="secondary" className="ml-1">
                    {events.length}
                  </Badge>
                </TabsTrigger>
              </TabsList>

              <TabsContent value="all" className="space-y-6">
                {/* Members */}
                {members.length > 0 && (
                  <div>
                    <h3 className="font-display text-lg font-semibold mb-4 flex items-center gap-2">
                      <User className="w-5 h-5 text-primary" />
                      Family Members
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {members.slice(0, 6).map((member) => (
                        <MemberCard key={member.id} member={member} />
                      ))}
                    </div>
                  </div>
                )}

                {/* Media */}
                {media.length > 0 && (
                  <div>
                    <h3 className="font-display text-lg font-semibold mb-4 flex items-center gap-2">
                      <Image className="w-5 h-5 text-primary" />
                      Media Gallery
                    </h3>
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                      {media.slice(0, 8).map((item) => (
                        <MediaCard key={item.id} item={item} />
                      ))}
                    </div>
                  </div>
                )}

                {/* Events */}
                {events.length > 0 && (
                  <div>
                    <h3 className="font-display text-lg font-semibold mb-4 flex items-center gap-2">
                      <Calendar className="w-5 h-5 text-primary" />
                      Events
                    </h3>
                    <div className="space-y-3">
                      {events.slice(0, 5).map((event) => (
                        <EventCard key={event.id} event={event} />
                      ))}
                    </div>
                  </div>
                )}
              </TabsContent>

              <TabsContent value="members">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {members.map((member) => (
                    <MemberCard key={member.id} member={member} />
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="media">
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                  {media.map((item) => (
                    <MediaCard key={item.id} item={item} />
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="events">
                <div className="space-y-3">
                  {events.map((event) => (
                    <EventCard key={event.id} event={event} />
                  ))}
                </div>
              </TabsContent>
            </Tabs>
          )}
        </div>
      </section>
    </Layout>
  );
}

function MemberCard({ member }: { member: FamilyMember }) {
  return (
    <Link to={`/members/${member.id}`}>
      <Card className="hover:shadow-card transition-shadow">
        <CardContent className="p-4 flex items-center gap-4">
          <div className="w-14 h-14 rounded-lg bg-secondary overflow-hidden flex-shrink-0">
            {member.profile_image_url ? (
              <img
                src={member.profile_image_url}
                alt={member.full_name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <User className="w-7 h-7 text-muted-foreground/30" />
              </div>
            )}
          </div>
          <div className="min-w-0">
            <p className="font-display font-semibold truncate">{member.full_name}</p>
            {member.clan_house && (
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Users className="w-3 h-3" />
                {member.clan_house}
              </div>
            )}
            {member.occupation && (
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Briefcase className="w-3 h-3" />
                {member.occupation}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

function MediaCard({ item }: { item: MediaGallery }) {
  return (
    <Card className="overflow-hidden hover:shadow-card transition-shadow cursor-pointer">
      <div className="aspect-square bg-secondary">
        {item.media_type === 'photo' ? (
          <img
            src={item.file_url}
            alt={item.title}
            className="w-full h-full object-cover"
            onError={(e) => {
              (e.target as HTMLImageElement).src = '/placeholder.svg';
            }}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Image className="w-12 h-12 text-muted-foreground/30" />
          </div>
        )}
      </div>
      <CardContent className="p-3">
        <p className="font-medium text-sm truncate">{item.title}</p>
        <p className="text-xs text-muted-foreground">{item.media_type}</p>
      </CardContent>
    </Card>
  );
}

function EventCard({ event }: { event: FamilyEvent }) {
  return (
    <Card className="hover:shadow-card transition-shadow">
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="font-display font-semibold">{event.title}</p>
            <div className="flex flex-wrap items-center gap-3 mt-1 text-sm text-muted-foreground">
              <div className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" />
                {new Date(event.event_date).toLocaleDateString()}
              </div>
              {event.location && (
                <div className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" />
                  {event.location}
                </div>
              )}
            </div>
          </div>
          <Badge variant="secondary">{event.event_type}</Badge>
        </div>
      </CardContent>
    </Card>
  );
}
