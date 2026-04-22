import React, { useEffect, useState } from 'react';
import StudentLayout from '@/components/StudentLayout';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/contexts/AuthContext';
import { studentProfileAPI } from '@/lib/api';
import { toast } from 'sonner';
import {
  Loader2,
  Save,
  User,
  Mail,
  Phone,
  MapPin,
  BookOpen,
  Calendar,
  Award,
  Code,
  Globe,
  Linkedin,
  Github,
  Edit3,
  X,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  GraduationCap,
  Sparkles,
  ExternalLink,
  ChevronRight,
} from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import './StudentProfile.css';

interface StudentProfile {
  id: number;
  user_id: number;
  full_name: string;
  bio?: string;
  avatar_url?: string;
  date_of_birth?: string;
  gender?: string;
  phone_number?: string;
  address_line1?: string;
  address_line2?: string;
  city?: string;
  state_province?: string;
  postal_code?: string;
  country?: string;
  department?: string;
  academic_level?: string;
  institution?: string;
  graduation_year?: number;
  skills?: string[];
  interests?: string[];
  linkedin_profile?: string;
  github_profile?: string;
  website?: string;
  profile_completion_score: number;
  created_at: string;
  updated_at: string;
}

/* ─── Inline Styles ─────────────────────────────────────────────────────────── */


/* ─── Sub-components ────────────────────────────────────────────────────────── */

function FieldRow({ label, value, icon }: { label: string; value?: string | number | null; icon?: React.ReactNode }) {
  return (
    <div>
      <div className="sp-field-label">
        {icon && <span style={{ opacity: 0.7 }}>{icon}</span>}
        {label}
      </div>
      {value ? (
        <div className="sp-field-value">{value}</div>
      ) : (
        <div className="sp-field-empty">Not provided</div>
      )}
    </div>
  );
}

function SectionCard({ title, icon, children }: { title: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="sp-card sp-animate">
      <h3 className="sp-card-title">
        <span className="sp-card-title-icon">{icon}</span>
        {title}
      </h3>
      {children}
    </div>
  );
}

/* ─── Main Component ─────────────────────────────────────────────────────────── */

export default function StudentProfilePage() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editData, setEditData] = useState<Partial<StudentProfile>>({});
  const [newSkill, setNewSkill] = useState('');
  const [newInterest, setNewInterest] = useState('');
  const [activeViewTab, setActiveViewTab] = useState('personal');
  const [activeEditTab, setActiveEditTab] = useState('personal');

  useEffect(() => { fetchProfile(); }, []);

  const fetchProfile = async () => {
    try {
      const response = await studentProfileAPI.getProfile();
      setProfile(response.data);
      setEditData(response.data);
    } catch (error) {
      console.error('Failed to fetch profile:', error);
      toast.error('Failed to load profile');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveProfile = async () => {
    setIsSaving(true);
    try {
      await studentProfileAPI.updateProfile(editData);
      setProfile(editData as StudentProfile);
      setIsEditDialogOpen(false);
      toast.success('Profile updated successfully');
      fetchProfile();
    } catch (error) {
      console.error('Failed to update profile:', error);
      toast.error('Failed to update profile');
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddSkill = () => {
    if (newSkill.trim()) {
      const skills = editData.skills || [];
      if (!skills.includes(newSkill.trim())) {
        setEditData({ ...editData, skills: [...skills, newSkill.trim()] });
        setNewSkill('');
      }
    }
  };

  const handleRemoveSkill = (skill: string) =>
    setEditData({ ...editData, skills: (editData.skills || []).filter((s) => s !== skill) });

  const handleAddInterest = () => {
    if (newInterest.trim()) {
      const interests = editData.interests || [];
      if (!interests.includes(newInterest.trim())) {
        setEditData({ ...editData, interests: [...interests, newInterest.trim()] });
        setNewInterest('');
      }
    }
  };

  const handleRemoveInterest = (interest: string) =>
    setEditData({ ...editData, interests: (editData.interests || []).filter((i) => i !== interest) });

  const pct = profile?.profile_completion_score || 0;

  if (isLoading) {
    return (
      <StudentLayout>
        {/* <style>{styles}</style> */}
        <div className="sp-loader sp-root">
          <span className="sp-loader-dot" />
          <span className="sp-loader-dot" />
          <span className="sp-loader-dot" />
          <p style={{ color: 'var(--ink-faint)', fontSize: '0.875rem', marginTop: 8 }}>Loading your profile…</p>
        </div>
      </StudentLayout>
    );
  }

  const VIEW_TABS = [
    { id: 'personal', label: 'Personal' },
    { id: 'academic', label: 'Academic' },
    { id: 'skills', label: 'Skills & Interests' },
    { id: 'social', label: 'Links' },
  ];

  return (
    <StudentLayout>
      {/* <style>{styles}</style> */}
      <div className="sp-root" style={{ maxWidth: 760, margin: '0 auto', padding: '32px 20px 64px' }}>

        {/* ── Page heading ── */}
        <div className="sp-animate" style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 28 }}>
          <div>
            <p style={{ fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--amber)', marginBottom: 6 }}>
              Student Dashboard
            </p>
            <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: '2rem', fontWeight: 700, color: 'var(--ink)', margin: 0, lineHeight: 1.1 }}>
              My Profile
            </h1>
            <p style={{ color: 'var(--ink-muted)', fontSize: '0.875rem', marginTop: 6 }}>
              Your academic identity, all in one place
            </p>
          </div>
          <button className="sp-edit-btn" onClick={() => setIsEditDialogOpen(true)} style={{ marginTop: 4 }}>
            <Edit3 size={14} />
            Edit Profile
          </button>
        </div>

        {/* ── Hero card ── */}
        <div className="sp-hero sp-animate sp-animate-d1">
          <div className="sp-hero-grain" />
          <div className="sp-hero-content">
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 20 }}>
              <div className="sp-avatar-ring">
                <img
                  src={profile?.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(profile?.full_name || 'Student')}&background=1a1714&color=c97c2a&size=200`}
                  alt={profile?.full_name}
                />
              </div>
              <div style={{ flex: 1 }}>
                <h2 className="sp-hero-name">{profile?.full_name || 'Your Name'}</h2>
                <p className="sp-hero-email">
                  <Mail size={12} style={{ display: 'inline', marginRight: 5, verticalAlign: 'middle', opacity: 0.6 }} />
                  {user?.email}
                </p>
                <div className="sp-hero-badges">
                  {profile?.institution && (
                    <span className="sp-badge-hero">
                      <GraduationCap size={11} />
                      {profile.institution}
                    </span>
                  )}
                  {profile?.department && (
                    <span className="sp-badge-hero">
                      <BookOpen size={11} />
                      {profile.department}
                    </span>
                  )}
                  {profile?.academic_level && (
                    <span className="sp-badge-hero">
                      <Award size={11} />
                      {profile.academic_level}
                    </span>
                  )}
                  {profile?.graduation_year && (
                    <span className="sp-badge-hero">
                      <Calendar size={11} />
                      Class of {profile.graduation_year}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Completion strip */}
            <div className="sp-completion-strip">
              <span className="sp-completion-label">
                {pct === 100 ? (
                  <><CheckCircle2 size={12} style={{ display: 'inline', marginRight: 4 }} />Profile complete</>
                ) : (
                  <><Sparkles size={12} style={{ display: 'inline', marginRight: 4 }} />{100 - pct}% to go</>
                )}
              </span>
              <div className="sp-completion-bar-bg">
                <div className="sp-completion-bar-fill" style={{ width: `${pct}%` }} />
              </div>
              <span className="sp-completion-pct">{pct}%</span>
            </div>
          </div>
        </div>

        {/* ── Bio (if present) ── */}
        {profile?.bio && (
          <div className="sp-animate sp-animate-d2" style={{ marginTop: 20 }}>
            <p className="sp-bio">{profile.bio}</p>
          </div>
        )}

        {/* ── Tabs ── */}
        <div style={{ marginTop: 28 }} className="sp-animate sp-animate-d3">
          <div className="sp-tabs-list">
            {VIEW_TABS.map((tab) => (
              <button
                key={tab.id}
                className="sp-tab-trigger"
                data-state={activeViewTab === tab.id ? 'active' : 'inactive'}
                onClick={() => setActiveViewTab(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* ── Personal ── */}
          {activeViewTab === 'personal' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <SectionCard title="Contact & Personal" icon={<User size={14} />}>
                <div className="sp-field-grid">
                  <FieldRow label="Phone" value={profile?.phone_number} icon={<Phone size={11} />} />
                  <FieldRow label="Date of Birth" value={profile?.date_of_birth ? new Date(profile.date_of_birth).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : null} icon={<Calendar size={11} />} />
                  <FieldRow label="Gender" value={profile?.gender} />
                </div>
              </SectionCard>
              <SectionCard title="Location" icon={<MapPin size={14} />}>
                {profile?.address_line1 || profile?.city || profile?.country ? (
                  <div className="sp-field-grid">
                    {profile?.address_line1 && <FieldRow label="Address" value={`${profile.address_line1}${profile.address_line2 ? ', ' + profile.address_line2 : ''}`} />}
                    <FieldRow label="City" value={profile?.city} />
                    <FieldRow label="State / Province" value={profile?.state_province} />
                    <FieldRow label="Postal Code" value={profile?.postal_code} />
                    <FieldRow label="Country" value={profile?.country} />
                  </div>
                ) : (
                  <p className="sp-field-empty">No address provided yet</p>
                )}
              </SectionCard>
            </div>
          )}

          {/* ── Academic ── */}
          {activeViewTab === 'academic' && (
            <SectionCard title="Academic Information" icon={<GraduationCap size={14} />}>
              <div className="sp-field-grid">
                <FieldRow label="Institution" value={profile?.institution} />
                <FieldRow label="Department" value={profile?.department} icon={<BookOpen size={11} />} />
                <FieldRow label="Academic Level" value={profile?.academic_level} icon={<Award size={11} />} />
                <FieldRow label="Graduation Year" value={profile?.graduation_year} icon={<Calendar size={11} />} />
              </div>
            </SectionCard>
          )}

          {/* ── Skills & Interests ── */}
          {activeViewTab === 'skills' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <SectionCard title="Skills" icon={<Code size={14} />}>
                {profile?.skills && profile.skills.length > 0 ? (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {profile.skills.map((s, i) => (
                      <span key={i} className="sp-chip sp-chip-skill">{s}</span>
                    ))}
                  </div>
                ) : (
                  <p className="sp-field-empty">No skills added yet — edit your profile to add some</p>
                )}
              </SectionCard>
              <SectionCard title="Interests" icon={<Sparkles size={14} />}>
                {profile?.interests && profile.interests.length > 0 ? (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {profile.interests.map((s, i) => (
                      <span key={i} className="sp-chip sp-chip-interest">{s}</span>
                    ))}
                  </div>
                ) : (
                  <p className="sp-field-empty">No interests listed yet</p>
                )}
              </SectionCard>
            </div>
          )}

          {/* ── Social Links ── */}
          {activeViewTab === 'social' && (
            <SectionCard title="Social & Professional Links" icon={<Globe size={14} />}>
              {!profile?.linkedin_profile && !profile?.github_profile && !profile?.website ? (
                <p className="sp-field-empty">No links added yet</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {profile?.linkedin_profile && (
                    <a href={profile.linkedin_profile} target="_blank" rel="noopener noreferrer" className="sp-social-row">
                      <span className="sp-social-icon sp-social-icon-li"><Linkedin size={17} /></span>
                      <div>
                        <div className="sp-social-label">LinkedIn</div>
                        <div className="sp-social-url">{profile.linkedin_profile.replace('https://', '')}</div>
                      </div>
                      <ExternalLink size={14} className="sp-social-chevron" />
                    </a>
                  )}
                  {profile?.github_profile && (
                    <a href={profile.github_profile} target="_blank" rel="noopener noreferrer" className="sp-social-row">
                      <span className="sp-social-icon sp-social-icon-gh"><Github size={17} /></span>
                      <div>
                        <div className="sp-social-label">GitHub</div>
                        <div className="sp-social-url">{profile.github_profile.replace('https://', '')}</div>
                      </div>
                      <ExternalLink size={14} className="sp-social-chevron" />
                    </a>
                  )}
                  {profile?.website && (
                    <a href={profile.website} target="_blank" rel="noopener noreferrer" className="sp-social-row">
                      <span className="sp-social-icon sp-social-icon-web"><Globe size={17} /></span>
                      <div>
                        <div className="sp-social-label">Website</div>
                        <div className="sp-social-url">{profile.website.replace('https://', '')}</div>
                      </div>
                      <ExternalLink size={14} className="sp-social-chevron" />
                    </a>
                  )}
                </div>
              )}
            </SectionCard>
          )}
        </div>
      </div>

      {/* ══════════════════════ EDIT DIALOG ══════════════════════ */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent
          className="sp-dialog-content"
          style={{ maxWidth: 640, maxHeight: '90vh', overflowY: 'auto', fontFamily: "'DM Sans', sans-serif" }}
        >
          {/* <style>{styles}</style> */}
          <DialogHeader style={{ marginBottom: 20 }}>
            <DialogTitle className="sp-dialog-title">Edit Profile</DialogTitle>
            <DialogDescription style={{ color: 'var(--ink-muted)', fontSize: '0.875rem' }}>
              Update your personal, academic, and professional information
            </DialogDescription>
          </DialogHeader>

          {/* Edit Tabs */}
          <div className="sp-tabs-list">
            {[
              { id: 'personal', label: 'Personal' },
              { id: 'academic', label: 'Academic' },
              { id: 'skills', label: 'Skills' },
              { id: 'social', label: 'Social' },
            ].map((t) => (
              <button
                key={t.id}
                className="sp-tab-trigger"
                data-state={activeEditTab === t.id ? 'active' : 'inactive'}
                onClick={() => setActiveEditTab(t.id)}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* ── Personal Tab ── */}
          {activeEditTab === 'personal' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <label className="sp-form-label">Full Name</label>
                <input className="sp-input" value={editData.full_name || ''} onChange={(e) => setEditData({ ...editData, full_name: e.target.value })} placeholder="Your full name" />
              </div>
              <div>
                <label className="sp-form-label">Bio</label>
                <textarea className="sp-input sp-textarea" value={editData.bio || ''} onChange={(e) => setEditData({ ...editData, bio: e.target.value })} placeholder="Tell us about yourself…" rows={4} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label className="sp-form-label">Phone Number</label>
                  <input className="sp-input" value={editData.phone_number || ''} onChange={(e) => setEditData({ ...editData, phone_number: e.target.value })} placeholder="+1-555-000-0000" />
                </div>
                <div>
                  <label className="sp-form-label">Date of Birth</label>
                  <input className="sp-input" type="date" value={editData.date_of_birth ? editData.date_of_birth.split('T')[0] : ''} onChange={(e) => setEditData({ ...editData, date_of_birth: e.target.value })} />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label className="sp-form-label">Gender</label>
                  <select className="sp-input sp-select" value={editData.gender || ''} onChange={(e) => setEditData({ ...editData, gender: e.target.value })}>
                    <option value="">Select</option>
                    <option>Male</option><option>Female</option><option>Other</option><option>Prefer not to say</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="sp-form-label">Address Line 1</label>
                <input className="sp-input" value={editData.address_line1 || ''} onChange={(e) => setEditData({ ...editData, address_line1: e.target.value })} placeholder="Street address" />
              </div>
              <div>
                <label className="sp-form-label">Address Line 2</label>
                <input className="sp-input" value={editData.address_line2 || ''} onChange={(e) => setEditData({ ...editData, address_line2: e.target.value })} placeholder="Apartment, suite, etc." />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label className="sp-form-label">City</label>
                  <input className="sp-input" value={editData.city || ''} onChange={(e) => setEditData({ ...editData, city: e.target.value })} placeholder="City" />
                </div>
                <div>
                  <label className="sp-form-label">State / Province</label>
                  <input className="sp-input" value={editData.state_province || ''} onChange={(e) => setEditData({ ...editData, state_province: e.target.value })} placeholder="State/Province" />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label className="sp-form-label">Postal Code</label>
                  <input className="sp-input" value={editData.postal_code || ''} onChange={(e) => setEditData({ ...editData, postal_code: e.target.value })} placeholder="Postal Code" />
                </div>
                <div>
                  <label className="sp-form-label">Country</label>
                  <input className="sp-input" value={editData.country || ''} onChange={(e) => setEditData({ ...editData, country: e.target.value })} placeholder="Country" />
                </div>
              </div>
            </div>
          )}

          {/* ── Academic Tab ── */}
          {activeEditTab === 'academic' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <label className="sp-form-label">Institution</label>
                <input className="sp-input" value={editData.institution || ''} onChange={(e) => setEditData({ ...editData, institution: e.target.value })} placeholder="e.g., CDSH University" />
              </div>
              <div>
                <label className="sp-form-label">Department</label>
                <input className="sp-input" value={editData.department || ''} onChange={(e) => setEditData({ ...editData, department: e.target.value })} placeholder="e.g., Computer Science" />
              </div>
              <div>
                <label className="sp-form-label">Academic Level</label>
                <select className="sp-input sp-select" value={editData.academic_level || ''} onChange={(e) => setEditData({ ...editData, academic_level: e.target.value })}>
                  <option value="">Select Level</option>
                  <option>High School</option><option>Associate</option><option>Undergraduate</option>
                  <option>Graduate</option><option>Postgraduate</option><option>PhD</option><option>Other</option>
                </select>
              </div>
              <div>
                <label className="sp-form-label">Graduation Year</label>
                <input className="sp-input" type="number" value={editData.graduation_year || ''} onChange={(e) => setEditData({ ...editData, graduation_year: parseInt(e.target.value) })} placeholder="e.g., 2026" />
              </div>
            </div>
          )}

          {/* ── Skills Tab ── */}
          {activeEditTab === 'skills' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
              <div>
                <label className="sp-form-label">Skills</label>
                <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
                  <input
                    className="sp-input"
                    value={newSkill}
                    onChange={(e) => setNewSkill(e.target.value)}
                    placeholder="Add a skill…"
                    onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddSkill(); } }}
                    style={{ flex: 1 }}
                  />
                  <button onClick={handleAddSkill} className="sp-edit-btn" style={{ padding: '10px 16px', borderRadius: 10 }}>
                    <Plus size={14} />
                  </button>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {(editData.skills || []).map((skill, i) => (
                    <span key={i} className="sp-chip sp-chip-skill">
                      {skill}
                      <button className="sp-chip-remove" onClick={() => handleRemoveSkill(skill)}><X size={11} /></button>
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <label className="sp-form-label">Interests</label>
                <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
                  <input
                    className="sp-input"
                    value={newInterest}
                    onChange={(e) => setNewInterest(e.target.value)}
                    placeholder="Add an interest…"
                    onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddInterest(); } }}
                    style={{ flex: 1 }}
                  />
                  <button onClick={handleAddInterest} className="sp-edit-btn" style={{ padding: '10px 16px', borderRadius: 10 }}>
                    <Plus size={14} />
                  </button>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {(editData.interests || []).map((interest, i) => (
                    <span key={i} className="sp-chip sp-chip-interest">
                      {interest}
                      <button className="sp-chip-remove" onClick={() => handleRemoveInterest(interest)}><X size={11} /></button>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ── Social Tab ── */}
          {activeEditTab === 'social' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <label className="sp-form-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Linkedin size={12} /> LinkedIn Profile URL
                </label>
                <input className="sp-input" value={editData.linkedin_profile || ''} onChange={(e) => setEditData({ ...editData, linkedin_profile: e.target.value })} placeholder="https://linkedin.com/in/yourprofile" />
              </div>
              <div>
                <label className="sp-form-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Github size={12} /> GitHub Profile URL
                </label>
                <input className="sp-input" value={editData.github_profile || ''} onChange={(e) => setEditData({ ...editData, github_profile: e.target.value })} placeholder="https://github.com/yourprofile" />
              </div>
              <div>
                <label className="sp-form-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Globe size={12} /> Personal Website
                </label>
                <input className="sp-input" value={editData.website || ''} onChange={(e) => setEditData({ ...editData, website: e.target.value })} placeholder="https://yourwebsite.com" />
              </div>
            </div>
          )}

          {/* ── Dialog footer ── */}
          <div style={{ display: 'flex', gap: 10, paddingTop: 24, borderTop: '1px solid var(--card-border)', marginTop: 24 }}>
            <button className="sp-cancel-btn" onClick={() => setIsEditDialogOpen(false)}>
              Cancel
            </button>
            <button className="sp-save-btn" onClick={handleSaveProfile} disabled={isSaving}>
              {isSaving ? (
                <><Loader2 size={15} style={{ animation: 'spin 1s linear infinite' }} /> Saving…</>
              ) : (
                <><Save size={15} /> Save Changes</>
              )}
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </StudentLayout>
  );
}