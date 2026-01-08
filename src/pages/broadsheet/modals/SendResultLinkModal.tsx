import {
  Avatar,
  Box,
  Button,
  Grid,
  Modal,
  ModalBody,
  ModalClose,
  ModalFooter,
  Text,
} from '@flexisaf/flexibull2';
import {
  DeliveryMethodEnum,
  DeliveryTypeSelector,
} from 'components/DeliveryTypeSelector/DeliveryTypeSelector';
import { Theme } from 'config/theme';
import { StudentDto, Student_ } from 'generated';
import { useState } from 'react';
import styled from 'styled-components';
import { FIX_ANY } from 'utils/types';
import { nameOrder } from 'utils/utils';
import useSendReportLink from '../broadsheets/hooks/useSendReportLink';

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
  setSeletctedStudents(list: FIX_ANY[]): void;
  open: boolean;
  seletctedStudents: (StudentDto | Student_)[];
  handleSingleSelection: (e: any, student: any) => void;
  termId: string;
  config_id?: string;
};

const SendResultLinkModal = ({
  close,
  open,
  seletctedStudents,
  setSeletctedStudents,
  handleSingleSelection,
  termId,
  config_id,
}: SendPaymentLinkProps) => {
  const [selectedMethods, setSelectedMethods] = useState<DeliveryMethodEnum[]>([]);
  const { loading, sendReportLink } = useSendReportLink({
    callback: () => {
      close();
    },
  });

  const handleSubmit = () => {
    sendReportLink({
      term_id: termId,
      student_ids: seletctedStudents.map((student) => student.id!),
      class_level_ids: [],
      selected_channels: selectedMethods,
      result_config_id: config_id as string,
    });
  };

  return (
    <Modal onClose={close} open={open}>
      <ModalBody width="55vw">
        <ModalClose onClick={close}>&times;</ModalClose>
        <Box pad="10px 30px 10px 30px">
          <h2>
            <i className="saf-sms-tracking" style={{ fontSize: '20px' }}></i> Send Result Link
          </h2>
        </Box>

        <Box pad="0px 30px 10px 30px">
          <Box margin="40px 0 20px 0">
            <Text bold block size="15px" style={{ marginBottom: '10px' }}>
              Recipients
            </Text>
            <Text size="12px" color={Theme.PrimaryGrey}>
              Below are the list of students whose parents will receive the result link.
            </Text>
          </Box>

          <Box margin="10px 0">
            <Grid default="repeat(3, 1fr)">
              {seletctedStudents?.map((student) => {
                const studentName = nameOrder({ data: student });
                return (
                  <Box
                    margin="5px 0"
                    display="inline-flex"
                    style={{ alignItems: 'center', position: 'relative' }}
                  >
                    <Avatar src={''} name={studentName} size="50px" round />
                    <RemoveBtn
                      onClick={() => {
                        handleSingleSelection(
                          {
                            stopPropagation: () => {},
                            target: { checked: false },
                          },
                          student,
                        );
                      }}
                    >
                      <span>&times;</span>
                    </RemoveBtn>
                    <Box style={{ marginLeft: '10px' }}>
                      <Text block>{studentName}</Text>
                      <Text size="10px" color={Theme.PrimaryColor}>
                        {student.student_id}
                      </Text>
                    </Box>
                  </Box>
                );
              })}
            </Grid>
          </Box>
        </Box>

        <Box>
          <DeliveryTypeSelector onChange={setSelectedMethods} sendSms />
        </Box>
        <ModalFooter>
          <Box pad="20px" align="right">
            <Button pale onClick={close} color="rgba(0,0,0,0)" fontColor={Theme.PrimaryGrey}>
              Cancel
            </Button>
            <Button
              disabled={!seletctedStudents.length || !selectedMethods.length}
              onClick={handleSubmit}
              progress={loading}
            >
              Send link
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default SendResultLinkModal;
