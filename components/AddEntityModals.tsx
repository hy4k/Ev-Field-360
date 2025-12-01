import React, { useState, useRef } from 'react';
import { X, Camera, Upload, Check, Zap, MapPin, DollarSign, BatteryCharging, Coffee, Utensils, ShoppingBag, Wifi, Info, Phone, Mail, Calendar, User, Building, Grid, Activity, Star, Tag, CreditCard, AlertTriangle, Briefcase, Ruler } from 'lucide-react';
import { CompetitorSite, LeadSite } from '../types';

// --- SHARED COMPONENTS (NEUMORPHISM THEME) ---

const ModalOverlay = ({ children, onClose }: { children: React.ReactNode, onClose: () => void }) => (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-200/60 backdrop-blur-md animate-fade-in">
        <div className="absolute inset-0" onClick={onClose}></div>
        {children}
    </div>
);

const InputGroup = ({ label, icon: Icon, children }: { label: string, icon?: React.ElementType, children: React.ReactNode }) => (
    <div className="space-y-2">
        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-2 ml-1">
            {Icon && <Icon size={14} className="text-blue-500" />}
            {label}
        </label>
        {children}
    </div>
);

const StyledInput = (props: React.InputHTMLAttributes<HTMLInputElement>) => (
    <div className="relative group">
        <input
            {...props}
            className="w-full bg-[#E0E5EC] text-slate-700 placeholder-slate-400 rounded-xl px-4 py-3 border-none shadow-[inset_6px_6px_12px_#b8b9be,inset_-6px_-6px_12px_#ffffff] focus:outline-none focus:shadow-[inset_4px_4px_8px_#b8b9be,inset_-4px_-4px_8px_#ffffff] focus:ring-2 focus:ring-blue-400/20 transition-all font-medium"
        />
    </div>
);

const StyledSelect = (props: React.SelectHTMLAttributes<HTMLSelectElement>) => (
    <div className="relative">
        <select
            {...props}
            className="w-full bg-[#E0E5EC] text-slate-700 rounded-xl px-4 py-3 border-none shadow-[6px_6px_12px_#b8b9be,-6px_-6px_12px_#ffffff] appearance-none focus:outline-none focus:ring-2 focus:ring-blue-400/20 transition-all font-bold cursor-pointer hover:translate-y-[1px]"
        />
        <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500">
            <svg width="10" height="6" viewBox="0 0 10 6" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M1 1L5 5L9 1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
        </div>
    </div>
);

const StyledTextarea = (props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) => (
    <textarea
        {...props}
        className="w-full bg-[#E0E5EC] text-slate-700 placeholder-slate-400 rounded-xl px-4 py-3 border-none shadow-[inset_6px_6px_12px_#b8b9be,inset_-6px_-6px_12px_#ffffff] focus:outline-none focus:shadow-[inset_4px_4px_8px_#b8b9be,inset_-4px_-4px_8px_#ffffff] focus:ring-2 focus:ring-blue-400/20 transition-all font-medium min-h-[100px] resize-none"
    />
);

const CheckboxButton = ({ label, checked, onChange, icon: Icon }: { label: string, checked: boolean, onChange: () => void, icon?: React.ElementType }) => (
    <button
        type="button"
        onClick={onChange}
        className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all duration-300 font-bold text-sm ${checked
            ? 'bg-[#E0E5EC] text-blue-600 shadow-[inset_4px_4px_8px_#b8b9be,inset_-4px_-4px_8px_#ffffff] border border-blue-100'
            : 'bg-[#E0E5EC] text-slate-500 shadow-[6px_6px_12px_#b8b9be,-6px_-6px_12px_#ffffff] hover:-translate-y-0.5'
            }`}
    >
        {Icon && <Icon size={16} className={checked ? 'text-blue-500' : 'text-slate-400'} />}
        <span>{label}</span>
        {checked && <div className="ml-auto w-2 h-2 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.6)]"></div>}
    </button>
);

const TabButton = ({ active, onClick, label, icon: Icon }: { active: boolean, onClick: () => void, label: string, icon: React.ElementType }) => (
    <button
        onClick={onClick}
        className={`flex-1 flex items-center justify-center gap-2 py-4 text-sm font-bold transition-all relative overflow-hidden ${active
            ? 'text-blue-600'
            : 'text-slate-400 hover:text-slate-600'
            }`}
    >
        <div className={`absolute inset-0 transition-opacity duration-300 ${active ? 'opacity-100' : 'opacity-0'}`}>
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-blue-500 shadow-[0_-2px_10px_rgba(59,130,246,0.5)] rounded-t-full mx-8"></div>
            <div className="absolute inset-0 bg-gradient-to-b from-blue-50/0 to-blue-50/50"></div>
        </div>
        <Icon size={18} className={`relative z-10 transition-transform duration-300 ${active ? 'scale-110' : ''}`} />
        <span className="relative z-10">{label}</span>
    </button>
);

const QuickTag = ({ label, onClick }: { label: string, onClick: () => void }) => (
    <button
        onClick={onClick}
        type="button"
        className="px-3 py-1.5 rounded-lg bg-[#E0E5EC] shadow-[3px_3px_6px_#b8b9be,-3px_-3px_6px_#ffffff] text-[11px] font-bold text-slate-500 hover:text-blue-600 hover:shadow-[inset_2px_2px_4px_#b8b9be,inset_-2px_-2px_4px_#ffffff] transition-all active:scale-95"
    >
        #{label}
    </button>
);

// --- ADD COMPETITOR MODAL ---

interface AddCompetitorModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (data: Partial<CompetitorSite>) => void;
}

export const AddCompetitorModal: React.FC<AddCompetitorModalProps> = ({ isOpen, onClose, onSave }) => {
    const [activeTab, setActiveTab] = useState<'GENERAL' | 'TECHNICAL' | 'COMMERCIAL'>('GENERAL');
    const [formData, setFormData] = useState<Partial<CompetitorSite>>({
        brand: '',
        kW: 0,
        price: '',
        connectors: [],
        amenities: [],
        accessType: 'Public',
        notes: '',
        photos: [],
        operationalStatus: 'Operational',
        utilization: 'Moderate',
        paymentMethods: [],
        cleanlinessRating: 3,
        tags: []
    });
    const [previewImage, setPreviewImage] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    if (!isOpen) return null;

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setPreviewImage(reader.result as string);
                setFormData(prev => ({ ...prev, photos: [reader.result as string] }));
            };
            reader.readAsDataURL(file);
        }
    };

    const toggleConnector = (connector: string) => {
        setFormData(prev => {
            const current = prev.connectors || [];
            return {
                ...prev,
                connectors: current.includes(connector)
                    ? current.filter(c => c !== connector)
                    : [...current, connector]
            };
        });
    };

    const toggleAmenity = (amenity: string) => {
        setFormData(prev => {
            const current = prev.amenities || [];
            return {
                ...prev,
                amenities: current.includes(amenity)
                    ? current.filter(a => a !== amenity)
                    : [...current, amenity]
            };
        });
    };

    const togglePaymentMethod = (method: string) => {
        setFormData(prev => {
            const current = prev.paymentMethods || [];
            return {
                ...prev,
                paymentMethods: current.includes(method)
                    ? current.filter(m => m !== method)
                    : [...current, method]
            };
        });
    };

    const addTag = (tag: string) => {
        if (!formData.tags?.includes(tag)) {
            setFormData(prev => ({ ...prev, tags: [...(prev.tags || []), tag] }));
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(formData);
        onClose();
    };

    return (
        <ModalOverlay onClose={onClose}>
            <div className="bg-[#E0E5EC] w-full max-w-2xl rounded-3xl shadow-[20px_20px_60px_#bebebe,-20px_-20px_60px_#ffffff] flex flex-col max-h-[90vh] overflow-hidden relative animate-scale-in border border-white/50">
                {/* Header */}
                <div className="p-6 pb-4 flex items-center justify-between bg-[#E0E5EC] z-10">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-[#E0E5EC] shadow-[6px_6px_12px_#b8b9be,-6px_-6px_12px_#ffffff] flex items-center justify-center text-red-500">
                            <Zap size={24} strokeWidth={2.5} />
                        </div>
                        <div>
                            <h2 className="text-2xl font-black text-slate-700 tracking-tight">Add Competitor</h2>
                            <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">Log New Site</p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="w-10 h-10 rounded-full bg-[#E0E5EC] shadow-[6px_6px_12px_#b8b9be,-6px_-6px_12px_#ffffff] flex items-center justify-center text-slate-400 hover:text-red-500 hover:shadow-[inset_4px_4px_8px_#b8b9be,inset_-4px_-4px_8px_#ffffff] transition-all"
                    >
                        <X size={20} strokeWidth={2.5} />
                    </button>
                </div>

                {/* Tabs */}
                <div className="flex mx-6 mb-2 bg-[#E0E5EC] rounded-2xl shadow-[inset_4px_4px_8px_#b8b9be,inset_-4px_-4px_8px_#ffffff] p-1">
                    <TabButton active={activeTab === 'GENERAL'} onClick={() => setActiveTab('GENERAL')} label="General" icon={Info} />
                    <TabButton active={activeTab === 'TECHNICAL'} onClick={() => setActiveTab('TECHNICAL')} label="Technical" icon={Zap} />
                    <TabButton active={activeTab === 'COMMERCIAL'} onClick={() => setActiveTab('COMMERCIAL')} label="Commercial" icon={DollarSign} />
                </div>

                {/* Body */}
                <div className="flex-1 overflow-y-auto p-6 custom-scrollbar bg-[#E0E5EC]">
                    <form onSubmit={handleSubmit} className="space-y-8">

                        {activeTab === 'GENERAL' && (
                            <div className="space-y-6 animate-fade-in">
                                {/* Image Upload Section */}
                                <div className="relative group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                                    <div className={`w-full h-48 rounded-2xl transition-all overflow-hidden flex flex-col items-center justify-center ${previewImage ? 'shadow-[inset_4px_4px_8px_#b8b9be,inset_-4px_-4px_8px_#ffffff]' : 'bg-[#E0E5EC] shadow-[inset_6px_6px_12px_#b8b9be,inset_-6px_-6px_12px_#ffffff] hover:shadow-[inset_8px_8px_16px_#b8b9be,inset_-8px_-8px_16px_#ffffff]'}`}>
                                        {previewImage ? (
                                            <img src={previewImage} alt="Preview" className="w-full h-full object-cover" />
                                        ) : (
                                            <>
                                                <div className="w-16 h-16 rounded-full bg-[#E0E5EC] shadow-[6px_6px_12px_#b8b9be,-6px_-6px_12px_#ffffff] flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                                                    <Camera className="text-slate-400 group-hover:text-blue-500" size={28} />
                                                </div>
                                                <span className="text-sm font-bold text-slate-500 group-hover:text-blue-600">Tap to Capture Site Photo</span>
                                            </>
                                        )}
                                        <div className="absolute inset-0 bg-slate-900/20 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity backdrop-blur-sm">
                                            <span className="text-white font-bold flex items-center gap-2 bg-black/40 px-4 py-2 rounded-full backdrop-blur-md"><Upload size={16} /> Change Photo</span>
                                        </div>
                                    </div>
                                    <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleImageUpload} capture="environment" />
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <InputGroup label="Brand / Operator" icon={Zap}>
                                        <StyledInput
                                            placeholder="e.g. Tesla, Electrify America"
                                            value={formData.brand}
                                            onChange={e => setFormData({ ...formData, brand: e.target.value })}
                                            required
                                        />
                                    </InputGroup>
                                    <InputGroup label="Access Type" icon={User}>
                                        <StyledSelect
                                            value={formData.accessType}
                                            onChange={e => setFormData({ ...formData, accessType: e.target.value as any })}
                                        >
                                            <option value="Public">Public Access</option>
                                            <option value="Private">Private / Restricted</option>
                                            <option value="Restricted">Semi-Public (Guests Only)</option>
                                        </StyledSelect>
                                    </InputGroup>
                                </div>

                                <InputGroup label="Nearby Amenities" icon={Coffee}>
                                    <div className="flex flex-wrap gap-3">
                                        {[
                                            { id: 'Food', icon: Utensils },
                                            { id: 'Restroom', icon: Info },
                                            { id: 'Shops', icon: ShoppingBag },
                                            { id: 'WiFi', icon: Wifi },
                                            { id: 'Coffee', icon: Coffee }
                                        ].map(a => (
                                            <CheckboxButton
                                                key={a.id}
                                                label={a.id}
                                                icon={a.icon}
                                                checked={(formData.amenities || []).includes(a.id)}
                                                onChange={() => toggleAmenity(a.id)}
                                            />
                                        ))}
                                    </div>
                                </InputGroup>

                                <InputGroup label="Notes & Tags" icon={Tag}>
                                    <StyledTextarea
                                        placeholder="Any access issues? Is pricing clearly visible?"
                                        value={formData.notes}
                                        onChange={e => setFormData({ ...formData, notes: e.target.value })}
                                    />
                                    <div className="flex flex-wrap gap-2 mt-3">
                                        {['PremiumLocation', 'HardToFind', 'NoSignal', '24/7Access', 'GuardPresent'].map(tag => (
                                            <QuickTag key={tag} label={tag} onClick={() => addTag(tag)} />
                                        ))}
                                    </div>
                                </InputGroup>
                            </div>
                        )}

                        {activeTab === 'TECHNICAL' && (
                            <div className="space-y-6 animate-fade-in">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <InputGroup label="Max Power (kW)" icon={BatteryCharging}>
                                        <StyledInput
                                            type="number"
                                            placeholder="e.g. 150"
                                            value={formData.kW || ''}
                                            onChange={e => setFormData({ ...formData, kW: Number(e.target.value) })}
                                        />
                                    </InputGroup>
                                    <InputGroup label="Stall Count" icon={Grid}>
                                        <StyledInput
                                            type="number"
                                            placeholder="e.g. 4"
                                            value={formData.stallCount || ''}
                                            onChange={e => setFormData({ ...formData, stallCount: Number(e.target.value) })}
                                        />
                                    </InputGroup>
                                </div>

                                <InputGroup label="Connectors" icon={Zap}>
                                    <div className="flex flex-wrap gap-3">
                                        {['CCS', 'CHAdeMO', 'Type 2', 'Tesla', 'Type 1', 'GB/T', 'NACS'].map(c => (
                                            <CheckboxButton
                                                key={c}
                                                label={c}
                                                checked={(formData.connectors || []).includes(c)}
                                                onChange={() => toggleConnector(c)}
                                            />
                                        ))}
                                    </div>
                                </InputGroup>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <InputGroup label="Operational Status" icon={AlertTriangle}>
                                        <StyledSelect
                                            value={formData.operationalStatus}
                                            onChange={e => setFormData({ ...formData, operationalStatus: e.target.value as any })}
                                            className={
                                                formData.operationalStatus === 'Operational' ? 'text-emerald-600 font-bold' :
                                                    formData.operationalStatus === 'Abandoned' ? 'text-red-600 font-bold' : 'text-amber-600'
                                            }
                                        >
                                            <option value="Operational">Operational</option>
                                            <option value="Partially Down">Partially Down</option>
                                            <option value="Under Maintenance">Under Maintenance</option>
                                            <option value="Coming Soon">Coming Soon</option>
                                            <option value="Abandoned">Abandoned</option>
                                        </StyledSelect>
                                    </InputGroup>
                                    <InputGroup label="Cleanliness & Safety (1-5)" icon={Star}>
                                        <div className="flex items-center gap-2 bg-[#E0E5EC] p-2 rounded-xl shadow-[inset_4px_4px_8px_#b8b9be,inset_-4px_-4px_8px_#ffffff]">
                                            {[1, 2, 3, 4, 5].map(star => (
                                                <button
                                                    key={star}
                                                    type="button"
                                                    onClick={() => setFormData({ ...formData, cleanlinessRating: star })}
                                                    className={`p-2 rounded-lg transition-all ${formData.cleanlinessRating && formData.cleanlinessRating >= star ? 'text-yellow-400 scale-110' : 'text-slate-300'}`}
                                                >
                                                    <Star size={24} fill={formData.cleanlinessRating && formData.cleanlinessRating >= star ? "currentColor" : "none"} />
                                                </button>
                                            ))}
                                        </div>
                                    </InputGroup>
                                </div>
                            </div>
                        )}

                        {activeTab === 'COMMERCIAL' && (
                            <div className="space-y-6 animate-fade-in">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <InputGroup label="Price (₹ / kWh)" icon={DollarSign}>
                                        <StyledInput
                                            placeholder="e.g. 18.50"
                                            value={formData.price}
                                            onChange={e => setFormData({ ...formData, price: e.target.value })}
                                        />
                                    </InputGroup>
                                    <InputGroup label="Parking Fee (₹/hr)" icon={DollarSign}>
                                        <StyledInput
                                            placeholder="e.g. 50 or Free"
                                            value={formData.parkingFee}
                                            onChange={e => setFormData({ ...formData, parkingFee: e.target.value })}
                                        />
                                    </InputGroup>
                                </div>

                                <InputGroup label="Payment Methods" icon={CreditCard}>
                                    <div className="flex flex-wrap gap-3">
                                        {['App Only', 'Credit Card (POS)', 'RFID Card', 'Cash/UPI'].map(m => (
                                            <CheckboxButton
                                                key={m}
                                                label={m}
                                                checked={(formData.paymentMethods || []).includes(m)}
                                                onChange={() => togglePaymentMethod(m)}
                                            />
                                        ))}
                                    </div>
                                </InputGroup>

                                <InputGroup label="Current Utilization" icon={Activity}>
                                    <div className="grid grid-cols-3 gap-4">
                                        {['Empty', 'Moderate', 'Full'].map(u => (
                                            <button
                                                key={u}
                                                type="button"
                                                onClick={() => setFormData({ ...formData, utilization: u as any })}
                                                className={`py-3 rounded-xl font-bold text-sm transition-all ${formData.utilization === u
                                                    ? u === 'Full' ? 'bg-[#E0E5EC] text-red-500 shadow-[inset_4px_4px_8px_#b8b9be,inset_-4px_-4px_8px_#ffffff] border border-red-100'
                                                        : u === 'Moderate' ? 'bg-[#E0E5EC] text-amber-500 shadow-[inset_4px_4px_8px_#b8b9be,inset_-4px_-4px_8px_#ffffff] border border-amber-100'
                                                            : 'bg-[#E0E5EC] text-emerald-500 shadow-[inset_4px_4px_8px_#b8b9be,inset_-4px_-4px_8px_#ffffff] border border-emerald-100'
                                                    : 'bg-[#E0E5EC] text-slate-400 shadow-[6px_6px_12px_#b8b9be,-6px_-6px_12px_#ffffff] hover:-translate-y-0.5'
                                                    }`}
                                            >
                                                {u}
                                            </button>
                                        ))}
                                    </div>
                                </InputGroup>
                            </div>
                        )}

                    </form>
                </div>

                {/* Footer */}
                <div className="p-6 pt-4 bg-[#E0E5EC] flex justify-end gap-4 z-10">
                    <button
                        onClick={onClose}
                        className="px-6 py-3 rounded-xl font-bold text-slate-500 bg-[#E0E5EC] shadow-[6px_6px_12px_#b8b9be,-6px_-6px_12px_#ffffff] hover:text-slate-700 hover:shadow-[inset_4px_4px_8px_#b8b9be,inset_-4px_-4px_8px_#ffffff] transition-all"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleSubmit}
                        className="px-8 py-3 rounded-xl font-bold text-white bg-gradient-to-r from-red-500 to-rose-600 shadow-[6px_6px_12px_rgba(239,68,68,0.4),-6px_-6px_12px_#ffffff] hover:shadow-[8px_8px_16px_rgba(239,68,68,0.5),-8px_-8px_16px_#ffffff] hover:-translate-y-0.5 active:translate-y-0 active:shadow-[inset_4px_4px_8px_rgba(0,0,0,0.2)] transition-all flex items-center gap-2"
                    >
                        <Check size={18} strokeWidth={3} />
                        Save Competitor
                    </button>
                </div>
            </div>
        </ModalOverlay>
    );
};


// --- ADD PROSPECT MODAL ---

interface AddProspectModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (data: Partial<LeadSite>) => void;
}

export const AddProspectModal: React.FC<AddProspectModalProps> = ({ isOpen, onClose, onSave }) => {
    const [activeTab, setActiveTab] = useState<'GENERAL' | 'TECHNICAL' | 'COMMERCIAL'>('GENERAL');
    const [formData, setFormData] = useState<Partial<LeadSite>>({
        name: '',
        address: '',
        siteType: 'Commercial',
        contactName: '',
        contactPhone: '',
        contactEmail: '',
        parkingSpots: 0,
        interestLevel: 'Medium',
        gridProximity: 'Medium',
        existingInfra: false,
        nextFollowUp: '',
        notes: '',
        photos: [],
        businessModel: 'Revenue Share',
        sanctionedLoad: 0,
        transformerDistance: 0,
        decisionMaker: 'Manager',
        competitorsActive: false,
        competitorNames: '',
        tags: []
    });

    if (!isOpen) return null;

    const addTag = (tag: string) => {
        if (!formData.tags?.includes(tag)) {
            setFormData(prev => ({ ...prev, tags: [...(prev.tags || []), tag] }));
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(formData);
        onClose();
    };

    return (
        <ModalOverlay onClose={onClose}>
            <div className="bg-[#E0E5EC] w-full max-w-2xl rounded-3xl shadow-[20px_20px_60px_#bebebe,-20px_-20px_60px_#ffffff] flex flex-col max-h-[90vh] overflow-hidden relative animate-scale-in border border-white/50">
                {/* Header */}
                <div className="p-6 pb-4 flex items-center justify-between bg-[#E0E5EC] z-10">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-[#E0E5EC] shadow-[6px_6px_12px_#b8b9be,-6px_-6px_12px_#ffffff] flex items-center justify-center text-emerald-500">
                            <Building size={24} strokeWidth={2.5} />
                        </div>
                        <div>
                            <h2 className="text-2xl font-black text-slate-700 tracking-tight">Add Prospect</h2>
                            <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">New Sales Lead</p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="w-10 h-10 rounded-full bg-[#E0E5EC] shadow-[6px_6px_12px_#b8b9be,-6px_-6px_12px_#ffffff] flex items-center justify-center text-slate-400 hover:text-emerald-500 hover:shadow-[inset_4px_4px_8px_#b8b9be,inset_-4px_-4px_8px_#ffffff] transition-all"
                    >
                        <X size={20} strokeWidth={2.5} />
                    </button>
                </div>

                {/* Tabs */}
                <div className="flex mx-6 mb-2 bg-[#E0E5EC] rounded-2xl shadow-[inset_4px_4px_8px_#b8b9be,inset_-4px_-4px_8px_#ffffff] p-1">
                    <TabButton active={activeTab === 'GENERAL'} onClick={() => setActiveTab('GENERAL')} label="General" icon={Info} />
                    <TabButton active={activeTab === 'TECHNICAL'} onClick={() => setActiveTab('TECHNICAL')} label="Technical" icon={Zap} />
                    <TabButton active={activeTab === 'COMMERCIAL'} onClick={() => setActiveTab('COMMERCIAL')} label="Commercial" icon={Briefcase} />
                </div>

                {/* Body */}
                <div className="flex-1 overflow-y-auto p-6 custom-scrollbar bg-[#E0E5EC]">
                    <form onSubmit={handleSubmit} className="space-y-8">

                        {activeTab === 'GENERAL' && (
                            <div className="space-y-6 animate-fade-in">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <InputGroup label="Site Name" icon={Building}>
                                        <StyledInput
                                            placeholder="e.g. Lulu Mall"
                                            value={formData.name}
                                            onChange={e => setFormData({ ...formData, name: e.target.value })}
                                            required
                                        />
                                    </InputGroup>
                                    <InputGroup label="Site Type" icon={Grid}>
                                        <StyledSelect
                                            value={formData.siteType}
                                            onChange={e => setFormData({ ...formData, siteType: e.target.value })}
                                        >
                                            <option value="Commercial">Commercial / Retail</option>
                                            <option value="Hotel">Hotel / Hospitality</option>
                                            <option value="Office">Office Park</option>
                                            <option value="Residential">Residential Complex</option>
                                            <option value="Highway">Highway Stop</option>
                                            <option value="Other">Other</option>
                                        </StyledSelect>
                                    </InputGroup>
                                    <div className="md:col-span-2">
                                        <InputGroup label="Address / Location" icon={MapPin}>
                                            <StyledInput
                                                placeholder="Full address or coordinates"
                                                value={formData.address}
                                                onChange={e => setFormData({ ...formData, address: e.target.value })}
                                            />
                                        </InputGroup>
                                    </div>
                                </div>

                                <div className="space-y-4 pt-4 border-t border-slate-300/50">
                                    <h3 className="text-sm font-bold text-slate-600">Contact Person</h3>
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                        <InputGroup label="Name" icon={User}>
                                            <StyledInput
                                                placeholder="John Doe"
                                                value={formData.contactName}
                                                onChange={e => setFormData({ ...formData, contactName: e.target.value })}
                                            />
                                        </InputGroup>
                                        <InputGroup label="Phone" icon={Phone}>
                                            <StyledInput
                                                placeholder="+91..."
                                                value={formData.contactPhone}
                                                onChange={e => setFormData({ ...formData, contactPhone: e.target.value })}
                                            />
                                        </InputGroup>
                                        <InputGroup label="Email" icon={Mail}>
                                            <StyledInput
                                                placeholder="john@example.com"
                                                value={formData.contactEmail}
                                                onChange={e => setFormData({ ...formData, contactEmail: e.target.value })}
                                            />
                                        </InputGroup>
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === 'TECHNICAL' && (
                            <div className="space-y-6 animate-fade-in">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <InputGroup label="Parking Capacity" icon={Grid}>
                                        <StyledInput
                                            type="number"
                                            placeholder="Est. spots"
                                            value={formData.parkingSpots || ''}
                                            onChange={e => setFormData({ ...formData, parkingSpots: Number(e.target.value) })}
                                        />
                                    </InputGroup>
                                    <InputGroup label="Sanctioned Load (kW)" icon={Zap}>
                                        <StyledInput
                                            type="number"
                                            placeholder="Spare load available"
                                            value={formData.sanctionedLoad || ''}
                                            onChange={e => setFormData({ ...formData, sanctionedLoad: Number(e.target.value) })}
                                        />
                                    </InputGroup>
                                    <InputGroup label="Transformer Dist. (m)" icon={Ruler}>
                                        <StyledInput
                                            type="number"
                                            placeholder="Distance in meters"
                                            value={formData.transformerDistance || ''}
                                            onChange={e => setFormData({ ...formData, transformerDistance: Number(e.target.value) })}
                                        />
                                    </InputGroup>
                                    <InputGroup label="Grid Proximity" icon={Zap}>
                                        <StyledSelect
                                            value={formData.gridProximity}
                                            onChange={e => setFormData({ ...formData, gridProximity: e.target.value as any })}
                                        >
                                            <option value="Near">Near (On-site Transformer)</option>
                                            <option value="Medium">Medium (&lt; 500m)</option>
                                            <option value="Far">Far (&gt; 500m)</option>
                                        </StyledSelect>
                                    </InputGroup>
                                </div>
                                <div className="flex items-center gap-4 p-4 bg-[#E0E5EC] rounded-xl shadow-[inset_4px_4px_8px_#b8b9be,inset_-4px_-4px_8px_#ffffff]">
                                    <CheckboxButton
                                        label="Existing EV Infrastructure?"
                                        checked={formData.existingInfra || false}
                                        onChange={() => setFormData({ ...formData, existingInfra: !formData.existingInfra })}
                                        icon={Zap}
                                    />
                                    <p className="text-xs text-slate-500 font-medium">Check if there is any existing wiring or conduit.</p>
                                </div>
                            </div>
                        )}

                        {activeTab === 'COMMERCIAL' && (
                            <div className="space-y-6 animate-fade-in">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <InputGroup label="Preferred Model" icon={Briefcase}>
                                        <StyledSelect
                                            value={formData.businessModel}
                                            onChange={e => setFormData({ ...formData, businessModel: e.target.value as any })}
                                        >
                                            <option value="Revenue Share">Revenue Share</option>
                                            <option value="OPEX">OPEX (We Invest)</option>
                                            <option value="CAPEX">CAPEX (Client Invests)</option>
                                        </StyledSelect>
                                    </InputGroup>
                                    <InputGroup label="Decision Maker" icon={User}>
                                        <StyledSelect
                                            value={formData.decisionMaker}
                                            onChange={e => setFormData({ ...formData, decisionMaker: e.target.value as any })}
                                        >
                                            <option value="Owner">Owner / Director</option>
                                            <option value="Manager">Manager</option>
                                            <option value="Staff">Staff / Security</option>
                                        </StyledSelect>
                                    </InputGroup>
                                </div>

                                <div className="p-4 bg-[#E0E5EC] rounded-xl shadow-[inset_4px_4px_8px_#b8b9be,inset_-4px_-4px_8px_#ffffff] space-y-4">
                                    <div className="flex items-center justify-between">
                                        <label className="text-sm font-bold text-slate-600 flex items-center gap-2">
                                            <AlertTriangle size={16} className="text-amber-500" />
                                            Competitor Presence
                                        </label>
                                        <CheckboxButton
                                            label="Competitors Active?"
                                            checked={formData.competitorsActive || false}
                                            onChange={() => setFormData({ ...formData, competitorsActive: !formData.competitorsActive })}
                                        />
                                    </div>
                                    {formData.competitorsActive && (
                                        <StyledInput
                                            placeholder="Who is pitching? (e.g. Tata, Jio-bp)"
                                            value={formData.competitorNames}
                                            onChange={e => setFormData({ ...formData, competitorNames: e.target.value })}
                                        />
                                    )}
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <InputGroup label="Interest Level" icon={Activity}>
                                        <StyledSelect
                                            value={formData.interestLevel}
                                            onChange={e => setFormData({ ...formData, interestLevel: e.target.value as any })}
                                            className={`${formData.interestLevel === 'High' ? 'text-emerald-600 font-bold' : formData.interestLevel === 'Medium' ? 'text-amber-600' : 'text-slate-400'}`}
                                        >
                                            <option value="High">High - Ready to Close</option>
                                            <option value="Medium">Medium - Interested</option>
                                            <option value="Low">Low - Cold Lead</option>
                                        </StyledSelect>
                                    </InputGroup>
                                    <InputGroup label="Next Follow Up" icon={Calendar}>
                                        <StyledInput
                                            type="date"
                                            value={formData.nextFollowUp}
                                            onChange={e => setFormData({ ...formData, nextFollowUp: e.target.value })}
                                        />
                                    </InputGroup>
                                </div>

                                <InputGroup label="Notes & Strategy" icon={Info}>
                                    <StyledTextarea
                                        placeholder="Meeting notes, key blockers, next steps..."
                                        value={formData.notes}
                                        onChange={e => setFormData({ ...formData, notes: e.target.value })}
                                    />
                                    <div className="flex flex-wrap gap-2 mt-3">
                                        {['HotLead', 'NeedsDemo', 'PriceSensitive', 'PremiumSite', 'UnderConstruction'].map(tag => (
                                            <QuickTag key={tag} label={tag} onClick={() => addTag(tag)} />
                                        ))}
                                    </div>
                                </InputGroup>
                            </div>
                        )}

                    </form>
                </div>

                {/* Footer */}
                <div className="p-6 pt-4 bg-[#E0E5EC] flex justify-end gap-4 z-10">
                    <button
                        onClick={onClose}
                        className="px-6 py-3 rounded-xl font-bold text-slate-500 bg-[#E0E5EC] shadow-[6px_6px_12px_#b8b9be,-6px_-6px_12px_#ffffff] hover:text-slate-700 hover:shadow-[inset_4px_4px_8px_#b8b9be,inset_-4px_-4px_8px_#ffffff] transition-all"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleSubmit}
                        className="px-8 py-3 rounded-xl font-bold text-white bg-gradient-to-r from-emerald-500 to-teal-600 shadow-[6px_6px_12px_rgba(16,185,129,0.4),-6px_-6px_12px_#ffffff] hover:shadow-[8px_8px_16px_rgba(16,185,129,0.5),-8px_-8px_16px_#ffffff] hover:-translate-y-0.5 active:translate-y-0 active:shadow-[inset_4px_4px_8px_rgba(0,0,0,0.2)] transition-all flex items-center gap-2"
                    >
                        <Check size={18} strokeWidth={3} />
                        Save Prospect
                    </button>
                </div>
            </div>
        </ModalOverlay>
    );
};
