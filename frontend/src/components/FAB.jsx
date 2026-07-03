import React from 'react';
import { Plus } from 'lucide-react';

export default function FAB({ onClick }) {
  return (
    <button
      id="btn-mobile-fab"
      onClick={onClick}
      className="md:hidden fixed right-5 bottom-16 z-40 flex items-center justify-center w-11 h-11 bg-[#3A5A4A] hover:bg-opacity-90 text-white rounded-full shadow-lg hover:scale-105 active:scale-95 transition-all outline-none border-none cursor-pointer"
    >
      <Plus size={20} />
    </button>
  );
}
