
import React, { useState } from 'react';
import { AlertStatus, Hospital, EmergencyContact } from '../types';

interface EmergencyDashboardProps {
  status: AlertStatus | null;
  tips: string;
  onCancel: () => void;
  loading: boolean;
  contacts: EmergencyContact[];
}

const EmergencyDashboard: React.FC<EmergencyDashboardProps> = ({ status, tips, onCancel, loading, contacts }) => {
  const [isConfirmingSafe, setIsConfirmingSafe] = useState(false);

  return (
    <div className="space-y-6 animate-in fade-in duration-700 pb-12">
      {/* Alert Header */}
      <div className="bg-red-600 text-white rounded-3xl p-6 shadow-xl relative overflow-hidden">
        <div className="relative z-10 flex items-center justify-between mb-2">
          <span className="flex items-center gap-2 font-bold uppercase tracking-wider text-xs bg-red-800/50 px-3 py-1 rounded-full">
            <span className="w-2 h-2 bg-white rounded-full animate-pulse"></span>
            SOS Active
          </span>
          <span className="text-red-200 text-sm">{status?.timestamp || '--:--'}</span>
        </div>
        <h2 className="text-3xl font-black mb-4 uppercase tracking-tight">Help is notified</h2>
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <div className={`w-6 h-6 rounded-full flex items-center justify-center ${status?.contactsNotified ? 'bg-green-400' : 'bg-red-400 animate-pulse'}`}>
              {status?.contactsNotified ? (
                <svg className="w-4 h-4 text-green-900" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" /></svg>
              ) : (
                <div className="w-2 h-2 bg-white rounded-full"></div>
              )}
            </div>
            <p className="text-sm font-medium opacity-90">Contacts Notified ({contacts.length})</p>
          </div>
          <div className="flex items-center gap-3">
            <div className={`w-6 h-6 rounded-full flex items-center justify-center ${status?.locationSent ? 'bg-green-400' : 'bg-red-400 animate-pulse'}`}>
              {status?.locationSent ? (
                <svg className="w-4 h-4 text-green-900" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" /></svg>
              ) : (
                <div className="w-2 h-2 bg-white rounded-full"></div>
              )}
            </div>
            <p className="text-sm font-medium opacity-90">GPS Coordinates Shared</p>
          </div>
        </div>
      </div>

      {/* First Aid Instructions */}
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
        <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
          <svg className="w-5 h-5 text-red-600" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM7 9H5v2h2v2h2v-2h2V9h-2V7H9v2z" clipRule="evenodd" />
          </svg>
          Immediate Steps
        </h3>
        <div className="text-gray-700 leading-relaxed space-y-2 whitespace-pre-wrap text-sm md:text-base">
          {loading ? (
            <div className="flex flex-col gap-2">
              <div className="h-4 bg-gray-100 rounded animate-pulse w-3/4"></div>
              <div className="h-4 bg-gray-100 rounded animate-pulse w-full"></div>
              <div className="h-4 bg-gray-100 rounded animate-pulse w-5/6"></div>
            </div>
          ) : (
            tips
          )}
        </div>
      </div>

      {/* Nearby Hospitals */}
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
        <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
          <svg className="w-5 h-5 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
            <path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z" />
          </svg>
          Nearest Medical Help
        </h3>
        
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-16 bg-gray-50 rounded-2xl animate-pulse"></div>
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            {status?.hospitalsFound.length === 0 && (
              <p className="text-sm text-gray-500 italic">Finding local hospitals...</p>
            )}
            {status?.hospitalsFound.map((h, i) => (
              <a 
                key={i} 
                href={h.uri} 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center justify-between p-4 bg-blue-50 hover:bg-blue-100 rounded-2xl transition-colors group"
              >
                <div>
                  <p className="font-bold text-blue-900">{h.name}</p>
                  <p className="text-xs text-blue-700 truncate max-w-[150px]">{h.address}</p>
                </div>
                <div className="flex items-center gap-2">
                   <span className="text-xs font-bold text-blue-600 uppercase">View</span>
                   <svg className="w-5 h-5 text-blue-500 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                   </svg>
                </div>
              </a>
            ))}
          </div>
        )}
      </div>

      {/* Safety Button */}
      {!isConfirmingSafe ? (
        <button 
          onClick={() => setIsConfirmingSafe(true)}
          className="w-full bg-green-600 text-white py-5 rounded-2xl font-black text-xl hover:bg-green-700 shadow-xl shadow-green-100 transition-all active:scale-95"
        >
          I AM SAFE
        </button>
      ) : (
        <div className="space-y-3 animate-in slide-in-from-bottom-2 duration-300">
          <p className="text-center text-sm font-bold text-gray-600 uppercase tracking-wide">Confirm you are okay?</p>
          <div className="flex gap-3">
            <button 
              onClick={() => setIsConfirmingSafe(false)}
              className="flex-1 bg-gray-200 text-gray-700 py-4 rounded-2xl font-bold hover:bg-gray-300 transition-colors"
            >
              Go Back
            </button>
            <button 
              onClick={onCancel}
              className="flex-1 bg-green-600 text-white py-4 rounded-2xl font-black hover:bg-green-700 shadow-lg transition-all active:scale-95"
            >
              YES, NOTIFY ALL
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmergencyDashboard;
