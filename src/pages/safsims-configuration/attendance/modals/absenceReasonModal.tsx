import { Box, Button, Input, Modal, ModalBody, ModalClose, Text } from '@flexisaf/flexibull2';
import { useState } from 'react';
import { handleError } from 'utils/utils';
import useCreateAbsenceReason from '../hooks/useCreateAbsenceReason';

interface IAbsenceModal {
  close: () => void;
  open: boolean;
  type: 'ABSENCE' | 'LATENESS' | undefined;
  refetch?: any;
}

const AbsenceReasonModal = ({ close, open, type, refetch }: IAbsenceModal) => {
  const [reason, setReason] = useState('');
  const { loading: createReasonLoading, createAbsenceReason } = useCreateAbsenceReason();

  const handleClose = () => {
    setReason(''); // reset input
    close();
  };

  const handleSubmit = async () => {
    try {
      const res = await createAbsenceReason({ name: reason, reason_type: type });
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
                {type === 'LATENESS' ? 'Lateness Reasons' : 'Absence Reasons'}
              </Text>
              <Box style={{ margin: '32px 0px' }}>
                <Input
                  placeholder={type === 'LATENESS' ? 'e.g A sick day' : 'e.g No school fees'}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  label="Reason"
                  width="100%"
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
                </Button>{' '}
                <Button color="#0066F5" onClick={handleSubmit} progress={createReasonLoading}>
                  {createReasonLoading ? 'Submitting...' : 'Submit'}
                </Button>
              </Box>
            </Box>
          </Box>
        </ModalBody>
      </Modal>
    </>
  );
};

export default AbsenceReasonModal;
