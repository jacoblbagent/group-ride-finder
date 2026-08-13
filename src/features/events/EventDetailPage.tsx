import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { registerForEvent } from './eventsSlice';
import { addToast } from '../toast/toastSlice';
import CommentSection from '../comments/CommentSection';
import MapExtras from '../map/MapExtras';
import type { RideEvent } from '../../types';
import { followClub } from '../events/eventsSlice';

import iconUrl from 'leaflet/dist/images/marker-icon.png';
import iconRetinaUrl from 'leaflet/dist/images/marker-icon-2x.png';
import shadowUrl from 'leaflet/dist/images/marker-shadow.png';
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({ iconUrl, iconRetinaUrl, shadowUrl });

const PACE_COLORS: Record<string, string> = {
  leisurely: '#22c55e',
  moderate: '#3b82f6',
  brisk: '#f59e0b',
  fast: '#ef4444',
};

const PACE_LABELS: Record<string, string> = {
  leisurely: 'Leisurely',
  moderate: 'Moderate',
  brisk: 'Brisk',
  fast: 'Fast',
};

const TERRAIN_LABELS: Record<string, string> = {
  road: 'Road',
  gravel: 'Gravel',
  mountain: 'Mountain',
  mixed: 'Mixed',
};

const Coffee: React.FC<{ event: RideEvent; userId: string | undefined }> = ({ event, userId }) => {
  const dispatch = useAppDispatch();
  const isRegistered = userId ? event.registeredRiders.includes(userId) : false;
  const spotsLeft = event.maxRiders - event.registeredRiders.length;

  const toggleRegister = async () => {
    if (!userId) return;
    try {
      await dispatch(registerForEvent({ eventId: event.id, userId })).unwrap();
      dispatch(addToast({ message: isRegistered ? 'Unregistered' : 'Registered!', type: 'success' }));
    } catch (err: any) {
      dispatch(addToast({ message: err.message || 'Something went wrong', type: 'error' }));
    }
  };

  return (
    <div className="sidebar-card">
      <div className="date-badge">
        <span className="date-month">{new Date(event.date).toLocaleDateString('en-US', { month: 'short' })}</span>
        <span className="date-day">{new Date(event.date).getDate()}</span>
        <span className="date-year">{new Date(event.date).getFullYear()}</span>
        <span className="date-time">{event.startTime} – {event.endTime}</span>
      </div>

      <div className="volunteer-info">
        {event.maxRiders > 0 ? (
          <>
            <h3>Riders</h3>
            <div className="vol-progress">
              <div className="vol-progress-bar" style={{ width: `${Math.min(100, (event.registeredRiders.length / event.maxRiders) * 100)}%` }} />
            </div>
            <p>
              <span>{event.registeredRiders.length} registered</span>
              <span>{spotsLeft} spots left</span>
            </p>
          </>
        ) : (
          <p style={{ fontSize: '.9rem', color: 'var(--stone-500)' }}>No registration limit</p>
        )}
      </div>

      {userId && (
        <button className={`btn btn-block ${isRegistered ? 'btn-ghost' : 'btn-primary'}`} onClick={toggleRegister}>
          {isRegistered ? 'Unregister' : 'Join This Ride'}
        </button>
      )}

      <div className="contact-card">
        <h4>Contact</h4>
        <p><strong>{event.contactName}</strong></p>
        {event.contactEmail && <p><a href={`mailto:${event.contactEmail}`}>{event.contactEmail}</a></p>}
        {event.contactPhone && <p>{event.contactPhone}</p>}
      </div>

      {event.isPrivate && (
        <p style={{ fontSize: '.85rem', color: 'var(--stone-400)', marginTop: 8 }}>
          🔒 Private ride — by invitation only
        </p>
      )}
    </div>
  );
};

const EventDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const event = useAppSelector((s) => s.events.items.find((e) => e.id === id));
  const user = useAppSelector((s) => s.auth.user);
  const profiles = useAppSelector((s) => s.profile.profiles);
  const [mobileCollapsed, setMobileCollapsed] = useState(true);

  if (!event) {
    return <div className="event-detail-page"><p className="muted" style={{ textAlign: 'center', padding: 60 }}>Event not found.</p></div>;
  }

  const creatorProfile = profiles[event.creatorId];

  return (
    <div className="event-detail-page">
      <div className="event-detail-inner">
        <button className="event-detail-page-back" onClick={() => navigate(-1)}>
          <span className="nav-arrow">←</span> Back
        </button>

        {event.imageUrl && (
          <div className="event-cover" style={{ backgroundImage: `url(${event.imageUrl})` }} />
        )}

        <div className="event-detail-header">
          <div className="event-detail-title-group">
            <h1>
              {event.title}
              {false && <span className="private-badge">Private</span>}
            </h1>
            <p className="ride-name">{event.routeName} · {event.trailSystem} · {event.locationName}</p>
          </div>
        </div>

        <button className="content-toggle-btn" onClick={() => setMobileCollapsed(!mobileCollapsed)}>
          <span>{mobileCollapsed ? 'Show ride details ▾' : 'Hide ride details ▴'}</span>
        </button>

        <div className="event-detail-grid">
          <div className={`event-detail-main ${mobileCollapsed ? 'collapsed-mobile' : ''}`}>
            <section>
              <h2>About This Ride</h2>
              <p>{event.description}</p>
            </section>

            <section>
              <h2>Meeting Point</h2>
              <p><strong>{event.meetingPoint}</strong></p>
            </section>

            {(event.providedItems && event.providedItems.length > 0) || (event.recommendedItems && event.recommendedItems.length > 0) ? (
              <div className="items-columns">
                {event.providedItems && event.providedItems.length > 0 && (
                  <section className="items-section">
                    <h2>Provided</h2>
                    <ul className="items-list">
                      {event.providedItems.map((item, idx) => (
                        <li key={idx} className="item-card">
                          <span className="item-name">{item.name}</span>
                          <span className={`item-qty qty-${item.quantity?.toLowerCase() === 'plenty' ? 'plenty' : 'few'}`}>{item.quantity}</span>
                          {item.description && <p style={{ fontSize: '.85rem', color: 'var(--stone-400)', marginTop: 4 }}>{item.description}</p>}
                        </li>
                      ))}
                    </ul>
                  </section>
                )}
                {event.recommendedItems && event.recommendedItems.length > 0 && (
                  <section className="items-section">
                    <h2>Bring</h2>
                    <ul className="items-list">
                      {event.recommendedItems.map((item, idx) => (
                        <li key={idx} className="item-card">
                          <span className="item-name">{item.name} {item.essential && <span style={{ color: 'var(--red-500)', fontWeight: 700 }}>*</span>}</span>
                          {item.notes && <p style={{ fontSize: '.85rem', color: 'var(--stone-400)', marginTop: 2 }}>{item.notes}</p>}
                        </li>
                      ))}
                    </ul>
                  </section>
                )}
              </div>
            ) : null}

            {event.requirements && event.requirements.length > 0 && (
              <section>
                <h2>Requirements</h2>
                <ul className="requirements-list">
                  {event.requirements.map((req, idx) => (
                    <li key={idx}>{req}</li>
                  ))}
                </ul>
              </section>
            )}

            {(event.parkingNotes || event.weatherNotes) && (
              <section>
                <h2>Notes</h2>
                {event.parkingNotes && (
                  <div className="notes-card">
                    <strong>Parking:</strong> {event.parkingNotes}
                  </div>
                )}
                {event.weatherNotes && (
                  <div className="notes-card" style={{ marginTop: 8 }}>
                    <strong>Weather:</strong> {event.weatherNotes}
                  </div>
                )}
              </section>
            )}

            <CommentSection eventId={event.id} eventCreatorId={event.creatorId} />
          </div>

          <div className="event-detail-sidebar">
            <Coffee event={event} userId={user?.id} />

            <div className="sidebar-card" style={{ marginTop: 12 }}>
              <h3 style={{ fontSize: '.9rem', color: 'var(--stone-600)', marginBottom: 8 }}>Ride Details</h3>
              <p style={{ fontSize: '.9rem', color: 'var(--stone-500)', marginBottom: 4 }}>
                <span style={{ display: 'inline-block', width: 8, height: 8, borderRadius: '50%', background: PACE_COLORS[event.pace], marginRight: 6 }} />
                {PACE_LABELS[event.pace]} Pace
              </p>
              <p style={{ fontSize: '.9rem', color: 'var(--stone-500)', marginBottom: 4 }}>{TERRAIN_LABELS[event.terrain]} Terrain</p>
              <p style={{ fontSize: '.9rem', color: 'var(--stone-500)', marginBottom: 4 }}>📏 {event.distance} mi</p>
              {event.elevationGain > 0 && (
                <p style={{ fontSize: '.9rem', color: 'var(--stone-500)', marginBottom: 4 }}>⛰️ {event.elevationGain} ft elevation</p>
              )}
              {event.coordinates && (
                <p style={{ fontSize: '.8rem', color: 'var(--stone-400)', fontFamily: 'monospace' }}>
                  {event.coordinates[0].toFixed(4)}, {event.coordinates[1].toFixed(4)}
                </p>
              )}
            </div>

            {creatorProfile && (
              <div className="sidebar-card" style={{ marginTop: 12 }}>
                <h3 style={{ fontSize: '.9rem', color: 'var(--stone-600)', marginBottom: 8 }}>Ride Leader</h3>
                <div className="contact-row">
                  <Link to={`/profile?userId=${event.creatorId}`} className="contact-link">
                    {creatorProfile.avatarUrl ? (
                      <img src={creatorProfile.avatarUrl} alt="" className="contact-avatar" />
                    ) : (
                      <div className="contact-avatar contact-avatar-fallback">
                        {creatorProfile.displayName?.charAt(0) || '?'}
                      </div>
                    )}
                    <div className="contact-info">
                      <p style={{ fontWeight: 600, color: 'var(--stone-700)' }}>{creatorProfile.displayName}</p>
                      {creatorProfile.rideClub && <p style={{ fontSize: '.8rem', color: 'var(--stone-400)' }}>{creatorProfile.rideClub}</p>}
                    </div>
                  </Link>
                </div>
                <label className="follow-org-toggle" style={{ marginTop: 8 }}>
                  <input type="checkbox" onChange={() => {
                    dispatch(followClub(creatorProfile.displayName));
                  }} />
                  <span>Follow</span>
                </label>
              </div>
            )}

            {user && user.id === event.creatorId && (
              <div className="creator-actions">
                <button className="btn btn-ghost btn-block" onClick={() => navigate(`/events/${event.id}/edit`)}>Edit Ride</button>
                <button className="btn btn-danger btn-block" onClick={async () => {
                  if (!window.confirm('Delete this ride?')) return;
                  const { deleteEvent: delAct } = await import('./eventsSlice');
                  await dispatch(delAct(event.id));
                  dispatch(addToast({ message: 'Ride deleted', type: 'info' }));
                  navigate('/');
                }}>Delete Ride</button>
              </div>
            )}

            {event.recurrence !== 'none' && (
              <div className="sidebar-card" style={{ marginTop: 12 }}>
                <p style={{ fontSize: '.85rem', color: 'var(--stone-500)' }}>
                  🔄 Recurring: {event.recurrence}
                  {event.recurrenceEnd && ` until ${new Date(event.recurrenceEnd).toLocaleDateString()}`}
                </p>
              </div>
            )}
          </div>
        </div>

        {event.coordinates && (
          <div className="location-section-wrap">
            <div className="location-section">
              <div className="detail-map" style={{ height: 300 }}>
                <MapContainer center={[event.coordinates[0], event.coordinates[1]]} zoom={13} style={{ width: '100%', height: '100%', borderRadius: 'var(--radius)' }} maxBounds={[[24, -125], [50, -66]]} maxBoundsViscosity={1}>
                  <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />
                  <Marker position={[event.coordinates[0], event.coordinates[1]]}>
                    <Popup>{event.locationName}</Popup>
                  </Marker>
                  <MapExtras />
                </MapContainer>
              </div>
              <div className="location-details">
                <p><strong>{event.locationName}</strong></p>
                <p><strong>Meeting:</strong> {event.meetingPoint}</p>
                <p className="coords">{event.coordinates[0].toFixed(4)}, {event.coordinates[1].toFixed(4)}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default EventDetailPage;