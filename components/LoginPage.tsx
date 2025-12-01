import React, { useState } from 'react';
import { supabase } from '../services/supabaseClient';
import { Zap, Mail, Lock, ArrowRight, User, Shield, Briefcase, Loader2, AlertCircle } from 'lucide-react';

interface LoginPageProps {
    onLoginSuccess: () => void;
}

export default function LoginPage({ onLoginSuccess }: LoginPageProps) {
    const [isLogin, setIsLogin] = useState(true);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState<'ADMIN' | 'STAFF'>('STAFF');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleAuth = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            if (isLogin) {
                const { error } = await supabase.auth.signInWithPassword({
                    email,
                    password,
                });
                if (error) throw error;
                onLoginSuccess();
            } else {
                const { error } = await supabase.auth.signUp({
                    email,
                    password,
                    options: {
                        data: {
                            role: role,
                        },
                    },
                });
                if (error) throw error;
                // Auto login after signup or show message
                onLoginSuccess();
            }
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen w-full bg-[#0F1419] relative flex items-center justify-center overflow-hidden font-sans selection:bg-cyan-500/30">

            {/* --- AMBIENT BACKGROUND --- */}
            <div className="absolute inset-0 pointer-events-none">
                <div className="absolute top-[-20%] left-[-10%] w-[70%] h-[70%] bg-blue-600/20 blur-[150px] rounded-full animate-pulse-slow"></div>
                <div className="absolute bottom-[-20%] right-[-10%] w-[70%] h-[70%] bg-emerald-500/10 blur-[150px] rounded-full animate-pulse-slow" style={{ animationDelay: '2s' }}></div>
                <div className="absolute top-[40%] left-[40%] w-[40%] h-[40%] bg-cyan-500/10 blur-[120px] rounded-full animate-pulse-slow" style={{ animationDelay: '4s' }}></div>

                {/* Grid Pattern Overlay */}
                <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-soft-light"></div>
                <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.05) 1px, transparent 0)', backgroundSize: '40px 40px' }}></div>
            </div>

            {/* --- MAIN CARD --- */}
            <div className="relative z-10 w-full max-w-md p-8 mx-4">

                {/* Logo Section */}
                <div className="flex flex-col items-center mb-10 animate-fade-in-down">
                    <div className="relative w-20 h-20 flex items-center justify-center mb-6 group cursor-pointer">
                        <div className="absolute inset-0 bg-gradient-to-tr from-cyan-400 to-emerald-400 rounded-2xl rotate-6 opacity-20 group-hover:rotate-12 transition-transform duration-500 blur-xl"></div>
                        <div className="absolute inset-0 border-2 border-cyan-400/30 rounded-2xl rotate-6 transition-transform duration-500 group-hover:rotate-12 bg-[#0F1419]/80 backdrop-blur-xl"></div>
                        <div className="absolute inset-0 border-2 border-emerald-400/30 rounded-2xl -rotate-3 transition-transform duration-500 group-hover:-rotate-6"></div>
                        <Zap size={40} className="text-cyan-400 relative z-10 drop-shadow-[0_0_15px_rgba(34,211,238,0.5)]" />
                    </div>
                    <h1 className="text-4xl font-black text-white tracking-tighter mb-2 text-center">
                        EV FIELD <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-emerald-400">360</span>
                    </h1>
                    <p className="text-slate-400 text-xs font-bold tracking-[0.3em] uppercase">Intelligent Operations Command</p>
                </div>

                {/* Glass Form Card */}
                <div className="bg-white/5 backdrop-blur-2xl border border-white/10 rounded-3xl p-8 shadow-[0_0_50px_rgba(0,0,0,0.5)] animate-scale-in relative overflow-hidden group">

                    {/* Neon Border Glow */}
                    <div className="absolute inset-0 rounded-3xl pointer-events-none transition-opacity duration-500 opacity-50 group-hover:opacity-100" style={{ boxShadow: 'inset 0 0 20px rgba(6,182,212,0.1)' }}></div>

                    {/* Tabs */}
                    <div className="flex p-1 bg-black/20 rounded-xl mb-8 relative">
                        <div
                            className={`absolute top-1 bottom-1 w-[calc(50%-4px)] bg-gradient-to-r from-slate-800 to-slate-700 rounded-lg shadow-lg transition-all duration-300 ease-out ${isLogin ? 'left-1' : 'left-[calc(50%+4px)]'}`}
                        ></div>
                        <button
                            onClick={() => { setIsLogin(true); setError(null); }}
                            className={`flex-1 py-2.5 text-sm font-bold relative z-10 transition-colors duration-300 ${isLogin ? 'text-white' : 'text-slate-400 hover:text-slate-200'}`}
                        >
                            Login
                        </button>
                        <button
                            onClick={() => { setIsLogin(false); setError(null); }}
                            className={`flex-1 py-2.5 text-sm font-bold relative z-10 transition-colors duration-300 ${!isLogin ? 'text-white' : 'text-slate-400 hover:text-slate-200'}`}
                        >
                            Sign Up
                        </button>
                    </div>

                    <form onSubmit={handleAuth} className="space-y-5">

                        {/* Role Selection (Sign Up Only) */}
                        {!isLogin && (
                            <div className="grid grid-cols-2 gap-4 mb-2 animate-fade-in">
                                <div
                                    onClick={() => setRole('ADMIN')}
                                    className={`cursor-pointer p-4 rounded-xl border transition-all duration-300 flex flex-col items-center gap-2 ${role === 'ADMIN' ? 'bg-cyan-500/20 border-cyan-500/50 text-cyan-400 shadow-[0_0_20px_rgba(6,182,212,0.15)]' : 'bg-white/5 border-white/10 text-slate-400 hover:bg-white/10'}`}
                                >
                                    <Shield size={24} />
                                    <span className="text-xs font-bold uppercase tracking-wider">Admin</span>
                                </div>
                                <div
                                    onClick={() => setRole('STAFF')}
                                    className={`cursor-pointer p-4 rounded-xl border transition-all duration-300 flex flex-col items-center gap-2 ${role === 'STAFF' ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.15)]' : 'bg-white/5 border-white/10 text-slate-400 hover:bg-white/10'}`}
                                >
                                    <Briefcase size={24} />
                                    <span className="text-xs font-bold uppercase tracking-wider">Staff</span>
                                </div>
                            </div>
                        )}

                        {/* Inputs */}
                        <div className="space-y-4">
                            <div className="relative group/input">
                                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within/input:text-cyan-400 transition-colors" size={20} />
                                <input
                                    type="email"
                                    placeholder="Email Address"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full bg-black/20 border border-white/10 rounded-xl py-3.5 pl-12 pr-4 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500/50 focus:bg-black/40 transition-all"
                                    required
                                />
                            </div>
                            <div className="relative group/input">
                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within/input:text-cyan-400 transition-colors" size={20} />
                                <input
                                    type="password"
                                    placeholder="Password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full bg-black/20 border border-white/10 rounded-xl py-3.5 pl-12 pr-4 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500/50 focus:bg-black/40 transition-all"
                                    required
                                />
                            </div>
                        </div>

                        {/* Error Message */}
                        {error && (
                            <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg flex items-center gap-2 text-red-400 text-xs font-bold animate-shake">
                                <AlertCircle size={16} />
                                {error}
                            </div>
                        )}

                        {/* Submit Button */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-4 rounded-xl font-bold text-white bg-gradient-to-r from-cyan-600 to-emerald-600 hover:from-cyan-500 hover:to-emerald-500 shadow-lg shadow-cyan-900/20 transition-all hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2 group/btn disabled:opacity-50 disabled:cursor-not-allowed mt-4"
                        >
                            {loading ? (
                                <Loader2 size={20} className="animate-spin" />
                            ) : (
                                <>
                                    {isLogin ? 'Enter Mission Control' : 'Initialize Account'}
                                    <ArrowRight size={18} className="group-hover/btn:translate-x-1 transition-transform" />
                                </>
                            )}
                        </button>

                    </form>
                </div>

                {/* Footer */}
                <div className="text-center mt-8 text-slate-500 text-xs font-medium">
                    <p>Protected by Enterprise Grade Security</p>
                    <p className="mt-1 opacity-50">v2.4.0 • FETS Cloud Systems</p>
                </div>
            </div>
        </div>
    );
}
