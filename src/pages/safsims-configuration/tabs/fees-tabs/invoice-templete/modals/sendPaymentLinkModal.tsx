import {
  Box,
  Button,
  Modal,
  ModalBody,
  ModalClose,
  ModalFooter,
  Tag,
  Text,
} from '@flexisaf/flexibull2';
import {
  DeliveryMethodEnum,
  DeliveryTypeSelector,
} from 'components/DeliveryTypeSelector/DeliveryTypeSelector';
import { Theme } from 'config/theme';
import { useState } from 'react';
import styled from 'styled-components';
import { FIX_ANY, MonthType } from 'utils/types';

import useIsTermlySetup from 'general-hooks/useIsTermlySetup';
import useSendPaymentLink from './../../../../../fees-management/student-profile-page/hooks/useSendPaymentLink';

const RemoveBtn = styled.div`
  height: 20px;
  width: 20px;
  cursor: pointer;
  background: ${Theme.PrimaryRed};
  border-radius: 50px;
  color: #fff;
  position: absolute;
  display: flex;
  align-items: center;
  justify-content: center;
  top: -5px;
  left: 30px;
  font-size: 16px;

  & span {
    margin-top: -2px;
    margin-right: -1px;
  }
`;

type SendPaymentLinkProps = {
  close(): void;
  handleSingleSelection(e: FIX_ANY, id: string): void;
  open: boolean;
  termId: string;
  multiInvoices: FIX_ANY[];
  year: number;
  month: MonthType;
};

const SendPaymentLinkModal = ({
  close,
  open,
  termId,
  multiInvoices,
  handleSingleSelection,
  month,
  year,
}: SendPaymentLinkProps) => {
  const [selectedMethods, setSelectedMethods] = useState<DeliveryMethodEnum[]>([]);
  const { loading, sendPaymentLink } = useSendPaymentLink({
    callback: close,
  });

  const isTermly = useIsTermlySetup();

  const handleSubmit = () => {
    sendPaymentLink({
      term_id: isTermly ? termId : undefined,
      student_ids: [],
      class_level_ids: multiInvoices.map((level) => level.class_level_id),
      selected_methods: selectedMethods,
      month: !isTermly ? month : undefined,
      year: !isTermly ? year : undefined,
    });
  };

  return (
    <Modal onClose={close} open={open}>
      <ModalBody width="55vw">
        <ModalClose onClick={close}>&times;</ModalClose>
        <Box pad="10px 30px 10px 30px">
          <h2>
            <i className="saf-sms-tracking" style={{ fontSize: '20px' }}></i> Send Payment Link
          </h2>
        </Box>

        <Box pad="20px 30px 10px 30px">
          <Box margin="0px 0 20px 0">
            <Text bold block size="15px" style={{ marginBottom: '10px' }}>
              Recipients
            </Text>
            <Text size="12px" color={Theme.PrimaryGrey}>
              Below are the list of parents that will receive the payment link.
            </Text>
          </Box>

          <Box margin="20px 0">
            <div>
              {multiInvoices.map((level) => (
                <Tag
                  fontColor="#222"
                  solid
                  color={Theme.PrimaryBorderColor}
                  onClose={() =>
                    handleSingleSelection(
                      {
                        stopPropagation: () => {},
                        target: { checked: false },
                      },
                      level.class_level_id,
                    )
                  }
                  spaceRight
                >
                  {level.assigned_class.short_name}
                </Tag>
              ))}
            </div>
          </Box>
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
              disabled={!multiInvoices.length || !selectedMethods.length}
              progress={loading}
              onClick={handleSubmit}
            >
              Send link
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default SendPaymentLinkModal;
