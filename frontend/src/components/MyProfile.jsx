import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Camera, Save, MapPin, Sparkles, Upload, CheckCircle, Eye, Edit2 } from 'lucide-react';
import AsyncSelect from 'react-select/async';
import axios from 'axios';
import useStore from '../store/useStore';
import ProfileCard from './ProfileCard';

const customStyles = {
  control: (base, state) => ({
    ...base,
    background: 'rgba(255, 255, 255, 0.05)',
    borderColor: state.isFocused ? 'rgba(79, 70, 229, 0.5)' : 'rgba(255, 255, 255, 0.1)',
    color: 'white',
    borderRadius: '0.75rem',
    padding: '4px',
    boxShadow: state.isFocused ? '0 0 0 2px rgba(79, 70, 229, 0.2)' : 'none',
    '&:hover': {
      borderColor: 'rgba(255, 255, 255, 0.2)'
    }
  }),
  singleValue: (base) => ({ ...base, color: 'white' }),
  input: (base) => ({ ...base, color: 'white' }),
  placeholder: (base) => ({ ...base, color: 'rgba(255, 255, 255, 0.4)' }),
  menuPortal: (base) => ({ ...base, zIndex: 9999 }),
  menu: (base) => ({
    ...base,
    background: '#1e293b',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    borderRadius: '0.75rem',
    overflow: 'hidden',
    zIndex: 50
  }),
  option: (base, state) => ({
    ...base,
    background: state.isSelected ? '#4f46e5' : state.isFocused ? '#334155' : 'transparent',
    color: 'white',
    cursor: 'pointer',
    '&:active': { background: '#4338ca' }
  })
};

const loadCountries = async (inputValue) => {
  if (!inputValue) return [];
  try {
     const res = await axios.get(`https://restcountries.com/v3.1/name/${inputValue}?fields=name`);
     return res.data.map(c => ({ value: c.name.common, label: c.name.common }));
  } catch {
     return [];
  }
};

const loadUniversities = async (inputValue) => {
  if (!inputValue) return [];
  try {
     const res = await axios.get(`http://universities.hipolabs.com/search?name=${inputValue}`);
     const uniqueNames = new Set();
     const options = [];
     for (const uni of res.data) {
         if (!uniqueNames.has(uni.name)) {
             uniqueNames.add(uni.name);
             options.push({ value: uni.name, label: uni.name });
         }
     }
     return options;
  } catch {
     return [];
  }
};

const containerVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: { 
    opacity: 1, 
    y: 0,
    transition: { duration: 0.5, staggerChildren: 0.08 }
  },
  exit: { opacity: 0, y: -20, transition: { duration: 0.3 } }
};

const itemVariants = {
  hidden: { opacity: 0, y: 15 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4 } }
};

const inputClass = "w-full bg-white/5 border border-white/10 text-slate-100 rounded-xl px-4 py-3 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/50 transition-all font-medium backdrop-blur-md";
const labelClass = "block text-slate-400 mb-1.5 text-xs uppercase tracking-widest font-semibold ml-0.5";

export default function MyProfile() {
  const { user, updateUser, refreshCurrentUser } = useStore();
  const fileInputRef = useRef(null);

  React.useEffect(() => {
    refreshCurrentUser();
  }, [refreshCurrentUser]);

  const [form, setForm] = useState({
    name: user?.name || '',
    college: user?.college || '',
    degree: user?.degree || '',
    homeCountry: user?.homeCountry || '',
    currentCountry: user?.currentCountry || '',
    dob: user?.dob || '',
    gender: user?.gender || 'Male',
    bio: user?.bio || '',
  });
  const [isSaved, setIsSaved] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSave = () => {
    updateUser({ ...form });
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      updateUser({ profileImage: reader.result });
    };
    reader.readAsDataURL(file);
  };

  const getAge = (dob) => {
    if (!dob) return null;
    const birthYear = new Date(dob).getFullYear();
    const currentYear = new Date().getFullYear();
    return currentYear - birthYear;
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
      className="w-full max-w-2xl bg-slate-900/60 backdrop-blur-2xl border border-slate-700/50 p-8 sm:p-12 rounded-[2.5rem] shadow-2xl relative z-10 max-h-[85vh] overflow-y-auto custom-scrollbar"
    >
      {/* Hidden file input */}
      <input type="file" accept="image/*" className="hidden" ref={fileInputRef} onChange={handleImageUpload} />

      {/* Background Textures */}
      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjQiIGhlaWdodD0iMjQiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMSIgY3k9IjEiIHI9IjEiIGZpbGw9IiM0ZjQ2ZTUiIGZpbGwtb3BhY2l0eT0iMC4xNSIvPjwvc3ZnPg==')] opacity-60 z-0 pointer-events-none mix-blend-screen rounded-[2.5rem]" />
      <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-600/10 blur-[80px] rounded-full pointer-events-none z-0" />
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-600/10 blur-[80px] rounded-full pointer-events-none z-0" />
      <div className="absolute inset-0 bg-gradient-to-br from-slate-800/40 via-transparent to-slate-900/60 z-0 pointer-events-none rounded-[2.5rem]" />

      {/* Header & Preview Toggle */}
      <motion.div variants={itemVariants} className="relative z-10 flex flex-col sm:flex-row items-center justify-between mb-10 gap-4">
        <div className="flex items-center gap-3">
          <Sparkles className="text-indigo-400" size={28} />
          <h2 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-slate-100 to-indigo-200 tracking-tight">Identity Matrix</h2>
        </div>
        <button
          onClick={() => setShowPreview(!showPreview)}
          className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-slate-300 font-medium transition-colors"
        >
          {showPreview ? (
            <><Edit2 size={16} /> Edit Mode</>
          ) : (
            <><Eye size={16} /> Preview My Card</>
          )}
        </button>
      </motion.div>

      {showPreview ? (
        <motion.div
          key="preview"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex justify-center relative z-10"
        >
          {/* Injecting age explicitly just for preview calculation if needed, but ProfileCard reads age or uses its own logic. We'll pass the derived mock. */}
          <ProfileCard 
            peer={{
              ...form, 
              name: form.name || user?.name || 'Anonymous',
              age: getAge(form.dob),
              profileImage: user?.profileImage,
              isVerified: user?.isVerified
            }} 
            isPreviewMode={true} 
          />
        </motion.div>
      ) : (
        <motion.div 
          key="edit"
          className="w-full relative z-10"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {/* Avatar Section */}
          <div className="flex flex-col items-center mb-10 relative z-10">
            <motion.div variants={itemVariants} className="relative group cursor-pointer mb-4" onClick={() => fileInputRef.current.click()}>
              <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-indigo-500 to-blue-400 opacity-40 blur-md group-hover:opacity-70 group-hover:blur-lg transition-all duration-500 scale-105" />
              <div className="relative w-36 h-36 rounded-full overflow-hidden border-2 border-slate-700/80 bg-slate-800 shadow-[0_0_30px_rgba(79,70,229,0.2)] z-10">
                {user?.profileImage ? (
                  <img src={user.profileImage} alt="Profile" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-500 text-5xl font-bold uppercase bg-gradient-to-b from-slate-800 to-slate-900">
                    {user?.name?.charAt(0) || '?'}
                  </div>
                )}
                <div className="absolute inset-0 bg-slate-900/70 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <Upload size={24} className="text-indigo-300 mb-1" />
                  <span className="text-xs font-semibold text-indigo-200 tracking-wider">Change Photo</span>
                </div>
              </div>
              <div className="absolute bottom-1 right-1 bg-indigo-600 p-3 rounded-full text-white shadow-xl border-2 border-slate-900 group-hover:scale-110 transition-transform z-20">
                <Camera size={18} strokeWidth={2.5} />
              </div>
            </motion.div>
            {form.gender && (
              <motion.div variants={itemVariants} className="flex items-center gap-2 mt-2">
                <span className="px-3 py-1 bg-slate-800 border border-slate-700 rounded-full text-xs text-slate-300 font-semibold">{getAge(form.dob)} • {form.gender}</span>
                <span className="flex items-center gap-1.5 text-slate-400 text-xs font-medium">
                  <MapPin size={12} />
                  {form.homeCountry} → {form.currentCountry}
                </span>
              </motion.div>
            )}
          </div>

          {/* Editable Fields */}
          <motion.div variants={itemVariants} className="space-y-5 relative z-10 w-full max-w-lg mx-auto">
            {/* Name */}
            <div>
              <label className={labelClass}>Full Name</label>
              <input type="text" name="name" value={form.name} onChange={handleChange} className={inputClass} />
            </div>

            {/* College & Degree */}
            <div className="flex gap-4">
              <div className="flex-1" style={{ zIndex: 60, position: 'relative' }}>
                <label className={labelClass}>College / University</label>
                <AsyncSelect 
                  cacheOptions 
                  defaultOptions 
                  loadOptions={loadUniversities}
                  value={form.college ? { value: form.college, label: form.college } : null}
                  onChange={(option) => setForm(prev => ({ ...prev, college: option ? option.value : '' }))}
                  styles={customStyles}
                  placeholder="Search universities..."
                  noOptionsMessage={() => "Type to search..."}
                  isClearable
                  menuPortalTarget={document.body}
                />
              </div>
              <div className="flex-1">
                <label className={labelClass}>Degree / Major</label>
                <input type="text" name="degree" value={form.degree} onChange={handleChange} placeholder="e.g. Master's in CS" className={inputClass} />
              </div>
            </div>

            {/* Countries */}
            <div className="flex gap-4">
              <div className="flex-1" style={{ zIndex: 50, position: 'relative' }}>
                <label className={labelClass}>Home Country</label>
                <AsyncSelect 
                  cacheOptions 
                  defaultOptions 
                  loadOptions={loadCountries}
                  value={form.homeCountry ? { value: form.homeCountry, label: form.homeCountry } : null}
                  onChange={(option) => setForm(prev => ({ ...prev, homeCountry: option ? option.value : '' }))}
                  styles={customStyles}
                  placeholder="Search country..."
                  noOptionsMessage={() => "Type to search..."}
                  isClearable
                  menuPortalTarget={document.body}
                />
              </div>
              <div className="flex-1" style={{ zIndex: 50, position: 'relative' }}>
                <label className={labelClass}>Current Country</label>
                <AsyncSelect 
                  cacheOptions 
                  defaultOptions 
                  loadOptions={loadCountries}
                  value={form.currentCountry ? { value: form.currentCountry, label: form.currentCountry } : null}
                  onChange={(option) => setForm(prev => ({ ...prev, currentCountry: option ? option.value : '' }))}
                  styles={customStyles}
                  placeholder="Search country..."
                  noOptionsMessage={() => "Type to search..."}
                  isClearable
                  menuPortalTarget={document.body}
                />
              </div>
            </div>

            {/* DOB & Gender */}
            <div className="flex gap-4">
              <div className="flex-1">
                <label className={labelClass}>Date of Birth</label>
                <input type="date" name="dob" value={form.dob} onChange={handleChange} className={inputClass} />
              </div>
              <div className="flex-1">
                <label className={labelClass}>Gender</label>
                <select name="gender" value={form.gender} onChange={handleChange} className={`${inputClass} appearance-none`}>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Non-Binary">Non-Binary</option>
                  <option value="Prefer not to say">Prefer not to say</option>
                </select>
              </div>
            </div>

            {/* Bio */}
            <div className="group">
              <label className={`${labelClass} group-focus-within:text-indigo-400 transition-colors`}>Manifesto / Bio</label>
              <textarea
                name="bio"
                value={form.bio}
                onChange={handleChange}
                placeholder="Tell your peers about yourself, your goals, and what you're looking for..."
                className={`${inputClass} min-h-[130px] resize-y leading-relaxed rounded-2xl`}
              />
            </div>

            {/* Save Button */}
            <motion.button
              variants={itemVariants}
              onClick={handleSave}
              className={`w-full text-white rounded-2xl px-6 py-4 font-bold tracking-wide transition-all duration-300 shadow-[0_0_20px_rgba(79,70,229,0.2)] flex items-center justify-center gap-3 transform hover:-translate-y-1 ${
                isSaved ? 'bg-green-600 hover:bg-green-500 shadow-[0_0_20px_rgba(22,163,74,0.4)] ring-2 ring-green-500/50' : 'bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 hover:shadow-[0_0_30px_rgba(79,70,229,0.5)]'
              }`}
            >
              {isSaved ? (
                <>
                  <CheckCircle size={20} />
                  Profile Updated
                </>
              ) : (
                <>
                  <Save size={20} />
                  Synchronize Profile
                </>
              )}
            </motion.button>
            
            {/* College ID Upload Section */}
            <motion.div variants={itemVariants} className="mt-8 pt-8 border-t border-white/10">
              <h3 className="text-lg font-bold text-slate-200 mb-4 flex items-center gap-2">
                <CheckCircle className={user?.isVerified ? "text-green-400" : "text-slate-500"} size={20} /> 
                Verification Status
              </h3>
              
              {user?.isVerified ? (
                <div className="bg-green-500/10 border border-green-500/20 rounded-2xl p-4 flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-green-500/20 flex items-center justify-center text-green-400">
                    <CheckCircle size={24} />
                  </div>
                  <div>
                    <p className="text-green-400 font-bold text-lg">✅ ID Verified</p>
                    <p className="text-slate-400 text-sm">Your student identity has been confirmed.</p>
                  </div>
                </div>
              ) : (
                <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-6">
                  <p className="text-slate-300 text-sm mb-4 leading-relaxed">
                    Upload your valid College ID to get verified. Verified users receive a badge and get better matches.
                  </p>
                  
                  {user?.collegeIdImage ? (
                    <div className="flex items-center justify-between bg-white/5 border border-white/10 rounded-xl p-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded bg-indigo-500/20 flex items-center justify-center text-indigo-400">
                          <CheckCircle size={20} />
                        </div>
                        <div>
                          <p className="text-slate-200 font-medium text-sm">ID Uploaded</p>
                          <p className="text-slate-400 text-xs">Pending admin review</p>
                        </div>
                      </div>
                      <button 
                        onClick={() => {
                          const fileInput = document.createElement('input');
                          fileInput.type = 'file';
                          fileInput.accept = 'image/*';
                          fileInput.onchange = (e) => {
                            const file = e.target.files[0];
                            if (file) {
                              const reader = new FileReader();
                              reader.onloadend = () => useStore.getState().uploadId(reader.result);
                              reader.readAsDataURL(file);
                            }
                          };
                          fileInput.click();
                        }}
                        className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 px-3 py-1.5 bg-indigo-500/10 rounded-lg"
                      >
                        Re-upload
                      </button>
                    </div>
                  ) : (
                    <button 
                      onClick={() => {
                        const fileInput = document.createElement('input');
                        fileInput.type = 'file';
                        fileInput.accept = 'image/*';
                        fileInput.onchange = (e) => {
                          const file = e.target.files[0];
                          if (file) {
                            const reader = new FileReader();
                            reader.onloadend = () => useStore.getState().uploadId(reader.result);
                            reader.readAsDataURL(file);
                          }
                        };
                        fileInput.click();
                      }}
                      className="w-full flex items-center justify-center gap-2 py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-slate-300 font-semibold transition-colors"
                    >
                      <Upload size={18} className="text-indigo-400" />
                      Upload College ID
                    </button>
                  )}
                </div>
              )}
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </motion.div>
  );
}
