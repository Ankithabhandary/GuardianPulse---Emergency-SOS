
import React from 'react';

interface SOSButtonProps {
  onClick: () => void;
}

const SOSButton: React.FC<SOSButtonProps> = ({ onClick }) => {
  return (
    <div className="relative group cursor-pointer" onClick={onClick}>
      {/* Pulse rings */}
      <div className="absolute inset-0 bg-red-400 rounded-full animate-ping opacity-25"></div>
      <div className="absolute inset-0 bg-red-500 rounded-full animate-pulse opacity-20" style={{animationDelay: '0.5s'}}></div>
      
      {/* Main button */}
      <button 
        className="relative z-10 w-64 h-64 bg-red-600 rounded-full flex flex-col items-center justify-center shadow-2xl hover:bg-red-700 active:scale-95 transition-all duration-300"
      >
        <span className="text-6xl font-black text-white tracking-widest mb-2">SOS</span>
        <span className="text-white text-sm font-semibold opacity-90 uppercase tracking-tighter">Emergency Help</span>
      </button>
    </div>
  );
};

export default SOSButton;
