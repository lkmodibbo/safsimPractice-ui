import {
  Box,
  Button,
  Modal,
  ModalBody,
  ModalClose,
  ModalFooter,
  Select,
  Text,
} from '@flexisaf/flexibull2';
import { PrimaryInput } from 'components/Input/PrimaryInput';
import { Theme } from 'config/theme';
import useReassignBankAccount from 'general-hooks/useReassignBankAccount';
import { ReassignBankAccountRequest } from 'generated/models/ReassignBankAccountRequest';
import { createForm } from 'rc-form';
import { useEffect, useState } from 'react';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';
import { onlyNumbers } from 'utils/utils';

type Props = {
  open: boolean;
  onClose(): void;
  classLevelsList: Record<string, any>[];
  form: Record<string, (val1?: any, val2?: any) => any>;
  bankAccountData: Record<string, any>;
  fetchBankAccounts: () => void;
  listOfBanks?: Record<string, any>[];
  banksAccounts?: Record<string, any>[];
};

const ReassignBankModal = ({
  open,
  onClose,
  classLevelsList,
  form,
  bankAccountData,
  fetchBankAccounts,
  listOfBanks = [],
  banksAccounts = [],
}: Props) => {
  const { getFieldProps, getFieldError, validateFields } = form;
  const [bankCodeState, setBankCodeState] = useState<string>('');
  const { loading, reassignBankAccount } = useReassignBankAccount();

  // State to hold form field values
  const [accountName, setAccountName] = useState(bankAccountData?.account_name || '');
  const [accountNumber, setAccountNumber] = useState(bankAccountData?.account_number || '');
  const [phoneNumber, setPhoneNumber] = useState(bankAccountData?.phone_number || '');
  const [email, setEmail] = useState(bankAccountData?.email || '');

  useEffect(() => {
    // Extract bank_code from the data structure, handling different possible formats
    let bankCode = '';
    if (bankAccountData?.bank?.bank_code) {
      bankCode = bankAccountData.bank.bank_code;
    } else if (bankAccountData?.bank_code) {
      bankCode = bankAccountData.bank_code;
    }
    setBankCodeState(bankCode);

    // Initialize form fields with bankAccountData
    setAccountName(bankAccountData?.account_name || '');
    setAccountNumber(bankAccountData?.account_number || '');
    setPhoneNumber(bankAccountData?.phone_number || '');
    setEmail(bankAccountData?.email || '');
  }, [bankAccountData]);

  // Function to handle bank selection change
  const handleBankChange = (value: any) => {
    // Find the selected bank account from banksAccounts
    const selectedBank = banksAccounts.find((account) => account.bank.bank_code === value.value);

    if (selectedBank) {
      // Update state variables with selected bank details
      setAccountName(selectedBank.account_name);
      setAccountNumber(selectedBank.account_number);
      setPhoneNumber(selectedBank.phone_number);
      setEmail(selectedBank.email);
    }
  };

  const handleReassign = () => {
    validateFields(async (err, values) => {
      if (!err) {
        const data: ReassignBankAccountRequest = {
          account_name: values.account_name,
          account_number: values.account_number,
          bank_code: values.bank.value, // Use the newly selected bank code
          class_level_id:
            bankAccountData?.class_level?.id || bankAccountData?.class_level?.class_level_id, // Keep the same class level
          default_account: bankAccountData.default_account || false,
          email: values.email,
          phone_number: values.phone_number,
        };

        reassignBankAccount(data, () => {
          fetchBankAccounts();
          onClose();
        });
      }
    });
  };

  // Determine current class level name for display
  const currentClassName =
    bankAccountData?.class_level?.short_name ||
    bankAccountData?.class_level?.name ||
    'Not assigned';

  // Determine bank name for display
  const bankName = bankAccountData?.bank?.name || bankAccountData?.bank_name || 'Unknown Bank';

  let errors;
  const width = useBreakpointValue({ base: '90%', md: '550px' });

  const labelStyle = {
    fontSize: '12px',
    fontWeight: 600,
    color: '#4F4F4F',
    textTransform: 'uppercase' as const,
    marginBottom: '8px',
    letterSpacing: '0.5px',
  };

  const inputStyle = {
    borderRadius: '4px',
    border: '1px solid #E0E0E0',
    boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
    height: '44px',
  };

  const readOnlyInputStyle = {
    ...inputStyle,
    backgroundColor: '#F8F8F8',
    cursor: 'not-allowed',
  };

  return (
    <Modal open={open} onClose={onClose} center>
      <ModalBody
        width={width}
        style={{
          borderRadius: '8px',
          padding: 0,
          boxShadow: '0 10px 30px rgba(0,0,0,0.1)',
          overflow: 'hidden',
        }}
      >
        <ModalClose
          onClick={onClose}
          style={{
            fontSize: '24px',
            top: '20px',
            right: '20px',
            color: '#4F4F4F',
            opacity: 0.7,
            transition: 'opacity 0.2s',
            zIndex: 10,
          }}
        >
          &times;
        </ModalClose>

        <Box
          pad="25px 30px 15px"
          style={{
            borderBottom: '1px solid #EFEFEF',
            background: '#FFFFFF',
            textAlign: 'center',
          }}
        >
          <Text
            style={{
              fontWeight: 400,
              color: '#333333',
              marginBottom: '4px',
              display: 'inline-block',
              fontSize: '16px',
            }}
          >
            Reassign Bank Account
          </Text>
        </Box>

        <Box pad="25px 30px 20px">
          {/* Current Class Display */}
          <Box
            style={{
              display: 'flex',
              alignItems: 'center',
              marginBottom: '8px',
              padding: '12px 15px',
              background: '#F8F8F8',
              borderRadius: '4px',
              border: '1px solid #EFEFEF',
            }}
          >
            <Text
              style={{
                fontSize: '14px',
                fontWeight: 600,
                color: '#2196F3',
                marginRight: '10px',
              }}
            >
              Current Class:
            </Text>
            <Text
              style={{
                fontSize: '14px',
                fontWeight: 500,
                color: '#333',
              }}
            >
              {currentClassName}
            </Text>
          </Box>

          {/* Current Bank Name Display */}
          <Box
            style={{
              display: 'flex',
              alignItems: 'center',
              marginBottom: '15px',
              padding: '12px 15px',
              background: '#F8F8F8',
              borderRadius: '4px',
              border: '1px solid #EFEFEF',
            }}
          >
            <Text
              style={{
                fontSize: '14px',
                fontWeight: 600,
                color: '#555',
                marginRight: '10px',
              }}
            >
              Current Bank:
            </Text>
            <Text
              style={{
                fontSize: '14px',
                color: '#333',
              }}
            >
              {bankName}
            </Text>
          </Box>

          {/* New Bank Selection */}
          <Box marginBottom="35px">
            <Text style={labelStyle}>
              SELECT NEW BANK <span style={{ color: Theme.PrimaryRed }}>*</span>
            </Text>
            <Select
              placeholder="Select a different bank"
              required
              style={{
                width: '100%',
                ...inputStyle,
              }}
              options={listOfBanks
                .filter((item) => {
                  // Skip the current bank
                  const currentBankCode =
                    bankAccountData?.bank?.bank_code || bankAccountData?.bank_code;

                  // Get all created bank codes from banksAccounts
                  const createdBankCodes = banksAccounts
                    .map((account) => account?.bank?.bank_code)
                    .filter((code) => code); // Remove undefined/null values

                  // Only include banks that are in banksAccounts and not the current bank
                  return (
                    item.bank_code !== currentBankCode && createdBankCodes.includes(item.bank_code)
                  );
                })
                .map((item) => {
                  return {
                    label: item.name,
                    value: item.bank_code,
                  };
                })}
              error={(errors = getFieldError('bank') ? 'Bank is required' : null)}
              {...getFieldProps('bank', {
                rules: [{ required: true }],
                onChange: handleBankChange,
              })}
            />
          </Box>

          {/* Account Name and Number */}
          <Box
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '20px',
              marginBottom: '15px',
              marginTop: '10px',
            }}
          >
            <Box>
              <Text style={labelStyle}>
                ACCOUNT NAME <span style={{ color: Theme.PrimaryRed }}>*</span>
              </Text>
              <PrimaryInput
                placeholder="Will be filled automatically"
                style={{
                  width: '100%',
                  ...readOnlyInputStyle,
                }}
                required
                readOnly
                error={(errors = getFieldError('account_name') ? 'Account Name is required' : null)}
                {...getFieldProps('account_name', {
                  initialValue: accountName,
                  rules: [{ required: true }],
                })}
              />
            </Box>

            <Box>
              <Text style={labelStyle}>
                ACCOUNT NUMBER <span style={{ color: Theme.PrimaryRed }}>*</span>
              </Text>
              <PrimaryInput
                type="number"
                onKeyUp={(e) => onlyNumbers(e)}
                placeholder="Will be filled automatically"
                style={{
                  width: '100%',
                  ...readOnlyInputStyle,
                }}
                required
                readOnly
                error={
                  (errors = getFieldError('account_number') ? 'Account Number is required' : null)
                }
                {...getFieldProps('account_number', {
                  initialValue: accountNumber,
                  rules: [{ required: true }],
                })}
              />
            </Box>
          </Box>

          {/* Phone Number and Email */}
          <Box
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '20px',
              marginTop: '5px',
            }}
          >
            <Box>
              <Text style={labelStyle}>
                PHONE NUMBER <span style={{ color: Theme.PrimaryRed }}>*</span>
              </Text>
              <PrimaryInput
                type="number"
                onKeyUp={(e) => onlyNumbers(e)}
                placeholder="Will be filled automatically"
                style={{
                  width: '100%',
                  ...readOnlyInputStyle,
                }}
                required
                readOnly
                error={(errors = getFieldError('phone_number') ? 'Phone Number is required' : null)}
                {...getFieldProps('phone_number', {
                  initialValue: phoneNumber,
                  rules: [{ required: true }],
                })}
              />
            </Box>

            <Box>
              <Text style={labelStyle}>
                EMAIL <span style={{ color: Theme.PrimaryRed }}>*</span>
              </Text>
              <PrimaryInput
                type="email"
                placeholder="Will be filled automatically"
                style={{
                  width: '100%',
                  ...readOnlyInputStyle,
                }}
                required
                readOnly
                error={(errors = getFieldError('email') ? 'Email is required' : null)}
                {...getFieldProps('email', {
                  initialValue: email,
                  rules: [{ required: true }],
                })}
              />
            </Box>
          </Box>
        </Box>

        <ModalFooter
          style={{
            borderTop: '1px solid #EFEFEF',
            padding: '18px 30px',
            background: '#FAFAFA',
          }}
        >
          <Box
            style={{
              width: '100%',
              display: 'flex',
              justifyContent: 'space-between',
            }}
          >
            <Button
              onClick={onClose}
              type="default"
              pale
              style={{
                borderRadius: '4px',
                height: '42px',
                paddingLeft: '24px',
                paddingRight: '24px',
                borderColor: '#D0D0D0',
                fontSize: '14px',
                fontWeight: 500,
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={handleReassign}
              loading={loading}
              disabled={loading}
              style={{
                borderRadius: '4px',
                height: '42px',
                paddingLeft: '32px',
                paddingRight: '32px',
                background: '#0078FF',
                color: 'white',
                fontWeight: 600,
                fontSize: '14px',
                boxShadow: '0 3px 6px rgba(0, 120, 255, 0.3)',
              }}
            >
              Reassign
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default createForm()(ReassignBankModal);
