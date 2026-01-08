import React from 'react';

export default function VerticalLineWithCircle({
  height = '200px', // total height of container
  lineWidth = 2, // thickness of the line
  lineColor = '#000', // line color
  circleSize = 24, // circle diameter
  circleColor = '#fff', // fill color
  circleBorder = '#000', // border color
}) {
  const containerStyle: React.CSSProperties = {
    height,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  };

  const lineStyle: React.CSSProperties = {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: `${lineWidth}px`,
    backgroundColor: lineColor,
    left: '50%',
    transform: 'translateX(-50%)',
  };

  const circleStyle: React.CSSProperties = {
    width: `${circleSize}px`,
    height: `${circleSize}px`,
    borderRadius: '50%',
    backgroundColor: circleColor,
    border: `2px solid ${circleBorder}`,
    zIndex: 1,
  };

  return (
    <div style={containerStyle}>
      <div style={lineStyle} />
      <div style={circleStyle} />
    </div>
  );
}
