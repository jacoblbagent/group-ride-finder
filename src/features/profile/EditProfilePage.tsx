import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { updateProfile } from './profileSlice';
import type { UserProfile, CustomField } from '../../types';

const RIDE_TYPE_OPTIONS = [
  'Road', 'Gravel', 'Mountain XC', 'Mountain Enduro', 'Mountain Downhill',
  'Cyclocross', 'Commuting', 'Touring', 'Track', 'BMX',
];

const CERT_OPTIONS = [
  'First Aid / CPR', 'Bike Safety Leader', 'Group Ride Marshall',
  'NICA Coach', 'Wilderness First Responder', 'Bike Mechanic', 'St Johns Ambulance',
];

const BIKE_OPTIONS = [
  'Road Bike', 'Gravel Bike', 'Mountain Bike', 'Cyclocross Bike',
  'Hybrid', 'Touring Bike', 'Fat Bike', 'E-Bike', 'Track Bike', 'BMX',
  'Racing Bike', 'Endurance Road', 'Aero Road', 'Hardtail MTB', 'Full Suspension MTB',
];

const SOCIAL_KEYS = ['facebook', 'instagram', 'strava', 'youtube', 'tiktok', 'bluesky'];

const EditProfilePage: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { user } = useAppSelector((s) => s.auth);
  const { profiles } = useAppSelector((s) => s.profile);
  const profile: UserProfile | undefined = user ? profiles[user.id] : undefined;

  const [form, setForm] = useState<UserProfile | null>(null);

  useEffect(() => {
    if (profile) setForm({ ...profile });
  }, [profile]);

  if (!profile || !user || !form) {
    return (
      <div className="create-event-page">
        <p className="muted" style={{ padding: '40px', textAlign: 'center' }}>Loading...</p>
      </div>
    );
  }

  const save = (partial: Partial<UserProfile>) => {
    const updated = { ...form, ...partial };
    setForm(updated);
    dispatch(updateProfile({ userId: user.id, updates: updated }));
  };

  const toggleArrayItem = (
    key: keyof Pick<UserProfile, 'rideTypes' | 'bikeList' | 'certifications'>,
    item: string
  ) => {
    const arr = form[key] as string[];
    const next = arr.includes(item) ? arr.filter((s) => s !== item) : [...arr, item];
    save({ [key]: next } as any);
  };

  const addCustomField = () => {
    const cf: CustomField = { id: Date.now().toString(), label: '', value: '', type: 'text' };
    save({ customFields: [...form.customFields, cf] });
  };

  const removeCustom = (id: string) => {
    save({ customFields: form.customFields.filter((f) => f.id !== id) });
  };

  return (
    <div className="create-event-page">
      <div className="page-header">
        <div className="page-header-left">
          <button className="page-back-btn" onClick={() => navigate('/profile')}>
            <span className="nav-arrow">←</span> Profile
          </button>
          <h1>Edit Profile</h1>
        </div>
      </div>

      <div className="event-form">

        {/* Profile Info */}
        <span className="form-section-label">Profile Info</span>
        <section className="form-section">
          <div className="form-group">
            <label>Display Name</label>
            <input type="text" value={form.displayName || ''} onChange={(e) => save({ displayName: e.target.value })} placeholder="Your ride name..." />
          </div>
          <div className="form-group">
            <label>Bio</label>
            <textarea value={form.bio || ''} onChange={(e) => save({ bio: e.target.value })} placeholder="Tell the riding community about yourself..." rows={3} />
          </div>
          <div className="form-group">
            <label>Location</label>
            <input type="text" value={form.location || ''} onChange={(e) => save({ location: e.target.value })} placeholder="City, State" />
          </div>
        </section>

        {/* Ride Club */}
        <span className="form-section-label">Ride Club</span>
        <section className="form-section">
          <div className="form-group">
            <label>Club Name</label>
            <input type="text" value={form.rideClub || ''} onChange={(e) => save({ rideClub: e.target.value })} placeholder="e.g. Piedmont Pedalers" />
          </div>
          <div className="form-group">
            <label>Club Website</label>
            <input type="url" value={form.rideClubUrl || ''} onChange={(e) => save({ rideClubUrl: e.target.value })} placeholder="https://..." />
          </div>
        </section>

        {/* Ride Types */}
        <span className="form-section-label">Ride Types</span>
        <section className="form-section">
          <div className="tag-grid">
            {RIDE_TYPE_OPTIONS.map((s) => (
              <button key={s} className={`tag ${(form.rideTypes || []).includes(s) ? 'active' : ''}`}
                onClick={() => toggleArrayItem('rideTypes', s)}>
                {s}
              </button>
            ))}
          </div>
        </section>

        {/* Certifications */}
        <span className="form-section-label">Certifications</span>
        <section className="form-section">
          <div className="tag-grid">
            {CERT_OPTIONS.map((c) => (
              <button key={c} className={`tag ${(form.certifications || []).includes(c) ? 'active' : ''}`}
                onClick={() => toggleArrayItem('certifications', c)}>
                {c}
              </button>
            ))}
          </div>
        </section>

        {/* Bike List */}
        <span className="form-section-label">My Bikes</span>
        <section className="form-section">
          <div className="tag-grid">
            {BIKE_OPTIONS.map((g) => (
              <button key={g} className={`tag ${(form.bikeList || []).includes(g) ? 'active' : ''}`}
                onClick={() => toggleArrayItem('bikeList', g)}>
                {g}
              </button>
            ))}
          </div>
        </section>

        {/* Social Links */}
        <span className="form-section-label">Social & Links</span>
        <section className="form-section">
          {SOCIAL_KEYS.map((key) => (
            <div key={key} className="form-group">
              <label style={{ textTransform: 'capitalize' }}>{key}</label>
              <input type="url" value={(form.socialLinks as any)[key] || ''}
                onChange={(e) => save({ socialLinks: { ...form.socialLinks, [key]: e.target.value } })}
                placeholder={`https://${key}.com/your-profile`} />
            </div>
          ))}
        </section>

        {/* Custom Fields */}
        <span className="form-section-label">Custom Fields</span>
        <section className="form-section">
          <div className="custom-fields">
            {form.customFields.map((cf) => (
              <div key={cf.id} className="custom-field-row">
                <input placeholder="Label" value={cf.label}
                  onChange={(e) => {
                    const next = form.customFields.map((f) => f.id === cf.id ? { ...f, label: e.target.value } : f);
                    save({ customFields: next });
                  }}
                  style={{ width: 120 }} />
                <input placeholder="Value" value={cf.value}
                  onChange={(e) => {
                    const next = form.customFields.map((f) => f.id === cf.id ? { ...f, value: e.target.value } : f);
                    save({ customFields: next });
                  }}
                  style={{ flex: 1 }} />
                <button className="btn-icon" onClick={() => removeCustom(cf.id)}>x</button>
              </div>
            ))}
          </div>
          <button className="btn btn-sm btn-ghost" onClick={addCustomField} style={{ marginTop: 8 }}>+ Add Field</button>
        </section>

        {/* Visibility Toggles */}
        <span className="form-section-label">Display Options</span>
        <section className="form-section">
          <div className="check-group">
            <label><input type="checkbox" checked={form.theme.showBikes} onChange={(e) => save({ theme: { ...form.theme, showBikes: e.target.checked } })} /> Show Bikes on Profile</label>
            <label><input type="checkbox" checked={form.theme.showSocial} onChange={(e) => save({ theme: { ...form.theme, showSocial: e.target.checked } })} /> Show Social Links on Profile</label>
          </div>
        </section>

      </div>
    </div>
  );
};

export default EditProfilePage;