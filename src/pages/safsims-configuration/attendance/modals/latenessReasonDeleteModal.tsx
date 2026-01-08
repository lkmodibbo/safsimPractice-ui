import { Box, Button, Modal, ModalBody, ModalClose, Text } from '@flexisaf/flexibull2';
import { useState } from 'react';
import { handleError } from 'utils/utils';
import useDeleteAbsenceReason from '../hooks/useDeleteAbsenceReason';

interface ILatenessModal {
  close: () => void;
  id?: string;
  open: boolean;
  refetch?: any;
}

const LatenessReasonDeleteModal = ({ close, open, id, refetch }: ILatenessModal) => {
  const [reason, setReason] = useState('');
  const { loading, deleteAbsenceReason } = useDeleteAbsenceReason();

  const handleClose = () => {
    close();
  };

  const handleDelete = async () => {
    if (id) {
      try {
        // refetch();
        const res = await deleteAbsenceReason(id);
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
      <Modal onClose={close} open={open}>
        <ModalBody width="580px" height="100%" style={{ backgroundColor: '#fff' }}>
          <ModalClose onClick={close}>&times;</ModalClose>
          <Box pad="24px">
            <Box>
              <Text size="18px" style={{ fontWeight: '600' }}>
                Are you sure you want to delete this lateness reason?
              </Text>
              <Box
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  justifyContent: 'end',
                  marginTop: '10px',
                }}
              >
                <Button onClick={handleClose} fontColor="black" color="#D8D8E3">
                  Cancel
                </Button>
                <Button
                  onClick={handleDelete}
                  iconLeft={<i className="saf-trash" />}
                  color="#D81E5B"
                  progress={loading}
                >
                  {loading ? 'Deleting...' : 'Delete'}
                </Button>
              </Box>
            </Box>
          </Box>
        </ModalBody>
      </Modal>
    </>
  );
};

export default LatenessReasonDeleteModal;
