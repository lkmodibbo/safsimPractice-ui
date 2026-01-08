import {
  Avatar,
  Box,
  Button,
  Grid,
  Modal,
  ModalBody,
  ModalClose,
  ModalFooter,
  Select,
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
import { removeDuplicates } from 'utils/utils';
import useSearchInvoicesSummaries from '../hooks/useSearchInvoicesSummaries';
import { RemoveBtn } from './sendPaymentLinkModal';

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
  sendEmail(selectedMethods?: any): void;
  handleSingleSelection?(e: FIX_ANY, id: string): void;
  seletctedStudents: FIX_ANY[];
  termId: string;
  setBulkStudents(listIds: FIX_ANY[]): void;
  setSelected(selected: number): void;
  setSeletctedStudents(list: FIX_ANY[]): void;
};

const OutstandingBillModal = ({
  close,
  open,
  isLoading,
  sendEmail,
  handleSingleSelection,
  seletctedStudents,
  termId,
  setSelected,
  setBulkStudents,
  setSeletctedStudents,
}: OutstandingBillProps) => {
  const [selectedMethods, setSelectedMethods] = useState<DeliveryMethodEnum[]>([]);
  const [searchedStudent, setSearchedStudent] = useState([]);

  const { searchData, dataLoading, setSearch } = useSearchInvoicesSummaries({
    termId,
    offset: 0,
    limit: 10,
  });

  const handleAddToList = () => {
    const list = removeDuplicates([...seletctedStudents, ...searchedStudent], 'id');

    setSelected(list?.length);
    setSeletctedStudents(list);
  };

  const onClose = () => {
    close();
    setBulkStudents([]);
    setSeletctedStudents([]);
    setSelected(0);
  };

  return (
    <Modal onClose={onClose} open={open}>
      <ModalBody width="55vw">
        <ModalClose onClick={onClose}>&times;</ModalClose>
        <Box pad="20px 30px 10px 30px">
          <h1>Send Outstanding Bill Reminder</h1>
        </Box>

        <Box pad="0 30px 10px 30px">
          <Box>
            <Text bold block size="15px" style={{ marginBottom: '10px' }}>
              Find Student
            </Text>
            <Text size="12px" color={Theme.PrimaryGrey}>
              Use the input below to search for students to alert their parents about their
              outstanding bill.
            </Text>
          </Box>
          <Box margin="20px 0">
            <Select
              name="search"
              placeholder="Search Student"
              style={{ width: '80%' }}
              spaceRight
              isMulti
              closeMenuOnSelect={false}
              onChange={(e) =>
                e?.target?.value ? setSearch(e?.target?.value) : setSearchedStudent(e)
              }
              options={
                searchData &&
                searchData?.map((item) => {
                  return {
                    label: item.student_info?.full_name,
                    value: item.student_info?.student_id,
                    ...item.student_info,
                  };
                })
              }
            />
            <Button
              onClick={handleAddToList}
              disabled={!searchedStudent?.length}
              style={{ width: '15%' }}
              spaceLeft
            >
              Add to list
            </Button>
          </Box>

          <Box margin="40px 0 20px 0">
            <Text bold block size="15px" style={{ marginBottom: '10px' }}>
              Recipients
            </Text>
            <Text size={Theme.Paragraph} color={Theme.PrimaryGrey}>
              Below are the list of students whose parents will receive the outstanding bill
              reminder.
            </Text>
          </Box>

          <Box margin="10px 0">
            <Grid default="repeat(3, 1fr)">
              {seletctedStudents?.map((student) => (
                <Box
                  margin="5px 0"
                  display="inline-flex"
                  style={{ alignItems: 'center', position: 'relative' }}
                >
                  <Avatar
                    src={student?.profile_picture}
                    name={student?.full_name}
                    size="50px"
                    round
                  />
                  <RemoveBtn
                    onClick={() =>
                      handleSingleSelection?.(
                        {
                          stopPropagation: () => {},
                          target: { checked: false },
                        },
                        student?.id,
                      )
                    }
                  >
                    <span>&times;</span>
                  </RemoveBtn>
                  <Box style={{ marginLeft: '10px' }}>
                    <Text block>{student?.full_name}</Text>
                    <Text size="10px" color={Theme.PrimaryColor}>
                      {student?.student_id}
                    </Text>
                  </Box>
                </Box>
              ))}
            </Grid>
          </Box>
        </Box>

        <Box pad="0 30px">
          <Box margin="40px 0 20px 0">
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
            <Button pale onClick={onClose} color="rgba(0,0,0,0)" fontColor={Theme.PrimaryGrey}>
              Cancel
            </Button>
            <Button
              disabled={!seletctedStudents?.length || !selectedMethods?.length}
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

export default OutstandingBillModal;
