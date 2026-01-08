import { Box, Button, Input, Modal, ModalBody, ModalClose, Text } from '@flexisaf/flexibull2';
import { LocalTimeReq } from 'generated';
import { useState } from 'react';
import { handleError } from 'utils/utils';
import useCreateLatenessPeriod from '../hooks/useCreateLatenessPeriod';

interface ILatenessPeriodModal {
  close: () => void;
  open: boolean;
  refetch?: any;
}

const ToggleSwitch = ({ label, isToggled, onToggle }) => {
  const handleToggle = () => {
    onToggle(!isToggled);
  };

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        flexDirection: 'row-reverse',
        gap: '10px',
        fontFamily: 'Inter',
        margin: '10px 0px',
      }}
    >
      {label && <span style={{ fontSize: '12px' }}>{label}</span>}
      <label
        style={{ position: 'relative', display: 'inline-block', width: '30px', height: '16px' }}
      >
        <input
          type="checkbox"
          checked={isToggled}
          onChange={handleToggle}
          style={{ opacity: 0, width: 0, height: 0 }}
        />
        <span
          style={{
            position: 'absolute',
            cursor: 'pointer',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: isToggled ? '#0066F5' : '#ccc',
            transition: '0.4s',
            borderRadius: '24px',
          }}
        >
          <span
            style={{
              position: 'absolute',
              content: '""',
              height: '12px',
              width: '12px',
              left: isToggled ? '16px' : '3px',
              bottom: '3px',
              backgroundColor: 'white',
              transition: '0.4s',
              borderRadius: '50%',
            }}
          ></span>
        </span>
      </label>
    </div>
  );
};

const LatenessPeriodModal = ({ close, open, refetch }: ILatenessPeriodModal) => {
  const [period, setPeriod] = useState('09:00');
  const { loading: creatingLatenessPeriod, createLatenessPeriod } = useCreateLatenessPeriod();
  const [autoMarkLate, setAutoMarkLate] = useState(false);

  const handleClose = () => {
    setPeriod(''); // reset input
    setAutoMarkLate(false); // Reset toggle state on close
    close();
  };

  const handleSubmit = async () => {
    const [hour, minute] = period.split(':');
    const correctHour = Number(hour) - 1;
    const time = `${String(correctHour).padStart(2, '0')}:${minute}`;

    try {
      const res = await createLatenessPeriod({
        auto_mark_late: autoMarkLate,
        lateness_duration: time as LocalTimeReq,
      });
      if (res.success) {
        refetch();
      }

      handleClose(); // optionally close modal after successful submission
    } catch (error) {
      handleError(error);
    }
  };

  return (
    <>
      <Modal onClose={handleClose} open={open}>
        <ModalBody width="580px" height="100%" style={{ backgroundColor: '#fff' }}>
          <ModalClose onClick={handleClose}>&times;</ModalClose>
          <Box pad="24px">
            <Box>
              <Text size="18px" style={{ fontWeight: '600' }}>
                Lateness Start Time
              </Text>
              <ToggleSwitch
                label="Automatically mark student late"
                isToggled={autoMarkLate}
                onToggle={setAutoMarkLate}
              />
              <Box style={{ margin: '32px 0px' }}>
                <Input
                  onChange={(e) => setPeriod(e.target.value)}
                  value={period}
                  label="Enter Minutes e.g 10:30 am"
                  width="100%"
                  name="Minutes"
                  type="time"
                />
              </Box>
              <Box
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  justifyContent: 'end',
                }}
              >
                <Button onClick={handleClose} fontColor="black" color="#D8D8E3">
                  Cancel
                </Button>
                <Button color="#0066F5" onClick={handleSubmit} progress={creatingLatenessPeriod}>
                  {creatingLatenessPeriod ? 'Submitting...' : 'Submit'}
                </Button>
              </Box>
            </Box>
          </Box>
        </ModalBody>
      </Modal>
    </>
  );
};

export default LatenessPeriodModal;
