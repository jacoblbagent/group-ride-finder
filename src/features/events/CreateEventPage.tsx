import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet';
import MapExtras from '../map/MapExtras';
import L from 'leaflet';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { createEvent } from './eventsSlice';
import { addToast } from '../toast/toastSlice';
import RideAutocomplete from '../../components/RideAutocomplete';
import type { ProvidedItem, RecommendedItem } from '../../types';

// Fix Leaflet icon issue
import iconUrl from 'leaflet/dist/images/marker-icon.png';
import iconRetinaUrl from 'leaflet/dist/images/marker-icon-2x.png';
import shadowUrl from 'leaflet/dist/images/marker-shadow.png';
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({ iconUrl, iconRetinaUrl, shadowUrl });

const PACE_OPTIONS = ['leisurely', 'moderate', 'brisk', 'fast'] as const;
const TERRAIN_OPTIONS = ['road', 'gravel', 'mountain', 'mixed'] as const;

const MOCK_DATASETS = [
  {
    title: "Saturday Morning Coffee Ride",
    description: "Casual Saturday morning road ride starting from The Gear Coop. We'll cruise through the scenic countryside roads, stopping at Roast & Rail for coffee and pastries midway. All paces welcome — no drop ride, we regroup at all turns.",
    routeName: "River Valley Loop",
    trailSystem: "Piedmont Roads",
    locationName: "The Gear Coop — 123 Main St",
    meetingPoint: "In front of The Gear Coop",
    lat: "35.9647", lng: "-79.0466",
    dateOffset: 7, startTime: "07:30", endTime: "10:30",
    pace: 'leisurely' as const, terrain: 'road' as const,
    distance: 25, elevationGain: 800,
    maxRiders: 20,
    parkingNotes: "Park in the lot behind The Gear Coop. Overflow parking across the street at the church lot.",
    weatherNotes: "Ride goes on in light drizzle. Canceled if thunderstorm or heavy rain in forecast — check Strava club page by 6:30am.",
    contactName: "Alex Rivera", contactEmail: "alex@thegearcoop.com", contactPhone: "(919) 555-0142",
    imageUrl: "https://images.unsplash.com/photo-1541625602330-2277a4c46182?w=800",
    requirements: "Helmet required\nFunctional bike in good condition\nSpare tube and pump recommended",
  },
  {
    title: "Gravel Grinder: Cane Creek Loop",
    description: "Epic gravel adventure through the Cane Creek valley. Rolling hills, scenic farmland, and a mix of packed gravel and smooth dirt roads. Fast-paced group, intermediate fitness recommended.",
    routeName: "Cane Creek Gravel Loop",
    trailSystem: "Haw River Valley",
    locationName: "Cane Creek Mountain Trailhead",
    meetingPoint: "At the gravel lot just past the bridge",
    lat: "35.9485", lng: "-79.2102",
    dateOffset: 14, startTime: "08:00", endTime: "13:00",
    pace: 'brisk' as const, terrain: 'gravel' as const,
    distance: 45, elevationGain: 2200,
    maxRiders: 15,
    parkingNotes: "Gravel lot at the Cane Creek Mountain trailhead. Fits about 15 cars. Carpool from Carrboro if possible.",
    weatherNotes: "Canceled if significant rain in the last 48 hours — gravel gets sloppy. Check the club Facebook page by 7am.",
    contactName: "Morgan Chen", contactEmail: "morgan@carrborocycling.org", contactPhone: "(919) 555-0387",
    imageUrl: "https://images.unsplash.com/photo-1511994298241-608e28f14fde?w=800",
    requirements: "Helmet required\nGravel or cyclocross bike recommended\n40+ mile endurance\nMust have route loaded on bike computer or phone",
  },
  {
    title: "Beginner MTB Skills Clinic",
    description: "Beginner-friendly mountain bike clinic at Briar Chapel. We'll cover fundamental skills: body position, cornering, braking, and climbing technique. Slow-paced with plenty of coaching. Demo bikes available from Spin Cycle.",
    routeName: "Briar Chapel Beginner Loop",
    trailSystem: "Briar Chapel Trail System",
    locationName: "Briar Chapel Trailhead — 5000 Chapel Ridge Rd",
    meetingPoint: "At the main trailhead kiosk",
    lat: "35.8107", lng: "-79.0745",
    dateOffset: 21, startTime: "09:00", endTime: "12:30",
    pace: 'leisurely' as const, terrain: 'mountain' as const,
    distance: 8, elevationGain: 450,
    maxRiders: 12,
    parkingNotes: "Park at the Briar Chapel community center lot. Trailhead is a 2-minute pedal from the lot.",
    weatherNotes: "Canceled if trails are wet — we follow the 'no muddy ruts' rule. Postponed to Sunday if heavy rain Saturday.",
    contactName: "Jamie Parker", contactEmail: "jamie@spincecycle.com", contactPhone: "(919) 555-0291",
    imageUrl: "https://images.unsplash.com/photo-1511994298241-608e28f14fde?w=800",
    requirements: "Helmet required\nAny mountain bike in working condition\nNo prior MTB experience needed\nUnder 16 with guardian",
  },
  {
    title: "Tuesday Night Worlds — Road Race Simulation",
    description: "Weekly fast group road ride simulating race conditions. Paceline drills, attack practice, and a sprint finish at the town line sign. Strong intermediate to advanced group — 22+ mph average on the flats.",
    routeName: "The Worlds Loop",
    trailSystem: "Chatham County Roads",
    locationName: "Bynum General Store — 10250 Bynum Church Rd",
    meetingPoint: "By the picnic tables out front",
    lat: "35.7753", lng: "-79.1418",
    dateOffset: 3, startTime: "17:30", endTime: "19:30",
    pace: 'fast' as const, terrain: 'road' as const,
    distance: 32, elevationGain: 1100,
    maxRiders: 25,
    parkingNotes: "Park at Bynum General Store or across the street at the ball field lot. Do not block the store entrance.",
    weatherNotes: "Canceled if rain or temps below 40°F. Decision by 4pm on the club Discord.",
    contactName: "Dante Williams", contactEmail: "dante@chathamcycling.com", contactPhone: "(919) 555-0168",
    imageUrl: "https://images.unsplash.com/photo-1517649763962-0c623066013b?w=800",
    requirements: "Helmet required\nRoad bike in good condition\n22+ mph group pace ability\nGroup riding experience expected\nMust have front and rear lights",
  },
  {
    title: "Pisgah Epic Shuttle Day",
    description: "Shuttle-assisted enduro laps in Pisgah National Forest. We'll run two shuttles up 276 — hitting Black Mountain, Pilot Rock, and Avery Creek. Expect 4-5 laps with 1,500-2,000ft descending per lap. Lunch at the Hub.",
    routeName: "Black Mountain / Pilot Rock / Avery Creek",
    trailSystem: "Pisgah National Forest",
    locationName: "The Bike Hub — 117 W Main St, Brevard",
    meetingPoint: "At The Bike Hub parking lot",
    lat: "35.2330", lng: "-82.7343",
    dateOffset: 30, startTime: "08:00", endTime: "17:00",
    pace: 'moderate' as const, terrain: 'mountain' as const,
    distance: 20, elevationGain: 6500,
    maxRiders: 10,
    parkingNotes: "Park at The Bike Hub or across at the city lot. Shuttle vehicle leaves promptly at 8:15 — don't be late!",
    weatherNotes: "Goes rain or shine unless thunderstorms in the forecast. In case of lightning, we'll reroute to lower elevation trails.",
    contactName: "Riley Thompson", contactEmail: "riley@pisgahepicshuttle.com", contactPhone: "(828) 555-0213",
    imageUrl: "https://images.unsplash.com/photo-1576435770722-1b354b270a49?w=800",
    requirements: "Helmet required — full face recommended\nEnduro or all-mountain bike (140mm+ travel)\nPrevious Pisgah riding experience\nMust sign waiver at The Hub\nPack 2L+ water and snacks for the day",
  },
];

/** Inner component: handles map clicks, fires callback */
const LocationMarker: React.FC<{
  position: [number, number] | null;
  onMove: (lat: number, lng: number) => void;
}> = ({ position, onMove }) => {
  useMapEvents({
    click(e) {
      onMove(e.latlng.lat, e.latlng.lng);
    },
  });
  return position ? <Marker position={position} draggable eventHandlers={{
    dragend: (e) => {
      const p = e.target.getLatLng();
      onMove(p.lat, p.lng);
    },
  }} /> : null;
};

/** Centers the map when location changes programmatically */
const FlyToCenter: React.FC<{ center: [number, number] | null }> = ({ center }) => {
  const map = useMap();
  const prev = useRef<string | null>(null);
  useEffect(() => {
    if (center) {
      const key = `${center[0].toFixed(4)},${center[1].toFixed(4)}`;
      if (key !== prev.current) {
        map.flyTo(center, Math.max(map.getZoom(), 13), { duration: 0.5 });
        prev.current = key;
      }
    }
  }, [center, map]);
  return null;
};

const CreateEventPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { user } = useAppSelector((s) => s.auth);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [routeName, setRouteName] = useState('');
  const [trailSystem, setTrailSystem] = useState('');
  const [locationName, setLocationName] = useState('');
  const [meetingPoint, setMeetingPoint] = useState('');
  const [lat, setLat] = useState('');
  const [lng, setLng] = useState('');
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [pace, setPace] = useState<'leisurely' | 'moderate' | 'brisk' | 'fast'>('moderate');
  const [terrain, setTerrain] = useState<'road' | 'gravel' | 'mountain' | 'mixed'>('road');
  const [distance, setDistance] = useState(15);
  const [elevationGain, setElevationGain] = useState(500);
  const [maxRiders, setMaxRiders] = useState(20);
  const [parkingNotes, setParkingNotes] = useState('');
  const [weatherNotes, setWeatherNotes] = useState('');
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [imagePreview, setImagePreview] = useState('');
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [requirements, setRequirements] = useState('');
  const [recurrence, setRecurrence] = useState<'none' | 'weekly' | 'biweekly' | 'monthly'>('none');
  const [recurrenceEnd, setRecurrenceEnd] = useState('');
  const [isPrivate, setIsPrivate] = useState(false);
  const [error, setError] = useState('');
  const [showParking, setShowParking] = useState(false);
  const [showWeather, setShowWeather] = useState(false);

  // Location picker state
  const [mapCenter, setMapCenter] = useState<[number, number]>([35.78, -78.64]); // Triangle area default
  const [markerPos, setMarkerPos] = useState<[number, number] | null>(null);

  const guardRef = useRef(false);

  useEffect(() => {
    if (guardRef.current) return;
    guardRef.current = true;
    if (!user) {
      navigate('/');
      dispatch(addToast({ message: 'Please sign in to create group rides', type: 'warning' }));
      return;
    }
    // Randomize mock data on page load
    const mock = MOCK_DATASETS[Math.floor(Math.random() * MOCK_DATASETS.length)];
    const d = new Date();
    d.setDate(d.getDate() + mock.dateOffset);
    const dateStr = d.toISOString().split('T')[0];
    setTitle(mock.title);
    setDescription(mock.description);
    setRouteName(mock.routeName);
    setTrailSystem(mock.trailSystem);
    setLocationName(mock.locationName);
    setMeetingPoint(mock.meetingPoint);
    setLat(mock.lat);
    setLng(mock.lng);
    setDate(dateStr);
    setStartTime(mock.startTime);
    setEndTime(mock.endTime);
    setPace(mock.pace);
    setTerrain(mock.terrain);
    setDistance(mock.distance);
    setElevationGain(mock.elevationGain);
    setMaxRiders(mock.maxRiders);
    setParkingNotes(mock.parkingNotes);
    setWeatherNotes(mock.weatherNotes);
    setContactName(mock.contactName);
    setContactEmail(mock.contactEmail);
    setContactPhone(mock.contactPhone);
    setImageUrl(mock.imageUrl);
    setRequirements(mock.requirements);
    setMarkerPos([parseFloat(mock.lat), parseFloat(mock.lng)]);
    setMapCenter([parseFloat(mock.lat), parseFloat(mock.lng)]);
  }, [user, navigate]);

  // Sync map marker → lat/lng inputs
  const handleMapMove = useCallback((newLat: number, newLng: number) => {
    setLat(newLat.toFixed(6));
    setLng(newLng.toFixed(6));
    setMarkerPos([newLat, newLng]);
  }, []);

  const handleFile = (file: File) => {
    if (!file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      const url = reader.result as string;
      setImagePreview(url);
      setImageUrl(url);
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => setDragOver(false);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!user) return;

    const coords: [number, number] = [
      parseFloat(lat) || 0,
      parseFloat(lng) || 0,
    ];

    try {
      const event = await dispatch(
        createEvent({
          creatorId: user.id,
          title,
          description,
          routeName,
          trailSystem,
          coordinates: coords,
          locationName,
          meetingPoint,
          date,
          startTime,
          endTime,
          pace,
          terrain,
          distance,
          elevationGain,
          maxRiders,
          providedItems: [] as ProvidedItem[],
          recommendedItems: [] as RecommendedItem[],
          requirements: requirements.split('\n').filter(Boolean),
          parkingNotes,
          weatherNotes,
          contactName,
          contactEmail,
          contactPhone,
          imageUrl,
          isPrivate,
          recurrence,
          recurrenceEnd,
        })
      ).unwrap();
      navigate(`/events/${event.id}`);
      dispatch(addToast({ message: 'Group ride created!', type: 'success' }));
    } catch (err: any) {
      setError(err.message || 'Failed to create event');
      dispatch(addToast({ message: err.message || 'Failed to create event', type: 'warning' }));
    }
  };

  return (
    <div className="create-event-page">
      <div className="page-header">
        <div className="page-header-left">
          <button className="page-back-btn" onClick={() => navigate(-1)}><span className="nav-arrow">←</span> Back</button>
          <h1> Create a Group Ride</h1>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="event-form">
        <span className="form-section-label">Details</span>
        <div className="form-section">
          <div className="form-group">
            <label>Event Title *</label>
            <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Saturday Morning Coffee Ride" required />
          </div>
          <div className="form-group">
            <label>Description *</label>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={4} placeholder="Describe the ride, the route, the vibe, and what riders can expect." required />
          </div>
          <div className="form-row three">
            <div className="form-group">
              <label>Pace</label>
              <select value={pace} onChange={(e) => setPace(e.target.value as any)}>
                {PACE_OPTIONS.map((p) => (
                  <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Terrain</label>
              <select value={terrain} onChange={(e) => setTerrain(e.target.value as any)}>
                {TERRAIN_OPTIONS.map((t) => (
                  <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Max Riders</label>
              <input type="number" min={1} max={200} value={maxRiders} onChange={(e) => setMaxRiders(parseInt(e.target.value) || 1)} />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group flex-1">
              <label>Distance (miles) *</label>
              <input type="number" min={0} step={0.1} value={distance} onChange={(e) => setDistance(parseFloat(e.target.value) || 0)} required />
            </div>
            <div className="form-group flex-1">
              <label>Elevation Gain (feet)</label>
              <input type="number" min={0} value={elevationGain} onChange={(e) => setElevationGain(parseInt(e.target.value) || 0)} />
            </div>
          </div>
          <div className="form-group">
            <label>Requirements (one per line)</label>
            <textarea
              value={requirements}
              onChange={(e) => setRequirements(e.target.value)}
              rows={4}
              placeholder="Helmet required&#10;Road bike in good condition&#10;22+ mph group pace ability&#10;Must have front and rear lights"
            />
          </div>
        </div>

        <span className="form-section-label">Route</span>
        <div className="form-section">
          <RideAutocomplete
            routeName={routeName}
            trailSystem={trailSystem}
            onRouteNameChange={setRouteName}
            onTrailSystemChange={setTrailSystem}
          />
          <div className="form-row">
            <div className="form-group flex-1">
              <label>Start Location *</label>
              <input type="text" value={locationName} onChange={(e) => setLocationName(e.target.value)} placeholder="e.g. The Gear Coop — 123 Main St" required />
            </div>
            <div className="form-group flex-1">
              <label>Meeting Point</label>
              <input type="text" value={meetingPoint} onChange={(e) => setMeetingPoint(e.target.value)} placeholder="e.g. By the picnic tables out front" />
            </div>
          </div>
        </div>

        <span className="form-section-label">Schedule</span>
        <div className="form-section">
          <div className="form-row">
            <div className="form-group flex-1">
              <label>Date *</label>
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
            </div>
            <div className="form-group flex-1">
              <label>Start Time *</label>
              <input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} required />
            </div>
            <div className="form-group flex-1">
              <label>End Time *</label>
              <input type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} required />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group flex-1">
              <label>Repeats</label>
              <select value={recurrence} onChange={(e) => setRecurrence(e.target.value as typeof recurrence)}>
                <option value="none">Does not repeat</option>
                <option value="weekly">Weekly</option>
                <option value="biweekly">Every 2 weeks</option>
                <option value="monthly">Monthly</option>
              </select>
            </div>
            {recurrence !== 'none' && (
              <div className="form-group flex-1">
                <label>Repeat until *</label>
                <input type="date" value={recurrenceEnd} onChange={(e) => setRecurrenceEnd(e.target.value)} />
              </div>
            )}
          </div>
        </div>

        <span className="form-section-label">Contact</span>
        <div className="form-section">
          <div className="form-row three">
            <div className="form-group flex-1">
              <label>Contact Name *</label>
              <input type="text" value={contactName} onChange={(e) => setContactName(e.target.value)} placeholder="Your name" required />
            </div>
            <div className="form-group flex-1">
              <label>Contact Email *</label>
              <input type="email" value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} placeholder="you@example.com" required />
            </div>
            <div className="form-group flex-1">
              <label>Contact Phone</label>
              <input type="tel" value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} placeholder="(555) 123-4567" />
            </div>
          </div>
        </div>

        <span className="form-section-label">Image</span>
        <div className="form-section">
          <div className="form-group">
            <label>Ride Image</label>
            <div
              className={`image-drop-zone ${dragOver ? 'drag-over' : ''} ${imagePreview ? 'has-image' : ''}`}
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onClick={() => fileInputRef.current?.click()}
            >
              {imagePreview ? (
                <img src={imagePreview} alt="" className="image-drop-preview" />
              ) : (
                <div className="image-drop-placeholder">
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="3" width="18" height="18" rx="4" ry="4" />
                    <circle cx="8.5" cy="8.5" r="1.5" />
                    <path d="M21 15l-5-5L5 21" />
                  </svg>
                  <span>Drop image or click to upload</span>
                </div>
              )}
              <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileSelect} style={{ display: 'none' }} />
            </div>
          </div>
        </div>

        <span className="form-section-label">Location</span>
        <div className="form-section">
          <div className="form-group">
            <label>Address / Start Location</label>
            <input type="text" value={locationName} onChange={(e) => setLocationName(e.target.value)} placeholder="e.g. The Gear Coop, 123 Main St" />
          </div>

          {/* Location picker map */}
          <div className="location-picker-map">
            <MapContainer
              center={mapCenter}
              zoom={10}
              style={{ width: '100%', height: '100%' }}
              maxBounds={[[24, -125], [50, -66]]}
              maxBoundsViscosity={1}
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <LocationMarker position={markerPos} onMove={handleMapMove} />
              <FlyToCenter center={markerPos} />
              <MapExtras />
            </MapContainer>
            {!markerPos && (
              <div className="map-click-hint">
                Click the map or enter coordinates
              </div>
            )}
            {markerPos && (
              <div className="map-coords-display">
                 {markerPos[0].toFixed(4)}, {markerPos[1].toFixed(4)}
              </div>
            )}
          </div>

          <div className="loc-toggle-row">
            <button type="button" className={`loc-toggle-btn ${showParking ? 'active' : ''}`} onClick={() => setShowParking(!showParking)}>
              {showParking ? '− Hide' : '+ Add'} Parking Info
            </button>
            <button type="button" className={`loc-toggle-btn ${showWeather ? 'active' : ''}`} onClick={() => setShowWeather(!showWeather)}>
              {showWeather ? '− Hide' : '+ Add'} Weather Notes
            </button>
          </div>
          {showParking && (
            <div className="form-group">
              <label>Parking Info</label>
              <textarea value={parkingNotes} onChange={(e) => setParkingNotes(e.target.value)} rows={2} placeholder="Where to park, carpool info, shuttle details…" />
            </div>
          )}
          {showWeather && (
            <div className="form-group">
              <label>Weather Notes</label>
              <textarea value={weatherNotes} onChange={(e) => setWeatherNotes(e.target.value)} rows={2} placeholder="Cancelation policy for bad weather, heat safety, etc." />
            </div>
          )}
        </div>

        {error && <div className="form-error">{error}</div>}

        <div className="form-group">
          <label className="check-group">
            <input type="checkbox" checked={isPrivate} onChange={(e) => setIsPrivate(e.target.checked)} />
            Private group ride
          </label>
          <p className="muted" style={{ fontSize: '.8rem', margin: '4px 0 0 0' }}>Not shown on the map, but anyone with the link can still view it.</p>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary btn-lg">Post Group Ride</button>
          <button type="button" className="btn btn-ghost" onClick={() => navigate('/')}>Cancel</button>
        </div>
      </form>
    </div>
  );
};

export default CreateEventPage;