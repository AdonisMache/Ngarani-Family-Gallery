import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Layout } from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { ArrowLeft, Save, User } from 'lucide-react';

export default function AddMember() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    full_name: '',
    nickname: '',
    clan_house: '',
    gender: '',
    date_of_birth: '',
    date_of_death: '',
    life_status: 'living',
    place_of_birth: '',
    place_of_death: '',
    nationality: '',
    tribe_ethnicity: '',
    occupation: '',
    education: '',
    religion: '',
    contact_email: '',
    contact_phone: '',
    biography: '',
    profile_image_url: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast.error('You must be signed in to add a member');
      return;
    }

    if (!formData.full_name.trim()) {
      toast.error('Full name is required');
      return;
    }

    setLoading(true);
    try {
      const insertData = {
        full_name: formData.full_name,
        nickname: formData.nickname || null,
        clan_house: formData.clan_house || null,
        gender: formData.gender || null,
        date_of_birth: formData.date_of_birth || null,
        date_of_death: formData.date_of_death || null,
        life_status: formData.life_status as 'living' | 'deceased' | 'missing' | 'unknown',
        place_of_birth: formData.place_of_birth || null,
        place_of_death: formData.place_of_death || null,
        nationality: formData.nationality || null,
        tribe_ethnicity: formData.tribe_ethnicity || null,
        occupation: formData.occupation || null,
        education: formData.education || null,
        religion: formData.religion || null,
        contact_email: formData.contact_email || null,
        contact_phone: formData.contact_phone || null,
        biography: formData.biography || null,
        profile_image_url: formData.profile_image_url || null,
        created_by: user.id,
      };

      const { data, error } = await supabase
        .from('family_members')
        .insert(insertData)
        .select()
        .single();

      if (error) throw error;
      toast.success('Family member added successfully!');
      navigate(`/members/${data.id}`);
    } catch (error: any) {
      console.error('Error adding member:', error);
      toast.error(error.message || 'Failed to add family member');
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-12 text-center">
          <h1 className="font-display text-2xl font-bold mb-4">Sign In Required</h1>
          <p className="text-muted-foreground mb-6">
            You need to be signed in to add family members.
          </p>
          <Link to="/auth">
            <Button variant="hero">Sign In</Button>
          </Link>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      {/* Header */}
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

      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-lg gradient-hero flex items-center justify-center">
              <User className="w-5 h-5 text-primary-foreground" />
            </div>
            <h1 className="font-display text-3xl font-bold">Add Family Member</h1>
          </div>
          <p className="text-muted-foreground">
            Create a profile for a new family member
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Info */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg font-display">Basic Information</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <Label htmlFor="full_name">Full Name *</Label>
                <Input
                  id="full_name"
                  name="full_name"
                  value={formData.full_name}
                  onChange={handleChange}
                  placeholder="Enter full name"
                  required
                />
              </div>
              <div>
                <Label htmlFor="nickname">Nickname</Label>
                <Input
                  id="nickname"
                  name="nickname"
                  value={formData.nickname}
                  onChange={handleChange}
                  placeholder="Enter nickname"
                />
              </div>
              <div>
                <Label htmlFor="clan_house">Clan/House</Label>
                <Input
                  id="clan_house"
                  name="clan_house"
                  value={formData.clan_house}
                  onChange={handleChange}
                  placeholder="Enter clan or house name"
                />
              </div>
              <div>
                <Label htmlFor="gender">Gender</Label>
                <Select value={formData.gender} onValueChange={(v) => handleSelectChange('gender', v)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select gender" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="male">Male</SelectItem>
                    <SelectItem value="female">Female</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="life_status">Life Status</Label>
                <Select value={formData.life_status} onValueChange={(v) => handleSelectChange('life_status', v)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="living">Living</SelectItem>
                    <SelectItem value="deceased">Deceased</SelectItem>
                    <SelectItem value="missing">Missing</SelectItem>
                    <SelectItem value="unknown">Unknown</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Dates & Places */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg font-display">Dates & Places</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="date_of_birth">Date of Birth</Label>
                <Input
                  id="date_of_birth"
                  name="date_of_birth"
                  type="date"
                  value={formData.date_of_birth}
                  onChange={handleChange}
                />
              </div>
              <div>
                <Label htmlFor="place_of_birth">Place of Birth</Label>
                <Input
                  id="place_of_birth"
                  name="place_of_birth"
                  value={formData.place_of_birth}
                  onChange={handleChange}
                  placeholder="Enter birthplace"
                />
              </div>
              {formData.life_status === 'deceased' && (
                <>
                  <div>
                    <Label htmlFor="date_of_death">Date of Death</Label>
                    <Input
                      id="date_of_death"
                      name="date_of_death"
                      type="date"
                      value={formData.date_of_death}
                      onChange={handleChange}
                    />
                  </div>
                  <div>
                    <Label htmlFor="place_of_death">Place of Death</Label>
                    <Input
                      id="place_of_death"
                      name="place_of_death"
                      value={formData.place_of_death}
                      onChange={handleChange}
                      placeholder="Enter place of death"
                    />
                  </div>
                </>
              )}
              <div>
                <Label htmlFor="nationality">Nationality</Label>
                <Input
                  id="nationality"
                  name="nationality"
                  value={formData.nationality}
                  onChange={handleChange}
                  placeholder="Enter nationality"
                />
              </div>
              <div>
                <Label htmlFor="tribe_ethnicity">Tribe/Ethnicity</Label>
                <Input
                  id="tribe_ethnicity"
                  name="tribe_ethnicity"
                  value={formData.tribe_ethnicity}
                  onChange={handleChange}
                  placeholder="Enter tribe or ethnicity"
                />
              </div>
            </CardContent>
          </Card>

          {/* Career & Education */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg font-display">Career & Education</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="occupation">Occupation</Label>
                <Input
                  id="occupation"
                  name="occupation"
                  value={formData.occupation}
                  onChange={handleChange}
                  placeholder="Enter occupation"
                />
              </div>
              <div>
                <Label htmlFor="education">Education</Label>
                <Input
                  id="education"
                  name="education"
                  value={formData.education}
                  onChange={handleChange}
                  placeholder="Enter education history"
                />
              </div>
              <div>
                <Label htmlFor="religion">Religion</Label>
                <Input
                  id="religion"
                  name="religion"
                  value={formData.religion}
                  onChange={handleChange}
                  placeholder="Enter religion"
                />
              </div>
              <div>
                <Label htmlFor="profile_image_url">Profile Image URL</Label>
                <Input
                  id="profile_image_url"
                  name="profile_image_url"
                  value={formData.profile_image_url}
                  onChange={handleChange}
                  placeholder="Enter image URL"
                />
              </div>
            </CardContent>
          </Card>

          {/* Contact (if living) */}
          {formData.life_status === 'living' && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg font-display">Contact Information</CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="contact_email">Email</Label>
                  <Input
                    id="contact_email"
                    name="contact_email"
                    type="email"
                    value={formData.contact_email}
                    onChange={handleChange}
                    placeholder="Enter email address"
                  />
                </div>
                <div>
                  <Label htmlFor="contact_phone">Phone</Label>
                  <Input
                    id="contact_phone"
                    name="contact_phone"
                    value={formData.contact_phone}
                    onChange={handleChange}
                    placeholder="Enter phone number"
                  />
                </div>
              </CardContent>
            </Card>
          )}

          {/* Biography */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg font-display">Biography</CardTitle>
            </CardHeader>
            <CardContent>
              <Label htmlFor="biography">Life Story</Label>
              <Textarea
                id="biography"
                name="biography"
                value={formData.biography}
                onChange={handleChange}
                placeholder="Write the biography or life story..."
                rows={6}
              />
            </CardContent>
          </Card>

          {/* Submit */}
          <div className="flex items-center justify-end gap-4">
            <Link to="/members">
              <Button variant="outline">Cancel</Button>
            </Link>
            <Button type="submit" variant="hero" className="gap-2" disabled={loading}>
              <Save className="w-4 h-4" />
              {loading ? 'Saving...' : 'Save Member'}
            </Button>
          </div>
        </form>
      </div>
    </Layout>
  );
}
