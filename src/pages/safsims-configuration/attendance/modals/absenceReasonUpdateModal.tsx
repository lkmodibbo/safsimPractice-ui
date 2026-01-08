import { Box, Button, Input, Modal, ModalBody, ModalClose, Text } from '@flexisaf/flexibull2';
import { useState } from 'react';
import { handleError } from 'utils/utils';
import useUpdateAbsenceReason from '../hooks/useUpdateAbsenceReason';

interface ILatenessModal {
  close: () => void;
  id?: string;
  open: boolean;
  type: 'ABSENCE' | 'LATENESS' | undefined;
  refetch?: any;
}

const AbsenceReasonUpdateModal = ({ close, open, type, id, refetch }: ILatenessModal) => {
  const [reason, setReason] = useState('');
  const { loading, updateAbsenceReason } = useUpdateAbsenceReason();

  const handleClose = () => {
    setReason(''); // reset input
    close();
  };

  const handleSubmit = async () => {
    if (id) {
      try {
        const res = await updateAbsenceReason(id, { name: reason, reason_type: type });
        if (res.success) {
          refetch();
        }
        handleClose(); // optionally close modal after successful submission
      } catch (error) {
        handleError(error);
      }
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
                {type === 'LATENESS' ? 'Update this lateness reason' : 'Update this absence reason'}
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
                </Button>
                <Button color="#0066F5" onClick={handleSubmit} progress={loading}>
                  {loading ? 'Submitting...' : 'Submit'}
                </Button>
              </Box>
            </Box>
          </Box>
        </ModalBody>
      </Modal>
    </>
  );
};

export default AbsenceReasonUpdateModal;
