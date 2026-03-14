
import React from 'react';

export const COLORS = {
  JLR_GOLD: '#c5a368',
  JLR_DARK: '#0a0a0a',
  JLR_DARK_GREY: '#1a1a1a',
  JLR_WHITE: '#ffffff',
  JLR_ERROR: '#ef4444'
};

export const JLRLogo: React.FC<{ className?: string }> = ({ className = "h-8" }) => (
  <svg 
    viewBox="0 0 100 30" 
    className={className} 
    xmlns="http://www.w3.org/2000/svg"
  >
    <text 
      x="0" 
      y="22" 
      fill="currentColor" 
      style={{ 
        fontFamily: "'Inter', sans-serif", 
        fontWeight: 200, 
        fontSize: '22px', 
        letterSpacing: '0.4em' 
      }}
    >
      JLR
    </text>
  </svg>
);

/** 
 * A clean, modern Range Rover L460 visual in a high-end environment.
 * This image provides a more sophisticated, "modern luxury" base than a standard dark road shot.
 */
export const BACKGROUND_IMAGE = "https://images.unsplash.com/photo-1631214524020-5e18d9765176?auto=format&fit=crop&q=80&w=2000";
