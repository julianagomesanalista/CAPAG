'use client';

import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Search } from 'lucide-react';

interface Option {
  value: string;
  label: string;
}

interface CustomSelectProps {
  options: Option[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  searchable?: boolean;
  disabled?: boolean;
}

export function CustomSelect({ options, value, onChange, placeholder = 'Selecione', searchable = false, disabled = false }: CustomSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const selectedOption = options.find((opt) => opt.value === value);

  const filteredOptions = searchable 
    ? options.filter((opt) => opt.label.toLowerCase().includes(search.toLowerCase()))
    : options;

  return (
    <div className={`relative w-full ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`} ref={containerRef}>
      <button
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setIsOpen(!isOpen)}
        style={{ paddingLeft: '24px', paddingRight: '48px' }}
        className="w-full h-[64px] rounded-[20px] border-2 border-slate-200/80 bg-white text-slate-800 text-xl font-semibold shadow-sm outline-none focus:border-[#001f3f] focus:ring-4 focus:ring-[#001f3f]/10 transition-all flex items-center justify-between text-left disabled:bg-slate-50 disabled:cursor-not-allowed"
      >
        <span className={selectedOption ? 'text-slate-800' : 'text-slate-400 font-medium'}>
          {selectedOption ? selectedOption.label : placeholder}
        </span>
      </button>
      
      <div className={`absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none transition-transform duration-200 ${isOpen ? 'rotate-180 text-[#001f3f]' : 'text-slate-400'}`}>
        <ChevronDown size={22} strokeWidth={2.5} />
      </div>

      {isOpen && (
        <div className="absolute z-50 w-full mt-2 bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
          {searchable && (
            <div className="p-3 border-b border-slate-100 flex items-center gap-2">
              <Search size={18} className="text-slate-400" />
              <input 
                type="text" 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar..."
                className="w-full outline-none text-base text-slate-700 bg-transparent"
                onClick={(e) => e.stopPropagation()}
              />
            </div>
          )}
          <div className="max-h-[300px] overflow-y-auto scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent" style={{ padding: '8px' }}>
            {filteredOptions.length === 0 ? (
              <div className="text-center text-slate-400 text-sm" style={{ padding: '12px' }}>Nenhum resultado encontrado</div>
            ) : (
              filteredOptions.map((opt) => (
                <div
                  key={opt.value}
                  onClick={() => {
                    onChange(opt.value);
                    setIsOpen(false);
                    setSearch('');
                  }}
                  style={{ padding: '12px 16px', marginBottom: '4px' }}
                  className={`cursor-pointer rounded-xl text-lg transition-colors flex items-center ${
                    opt.value === value 
                      ? 'bg-[#001f3f] text-white font-semibold' 
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {opt.label}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
