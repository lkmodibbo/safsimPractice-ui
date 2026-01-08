import { Box, Button, Grid, Modal, ModalBody, ModalClose, ModalFooter } from '@flexisaf/flexibull2';
import {
  DeliveryMethodEnum,
  DeliveryTypeSelector,
} from 'components/DeliveryTypeSelector/DeliveryTypeSelector';
import { Theme } from 'config/theme';
import { useState } from 'react';
import styled from 'styled-components';

export const I = styled.i`
  font-size: 36px;
  color: #ea2a8a;
  text-align: left;
  align-self: left;
`;

import useIsTermlySetup from 'general-hooks/useIsTermlySetup';
import { MonthType } from 'utils/types';
import useSendPaymentLink from './../hooks/useSendPaymentLink';

type Props = {
  close: (val: boolean) => void;
  open: boolean;
  term_id: string;
  student_id: string;
  fullName: string;
  month?: string;
  year?: number;
};

const SendPaymentLinkSingleStudentModal = ({
  close,
  open,
  term_id,
  student_id,
  month,
  year,
  fullName,
}: Props) => {
  const callback = () => {
    close(false);
  };
  const { loading, sendPaymentLink } = useSendPaymentLink({
    callback,
  });
  const [selectedMethods, setSelectedMethods] = useState<DeliveryMethodEnum[]>([]);

  const isTermly = useIsTermlySetup();

  const handleSubmit = () => {
    sendPaymentLink({
      term_id: isTermly ? term_id : undefined,
      student_ids: [student_id],
      class_level_ids: [],
      selected_methods: selectedMethods,
      month: !isTermly ? (month as MonthType) : undefined,
      year: !isTermly ? year : undefined,
    });
  };

  return (
    <Modal onClose={close} open={open}>
      <ModalBody width="35vw">
        <ModalClose onClick={close}>&times;</ModalClose>
        <Box pad="20px 30px 10px 30px">
          <h1>Send payment link</h1>
        </Box>
        <Box pad="10px 30px 20px 30px">
          <Grid default="20% 80%">
            <I className="saf-flag"></I>
            <p>
              This action would send payment link to <strong>{`${fullName}`}</strong>'s parent. Are
              you sure you want to carry on?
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
            <Button disabled={!selectedMethods.length} progress={loading} onClick={handleSubmit}>
              Send link
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default SendPaymentLinkSingleStudentModal;
