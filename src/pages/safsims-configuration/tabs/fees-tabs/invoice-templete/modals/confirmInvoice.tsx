import { Box, Button, Modal, ModalBody, ModalClose, ModalFooter } from '@flexisaf/flexibull2';
import {
  DeliveryMethodEnum,
  DeliveryTypeSelector,
} from 'components/DeliveryTypeSelector/DeliveryTypeSelector';
import { Theme } from 'config/theme';
import { useState } from 'react';

const ConfirmInvoice = ({ openInvoice, setOpenInvoice, isLoading, handleInvoiceNotification }) => {
  const [selectedMethods, setSelectedMethods] = useState<DeliveryMethodEnum[]>([]);
  return (
    <Modal open={openInvoice}>
      <ModalBody width="35vw">
        <ModalClose onClick={() => setOpenInvoice(false)}>&times;</ModalClose>
        <Box pad="20px 30px 10px 30px">
          <h1>Send Invoice</h1>
        </Box>
        <Box pad="10px 30px 20px 30px">
          {/* <I className="saf-fi-rr-flag"></I> */}
          <p>
            This action would send an invoice for each student via email to their respective
            parents. Are you sure you want to carry on?
          </p>
        </Box>
        <Box>
          <DeliveryTypeSelector onChange={setSelectedMethods} />
        </Box>
        <ModalFooter>
          <Box pad="20px" align="right">
            <Button
              pale
              onClick={() => setOpenInvoice(false)}
              color="rgba(0,0,0,0)"
              fontColor={Theme.PrimaryGrey}
              spaceRight
            >
              Cancel
            </Button>
            <Button
              progress={isLoading}
              disabled={!selectedMethods.length}
              color={Theme.PrimaryGreen}
              onClick={function () {
                handleInvoiceNotification(selectedMethods);
                setOpenInvoice(false);
              }}
            >
              Yes, Send
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default ConfirmInvoice;
