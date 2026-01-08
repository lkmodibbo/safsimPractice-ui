import React from 'react';

const FallbackUI: React.FC = () => {
  return (
    <div style={styles.container}>
      <i className="saf-gallery-slash" />
      <p style={styles.text}>Oops! Something went wrong.</p>
    </div>
  );
};

const styles = {
  container: {
    backgroundColor: '#f8f8f8',
    padding: '20px',
    borderRadius: '8px',
    display: 'flex',
    flexDirection: 'column' as const,
    alignItems: 'center',
    justifyContent: 'center',
    width: '300px',
    margin: '0 auto',
  },
  icon: {
    fontSize: '40px',
    color: '#ff5252',
  },
  text: {
    marginTop: '10px',
    fontSize: '16px',
    color: '#333',
    textAlign: 'center' as const,
  },
};

export default FallbackUI;
