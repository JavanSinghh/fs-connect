import React, { useState } from 'react';
import Select from 'react-select';
import AsyncSelect from 'react-select/async';
import axios from 'axios';
import { motion } from 'framer-motion';
import { X, Filter, Sparkles } from 'lucide-react';
import useStore from '../store/useStore';

const customStyles = {
  control: (base, state) => ({
    ...base,
    background: 'rgba(255, 255, 255, 0.05)',
    borderColor: state.isFocused ? 'rgba(79, 70, 229, 0.5)' : 'rgba(255, 255, 255, 0.1)',
    color: 'white',
    borderRadius: '0.75rem',
    padding: '2px',
    boxShadow: state.isFocused ? '0 0 0 2px rgba(79, 70, 229, 0.2)' : 'none',
    '&:hover': {
      borderColor: 'rgba(255, 255, 255, 0.2)'
    }
  }),
  singleValue: (base) => ({
    ...base,
    color: 'white'
  }),
  input: (base) => ({
    ...base,
    color: 'white'
  }),
  placeholder: (base) => ({
    ...base,
    color: 'rgba(255, 255, 255, 0.4)'
  }),
  menu: (base) => ({
    ...base,
    background: '#1e293b', // slate-800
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
    '&:active': {
      background: '#4338ca'
    }
  })
};

const DEGREES = [
  { value: 'Computer Science', label: 'Computer Science' },
  { value: 'Mechanical Engineering', label: 'Mechanical Engineering' },
  { value: 'Electrical Engineering', label: 'Electrical Engineering' },
  { value: 'Civil Engineering', label: 'Civil Engineering' },
  { value: 'Business Administration', label: 'Business Administration' },
  { value: 'Medicine', label: 'Medicine' },
  { value: 'Data Science', label: 'Data Science' },
  { value: 'Information Technology', label: 'Information Technology' },
  { value: 'Economics', label: 'Economics' },
  { value: 'Psychology', label: 'Psychology' },
  { value: 'Design', label: 'Design' },
  { value: 'Marketing', label: 'Marketing' }
];

export default function FilterPanel({ onClose }) {
  const { user, fetchPeers } = useStore();
  const [minAge, setMinAge] = useState(18);
  const [maxAge, setMaxAge] = useState(100);
  const [university, setUniversity] = useState(null);
  const [degree, setDegree] = useState(null);

  const loadUniversities = async (inputValue) => {
    if (!inputValue) return [];
    try {
       const res = await axios.get(`http://universities.hipolabs.com/search?name=${inputValue}`);
       // Deduplicate by name and map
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

  const handleApply = () => {
    fetchPeers({
      minAge,
      maxAge,
      university: university?.value || null,
      degree: degree?.value || null
    });
    onClose();
  };

  const handleClear = () => {
    setMinAge(18);
    setMaxAge(100);
    setUniversity(null);
    setDegree(null);
    fetchPeers({});
    onClose();
  };

  return (
    <motion.div 
      initial={{ x: '100%' }}
      animate={{ x: 0 }}
      exit={{ x: '100%' }}
      transition={{ type: 'spring', damping: 25, stiffness: 200 }}
      className="absolute top-0 right-0 bottom-0 w-80 bg-slate-900/90 backdrop-blur-3xl border-l border-white/10 z-40 shadow-2xl flex flex-col"
    >
      <div className="p-5 border-b border-white/10 flex justify-between items-center bg-white/5">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <Filter size={20} className="text-indigo-400" /> Filters
        </h2>
        <button onClick={onClose} className="p-2 bg-white/5 hover:bg-white/10 rounded-full text-slate-400 hover:text-white transition-colors">
          <X size={18} />
        </button>
      </div>

      <div className="flex-1 p-5 overflow-y-auto space-y-6 flex flex-col">
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-2">Age Range</label>
          <div className="flex items-center gap-3">
            <div className="flex-1">
              <label className="block text-xs text-slate-500 mb-1">Min</label>
              <input 
                type="number" 
                value={minAge} 
                onChange={e => setMinAge(e.target.value)} 
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                min={18}
                max={100}
              />
            </div>
            <div className="flex-1">
              <label className="block text-xs text-slate-500 mb-1">Max</label>
              <input 
                type="number" 
                value={maxAge} 
                onChange={e => setMaxAge(e.target.value)} 
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                min={18}
                max={100}
              />
            </div>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-300 mb-2">University</label>
          <AsyncSelect 
            cacheOptions 
            defaultOptions 
            loadOptions={loadUniversities}
            value={university}
            onChange={setUniversity}
            styles={customStyles}
            placeholder="Search universities..."
            noOptionsMessage={() => "Type to search..."}
            isClearable
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-300 mb-2">Degree</label>
          <Select 
            options={DEGREES}
            value={degree}
            onChange={setDegree}
            styles={customStyles}
            placeholder="Select degree..."
            isClearable
          />
        </div>
        
      </div>

      <div className="p-5 border-t border-white/10 bg-white/5 flex gap-3">
        <button 
          onClick={handleClear}
          className="flex-1 py-3 px-4 bg-transparent border border-slate-600 text-slate-300 font-semibold rounded-xl hover:bg-slate-800 transition-colors"
        >
          Clear
        </button>
        <button 
          onClick={handleApply}
          className="flex-1 py-3 px-4 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl transition-colors shadow-[0_0_15px_rgba(79,70,229,0.4)] flex justify-center items-center gap-2"
        >
          <Sparkles size={16} /> Apply
        </button>
      </div>
    </motion.div>
  );
}
