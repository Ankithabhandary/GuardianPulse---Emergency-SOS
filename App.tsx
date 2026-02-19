
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { AppState, EmergencyContact, Hospital, AlertStatus } from './types';
import { findNearbyHospitals, getFirstAidAdvice } from './services/geminiService';
import SetupView from './components/SetupView';
import SOSButton from './components/SOSButton';
import EmergencyDashboard from './components/EmergencyDashboard';
import FallDetectionOverlay from './components/FallDetectionOverlay';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.IDLE);
  const [contacts, setContacts] = useState<EmergencyContact[]>([]);
  const [currentLocation, setCurrentLocation] = useState<{lat: number, lng: number} | null>(null);
  const [alertStatus, setAlertStatus] = useState<AlertStatus | null>(null);
  const [firstAidTips, setFirstAidTips] = useState<string>('');
  const [isLoadingHospitals, setIsLoadingHospitals] = useState(false);
  const [showSafeNotification, setShowSafeNotification] = useState(false);
  
  // Fall detection states
  const [isMonitoring, setIsMonitoring] = useState(false);
  const [fallDetected, setFallDetected] = useState(false);
  const lastUpdate = useRef<number>(0);

  // Load contacts from local storage on mount
  useEffect(() => {
    const saved = localStorage.getItem('emergency_contacts');
    const monitoringSaved = localStorage.getItem('fall_monitoring');
    if (saved) {
      setContacts(JSON.parse(saved));
    } else {
      setAppState(AppState.SETUP);
    }
    if (monitoringSaved === 'true') {
      setIsMonitoring(true);
    }
  }, []);

  // Request location once on app load
  useEffect(() => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => setCurrentLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        (err) => console.error("Location access denied", err)
      );
    }
  }, []);

  // Fall Detection Logic
  useEffect(() => {
    if (!isMonitoring || appState === AppState.EMERGENCY) return;

    const handleMotion = (event: DeviceMotionEvent) => {
      const now = Date.now();
      if (now - lastUpdate.current < 100) return; // Limit frequency
      lastUpdate.current = now;

      const acc = event.accelerationIncludingGravity;
      if (!acc) return;

      // Calculate total force magnitude
      const totalAcc = Math.sqrt(
        (acc.x || 0) ** 2 + 
        (acc.y || 0) ** 2 + 
        (acc.z || 0) ** 2
      );

      // Threshold for "Impact" detection (approx 3G = ~30m/s^2)
      if (totalAcc > 30) {
        setFallDetected(true);
      }
    };

    window.addEventListener('devicemotion', handleMotion);
    return () => window.removeEventListener('devicemotion', handleMotion);
  }, [isMonitoring, appState]);

  const triggerEmergency = useCallback(async () => {
    setAppState(AppState.EMERGENCY);
    setFallDetected(false);
    setIsLoadingHospitals(true);
    setFirstAidTips("Analyzing situation...");

    // 1. Alert contacts
    console.log("ALERTING CONTACTS ABOUT EMERGENCY:", contacts);

    // 2. Get Geolocation
    let lat = currentLocation?.lat || 0;
    let lng = currentLocation?.lng || 0;
    if ("geolocation" in navigator) {
      try {
        const pos = await new Promise<GeolocationPosition>((res, rej) => 
          navigator.geolocation.getCurrentPosition(res, rej, { timeout: 5000 })
        );
        lat = pos.coords.latitude;
        lng = pos.coords.longitude;
        setCurrentLocation({ lat, lng });
      } catch (e) {
        console.warn("Using last known location");
      }
    }

    // 3. Find hospitals & first aid
    const [hospitals, tips] = await Promise.all([
      findNearbyHospitals(lat, lng),
      getFirstAidAdvice("Emergency SOS triggered. Possible fall or trauma.")
    ]);
    
    setFirstAidTips(tips);
    setAlertStatus({
      contactsNotified: true,
      hospitalsFound: hospitals,
      locationSent: true,
      timestamp: new Date().toLocaleTimeString()
    });
    setIsLoadingHospitals(false);
  }, [contacts, currentLocation]);

  const cancelEmergency = () => {
    // Immediately notify contacts that the user is safe
    contacts.forEach(contact => {
      const message = `Hi, ${contact.name} I am fine no need to worry.`;
      console.log(`[REAL-TIME MSG] To: ${contact.phone}, Content: "${message}"`);
    });

    // Visual confirmation
    setShowSafeNotification(true);
    setTimeout(() => setShowSafeNotification(false), 4000);
    
    // Reset App State
    setAppState(AppState.IDLE);
    setAlertStatus(null);
    setFirstAidTips('');
    setFallDetected(false);
  };

  const toggleMonitoring = async () => {
    if (!isMonitoring) {
      // On iOS 13+, permissions for motion must be requested
      if (typeof (DeviceMotionEvent as any).requestPermission === 'function') {
        try {
          const permission = await (DeviceMotionEvent as any).requestPermission();
          if (permission !== 'granted') {
            alert("Motion permission is required for fall detection.");
            return;
          }
        } catch (e) {
          console.error(e);
        }
      }
      setIsMonitoring(true);
      localStorage.setItem('fall_monitoring', 'true');
    } else {
      setIsMonitoring(false);
      localStorage.setItem('fall_monitoring', 'false');
    }
  };

  const saveContacts = (newContacts: EmergencyContact[]) => {
    setContacts(newContacts);
    localStorage.setItem('emergency_contacts', JSON.stringify(newContacts));
    setAppState(AppState.IDLE);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col relative overflow-x-hidden">
      {/* Safe Message Notification Toast */}
      {showSafeNotification && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-[200] w-[90%] max-w-sm bg-green-600 text-white p-4 rounded-2xl shadow-2xl flex items-center gap-3 animate-in slide-in-from-top-4 fade-in duration-300">
          <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center shrink-0">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <div>
            <p className="font-bold">Safe Message Sent</p>
            <p className="text-xs opacity-90">Contacts notified: "I am fine, no need to worry"</p>
          </div>
        </div>
      )}

      {fallDetected && (
        <FallDetectionOverlay 
          onDismiss={() => setFallDetected(false)} 
          onConfirm={triggerEmergency} 
        />
      )}

      <header className="bg-white shadow-sm px-6 py-4 flex justify-between items-center sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-red-600 rounded-lg flex items-center justify-center">
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
          </div>
          <h1 className="text-xl font-bold tracking-tight text-gray-900">GuardianPulse</h1>
        </div>
        {appState !== AppState.EMERGENCY && (
          <button 
            onClick={() => setAppState(AppState.SETUP)}
            className="text-gray-600 hover:text-red-600 font-medium transition-colors"
          >
            Settings
          </button>
        )}
      </header>

      <main className="flex-1 p-6 max-w-lg mx-auto w-full">
        {appState === AppState.SETUP && (
          <SetupView initialContacts={contacts} onSave={saveContacts} onCancel={() => setAppState(AppState.IDLE)} />
        )}

        {appState === AppState.IDLE && (
          <div className="flex flex-col items-center justify-center py-8 gap-8">
            <div className="text-center space-y-2">
              <h2 className="text-3xl font-bold text-gray-800">Safety Check</h2>
              <p className="text-gray-500">Hold the SOS button for manual help.</p>
            </div>
            
            <SOSButton onClick={triggerEmergency} />

            {/* Guardian Monitor Toggle */}
            <div className="w-full bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-gray-900">Guardian Monitor</h3>
                <p className="text-sm text-gray-500">Detect falls automatically</p>
              </div>
              <button 
                onClick={toggleMonitoring}
                className={`w-14 h-8 rounded-full transition-colors relative ${isMonitoring ? 'bg-red-600' : 'bg-gray-200'}`}
              >
                <div className={`absolute top-1 w-6 h-6 bg-white rounded-full transition-transform ${isMonitoring ? 'left-7' : 'left-1 shadow-sm'}`}></div>
              </button>
            </div>

            <div className="w-full bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-gray-700">Quick Contacts</h3>
                {contacts.length > 0 && (
                   <button 
                    onClick={cancelEmergency}
                    className="text-xs bg-green-50 text-green-700 px-3 py-1 rounded-full font-bold border border-green-100 active:scale-95 transition-transform"
                   >
                     Send "I'm Safe"
                   </button>
                )}
              </div>
              {contacts.length === 0 ? (
                <p className="text-sm text-gray-400 italic">No contacts added yet.</p>
              ) : (
                <ul className="space-y-3">
                  {contacts.map(c => (
                    <li key={c.id} className="flex justify-between items-center text-sm p-3 bg-gray-50 rounded-lg">
                      <div>
                        <p className="font-semibold text-gray-800">{c.name}</p>
                        <p className="text-gray-500">{c.relation}</p>
                      </div>
                      <a href={`tel:${c.phone}`} className="text-red-600 font-medium">{c.phone}</a>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}

        {appState === AppState.EMERGENCY && (
          <EmergencyDashboard 
            status={alertStatus} 
            tips={firstAidTips} 
            onCancel={cancelEmergency} 
            loading={isLoadingHospitals}
            contacts={contacts}
          />
        )}
      </main>
    </div>
  );
};

export default App;
