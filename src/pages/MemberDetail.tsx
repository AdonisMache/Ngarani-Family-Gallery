import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Layout } from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import type { FamilyMember, FamilyRelationship } from '@/lib/supabase-types';
import {
  ArrowLeft,
  Edit,
  User,
  Calendar,
  MapPin,
  Briefcase,
  GraduationCap,
  Phone,
  Mail,
  Heart,
  Users,
  BookOpen,
  Award,
} from 'lucide-react';

export default function MemberDetail() {
  const { id } = useParams<{ id: string }>();
  const [member, setMember] = useState<FamilyMember | null>(null);
  const [relationships, setRelationships] = useState<(FamilyRelationship & { related_member: FamilyMember })[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    if (id) {
      fetchMember();
      fetchRelationships();
    }
  }, [id]);

  const fetchMember = async () => {
    try {
      const { data, error } = await supabase
        .from('family_members')
        .select('*')
        .eq('id', id)
        .maybeSingle();

      if (error) throw error;
      setMember(data as FamilyMember);
    } catch (error) {
      console.error('Error fetching member:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchRelationships = async () => {
    try {
      const { data, error } = await supabase
        .from('family_relationships')
        .select(`
          *,
          related_member:family_members!family_relationships_related_member_id_fkey(*)
        `)
        .eq('member_id', id);

      if (error) throw error;
      setRelationships(data as any || []);
    } catch (error) {
      console.error('Error fetching relationships:', error);
    }
  };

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

  if (loading) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-12">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-muted rounded w-48" />
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="aspect-square bg-muted rounded-xl" />
              <div className="lg:col-span-2 space-y-4">
                <div className="h-10 bg-muted rounded w-3/4" />
                <div className="h-6 bg-muted rounded w-1/2" />
                <div className="h-32 bg-muted rounded" />
              </div>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  if (!member) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-12 text-center">
          <h1 className="font-display text-2xl font-bold mb-4">Member Not Found</h1>
          <Link to="/members">
            <Button variant="outline" className="gap-2">
              <ArrowLeft className="w-4 h-4" />
              Back to Members
            </Button>
          </Link>
        </div>
      </Layout>
    );
  }

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <Layout>
      {/* Back Button */}
      <div className="bg-secondary/30 border-b border-border">
        <div className="container mx-auto px-4 py-4">
          <Link to="/members">
            <Button variant="ghost" className="gap-2">
              <ArrowLeft className="w-4 h-4" />
              Back to Members
            </Button>
          </Link>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Profile Image & Quick Info */}
          <div className="space-y-6">
            <Card className="overflow-hidden">
              <div className="aspect-square relative bg-secondary">
                {member.profile_image_url ? (
                  <img
                    src={member.profile_image_url}
                    alt={member.full_name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <User className="w-32 h-32 text-muted-foreground/30" />
                  </div>
                )}
              </div>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <Badge className={getStatusColor(member.life_status)}>
                    {member.life_status}
                  </Badge>
                  {user && (
                    <Link to={`/members/${member.id}/edit`}>
                      <Button variant="outline" size="sm" className="gap-2">
                        <Edit className="w-3.5 h-3.5" />
                        Edit
                      </Button>
                    </Link>
                  )}
                </div>

                <h1 className="font-display text-2xl font-bold text-foreground">
                  {member.full_name}
                </h1>
                {member.nickname && (
                  <p className="text-muted-foreground italic">"{member.nickname}"</p>
                )}

                {member.clan_house && (
                  <div className="flex items-center gap-2 mt-4 text-sm">
                    <Users className="w-4 h-4 text-primary" />
                    <span className="font-medium">{member.clan_house}</span>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Contact Info */}
            {(member.contact_email || member.contact_phone) && member.life_status === 'living' && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg font-display">Contact</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {member.contact_email && (
                    <div className="flex items-center gap-3 text-sm">
                      <Mail className="w-4 h-4 text-primary" />
                      <a
                        href={`mailto:${member.contact_email}`}
                        className="text-primary hover:underline"
                      >
                        {member.contact_email}
                      </a>
                    </div>
                  )}
                  {member.contact_phone && (
                    <div className="flex items-center gap-3 text-sm">
                      <Phone className="w-4 h-4 text-primary" />
                      <a
                        href={`tel:${member.contact_phone}`}
                        className="text-primary hover:underline"
                      >
                        {member.contact_phone}
                      </a>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </div>

          {/* Main Info */}
          <div className="lg:col-span-2 space-y-6">
            {/* Life Details */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg font-display">Life Details</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {member.gender && (
                    <div className="flex items-center gap-3">
                      <User className="w-5 h-5 text-primary" />
                      <div>
                        <p className="text-xs text-muted-foreground">Gender</p>
                        <p className="font-medium capitalize">{member.gender}</p>
                      </div>
                    </div>
                  )}
                  {member.date_of_birth && (
                    <div className="flex items-center gap-3">
                      <Calendar className="w-5 h-5 text-primary" />
                      <div>
                        <p className="text-xs text-muted-foreground">Date of Birth</p>
                        <p className="font-medium">{formatDate(member.date_of_birth)}</p>
                      </div>
                    </div>
                  )}
                  {member.date_of_death && (
                    <div className="flex items-center gap-3">
                      <Calendar className="w-5 h-5 text-muted-foreground" />
                      <div>
                        <p className="text-xs text-muted-foreground">Date of Death</p>
                        <p className="font-medium">{formatDate(member.date_of_death)}</p>
                      </div>
                    </div>
                  )}
                  {member.place_of_birth && (
                    <div className="flex items-center gap-3">
                      <MapPin className="w-5 h-5 text-primary" />
                      <div>
                        <p className="text-xs text-muted-foreground">Place of Birth</p>
                        <p className="font-medium">{member.place_of_birth}</p>
                      </div>
                    </div>
                  )}
                  {member.place_of_death && (
                    <div className="flex items-center gap-3">
                      <MapPin className="w-5 h-5 text-muted-foreground" />
                      <div>
                        <p className="text-xs text-muted-foreground">Place of Death</p>
                        <p className="font-medium">{member.place_of_death}</p>
                      </div>
                    </div>
                  )}
                  {member.nationality && (
                    <div className="flex items-center gap-3">
                      <Heart className="w-5 h-5 text-primary" />
                      <div>
                        <p className="text-xs text-muted-foreground">Nationality</p>
                        <p className="font-medium">{member.nationality}</p>
                      </div>
                    </div>
                  )}
                  {member.tribe_ethnicity && (
                    <div className="flex items-center gap-3">
                      <Users className="w-5 h-5 text-primary" />
                      <div>
                        <p className="text-xs text-muted-foreground">Tribe/Ethnicity</p>
                        <p className="font-medium">{member.tribe_ethnicity}</p>
                      </div>
                    </div>
                  )}
                  {member.occupation && (
                    <div className="flex items-center gap-3">
                      <Briefcase className="w-5 h-5 text-primary" />
                      <div>
                        <p className="text-xs text-muted-foreground">Occupation</p>
                        <p className="font-medium">{member.occupation}</p>
                      </div>
                    </div>
                  )}
                  {member.education && (
                    <div className="flex items-center gap-3">
                      <GraduationCap className="w-5 h-5 text-primary" />
                      <div>
                        <p className="text-xs text-muted-foreground">Education</p>
                        <p className="font-medium">{member.education}</p>
                      </div>
                    </div>
                  )}
                  {member.religion && (
                    <div className="flex items-center gap-3">
                      <BookOpen className="w-5 h-5 text-primary" />
                      <div>
                        <p className="text-xs text-muted-foreground">Religion</p>
                        <p className="font-medium">{member.religion}</p>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Biography */}
            {member.biography && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg font-display">Biography</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap">
                    {member.biography}
                  </p>
                </CardContent>
              </Card>
            )}

            {/* Achievements */}
            {member.achievements && member.achievements.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg font-display flex items-center gap-2">
                    <Award className="w-5 h-5 text-heritage-gold" />
                    Achievements
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {member.achievements.map((achievement, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-heritage-gold mt-2" />
                        <span>{achievement}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}

            {/* Clan Roles */}
            {member.clan_roles && member.clan_roles.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg font-display">Roles in Clan</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {member.clan_roles.map((role, i) => (
                      <Badge key={i} variant="secondary">
                        {role}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Relationships */}
            {relationships.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg font-display">Family Relationships</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {relationships.map((rel) => (
                      <Link
                        key={rel.id}
                        to={`/members/${rel.related_member.id}`}
                        className="flex items-center gap-3 p-3 rounded-lg bg-secondary/50 hover:bg-secondary transition-colors"
                      >
                        <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center overflow-hidden">
                          {rel.related_member.profile_image_url ? (
                            <img
                              src={rel.related_member.profile_image_url}
                              alt={rel.related_member.full_name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <User className="w-6 h-6 text-muted-foreground" />
                          )}
                        </div>
                        <div>
                          <p className="font-medium text-foreground">
                            {rel.related_member.full_name}
                          </p>
                          <p className="text-xs text-muted-foreground capitalize">
                            {rel.relationship_type}
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
