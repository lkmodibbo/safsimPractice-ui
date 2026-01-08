import {
  Box,
  Button,
  Grid,
  Modal,
  ModalBody,
  ModalClose,
  ModalFooter,
  Notify,
  RadioButton,
  Select,
  Spacer,
  Text,
} from '@flexisaf/flexibull2';
import { PrimaryInput } from 'components/Input/PrimaryInput';
import { Theme } from 'config/theme';
import useCurrency from 'general-hooks/useCurrency';
import { RegisterOfflinePaymentRequest } from 'generated';
import { createForm } from 'rc-form';
import { useEffect, useState } from 'react';
import styled from 'styled-components';
import { FIX_ANY, MonthType } from 'utils/types';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';

const CustomInput = styled(PrimaryInput)`
  border: none;
  background: transparent;
  outline: none;
  /* .flexi-input {
    
} */
`;

type RecievePaymentProps = {
  open: boolean;
  close(): void;
  loading: boolean;
  receivePayment: (data: FIX_ANY) => void;
  session_id: string;
  term_id: string;
  student_id: string;
  banks: FIX_ANY[];
  callback: (data: FIX_ANY) => void;
  paymentModal: boolean;
  form: any;
  month: MonthType;
  year: number;
  isTermly: boolean;
};

const RecievePaymentModal = ({
  open,
  close,
  loading,
  receivePayment,
  session_id,
  term_id,
  student_id,
  banks,
  callback,
  paymentModal,
  form,
  month,
  year,
  isTermly,
}: RecievePaymentProps) => {
  enum PaymentOptions {
    CASH = 'CASH',
    BANK_DEPOSIT = 'BANK_DEPOSIT',
    POS = 'POS',
  }

  const [paymentOption, setPaymentOption] = useState(PaymentOptions.CASH);
  const [bank, setBank] = useState('');
  const [refNo, setRefNo] = useState('');
  const [amount, setAmount] = useState<number>();
  const [date, setDate] = useState('');

  const { getFieldProps, getFieldError, validateFields, resetFields, setFieldsValue } = form;
  const schoolCurrency = useCurrency();

  useEffect(() => {
    if (paymentModal === false) {
      resetFields();
    }
  }, [paymentModal, resetFields]);

  const acceptPayment = () => {
    validateFields((err, values) => {
      if (!amount || amount === 0) {
        Notify('Please enter a valid amount.');
      } else if (!date) {
        Notify('Please enter a valid date.');
      } else if (
        (paymentOption === PaymentOptions.BANK_DEPOSIT || paymentOption === PaymentOptions.POS) &&
        !bank &&
        schoolCurrency === 'NGN'
      ) {
        Notify('Please select a valid bank.');
      } else if (!refNo) {
        Notify('Please enter a valid reference / teller number.');
      } else {
        const createPayload: RegisterOfflinePaymentRequest = {
          payment_method: paymentOption,
          bank_name: values?.bankName,
          bank_account_id: bank,
          reference_number: refNo,
          amount: amount,
          payment_date: values.date,
          term_id,
          student_id,
          month: !isTermly ? month : undefined,
          year: !isTermly ? year : undefined,
        };
        const data = {
          ...createPayload,
          callback,
        };
        receivePayment(data);
      }
    });
  };

  const handleItemAmount = (e) => {
    e?.stopPropagation();
    const value = e?.target?.value;

    // Allow empty input
    if (value === '') {
      setAmount(value);
    }
    // Regex: only digits, optional decimal, max 2 decimal places.
    const currencyRegex = /^\d+(\.\d{0,2})?$/;
    if (currencyRegex.test(value)) {
      setAmount(value);
    }
  };

  let errors;

  const width = useBreakpointValue({ base: '90%', md: '50%', lg: '30%' });

  return (
    <Modal open={open} onClose={close} center>
      <ModalBody width={width}>
        <ModalClose onClick={close}>&times;</ModalClose>
        <Box pad="10px 30px">
          <h1>Receive Payment</h1>
        </Box>
        {!isTermly && (
          <Box pad="10px 30px">
            <Grid default="repeat(2, 2fr)" md="repeat(2, 2fr)" mobile="repeat(2, 2fr)">
              <Box pad="10px 0">
                <Text size="11px" bold block>
                  Year
                </Text>
                <Spacer />
                <Text block>{year}</Text>
              </Box>
              <Box pad="10px 0">
                <Text size="11px" bold block>
                  Month
                </Text>
                <Spacer />
                <Text block>{month}</Text>
              </Box>
            </Grid>
          </Box>
        )}
        <Box
          pad="30px"
          style={{
            borderTop: '1px solid #D8D8E3',
            borderBottom: '1px solid #D8D8E3',
          }}
        >
          <Text block bold uppercase size="0.9em">
            Payment Method
          </Text>
          <RadioButton
            onClick={() => setPaymentOption(PaymentOptions.CASH)}
            checked={paymentOption === PaymentOptions.CASH}
            label="Cash"
            elevate="high"
          />
          <RadioButton
            onClick={() => setPaymentOption(PaymentOptions.BANK_DEPOSIT)}
            checked={paymentOption === PaymentOptions.BANK_DEPOSIT}
            label="Bank"
            elevate="high"
          />
          {schoolCurrency === 'NGN' && (
            <RadioButton
              onClick={() => setPaymentOption(PaymentOptions.POS)}
              checked={paymentOption === PaymentOptions.POS}
              label="POS"
              elevate="high"
            />
          )}
        </Box>
        <Box pad="30px">
          <Grid default="repeat(2, 1fr)" style={{ gap: '10px' }}>
            {schoolCurrency === 'NGN' ? (
              <Box pad="20px 0">
                <Select
                  label="Bank"
                  disable={paymentOption === PaymentOptions.CASH}
                  placeholder="Select bank"
                  style={{ width: '100%' }}
                  options={banks.map((bank) => {
                    return {
                      label: `${bank.bank.name} - ${bank.account_name}`,
                      value: bank.id,
                    };
                  })}
                  {...getFieldProps('bank', {
                    initialValue: '',
                    onChange: (e) => {
                      setBank(e.value);
                    },
                    rules: [{ required: true }],
                  })}
                />
              </Box>
            ) : (
              <Box pad="20px 0">
                <PrimaryInput
                  type="text"
                  label="Bank Name"
                  placeholder="Enter bank name..."
                  disabled={paymentOption === PaymentOptions.CASH}
                  {...getFieldProps('bankName', {
                    initialValue: '',
                    rules: [{ required: true }],
                  })}
                />
              </Box>
            )}

            <Box pad="20px 0">
              <PrimaryInput
                value={refNo}
                label={paymentOption === PaymentOptions.BANK_DEPOSIT ? 'Teller No' : 'Reference No'}
                style={{ width: '100%' }}
                {...getFieldProps('refNo', {
                  initialValue: '',
                  onChange: (e) => setRefNo(e.target.value),
                  rules: [{ required: true }],
                })}
              />
            </Box>
          </Grid>
          <Grid default="100%">
            <Box margin="40px 0 0 0">
              <PrimaryInput
                type="date"
                value={date}
                {...getFieldProps('date', {
                  initialValue: '',
                  onChange: (e) => setDate(e.target.value),
                  rules: [{ required: true }],
                })}
                label="Payment Date"
                style={{ width: '100%' }}
              />
            </Box>
            <Box margin="50px 0 0 0">
              <PrimaryInput
                label={`Amount to pay (${schoolCurrency})`}
                type="number"
                placeholder="Enter amount to pay"
                style={{ width: '100%' }}
                {...getFieldProps('amount', {
                  initialValue: '',
                  onChange: (e) => handleItemAmount(e),
                  rules: [{ required: true }],
                })}
                value={amount}
              />
            </Box>
          </Grid>
        </Box>
        <ModalFooter>
          <Box pad="15px 30px" align="right">
            <Button
              pale
              iconLeft={<i className="flexibull-left" />}
              color="rgba(0,0,0,0)"
              fontColor={Theme.PrimaryGrey}
              spaceRight
              onClick={close}
            >
              Cancel
            </Button>
            <Button progress={loading} onClick={() => acceptPayment()} width="120">
              Save
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default createForm()(RecievePaymentModal);
