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
import { FIX_ANY } from 'utils/types';

export const I = styled.i`
  font-size: 36px;
  color: #ef7e23;
  text-align: left;
  align-self: left;
`;

type OutstandingBillProps = {
  close(): void;
  open: boolean;
  isLoading: boolean;
  sendEmail: (selectedMethods?: any) => void;
  handleSingleSelection: (e: FIX_ANY, id: string) => void;
  multiInvoices?: FIX_ANY[];
};

const SendOutstandingBillModal = ({
  close,
  open,
  isLoading,
  sendEmail,
  multiInvoices,
  handleSingleSelection,
}: OutstandingBillProps) => {
  const [selectedMethods, setSelectedMethods] = useState<DeliveryMethodEnum[]>([]);

  return (
    <Modal onClose={close} open={open}>
      <ModalBody width="35vw">
        <ModalClose onClick={close}>&times;</ModalClose>
        <Box pad="20px 30px 10px 30px">
          <h1>Send Outstanding Bill Reminder</h1>
        </Box>
        <Box pad="0 30px 10px 30px">
          <Box margin="0px 0 20px 0">
            <Text bold block size="15px" style={{ marginBottom: '10px' }}>
              Recipients
            </Text>
            <Text size="12px" color={Theme.PrimaryGrey}>
              Below are the list of class levels that will receive the outstanding bill reminder.
            </Text>
          </Box>

          <Box margin="20px 0">
            <div>
              {multiInvoices?.map((level) => (
                <Tag
                  fontColor="#222"
                  solid
                  style={{ marginTop: '10px' }}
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

        <Box pad="0 30px">
          <Box margin="10px 0 20px 0">
            <Text bold block size="15px" style={{ marginBottom: '10px' }}>
              Messaging Method
            </Text>
            <Text size={Theme.Paragraph} color={Theme.PrimaryGrey}>
              Select what method you would want to send the outstanding bill reminder
            </Text>
          </Box>

          <Box align="left">
            <DeliveryTypeSelector onChange={setSelectedMethods} />
          </Box>
        </Box>
        <ModalFooter>
          <Box pad="20px" align="right">
            <Button pale onClick={close} color="rgba(0,0,0,0)" fontColor={Theme.PrimaryGrey}>
              Cancel
            </Button>
            <Button
              disabled={!multiInvoices?.length || !selectedMethods?.length}
              progress={isLoading}
              color={Theme.PrimaryGreen}
              onClick={() => sendEmail(selectedMethods)}
            >
              Send Reminder
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default SendOutstandingBillModal;
