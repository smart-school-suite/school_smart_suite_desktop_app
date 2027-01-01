import React from 'react';

const HorizontalDashedLine = ({ 
  color = '#000',           
  thickness = 2,           
  dashArray = '10, 5',     
  rounded = true,          
  className = '',          
  dashed = true,           // toggle between dashed and solid
  themed = true            // follow the theme's line colour in dark mode (see .app-divider)
}) => {
  // If dashed is false, use an empty dashArray for a solid line
  const finalDashArray = dashed ? dashArray : 'none';
  
  return (
    <div className={className} style={{ width: '100%' }}>
      <svg 
        width="100%" 
        height={thickness} 
        style={{ display: 'block', overflow: 'visible' }}
      >
        <line 
          className={themed ? 'app-divider' : undefined}
          x1="0" 
          y1={thickness / 2} 
          x2="100%" 
          y2={thickness / 2} 
          stroke={color} 
          strokeWidth={thickness} 
          strokeDasharray={finalDashArray} 
          strokeLinecap={rounded ? 'round' : 'butt'} 
        />
      </svg>
    </div>
  );
};

export default HorizontalDashedLine;