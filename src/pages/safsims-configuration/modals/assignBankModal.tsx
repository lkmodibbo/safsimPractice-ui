import {
  Box,
  Button,
  Checkbox,
  Modal,
  ModalBody,
  ModalClose,
  ModalFooter,
  Notify,
  Select,
  Switch,
  Text,
} from '@flexisaf/flexibull2';
import { PrimaryInput } from 'components/Input/PrimaryInput';
import { useOnboarding } from 'components/onboarding/hooks/useOnboarding';
import { Theme } from 'config/theme';
import { createForm } from 'rc-form';
import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { saveBankData } from 'redux/bank-setting/actions';
import { selectBankData } from 'redux/bank-setting/selectors';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';
import { onlyNumbers } from 'utils/utils';
import useBankVerify from './hooks/useBankVerify';

type dataProps = {
  account_name: string;
  account_number: string;
  bank_code: string;
  callback: () => void;
  class_level_ids: string[];
  default_account: boolean;
  email: string;
  phone_number: string;
};

type Props = {
  open: boolean;
  onClose(): void;
  listOfBanks: Record<string, string>[];
  classLevelsList: Record<string, any>[];
  form: Record<string, (val1?: any, val2?: any) => any>;
  createBankAccount: (val: dataProps) => any;
  buttonLoading: boolean;
  bankAccountData: Record<string, any>;
  editing: boolean;
  editBankAccount: (val?: any) => any;
  banksAccounts: Record<string, any>[];
};

const AssignbBankModal = ({
  open,
  onClose,
  listOfBanks,
  classLevelsList,
  form,
  createBankAccount,
  buttonLoading,
  bankAccountData,
  editing,
  editBankAccount,
  banksAccounts,
}: Props) => {
  const { getFieldProps, getFieldError, validateFields } = form;
  const [defaultAccount, setDefaultAccount] = useState(false);
  const [consentForm, setConsentForm] = useState(false);
  const [accept, setAccept] = useState(false);
  const { CheckIfFromOnboarding } = useOnboarding();
  const { handleVerification, verifyLoading } = useBankVerify();

  const isDefaultAccount = banksAccounts.find(
    (acc) => acc.default_account === true,
  )?.default_account;

  const handleSave = () => {
    validateFields((err, values) => {
      if (!err) {
        const class_levels = bankData?.class_levels?.map((item) => {
          return item.class_level_id;
        });

        const data: dataProps = {
          bank_code: bankData?.bank?.value,
          account_name: bankData?.account_name,
          account_number: bankData?.account_number,
          class_level_ids: class_levels,
          phone_number: bankData?.phone_number,
          email: bankData?.email,
          default_account: defaultAccount,
          callback: () => CheckIfFromOnboarding('BANK_ACCOUNT'),
        };
        const callback = () => createBankAccount(data);
        handleVerification(bankData?.bank.value, bankData?.account_number, callback);
      }
    });
  };

  const dispatch = useDispatch();
  const bankData = useSelector(selectBankData);

  const handleNext = () => {
    validateFields((err, values) => {
      if (!err) {
        if (values?.account_number?.length !== 10) {
          return Notify('Account number must be 10 digits', {
            status: 'error',
          });
        }

        dispatch(saveBankData(values));
        setConsentForm(!consentForm);
      }
    });
  };

  const editClassLevel = editing
    ? bankAccountData.class_levels.map((item) => {
        return {
          label: item.short_name,
          class_level_id: item.id,
          name: item.name,
          short_name: item.short_name,
          value: item.name,
        };
      })
    : [];

  const arr = banksAccounts.map((bank) => bank.class_level.class_level_id);

  const handleSwitch = (e) => {
    setDefaultAccount(e.target.checked ? true : false);
    return defaultAccount;
  };

  let errors;
  const width = useBreakpointValue({ base: '90%', md: '30vw' });
  return (
    <Modal open={open} onClose={onClose} center>
      <ModalBody width={width}>
        <ModalClose onClick={onClose}>&times;</ModalClose>
        <Box pad="30px">
          <Text size={Theme.H6}>{editing ? 'Edit Bank Account' : 'Add Bank Account'}</Text>
        </Box>
        <Box pad="10px 30px">
          {!consentForm ? (
            <>
              <Box>
                <Select
                  spaceTop
                  spaceBottom
                  isMulti
                  closeMenuOnSelect={false}
                  label="Select level"
                  placeholder="Select class level"
                  required
                  style={{ width: '100%' }}
                  options={classLevelsList
                    .filter((item) => !arr.includes(item.id))
                    .map((item) => {
                      return {
                        label: item.short_name,
                        class_level_id: item.id,
                        name: item.name,
                        short_name: item.short_name,
                        value: item.name,
                      };
                    })}
                  error={
                    (errors = getFieldError('class_levels')
                      ? 'Select at least one class level'
                      : null)
                  }
                  {...getFieldProps('class_levels', {
                    initialValue: bankData?.class_levels,
                    rules: [{ required: true }],
                  })}
                />
              </Box>

              <Box>
                <Select
                  spaceTop
                  spaceBottom
                  label="Select Bank"
                  style={{ width: '100%' }}
                  required
                  options={listOfBanks.map((item) => {
                    return {
                      label: item.name,
                      value: item.bank_code,
                    };
                  })}
                  error={(errors = getFieldError('bank') ? 'Bank is Required' : null)}
                  {...getFieldProps('bank', {
                    initialValue: bankData?.bank,
                    rules: [{ required: true }],
                  })}
                />
              </Box>
              <Box>
                <PrimaryInput
                  spaceTop
                  spaceBottom
                  label="Account Name"
                  placeholder="Enter account name"
                  style={{ width: '100%' }}
                  required
                  error={
                    (errors = getFieldError('account_name') ? 'Account Name is required' : null)
                  }
                  {...getFieldProps('account_name', {
                    initialValue: bankData?.account_name || '',
                    rules: [{ required: true }],
                  })}
                />
              </Box>
              <Box>
                <PrimaryInput
                  spaceTop
                  spaceBottom
                  label="Account Number"
                  type="number"
                  onKeyUp={(e) => onlyNumbers(e)}
                  placeholder="Enter account number"
                  style={{ width: '100%' }}
                  required
                  error={
                    (errors = getFieldError('account_number') ? 'Account Number is required' : null)
                  }
                  {...getFieldProps('account_number', {
                    initialValue: bankData?.account_number || '',
                    rules: [{ required: true }],
                  })}
                />
              </Box>
              <Box>
                <PrimaryInput
                  spaceTop
                  spaceBottom
                  label="Phone Number"
                  type="number"
                  onKeyUp={(e) => onlyNumbers(e)}
                  placeholder="Enter phone number"
                  style={{ width: '100%' }}
                  required
                  error={
                    (errors = getFieldError('phone_number') ? 'Phone Number is required' : null)
                  }
                  {...getFieldProps('phone_number', {
                    initialValue: bankData?.phone_number || '',
                    rules: [{ required: true }],
                  })}
                />
              </Box>
              <Box>
                <PrimaryInput
                  spaceTop
                  spaceBottom
                  type="email"
                  label="Email Address"
                  placeholder="Enter email address"
                  style={{ width: '100%' }}
                  required
                  error={(errors = getFieldError('email') ? 'Email is invalid' : null)}
                  {...getFieldProps('email', {
                    initialValue: bankData?.email || '',
                    rules: [{ required: true, type: 'email' }],
                  })}
                />
              </Box>
              {!isDefaultAccount && (
                <Box>
                  <Switch
                    label="Make default for all levels"
                    onChange={(e) => handleSwitch(e)}
                    block
                    checked={defaultAccount === true}
                  />
                </Box>
              )}
            </>
          ) : (
            <Box>
              <Text>By ticking the checkbox below, you consent to the following: </Text>

              <ol style={{ padding: '1em' }}>
                <li style={{ padding: '5px' }}>
                  FlexiSAF either by itself or through its employees, officers, agents or
                  representatives hereby represent that it has the legal capacity and requisite
                  authority to accept payments on your behalf.
                </li>
                <li style={{ padding: '5px' }}>
                  Payments collected will be remitted to the selected bank account assigned to
                  specific levels.
                </li>
                <li style={{ padding: '5px' }}>
                  Sensitive bank account details collected and other related transactions will be
                  treated securely and and with utmost confidentiality.
                </li>
              </ol>

              <Checkbox
                label="Accept"
                elevate="high"
                style={{ margin: '0px', padding: '0px' }}
                required
                checked={accept}
                onClick={(e) => setAccept(e.target.checked ? true : false)}
              />
            </Box>
          )}
        </Box>
        <ModalFooter>
          <Box pad="15px 30px" align="right">
            {!consentForm ? (
              <>
                <Button
                  pale
                  iconLeft={<i className="flexibull-left" />}
                  color="rgba(0,0,0,0)"
                  iconfontColor={Theme.PrimaryGrey}
                  onClick={onClose}
                >
                  Cancel
                </Button>
                <Button onClick={() => handleNext()}>Next</Button>
              </>
            ) : (
              <>
                <Button
                  pale
                  iconLeft={<i className="flexibull-left" />}
                  color="rgba(0,0,0,0)"
                  iconfontColor={Theme.PrimaryGrey}
                  onClick={() => setConsentForm(!consentForm)}
                >
                  Back
                </Button>
                <Button
                  onClick={handleSave}
                  disabled={!accept}
                  progress={buttonLoading || verifyLoading}
                >
                  Save
                </Button>
              </>
            )}
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default createForm()(AssignbBankModal);
