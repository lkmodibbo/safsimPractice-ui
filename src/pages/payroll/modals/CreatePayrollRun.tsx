import {
  Box,
  Button,
  Datepicker,
  Modal,
  ModalBody,
  ModalClose,
  Select,
  Text,
} from '@flexisaf/flexibull2';
import { PayrollGroupProjection } from 'generated';
import moment from 'moment';
import { useEffect, useState } from 'react';
import { handleError } from 'utils/utils';
import useCreatePayrollRun from '../hooks/useCreatePayrollRun';
import usePayrollGroupProjectionsGet from '../hooks/useGetPayrollGroupsUnpaged';

interface ICreatePayrollRunModal {
  close: () => void;
  open: boolean;
  refetch?: any;
}

const CreatePayrollRunModal = ({ close, open, refetch }: ICreatePayrollRunModal) => {
  const [payrollGroups, setPayrollGroups] = useState<PayrollGroupProjection[] | null>([]);
  const payrollGroupsIds: (string | undefined)[] | undefined = payrollGroups?.map(
    (item) => item?.id,
  );

  const [selectedDate, setSelectedDate] = useState<string>('');

  const handleClose = () => {
    setPayrollGroups([]);
    setSelectedDate('');
    close();
  };

  const { createPayrollRun, loading } = useCreatePayrollRun();

  const handleSubmit = async () => {
    try {
      const res = await createPayrollRun({
        payroll_group_ids: payrollGroupsIds as string[],
        period: selectedDate ? moment(selectedDate[0]).format('YYYY-MM-DD') : '',
      });
      if (res?.success) {
        refetch();
      }
      handleClose();
    } catch (error) {
      handleError(error);
    }
  };

  const {
    fetchPayrollGroups,
    payrollGroups: payrollGroupsData,
    loading: payrollGroupsLoading,
    refetch: payrollGroupsRefetch,
  } = usePayrollGroupProjectionsGet();

  useEffect(() => {
    if (open) {
      payrollGroupsRefetch();
    }
  }, [open, payrollGroupsRefetch]);

  const isFormValid = payrollGroups && payrollGroups?.length > 0 && selectedDate !== '';

  return (
    <>
      <Modal onClose={handleClose} open={open}>
        <ModalBody width="580px" height="100%" style={{ backgroundColor: '#fff' }}>
          <ModalClose onClick={handleClose}>&times;</ModalClose>
          <Box pad="24px">
            <Box>
              <Text size="18px" style={{ fontWeight: '600' }}>
                Create Payroll Run
              </Text>
              <Box style={{ marginTop: '30px', marginBottom: '8px' }}>
                <Select
                  label="Payroll Groups"
                  loading={payrollGroupsLoading}
                  placeholder="Select payroll group"
                  style={{ width: '100%' }}
                  isMulti
                  value={payrollGroups}
                  options={payrollGroupsData?.map((item) => ({
                    ...item,
                    value: item?.id,
                    label: item?.name,
                  }))}
                  onChange={(e) => {
                    setPayrollGroups(e || []);
                  }}
                />
              </Box>
              <Box style={{ marginBottom: '8px' }}>
                <Datepicker
                  label="Select a period"
                  range
                  onChange={(val) => {
                    setSelectedDate(val);
                  }}
                  required
                  value={selectedDate}
                  spaceTop="40px"
                />
              </Box>

              <Box
                style={{
                  display: 'flex',
                  alignItems: 'center',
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

export default CreatePayrollRunModal;
