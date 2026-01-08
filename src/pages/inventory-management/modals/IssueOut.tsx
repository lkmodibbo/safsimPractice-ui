import {
  Badge,
  Box,
  Button,
  Datepicker,
  Input,
  Modal,
  ModalBody,
  ModalClose,
  Select,
  Text,
} from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import useStudentsGetNoPagination from 'general-hooks/useStudentsGetNoPagination';
import { InventoryItemStockCountAndValueResponse } from 'generated';
import moment from 'moment';
import { useAllStaffGet } from 'pages/lesson-plan/hooks/useLessonPlan.service';
import { useState } from 'react';
import { SelectOptionType } from 'utils/types';
import { handleError } from 'utils/utils';
import useIssueOutItem from '../hooks/useIssueOutItem';

interface IIssueOutModal {
  close: () => void;
  open: boolean;
  item: InventoryItemStockCountAndValueResponse | null;
  setItem?: any;
  refetch?: any;
}

const IssueOutModal = ({ close, open, item, setItem, refetch }: IIssueOutModal) => {
  const [amount, setAmount] = useState(0);
  const [reason, setReason] = useState('');
  const [studentView, setStudentView] = useState(true);
  const [staff, setStaff] = useState<SelectOptionType>();
  const [student, setStudent] = useState<SelectOptionType>();
  const paginated = false;

  const [selectedDate, setSelectedDate] = useState<string>(moment().toISOString());

  const { loadingStudents, students } = useStudentsGetNoPagination();

  const { staffContent, loadingStaff, refetch: refetchStaff } = useAllStaffGet({ paginated });

  const { issueOutItem, loading } = useIssueOutItem();

  const toggleView = () => {
    setStudentView((prev) => !prev);
  };

  const handleAmount = (e) => {
    e.target.value = Number(e.target.value.replace(/[^0-9]/gi, ''));
    setAmount(e.target.value);
  };

  const handleClose = () => {
    setAmount(0);
    setReason('');
    setItem(null);
    setStaff(null);
    setStudent(null);
    close();
  };

  const handleSubmit = async () => {
    try {
      const res = await issueOutItem({
        date: selectedDate,
        item_count: amount,
        item_id: item?.id as string,
        issue_out_reason: reason,
        staff_id: staff?.value,
        student_id: student?.value,
      });
      if (res.success) {
        refetch();
      }
      handleClose();
    } catch (error) {
      handleError(error);
    }
  };

  const isFormValid =
    Number(amount) > 0 &&
    reason.trim() !== '' &&
    selectedDate !== '' &&
    selectedDate !== null &&
    ((studentView && student !== undefined && student !== null) ||
      (!studentView && staff !== undefined && staff !== null));

  return (
    <>
      <Modal onClose={handleClose} open={open}>
        <ModalBody width="580px" height="100%" style={{ backgroundColor: '#fff' }}>
          <ModalClose onClick={handleClose}>&times;</ModalClose>
          <Box pad="24px">
            <Box>
              <Text size="18px" style={{ fontWeight: '600' }}>
                Issue Out Item
              </Text>
              <Box style={{ backgroundColor: '#F5F5F7' }}>
                <Text
                  block
                  style={{
                    fontWeight: '400',
                    marginTop: '32px',
                    fontSize: '14px',
                    marginBottom: '8px',
                  }}
                >
                  Item Name
                </Text>
                <Text block style={{ fontWeight: '600', fontSize: '20px', marginBottom: '8px' }}>
                  {item?.name}
                </Text>
                <Box>
                  {item?.status === 'IN_STOCK' ? (
                    <Badge color={Theme.PrimaryGreen} label="in stock" />
                  ) : item?.status === 'LOW_STOCK' ? (
                    <Badge color={Theme.PrimaryOrange} label="low stock" />
                  ) : item?.status === 'OUT_OF_STOCK' ? (
                    <Badge color={Theme.PrimaryRed} label="out of stock" />
                  ) : null}
                </Box>
              </Box>

              <Box
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  padding: '3px',
                  backgroundColor: 'gainsboro',
                  borderRadius: '3px',
                  marginTop: '8px',
                }}
              >
                <Button
                  onClick={toggleView}
                  style={{
                    width: '275.5px',
                    backgroundColor: studentView ? 'white' : 'gainsboro',
                    color: studentView ? 'black' : '#7D7F83',
                  }}
                >
                  Student
                </Button>

                <Button
                  onClick={toggleView}
                  style={{
                    width: '275.5px',
                    backgroundColor: !studentView ? 'white' : 'gainsboro',
                    color: !studentView ? 'black' : '#7D7F83',
                  }}
                >
                  Staff
                </Button>
              </Box>

              <Box style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Box
                  style={{
                    margin: '32px 0px',
                    width: '386px',
                    display: 'flex',
                    alignItems: 'center',
                  }}
                >
                  {studentView ? (
                    <Select
                      style={{ width: '100%' }}
                      label={'Student'}
                      loading={loadingStudents}
                      options={students?.map((item) => ({
                        label: `${item?.first_name} ${item?.surname}`,
                        value: item?.id,
                      }))}
                      value={student}
                      onChange={(e) => {
                        setStudent(e);
                      }}
                      placeholder="select student"
                    />
                  ) : (
                    <Select
                      style={{ width: '100%' }}
                      label={'Staff'}
                      loading={loadingStaff}
                      options={staffContent?.map((item) => ({
                        label: `${item?.first_name} ${item?.surname}`,
                        value: item?.id,
                      }))}
                      value={staff}
                      onChange={(e) => {
                        setStaff(e);
                      }}
                      placeholder={'select staff'}
                    />
                  )}
                </Box>
                <Input
                  label="Quantity"
                  value={amount}
                  onChange={(e) => handleAmount(e)}
                  iconLeft="saf-add"
                  iconRight="saf-minus"
                />
              </Box>
              <Box style={{ marginBottom: '8px' }}>
                <Input
                  label="Reason"
                  placeholder="Enter Reason"
                  style={{ width: '100%' }}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                />
              </Box>
              <Box style={{ marginBottom: '8px' }}>
                <Datepicker
                  label="Date"
                  value={selectedDate}
                  onDateChange={(date) =>
                    setSelectedDate(moment(date).startOf('month').toISOString())
                  }
                  spaceTop
                  style={{ marginTop: '30px' }}
                />
              </Box>
              <Box
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  justifyContent: 'space-between',
                }}
              >
                <Button onClick={handleClose} fontColor="black" color="#D8D8E3">
                  Cancel
                </Button>
                <Button
                  color="#0066F5"
                  onClick={handleSubmit}
                  progress={loading}
                  disabled={!isFormValid}
                >
                  {loading ? 'Submitting...' : 'Submit'}
                </Button>
              </Box>
            </Box>
          </Box>
        </ModalBody>
      </Modal>
    </>
  );
};

export default IssueOutModal;
