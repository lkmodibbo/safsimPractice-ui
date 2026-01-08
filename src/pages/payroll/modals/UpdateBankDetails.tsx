import {
  Box,
  Button,
  Input,
  Modal,
  ModalBody,
  ModalClose,
  Select,
  Text,
} from '@flexisaf/flexibull2';
import useGetBanks from 'general-hooks/useGetBanks';
import { StaffPayrollRecordDto, UpdateStaffFinancialDetailRequest } from 'generated';
import { useState } from 'react';
import { SelectOptionType } from 'utils/types';
import { handleError } from 'utils/utils';
import useUpdateStaffFinancialDetail from '../hooks/useUpdateStaffFinancialDetails';

interface IUpdateBankDetailsModal {
  close: () => void;
  open: boolean;
  refetch?: any;
  staffDetails?: StaffPayrollRecordDto | undefined;
}

const UpdateBankDetailsModal = ({
  close,
  open,
  refetch,
  staffDetails,
}: IUpdateBankDetailsModal) => {
  const [accountNumber, setAccountNumber] = useState<string>('');
  const [provider, setProvider] = useState<string>('');
  const [pfaNumber, setPfaNumber] = useState<string>('');
  const [nhfNumber, setNhfNumber] = useState<string>('');
  const [bank, setBank] = useState<SelectOptionType>();

  const { banks, loading: loadingBanks } = useGetBanks();

  const { loading, updateStaffFinancialDetail } = useUpdateStaffFinancialDetail();

  const handleClose = () => {
    setAccountNumber('');
    setProvider('');
    setPfaNumber('');
    setNhfNumber('');
    setBank(null);
    close();
  };

  const request: UpdateStaffFinancialDetailRequest = {
    bank_name: bank?.label,
    bank_account: accountNumber,
    pfa_name: provider,
    pfa_number: pfaNumber,
    nhf_number: nhfNumber,
  };

  const handleSubmit = async () => {
    try {
      const res = await updateStaffFinancialDetail(staffDetails?.staff_id as string, request);
      if (res?.success) {
        refetch();
      }
      handleClose();
    } catch (error) {
      handleError(error);
    }
  };

  const isFormValid =
    accountNumber !== '' &&
    provider !== '' &&
    pfaNumber !== '' &&
    nhfNumber !== '' &&
    bank !== undefined &&
    bank !== null;

  return (
    <>
      <Modal onClose={handleClose} open={open}>
        <ModalBody width="580px" height="100%" style={{ backgroundColor: '#fff' }}>
          <ModalClose onClick={handleClose}>&times;</ModalClose>
          <Box pad="24px">
            <Box>
              <Text size="18px" style={{ fontWeight: '600' }}>
                Update Financial Details
              </Text>
              <Box style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Box
                  style={{
                    padding: '8px 6px',
                    backgroundColor: '#F5F5F7',
                    width: '100px',
                    margin: '16px 0px',
                  }}
                >
                  <Text>Bank Details</Text>
                </Box>
                <Box style={{ border: '1px solid #E4E7EC', width: '100%' }} />
              </Box>
              <Box
                style={{
                  marginTop: '20px',
                  marginBottom: '8px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '8px',
                }}
              >
                <Select
                  label="Bank"
                  loading={loadingBanks}
                  placeholder="Select bank"
                  style={{ width: '50%' }}
                  value={bank}
                  options={banks?.map((item) => ({
                    value: item?.bank_code,
                    label: item?.name,
                  }))}
                  onChange={(e) => {
                    setBank(e);
                  }}
                />
                <Box style={{ width: '50%' }}>
                  <Input
                    label="Account Number"
                    placeholder="e.g 098242385"
                    value={accountNumber}
                    onChange={(e) => setAccountNumber(e.target.value)}
                    style={{ width: '100%' }}
                  />
                </Box>
              </Box>
              <Box style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Box
                  style={{
                    padding: '8px 6px',
                    backgroundColor: '#F5F5F7',
                    width: '100px',
                    margin: '16px 0px',
                  }}
                >
                  <Text>PFA Details</Text>
                </Box>
                <Box style={{ border: '1px solid #E4E7EC', width: '100%' }} />
              </Box>
              <Box
                style={{
                  marginTop: '20px',
                  marginBottom: '8px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '8px',
                }}
              >
                <Box style={{ width: '50%' }}>
                  <Input
                    label="Provider"
                    placeholder="Select provider"
                    value={provider}
                    onChange={(e) => setProvider(e.target.value)}
                    style={{ width: '100%' }}
                  />
                </Box>
                <Box style={{ width: '50%' }}>
                  <Input
                    label=" Number"
                    placeholder="e.g 098242385"
                    value={pfaNumber}
                    onChange={(e) => setPfaNumber(e.target.value)}
                    style={{ width: '100%' }}
                  />
                </Box>
              </Box>
              <Box style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Box
                  style={{
                    padding: '8px 6px',
                    backgroundColor: '#F5F5F7',
                    width: '100px',
                    margin: '16px 0px',
                  }}
                >
                  <Text>NHF Details</Text>
                </Box>
                <Box style={{ border: '1px solid #E4E7EC', width: '100%' }} />
              </Box>
              <Box
                style={{
                  marginTop: '20px',
                  marginBottom: '8px',
                }}
              >
                <Box style={{ width: '50%' }}>
                  <Input
                    label="Number"
                    placeholder="e.g 098242385"
                    value={nhfNumber}
                    onChange={(e) => setNhfNumber(e.target.value)}
                    style={{ width: '100%' }}
                  />
                </Box>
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

export default UpdateBankDetailsModal;
