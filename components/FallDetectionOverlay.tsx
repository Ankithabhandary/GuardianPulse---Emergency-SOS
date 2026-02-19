
import React, { useEffect, useState } from 'react';

interface FallDetectionOverlayProps {
  onDismiss: () => void;
  onConfirm: () => void;
  countdownSeconds?: number;
}

const FallDetectionOverlay: React.FC<FallDetectionOverlayProps> = ({ 
  onDismiss, 
  onConfirm, 
  countdownSeconds = 10 
}) => {
  const [timeLeft, setTimeLeft] = useState(countdownSeconds);

  useEffect(() => {
    if (timeLeft <= 0) {
      onConfirm();
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, onConfirm]);

  return (
    <div className="fixed inset-0 z-[100] bg-red-600 flex flex-col items-center justify-center p-6 text-white animate-in fade-in duration-300">
      <div className="absolute inset-0 bg-[radial-gradient(circle,rgba(0,0,0,0.2)_0%,transparent_70%)] animate-pulse"></div>
      
      <div className="relative z-10 text-center space-y-8 max-w-sm w-full">
        <div className="space-y-2">
          <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4 animate-bounce">
            <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h2 className="text-4xl font-black uppercase tracking-tight">Fall Detected!</h2>
          <p className="text-red-100 text-lg font-medium">Are you okay? Emergency services will be notified in...</p>
        </div>

        <div className="relative flex items-center justify-center">
          <svg className="w-48 h-48 -rotate-90">
            <circle
              cx="96"
              cy="96"
              r="88"
              stroke="currentColor"
              strokeWidth="12"
              fill="transparent"
              className="text-red-800"
            />
            <circle
              cx="96"
              cy="96"
              r="88"
              stroke="currentColor"
              strokeWidth="12"
              fill="transparent"
              strokeDasharray={553}
              strokeDashoffset={553 - (timeLeft / countdownSeconds) * 553}
              strokeLinecap="round"
              className="text-white transition-all duration-1000 ease-linear"
            />
          </svg>
          <span className="absolute text-7xl font-black">{timeLeft}</span>
        </div>

        <button
          onClick={onDismiss}
          className="w-full bg-white text-red-600 py-6 rounded-3xl font-black text-2xl shadow-2xl hover:bg-red-50 active:scale-95 transition-all"
        >
          I AM OKAY
        </button>
        
        <p className="text-red-200 text-sm font-medium animate-pulse">
          Alerting emergency contacts in {timeLeft} seconds...
        </p>
      </div>
    </div>
  );
};

export default FallDetectionOverlay;
