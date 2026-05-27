import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import AsyncSelect from 'react-select/async';
import axios from 'axios';
import useStore from '../store/useStore';

const customStyles = {
  control: (base, state) => ({
    ...base,
    background: 'rgba(15, 23, 42, 0.5)', // bg-slate-900/50
    borderColor: state.isFocused ? '#6366f1' : '#334155', // border-indigo-500 / border-slate-700
    color: 'white',
    borderRadius: '0.75rem', // rounded-xl
    padding: '2px',
    boxShadow: state.isFocused ? '0 0 0 1px #6366f1' : 'none',
    '&:hover': {
      borderColor: '#475569'
    }
  }),
  singleValue: (base) => ({ ...base, color: 'white', fontWeight: 500 }),
  input: (base) => ({ ...base, color: 'white' }),
  placeholder: (base) => ({ ...base, color: '#475569' }),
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

const loadCountries = async (inputValue) => {
  if (!inputValue) return [];
  try {
     const res = await axios.get(`https://restcountries.com/v3.1/name/${inputValue}?fields=name`);
     return res.data.map(c => ({ value: c.name.common, label: c.name.common }));
  } catch {
     return [];
  }
};

export default function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    college: '',
    degree: '',
    homeCountry: '',
    currentCountry: '',
    dob: '',
    gender: 'Male',
  });
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  
  const { register, login } = useStore();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg('');
    try {
      if (isLogin) {
        await login(formData.email, formData.password);
      } else {
        await register(formData);
      }
      navigate('/dashboard');
    } catch (err) {
      setErrorMsg(err.message || 'Something went wrong');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-transparent flex items-center justify-center p-4 selection:bg-indigo-500/30">
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="w-full max-w-md bg-white/5 backdrop-blur-2xl border border-white/10 shadow-[0_0_15px_rgba(79,70,229,0.1)] p-8 rounded-[2rem] shadow-2xl relative overflow-hidden my-8"
      >
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[60%] bg-indigo-600/10 blur-[60px] pointer-events-none" />

        <div className="text-center mb-6 relative z-10">
          <h1 className="text-3xl font-light tracking-widest text-slate-100">FS <span className="text-indigo-400 font-bold">CONNECT</span></h1>
        </div>

        <h2 className="text-xl font-bold text-slate-300 mb-8 text-center tracking-tight relative z-10 transition-all">
          {isLogin ? 'Welcome Back' : 'Create Identity'}
        </h2>
        
        <form onSubmit={handleSubmit} className="space-y-4 relative z-10">
          <AnimatePresence mode="popLayout">
            {!isLogin && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="space-y-4 overflow-hidden"
              >
                <div>
                  <label className="block text-slate-400 mb-1.5 text-xs uppercase tracking-wider font-semibold">Full Name *</label>
                  <input type="text" name="name" value={formData.name} onChange={handleChange} required className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-3 text-slate-100 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all font-medium" />
                </div>
                <div className="flex gap-4">
                  <div className="flex-1" style={{ zIndex: 60, position: 'relative' }}>
                    <label className="block text-slate-400 mb-1.5 text-xs uppercase tracking-wider font-semibold">College *</label>
                    <AsyncSelect 
                      cacheOptions 
                      defaultOptions 
                      loadOptions={loadUniversities}
                      value={formData.college ? { value: formData.college, label: formData.college } : null}
                      onChange={(option) => setFormData(prev => ({ ...prev, college: option ? option.value : '' }))}
                      styles={customStyles}
                      placeholder="Search universities..."
                      noOptionsMessage={() => "Type to search..."}
                      isClearable
                      menuPortalTarget={document.body}
                    />
                  </div>
                  <div className="flex-1">
                    <label className="block text-slate-400 mb-1.5 text-xs uppercase tracking-wider font-semibold">Degree Pursuing *</label>
                    <input type="text" name="degree" value={formData.degree} onChange={handleChange} placeholder="e.g. B.Sc. CS" required className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-3 text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all font-medium" />
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="flex-1">
                    <label className="block text-slate-400 mb-1.5 text-xs uppercase tracking-wider font-semibold">Date of Birth *</label>
                    <input type="date" name="dob" value={formData.dob} onChange={handleChange} required className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-3 text-slate-100 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all font-medium" />
                  </div>
                  <div className="flex-1">
                    <label className="block text-slate-400 mb-1.5 text-xs uppercase tracking-wider font-semibold">Gender *</label>
                    <select name="gender" value={formData.gender} onChange={handleChange} required className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-3 text-slate-100 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all font-medium appearance-none">
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Non-Binary">Non-Binary</option>
                      <option value="Prefer not to say">Prefer not to say</option>
                    </select>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="flex-1" style={{ zIndex: 50, position: 'relative' }}>
                    <label className="block text-slate-400 mb-1.5 text-xs uppercase tracking-wider font-semibold">Home Country *</label>
                    <AsyncSelect 
                      cacheOptions 
                      defaultOptions 
                      loadOptions={loadCountries}
                      value={formData.homeCountry ? { value: formData.homeCountry, label: formData.homeCountry } : null}
                      onChange={(option) => setFormData(prev => ({ ...prev, homeCountry: option ? option.value : '' }))}
                      styles={customStyles}
                      placeholder="Search country..."
                      noOptionsMessage={() => "Type to search..."}
                      isClearable
                      menuPortalTarget={document.body}
                    />
                  </div>
                  <div className="flex-1" style={{ zIndex: 50, position: 'relative' }}>
                    <label className="block text-slate-400 mb-1.5 text-xs uppercase tracking-wider font-semibold">Current Country *</label>
                    <AsyncSelect 
                      cacheOptions 
                      defaultOptions 
                      loadOptions={loadCountries}
                      value={formData.currentCountry ? { value: formData.currentCountry, label: formData.currentCountry } : null}
                      onChange={(option) => setFormData(prev => ({ ...prev, currentCountry: option ? option.value : '' }))}
                      styles={customStyles}
                      placeholder="Search country..."
                      noOptionsMessage={() => "Type to search..."}
                      isClearable
                      menuPortalTarget={document.body}
                    />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div>
            <label className="block text-slate-400 mb-1.5 text-xs uppercase tracking-wider font-semibold">Email *</label>
            <input type="email" name="email" value={formData.email} onChange={handleChange} required className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-3 text-slate-100 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all font-medium" />
          </div>
          <div>
            <label className="block text-slate-400 mb-1.5 text-xs uppercase tracking-wider font-semibold">Password *</label>
            <input type="password" name="password" value={formData.password} onChange={handleChange} required className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-3 text-slate-100 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all font-medium" />
          </div>
          
          {errorMsg && (
            <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm font-medium px-4 py-3 rounded-xl text-center">
              {errorMsg}
            </div>
          )}

          <button type="submit" disabled={submitting} className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl px-4 py-4 font-bold tracking-wide shadow-[0_0_20px_rgba(79,70,229,0.4)] transition-all hover:shadow-[0_0_30px_rgba(79,70,229,0.6)] hover:-translate-y-0.5 mt-6">
            {submitting ? 'Connecting...' : isLogin ? 'Sign In' : 'Establish Identity'}
          </button>
        </form>
        
        <div className="mt-8 text-center relative z-10 border-t border-slate-700/50 pt-6">
          <button onClick={() => setIsLogin(!isLogin)} className="text-slate-400 hover:text-indigo-400 text-sm font-medium transition-colors">
            {isLogin ? "New user? Create your identity." : 'Already mapped? Sign in.'}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
