import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Layout } from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import type { FamilyMember } from '@/lib/supabase-types';
import {
  Search,
  Plus,
  User,
  Calendar,
  MapPin,
  Briefcase,
  Users,
} from 'lucide-react';

export default function Members() {
  const [members, setMembers] = useState<FamilyMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const { user } = useAuth();

  useEffect(() => {
    fetchMembers();
  }, []);

  const fetchMembers = async () => {
    try {
      const { data, error } = await supabase
        .from('family_members')
        .select('*')
        .order('full_name');

      if (error) throw error;
      setMembers((data as FamilyMember[]) || []);
    } catch (error) {
      console.error('Error fetching members:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredMembers = members.filter((member) =>
    member.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    member.nickname?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    member.clan_house?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'living':
        return 'bg-green-500/10 text-green-700 border-green-500/30';
      case 'deceased':
        return 'bg-muted text-muted-foreground border-border';
      default:
        return 'bg-accent/10 text-accent-foreground border-accent/30';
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
                <Users className="w-5 h-5 text-primary" />
                <span className="text-sm font-medium text-muted-foreground">Family Directory</span>
              </div>
              <h1 className="font-display text-3xl sm:text-4xl font-bold text-foreground">
                Family Members
              </h1>
              <p className="text-muted-foreground mt-2">
                {members.length} members in your family archive
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="relative flex-1 md:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search members..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              {user && (
                <Link to="/members/add">
                  <Button variant="hero" className="gap-2">
                    <Plus className="w-4 h-4" />
                    Add Member
                  </Button>
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Members Grid */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {[...Array(8)].map((_, i) => (
                <Card key={i} className="overflow-hidden">
                  <div className="aspect-square bg-muted animate-pulse" />
                  <CardContent className="p-4 space-y-3">
                    <div className="h-6 bg-muted rounded animate-pulse" />
                    <div className="h-4 bg-muted rounded w-2/3 animate-pulse" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : filteredMembers.length === 0 ? (
            <div className="text-center py-16">
              <div className="w-20 h-20 mx-auto rounded-full bg-secondary flex items-center justify-center mb-4">
                <Users className="w-10 h-10 text-muted-foreground" />
              </div>
              <h3 className="font-display text-xl font-semibold text-foreground mb-2">
                {searchQuery ? 'No members found' : 'No family members yet'}
              </h3>
              <p className="text-muted-foreground mb-6">
                {searchQuery
                  ? 'Try adjusting your search criteria'
                  : 'Start building your family archive by adding your first member'}
              </p>
              {user && !searchQuery && (
                <Link to="/members/add">
                  <Button variant="hero" className="gap-2">
                    <Plus className="w-4 h-4" />
                    Add First Member
                  </Button>
                </Link>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredMembers.map((member, index) => (
                <Link
                  key={member.id}
                  to={`/members/${member.id}`}
                  className="animate-fade-in-up"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <Card className="group overflow-hidden hover:shadow-card transition-all duration-300 border-border hover:border-primary/30">
                    {/* Profile Image */}
                    <div className="aspect-square relative overflow-hidden bg-secondary">
                      {member.profile_image_url ? (
                        <img
                          src={member.profile_image_url}
                          alt={member.full_name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <User className="w-20 h-20 text-muted-foreground/30" />
                        </div>
                      )}
                      {/* Status Badge */}
                      <Badge
                        className={`absolute top-3 right-3 ${getStatusColor(member.life_status)}`}
                      >
                        {member.life_status}
                      </Badge>
                    </div>

                    <CardContent className="p-4">
                      <h3 className="font-display text-lg font-semibold text-foreground group-hover:text-primary transition-colors truncate">
                        {member.full_name}
                      </h3>
                      {member.nickname && (
                        <p className="text-sm text-muted-foreground italic">"{member.nickname}"</p>
                      )}

                      <div className="mt-3 space-y-1.5">
                        {member.clan_house && (
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Users className="w-3.5 h-3.5" />
                            <span className="truncate">{member.clan_house}</span>
                          </div>
                        )}
                        {member.date_of_birth && (
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Calendar className="w-3.5 h-3.5" />
                            <span>{new Date(member.date_of_birth).getFullYear()}</span>
                            {member.date_of_death && (
                              <span>- {new Date(member.date_of_death).getFullYear()}</span>
                            )}
                          </div>
                        )}
                        {member.place_of_birth && (
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <MapPin className="w-3.5 h-3.5" />
                            <span className="truncate">{member.place_of_birth}</span>
                          </div>
                        )}
                        {member.occupation && (
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Briefcase className="w-3.5 h-3.5" />
                            <span className="truncate">{member.occupation}</span>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </Layout>
  );
}
