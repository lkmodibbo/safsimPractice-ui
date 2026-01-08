import { Box, Button, Modal, ModalBody, ModalClose, Spacer, Text } from '@flexisaf/flexibull2';
import Sendlink from 'assets/sendlink.svg';
import {
  DeliveryMethodEnum,
  DeliveryTypeSelector,
} from 'components/DeliveryTypeSelector/DeliveryTypeSelector';
import { Theme } from 'config/theme';
import { ClassLevelDto } from 'generated';
import useSendPaymentLink from 'pages/fees-management/student-profile-page/hooks/useSendPaymentLink';
import { useState } from 'react';

import { useDispatch, useSelector } from 'react-redux';
import { handleFeedBackAction } from 'redux/parent/actions';

type InvoicePaymentLinkProps = {
  close(): void;
  open: boolean;
  level?: ClassLevelDto;
  term_id: string;
};

const InvoicePaymentLink = ({ open, close, level, term_id }: InvoicePaymentLinkProps) => {
  const dispatch = useDispatch();
  const [selectedMethods, setSelectedMethods] = useState<DeliveryMethodEnum[]>([]);

  // Handle auto feedback modal on close
  const openFeedbackModal = () => dispatch(handleFeedBackAction(true));
  const onClose = () => {
    close();
    openFeedbackModal();
  };

  const { sendPaymentLink, loading } = useSendPaymentLink({
    callback: onClose,
  });

  return (
    <Modal onClose={onClose} open={open}>
      <ModalBody width="50vw">
        <ModalClose onClick={onClose}>&times;</ModalClose>
        <Box pad="30px 30px">
          <Text size="16px">Create Invoice Template</Text>
          <Box align="center" margin="40px auto" width="550px">
            <img src={Sendlink} />
            <Box margin="30px">
              <Text size="16px">Send payment link?</Text>
              <Spacer space={10} />
              <Text>
                You have successful created invoice for {level?.short_name}. Would you like to send
                the payment link to all parents for children in the class? If yes, click the send
                payment link button or click the ignore button to ignore this.
              </Text>
            </Box>
            <Box
              style={{
                display: 'flex',
              }}
            >
              <DeliveryTypeSelector onChange={setSelectedMethods} />
            </Box>
            <Box>
              <Button
                pale
                spaceRight
                color={Theme.PrimaryFontColor}
                fontColor={Theme.PrimaryFontColor}
                onClick={onClose}
              >
                Ignore
              </Button>
              <Button
                progress={loading}
                disabled={!selectedMethods.length}
                onClick={() => {
                  sendPaymentLink({
                    term_id,
                    student_ids: [],
                    class_level_ids: [level?.id || ''],
                    selected_methods: selectedMethods,
                  });
                }}
              >
                Send Payment Link
              </Button>
            </Box>
          </Box>
        </Box>
      </ModalBody>
    </Modal>
  );
};

export default InvoicePaymentLink;
