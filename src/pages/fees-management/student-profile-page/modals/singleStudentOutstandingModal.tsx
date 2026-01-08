import { Box, Button, Grid, Modal, ModalBody, ModalClose, ModalFooter } from '@flexisaf/flexibull2';
import {
  DeliveryMethodEnum,
  DeliveryTypeSelector,
} from 'components/DeliveryTypeSelector/DeliveryTypeSelector';
import { Theme } from 'config/theme';
import { useState } from 'react';
import { I } from './outstandingBillModal';

type OutstandingBillProps = {
  close(): void;
  open: boolean;
  isLoading: boolean;
  sendEmail(selectedMethods?: any): void;
};

const SingleStudentOutstandingModal = ({
  close,
  open,
  isLoading,
  sendEmail,
}: OutstandingBillProps) => {
  const [selectedMethods, setSelectedMethods] = useState<DeliveryMethodEnum[]>([]);

  return (
    <Modal onClose={close} open={open}>
      <ModalBody width="35vw">
        <ModalClose onClick={close}>&times;</ModalClose>
        <Box pad="20px 30px 10px 30px">
          <h1>Send Outstanding Bill Reminder</h1>
        </Box>

        <Box pad="10px 30px 20px 30px">
          <Grid default="20% 80%">
            <I className="saf-flag"></I>
            <p>
              This action would send a <strong>reminder</strong> to the parent for his/her
              outstanding bill.
            </p>
          </Grid>
        </Box>
        <Box>
          <DeliveryTypeSelector onChange={setSelectedMethods} />
        </Box>
        <ModalFooter>
          <Box pad="20px" align="right">
            <Button pale onClick={close} color="rgba(0,0,0,0)" fontColor={Theme.PrimaryGrey}>
              Cancel
            </Button>
            <Button
              disabled={!selectedMethods.length}
              progress={isLoading}
              color={Theme.PrimaryGreen}
              onClick={() => sendEmail(selectedMethods)}
            >
              Yes, Send Reminder
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default SingleStudentOutstandingModal;
