
import React, { useState, useEffect } from 'react';
import { X, ChevronRight, ChevronLeft, Grid, Briefcase, Globe, CheckCircle } from 'lucide-react';

interface OnboardingTourProps {
  onComplete: () => void;
}

const OnboardingTour: React.FC<OnboardingTourProps> = ({ onComplete }) => {
  const [step, setStep] = useState(0);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Small delay for animation
    setTimeout(() => setIsVisible(true), 100);
  }, []);

  const ZapIcon = ({size, className}: any) => (
    <svg 
      width={size} 
      height={size} 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className={className}
    >
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
    </svg>
  );

  const steps = [
    {
      title: "Welcome to EV-Field 360",
      desc: "Your premium command center for EV charging network operations. Let's take a quick tour of your new workspace.",
      icon: <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-emerald-400 to-cyan-400 flex items-center justify-center shadow-[0_0_30px_rgba(6,182,212,0.5)]"><ZapIcon size={32} className="text-slate-900"/></div>
    },
    {
      title: "The Grid",
      desc: "This is your HQ. View real-time KPIs, navigate to specific data lists (Agents, Sites, Competitors), and monitor market performance at a glance.",
      icon: <Grid size={48} className="text-cyan-400" />
    },
    {
      title: "My Shift & Field Mode",
      desc: "Agents use this tab to clock in, track visits, and log intelligence. As a manager, you can review live shift summaries here.",
      icon: <Briefcase size={48} className="text-purple-400" />
    },
    {
      title: "Operations Map",
      desc: "The heartbeat of your operation. Track live agent locations, visualize service gaps, and use Google Maps grounding to find new leads.",
      icon: <Globe size={48} className="text-emerald-400" />
    },
    {
      title: "You're All Set!",
      desc: "You are ready to manage your fleet. Click below to enter the command center.",
      icon: <CheckCircle size={48} className="text-green-400" />
    }
  ];

  const handleNext = () => {
    if (step < steps.length - 1) {
      setStep(prev => prev + 1);
    } else {
      handleClose();
    }
  };

  const handlePrev = () => {
    if (step > 0) {
      setStep(prev => prev - 1);
    }
  };

  const handleClose = () => {
    setIsVisible(false);
    setTimeout(onComplete, 300); // Wait for animation
  };

  return (
    <div className={`fixed inset-0 z-[9999] flex items-center justify-center bg-slate-900/80 backdrop-blur-sm transition-opacity duration-300 ${isVisible ? 'opacity-100' : 'opacity-0'}`}>
      <div 
        className={`relative w-full max-w-lg bg-[#0F1419] border border-cyan-500/30 rounded-2xl shadow-[0_0_50px_rgba(0,0,0,0.5)] overflow-hidden transition-all duration-300 transform ${isVisible ? 'scale-100 translate-y-0' : 'scale-95 translate-y-4'}`}
      >
        {/* Neon Top Line */}
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-400 via-cyan-400 to-emerald-400"></div>

        {/* Close Button */}
        <button 
            onClick={handleClose}
            className="absolute top-4 right-4 text-slate-500 hover:text-white transition-colors"
        >
            <X size={20} />
        </button>

        {/* Content */}
        <div className="p-8 flex flex-col items-center text-center">
            <div className="mb-6 p-6 rounded-full bg-white/5 border border-white/10 relative">
                <div className="absolute inset-0 bg-cyan-500/10 rounded-full blur-xl"></div>
                {steps[step].icon}
            </div>

            <h2 className="text-2xl font-bold text-white mb-3 tracking-tight">
                {steps[step].title}
            </h2>
            
            <p className="text-slate-400 leading-relaxed mb-8 h-16">
                {steps[step].desc}
            </p>

            {/* Indicators */}
            <div className="flex gap-2 mb-8">
                {steps.map((_, i) => (
                    <div 
                        key={i} 
                        className={`h-1.5 rounded-full transition-all duration-300 ${i === step ? 'w-8 bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.5)]' : 'w-2 bg-slate-700'}`}
                    />
                ))}
            </div>

            {/* Actions */}
            <div className="flex items-center gap-3 w-full">
                {step > 0 ? (
                    <button 
                        onClick={handlePrev}
                        className="flex-1 py-3 px-4 rounded-xl border border-slate-700 text-slate-300 hover:bg-white/5 hover:text-white transition-all font-semibold flex items-center justify-center gap-2"
                    >
                        <ChevronLeft size={18} /> Back
                    </button>
                ) : (
                    <button 
                        onClick={handleClose}
                        className="flex-1 py-3 px-4 rounded-xl border border-transparent text-slate-500 hover:text-slate-300 transition-all font-semibold text-sm"
                    >
                        Skip Tour
                    </button>
                )}

                <button 
                    onClick={handleNext}
                    className="flex-[2] py-3 px-4 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 text-white font-bold shadow-lg shadow-cyan-500/25 transition-all flex items-center justify-center gap-2"
                >
                    {step === steps.length - 1 ? 'Get Started' : 'Next'} 
                    {step !== steps.length - 1 && <ChevronRight size={18} />}
                </button>
            </div>
        </div>
      </div>
    </div>
  );
};

export default OnboardingTour;
