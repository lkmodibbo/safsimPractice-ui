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
import useIsTermlySetup from 'general-hooks/useIsTermlySetup';
import { useState } from 'react';
import styled from 'styled-components';
import { FIX_ANY, MonthType } from 'utils/types';
import { removeDuplicates } from 'utils/utils';
import useSearchInvoicesSummaries from './../hooks/useSearchInvoicesSummaries';
import useSendPaymentLink from './../hooks/useSendPaymentLink';

export const RemoveBtn = styled.div`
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
  setBulkStudents(listIds: FIX_ANY[]): void;
  setSelected(selected: number): void;
  setSeletctedStudents(list: FIX_ANY[]): void;
  handleSingleSelection(e: FIX_ANY, id: string): void;
  open: boolean;
  isLoading: boolean;
  selected: number;
  termId: string;
  seletctedStudents: FIX_ANY[];
  bulkStudents: FIX_ANY[];
  month?: MonthType;
  year?: number;
};

const SendPaymentLinkModal = ({
  close,
  open,
  isLoading,
  selected,
  seletctedStudents,
  bulkStudents,
  termId,
  setBulkStudents,
  setSelected,
  setSeletctedStudents,
  handleSingleSelection,
  month,
  year,
}: SendPaymentLinkProps) => {
  const [searchedStudent, setSearchedStudent] = useState([]);
  const [selectedMethods, setSelectedMethods] = useState<DeliveryMethodEnum[]>([]);

  const isTermly = useIsTermlySetup();

  const { searchData, dataLoading, setSearch } = useSearchInvoicesSummaries({
    termId,
    offset: 0,
    limit: 10,
  });

  const { loading, sendPaymentLink } = useSendPaymentLink({
    callback: close,
  });

  const handleAddToList = () => {
    const list = removeDuplicates([...seletctedStudents, ...searchedStudent], 'id');

    const listIds = list.map((item) => {
      return item.id;
    });

    setBulkStudents(listIds);
    setSelected(list.length);
    setSeletctedStudents(list);
  };

  const handleSubmit = () => {
    sendPaymentLink({
      term_id: isTermly ? termId : undefined,
      student_ids: bulkStudents,
      class_level_ids: [],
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
          <Box>
            <Text bold block size="15px" style={{ marginBottom: '10px' }}>
              Find Student
            </Text>
            <Text size="12px" color={Theme.PrimaryGrey}>
              Use the input below to search for a students to alert their parents about payment
              link.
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
                searchData.map((item) => {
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
              Below are the list of those parents will recive the payment link.
            </Text>
          </Box>

          <Box margin="10px 0">
            <Grid default="repeat(3, 1fr)">
              {seletctedStudents.map((student) => (
                <Box
                  margin="5px 0"
                  display="inline-flex"
                  style={{ alignItems: 'center', position: 'relative' }}
                >
                  <Avatar
                    src={student.profile_picture}
                    name={student.full_name}
                    size="50px"
                    round
                  />
                  <RemoveBtn
                    onClick={() =>
                      handleSingleSelection(
                        {
                          stopPropagation: () => {},
                          target: { checked: false },
                        },
                        student.id,
                      )
                    }
                  >
                    <span>&times;</span>
                  </RemoveBtn>
                  <Box style={{ marginLeft: '10px' }}>
                    <Text block>{student.full_name}</Text>
                    <Text size="10px" color={Theme.PrimaryColor}>
                      {student.student_id}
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
              Select what method you would want to send the payment link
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
              disabled={!seletctedStudents.length || !selectedMethods.length}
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
