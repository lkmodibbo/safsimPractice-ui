import React from 'react';

interface Props {
  colors: string[];
  selectedColor: string;
  label?: string;
  onChange: (color: string) => void;
}

const ColorSelector: React.FC<Props> = ({ colors, selectedColor, onChange, label }) => {
  return (
    <div>
      {label && (
        <div style={{ fontWeight: 500, fontSize: '16px', marginBottom: '10px' }}>{label}</div>
      )}
      <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
        {colors.map((color) => {
          const isSelected = selectedColor === color;

          const outerStyle: React.CSSProperties = {
            width: '16px',
            height: '16px',
            borderRadius: '50%',
            backgroundColor: color,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            boxShadow: isSelected
              ? '0 0 0 2px white, 0 0 0 4px #2563eb'
              : '0 0 0 2px white, 0 0 0 4px #E4E4E7',
            transition: 'box-shadow 0.2s ease',
          };

          return (
            <div key={color} onClick={() => onChange(color)} style={outerStyle} title={color} />
          );
        })}
      </div>
    </div>
  );
};

export default ColorSelector;
