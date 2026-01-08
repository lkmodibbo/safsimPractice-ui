import useCreateLatenessPeriod from 'pages/safsims-configuration/attendance/hooks/useCreateLatenessPeriod';
//import useLatenessPeriodDataGet from 'pages/safsims-configuration/attendance/hooks/useLatenessPeriodGate';
import { useEffect, useState } from 'react';
import { handleError } from 'utils/utils';

const ToggleSwitch = ({ label, latenessData }) => {
  // const { loading: latenessLoading, latenessData, refetch } = useLatenessPeriodDataGet();
  const { createLatenessPeriod, loading } = useCreateLatenessPeriod();

  const [isToggled, setIsToggled] = useState(false);

  useEffect(() => {
    setIsToggled(
      latenessData && latenessData.length > 0
        ? latenessData[latenessData.length - 1]?.auto_mark_late
        : false,
    );
  }, [latenessData]);

  const handleToggle = async () => {
    const currentToggleState = isToggled;
    const newDesiredStatus = !currentToggleState;
    setIsToggled(newDesiredStatus);

    try {
      const res = await createLatenessPeriod({
        auto_mark_late: newDesiredStatus,
        lateness_duration: '',
      });
      // if (res.success) {
      //   refetch();
      // }
    } catch (error) {
      setIsToggled(currentToggleState);
      handleError(error);
    }
  };

  const styles = {
    toggleSwitch: {
      display: 'flex',
      alignItems: 'center',
      flexDirection: 'row-reverse',
      gap: '10px',
      fontFamily: 'Inter',
    },
    switch: {
      position: 'relative',
      display: 'inline-block',
      width: '30px',
      height: '16px',
    },
    input: {
      opacity: 0,
      width: 0,
      height: 0,
    },
    slider: {
      position: 'absolute',
      cursor: 'pointer',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: isToggled ? '#0066F5' : '#ccc',
      transition: '0.4s',
      borderRadius: '24px',
    },
    sliderBefore: {
      position: 'absolute',
      content: '""',
      height: '12px',
      width: '12px',
      left: isToggled ? '16px' : '3px',
      bottom: '3px',
      backgroundColor: 'white',
      transition: '0.4s',
      borderRadius: '50%',
    },
  };

  return (
    <div style={styles.toggleSwitch}>
      {label && <span style={{ fontSize: '12px' }}>{label}</span>}
      <label style={styles.switch}>
        <input type="checkbox" checked={isToggled} onChange={handleToggle} style={styles.input} />
        <span style={styles.slider}>
          <span style={styles.sliderBefore}></span>
        </span>
      </label>
    </div>
  );
};

export default ToggleSwitch;
