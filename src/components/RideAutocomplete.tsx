import React, { useState, useRef, useEffect } from 'react';
import { searchRoutes, uniqueSystems } from '../app/rideData';

interface RideAutocompleteProps {
  routeName: string;
  trailSystem: string;
  onRouteNameChange: (val: string) => void;
  onTrailSystemChange: (val: string) => void;
}

const RideAutocomplete: React.FC<RideAutocompleteProps> = ({
  routeName, trailSystem, onRouteNameChange, onTrailSystemChange,
}) => {
  const [results, setResults] = useState<ReturnType<typeof searchRoutes>>([]);
  const [show, setShow] = useState(false);
  const [focused, setFocused] = useState<'name' | 'system' | null>(null);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setShow(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleNameChange = (val: string) => {
    onRouteNameChange(val);
    if (val.length >= 2) {
      const r = searchRoutes(val);
      setResults(r);
      setShow(r.length > 0);
    } else {
      setShow(false);
    }
  };

  const select = (name: string, system: string) => {
    onRouteNameChange(name);
    onTrailSystemChange(system);
    setShow(false);
  };

  const systems = uniqueSystems();

  return (
    <div className="trail-autocomplete" ref={ref}>
      <div className="form-row">
        <div className="form-group flex-1">
          <label>Route / Trail Name *</label>
          <input
            type="text"
            value={routeName}
            onChange={(e) => handleNameChange(e.target.value)}
            onFocus={() => setFocused('name')}
            placeholder="Search or type a route name…"
            required
          />
        </div>
        <div className="form-group flex-1">
          <label>Trail System / Area</label>
          <input
            type="text"
            value={trailSystem}
            onChange={(e) => onTrailSystemChange(e.target.value)}
            onFocus={() => setFocused('system')}
            placeholder="e.g. Pisgah National Forest"
            list="system-list"
          />
          <datalist id="system-list">
            {systems.map((s) => (
              <option key={s} value={s} />
            ))}
          </datalist>
        </div>
      </div>

      {show && focused === 'name' && results.length > 0 && (
        <ul className="trail-autocomplete-results">
          {results.map((t) => (
            <li key={`${t.name}-${t.system}`} onClick={() => select(t.name, t.system)}>
              <span className="trail-result-name">{t.name}</span>
              <span className="trail-result-system">{t.system}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default RideAutocomplete;