import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Layout } from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import type { FamilyMember, FamilyRelationship } from '@/lib/supabase-types';
import {
  TreePine,
  User,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Users,
  ArrowRight,
} from 'lucide-react';

interface MemberWithRelations extends FamilyMember {
  children?: MemberWithRelations[];
  spouse?: FamilyMember;
}

export default function FamilyTree() {
  const [members, setMembers] = useState<FamilyMember[]>([]);
  const [relationships, setRelationships] = useState<FamilyRelationship[]>([]);
  const [loading, setLoading] = useState(true);
  const [zoom, setZoom] = useState(1);
  const [selectedMember, setSelectedMember] = useState<FamilyMember | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [membersRes, relRes] = await Promise.all([
        supabase.from('family_members').select('*').order('date_of_birth'),
        supabase.from('family_relationships').select('*'),
      ]);

      if (membersRes.error) throw membersRes.error;
      if (relRes.error) throw relRes.error;

      setMembers((membersRes.data as FamilyMember[]) || []);
      setRelationships((relRes.data as FamilyRelationship[]) || []);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Get direct relationships for a member
  const getRelationships = (memberId: string) => {
    const rels = relationships.filter(
      (r) => r.member_id === memberId || r.related_member_id === memberId
    );
    return {
      parents: rels
        .filter((r) => r.relationship_type === 'parent' && r.related_member_id === memberId)
        .map((r) => members.find((m) => m.id === r.member_id))
        .filter(Boolean) as FamilyMember[],
      children: rels
        .filter((r) => r.relationship_type === 'parent' && r.member_id === memberId)
        .map((r) => members.find((m) => m.id === r.related_member_id))
        .filter(Boolean) as FamilyMember[],
      spouses: rels
        .filter((r) => r.relationship_type === 'spouse')
        .map((r) =>
          members.find((m) => m.id === (r.member_id === memberId ? r.related_member_id : r.member_id))
        )
        .filter(Boolean) as FamilyMember[],
      siblings: rels
        .filter((r) => r.relationship_type === 'sibling')
        .map((r) =>
          members.find((m) => m.id === (r.member_id === memberId ? r.related_member_id : r.member_id))
        )
        .filter(Boolean) as FamilyMember[],
    };
  };

  // Find root members (those without parents in the system)
  const getRootMembers = () => {
    const childIds = new Set(
      relationships.filter((r) => r.relationship_type === 'parent').map((r) => r.related_member_id)
    );
    return members.filter((m) => !childIds.has(m.id));
  };

  const MemberNode = ({ member, level = 0 }: { member: FamilyMember; level?: number }) => {
    const rels = getRelationships(member.id);
    const isSelected = selectedMember?.id === member.id;

    return (
      <div className="flex flex-col items-center">
        {/* Member Card */}
        <div
          className={`relative cursor-pointer transition-all duration-300 ${
            isSelected ? 'scale-105' : 'hover:scale-102'
          }`}
          onClick={() => setSelectedMember(isSelected ? null : member)}
        >
          <Card
            className={`w-40 overflow-hidden border-2 transition-colors ${
              isSelected ? 'border-primary shadow-card' : 'border-border hover:border-primary/30'
            }`}
          >
            <div className="aspect-square relative bg-secondary">
              {member.profile_image_url ? (
                <img
                  src={member.profile_image_url}
                  alt={member.full_name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <User className="w-12 h-12 text-muted-foreground/30" />
                </div>
              )}
              <Badge
                className={`absolute bottom-2 right-2 text-xs ${
                  member.life_status === 'living'
                    ? 'bg-green-500/80'
                    : 'bg-muted text-muted-foreground'
                }`}
              >
                {member.life_status === 'living' ? 'Living' : 'Deceased'}
              </Badge>
            </div>
            <CardContent className="p-3 text-center">
              <p className="font-display font-semibold text-sm truncate">{member.full_name}</p>
              {member.date_of_birth && (
                <p className="text-xs text-muted-foreground">
                  {new Date(member.date_of_birth).getFullYear()}
                  {member.date_of_death && ` - ${new Date(member.date_of_death).getFullYear()}`}
                </p>
              )}
            </CardContent>
          </Card>

          {/* Spouse indicator */}
          {rels.spouses.length > 0 && (
            <div className="absolute -right-2 top-1/2 transform translate-x-full -translate-y-1/2 flex items-center gap-2">
              <div className="w-8 h-0.5 bg-pink-400" />
              <div className="text-pink-400 text-xs">♥</div>
            </div>
          )}
        </div>

        {/* Children */}
        {rels.children.length > 0 && (
          <div className="flex flex-col items-center mt-4">
            <div className="w-0.5 h-8 bg-border" />
            <div className="flex gap-8 relative">
              {rels.children.length > 1 && (
                <div
                  className="absolute top-0 h-0.5 bg-border"
                  style={{
                    left: '50%',
                    right: '50%',
                    marginLeft: `-${(rels.children.length - 1) * 44}px`,
                    marginRight: `-${(rels.children.length - 1) * 44}px`,
                  }}
                />
              )}
              {rels.children.map((child) => (
                <div key={child.id} className="flex flex-col items-center">
                  <div className="w-0.5 h-4 bg-border" />
                  <MemberNode member={child} level={level + 1} />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  const rootMembers = getRootMembers();

  return (
    <Layout>
      {/* Header */}
      <section className="bg-secondary/50 border-b border-border py-8">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <TreePine className="w-5 h-5 text-primary" />
                <span className="text-sm font-medium text-muted-foreground">Family Lineage</span>
              </div>
              <h1 className="font-display text-3xl sm:text-4xl font-bold text-foreground">
                Family Tree
              </h1>
              <p className="text-muted-foreground mt-1">
                Visualize relationships across generations
              </p>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="icon"
                onClick={() => setZoom(Math.max(0.5, zoom - 0.1))}
              >
                <ZoomOut className="w-4 h-4" />
              </Button>
              <span className="text-sm text-muted-foreground w-12 text-center">
                {Math.round(zoom * 100)}%
              </span>
              <Button
                variant="outline"
                size="icon"
                onClick={() => setZoom(Math.min(1.5, zoom + 0.1))}
              >
                <ZoomIn className="w-4 h-4" />
              </Button>
              <Button variant="outline" size="icon" onClick={() => setZoom(1)}>
                <Maximize2 className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Tree View */}
      <section className="py-8 min-h-[60vh] overflow-auto">
        <div className="container mx-auto px-4">
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="text-center">
                <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                <p className="text-muted-foreground">Loading family tree...</p>
              </div>
            </div>
          ) : members.length === 0 ? (
            <div className="text-center py-20">
              <div className="w-20 h-20 mx-auto rounded-full bg-secondary flex items-center justify-center mb-4">
                <TreePine className="w-10 h-10 text-muted-foreground" />
              </div>
              <h3 className="font-display text-xl font-semibold text-foreground mb-2">
                No family members yet
              </h3>
              <p className="text-muted-foreground mb-6">
                Start building your family tree by adding members
              </p>
              <Link to="/members/add">
                <Button variant="hero">Add First Member</Button>
              </Link>
            </div>
          ) : (
            <div
              className="flex justify-center pb-8 transition-transform duration-300"
              style={{ transform: `scale(${zoom})`, transformOrigin: 'top center' }}
            >
              <div className="flex gap-16">
                {rootMembers.map((member) => (
                  <MemberNode key={member.id} member={member} />
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Selected Member Detail */}
      {selectedMember && (
        <div className="fixed bottom-4 left-4 right-4 md:left-auto md:right-4 md:w-80 z-50 animate-fade-in-up">
          <Card className="shadow-elevated">
            <CardContent className="p-4">
              <div className="flex items-start gap-4">
                <div className="w-16 h-16 rounded-lg bg-secondary overflow-hidden flex-shrink-0">
                  {selectedMember.profile_image_url ? (
                    <img
                      src={selectedMember.profile_image_url}
                      alt={selectedMember.full_name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <User className="w-8 h-8 text-muted-foreground/30" />
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-display font-semibold truncate">
                    {selectedMember.full_name}
                  </h3>
                  {selectedMember.clan_house && (
                    <p className="text-sm text-muted-foreground">{selectedMember.clan_house}</p>
                  )}
                  {selectedMember.occupation && (
                    <p className="text-xs text-muted-foreground mt-1">
                      {selectedMember.occupation}
                    </p>
                  )}
                </div>
              </div>
              <div className="mt-4 flex gap-2">
                <Link to={`/members/${selectedMember.id}`} className="flex-1">
                  <Button variant="default" size="sm" className="w-full gap-2">
                    View Profile
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Button>
                </Link>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSelectedMember(null)}
                >
                  Close
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </Layout>
  );
}
