import { Box, Button, Input, Notify, Select, SideSheet, Spacer, Text } from '@flexisaf/flexibull2';
import Currency from 'components/Currency';
import { DatePicker } from 'components/datepicker/CustomDatepicker';
import { Uploader } from 'components/fileUploader/Uploader';
import { Theme } from 'config/theme';
import useCurrency from 'general-hooks/useCurrency';
import useGetBanks from 'general-hooks/useGetBanks';
import useIsTermlySetup from 'general-hooks/useIsTermlySetup';
import { BasicStudentInfo, TermDto } from 'generated';
import moment from 'moment';
import { useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { selectCurrentUser } from 'redux/users/selectors';
import { MonthType } from 'utils/types';
import { returnUpdatedList } from 'utils/utils';
import useOfflinePaymentPost from '../hooks/useOfflinePaymentPost';
import StudentItem from './components/studentItem';

type IStudent = Partial<BasicStudentInfo> & {
  amount?: number;
  amountToPay?: number;
  month?: MonthType;
  year?: number;
  term?: TermDto;
};

type Props = {
  open: boolean;
  close: () => void;
  students: IStudent[];
  isMulti?: boolean;
  totalAmount?: number;
  termId: string;
  monthYear: {
    month?: MonthType;
    year?: number;
  };
};

type Values = {
  bank: string;
  accountNumber?: string;
  bankName?: string;
  tellerNumber: string;
  accountName: string;
  amountPaid: string | number;
  paymentDate: moment.Moment | undefined;
};

const RecordBankPayment = ({ open, close, students, isMulti, termId, monthYear }: Props) => {
  const { loading, banks } = useGetBanks();
  const isTermly = useIsTermlySetup();

  const totalBalance = students.reduce((t, a) => t + (a.amount || 0), 0);
  const currency = useCurrency();

  const initialState = {
    bank: '',
    tellerNumber: '',
    accountName: '',
    amountPaid: '',
    paymentDate: undefined,
    bankName: '',
  };
  const [values, setValues] = useState<Values>(initialState);
  const [File, setFile] = useState<any>(null);

  const handleFile = (e) => {
    setFile(e.file);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues((prev) => ({
      ...prev,
      [name]: name === 'amountPaid' ? Number(value.replace(/[^0-9]/gi, '')) : value,
    }));
  };

  const initialStudents: IStudent[] = useMemo(
    () =>
      students.map((item) => ({
        ...item,
        amountToPay: item.amount,
      })),
    [students],
  );
  const [studentList, setStudentList] = useState<IStudent[]>(initialStudents);
  const totalPerChild = studentList.reduce((t, a) => t + (a.amountToPay || 0), 0);

  const currentUser = useSelector(selectCurrentUser);
  const { posting, postPayment } = useOfflinePaymentPost();

  const reset = () => {
    setStudentList([]);
    setStudentList(initialStudents);
  };

  const onClose = () => {
    reset();
    setValues(initialState);
    close();
  };

  const submitData = () => {
    const request = {
      bank_code: currency === 'NGN' ? values.bank : undefined,
      bank_name: currency === 'NGN' ? undefined : values.bankName,
      teller_number: values.tellerNumber,
      account_name: values.accountName,
      amount_paid: totalPerChild,
      payment_date: values.paymentDate?.format('YYYY-MM-DD'),
      parent_id: currentUser?.parent_id,
      student_breakdown_request_list: studentList.map((item) => ({
        student_id: item.id,
        amount: item.amountToPay,
        year: isTermly ? undefined : item?.year,
        month: isTermly ? undefined : item?.month,
        term_id: item?.term?.term_id,
      })),
    };
    const data = new FormData();
    data.append('teller', File);
    data.append('parent-offline-payment', JSON.stringify(request));
    postPayment(data, onClose);
  };

  useEffect(() => {
    setStudentList(initialStudents);
  }, [initialStudents]);

  const removeStudent = ({
    id,
    termId,
    month,
  }: {
    id?: string;
    termId?: string;
    month?: string;
  }) => {
    if (studentList.length > 1) {
      setStudentList((prev) =>
        prev.filter(
          (item) => !(item.id === id && item.term?.term_id === termId && item.month === month),
        ),
      );
    } else {
      Notify('You have to select at least one student.', { status: 'error' });
    }
  };

  const editStudent = (student) => {
    const newList = returnUpdatedList(student, studentList, 'id');
    setStudentList([...newList]);
  };

  const onSubmit = () => {
    if (currency !== 'NGN' && !values?.bankName?.length) {
      return Notify('Please input your school bank name', {
        status: 'info',
      });
    }

    if (!values.accountName.length) {
      return Notify('Please input your school account name', {
        status: 'info',
      });
    }
    if (!values.tellerNumber.length && !File) {
      return Notify('Please input your teller number or upload a teller', {
        status: 'info',
      });
    }
    if (totalPerChild > totalBalance) {
      return Notify('You cannot pay more than the total outstanding amount.', {
        status: 'info',
      });
    }
    submitData();
  };

  // const height = useBreakpointValue({ md: '800px', lg: '100px' });

  return (
    <SideSheet open={open} onClose={onClose} width="500px" style={{ position: 'relative' }}>
      <Box
        pad="24px"
        background={Theme.PrimaryBackground}
        style={{
          position: 'absolute',
          width: '100%',
          top: '0px',
          right: '0px',
          overflow: 'hidden',
          borderBottom: `1px solid ${Theme.PrimaryBorderColor}`,
        }}
      >
        <Text block size={Theme.H6} style={{ fontSize: '700' }}>
          {' '}
          Record Payment{' '}
        </Text>
        <Spacer />
        <Text color={Theme.PrimaryGrey}>
          By recording all payment you made to banks, the school can freely crosscheck their books
          without disturbing you.
        </Text>
      </Box>
      <Box
        pad="24px"
        width="100%"
        background={Theme.PrimaryBackground}
        style={{
          position: 'absolute',
          overflow: 'hidden',
          top: 'auto',
          bottom: '0px',
          // left: '0px',
          borderTop: `1px solid ${Theme.PrimaryBorderColor}`,
        }}
        align="left"
      >
        <Button onClick={onSubmit} progress={posting} spaceLeft>
          Submit record
        </Button>
        <Button
          onClick={onClose}
          pale
          spaceLeft
          color={Theme.PrimaryFontColor}
          fontColor={Theme.PrimaryFontColor}
        >
          {' '}
          Cancel{' '}
        </Button>
        <Button
          onClick={reset}
          pale
          color={Theme.PrimaryFontColor}
          fontColor={Theme.PrimaryFontColor}
          style={{
            border: 'none',
          }}
        >
          {' '}
          Reset List{' '}
        </Button>
      </Box>
      <Box
        pad="24px"
        width="100%"
        style={{
          overflow: 'auto',
          position: 'fixed',
          top: '110px',
          bottom: '88px',
          background: '#FFF',
        }}
      >
        <Box margin="10px 0 0">
          {currency === 'NGN' ? (
            <Box>
              <Select
                spaceTop
                label="School Bank"
                required
                style={{ width: '100%' }}
                options={banks.map((bank) => ({
                  label: bank.name,
                  value: bank.bank_code,
                }))}
                onChange={(val) =>
                  setValues((prev) => ({
                    ...prev,
                    bank: val.value,
                  }))
                }
              />
            </Box>
          ) : (
            <Box display="flex" margin="10px 0 0">
              <Input
                placeholder="Enter Bank name"
                spaceTop="35px"
                spaceRight
                width="100%"
                label="School Bank name"
                required
                block={false}
                name="bankName"
                value={values.bankName}
                onChange={handleChange}
              />
            </Box>
          )}

          <Box display="flex" margin="10px 0 0">
            <Input
              placeholder="Enter account name"
              spaceTop="35px"
              spaceRight
              width="100%"
              label="School Account name"
              required
              block={false}
              name="accountName"
              value={values.accountName}
              onChange={handleChange}
            />
            {/* <Input
              placeholder="Enter account number"
              spaceTop="35px"
              spaceRight
              width="100%"
              label="Account number"
              name="accountNumber"
              value={values.accountNumber}
              onChange={handleChange}
              block={false}
            /> */}
          </Box>
          <Box display="flex" margin="10px 0 0">
            <Input
              placeholder="Enter teller number"
              spaceTop="35px"
              spaceRight
              width="100%"
              label="Teller/Reference no."
              block={false}
              name="tellerNumber"
              value={values.tellerNumber}
              onChange={handleChange}
            />
            {/* <Input
              placeholder="Enter amount"
              spaceTop="35px"
              spaceRight
              width="100%"
              label="Amount Paid"
              required
              block={false}
              type="currency"
              currency="NGN"
              name="amountPaid"
              value={values.amountPaid}
              onChange={handleChange}
            /> */}
          </Box>
          <Box margin="23px 0 0">
            <Box margin="13px 0 0">
              <DatePicker
                value={values.paymentDate}
                onChange={(date) =>
                  setValues((prev) => ({
                    ...prev,
                    paymentDate: date,
                  }))
                }
                label="Payment date"
                width="260px"
              />
            </Box>

            <Text size={'0.9em'} bold uppercase>
              {' '}
              UPLOAD EVIDENCE{' '}
            </Text>
            <Box pad="10px 0">
              <Uploader maxSize={2.5} callBack={(e) => handleFile(e)} />
              {/* <FileUploader onChange={(e) => handleFile(e)} label="" size="Maximum size 2.5mb" /> */}
              {File ? <p>File: {File.name}</p> : null}
            </Box>
          </Box>
        </Box>
        <Text size={'0.9em'} bold uppercase>
          MY CHILDREN
        </Text>
        <Box margin="10px 0" pad="10px" background={Theme.PrimaryBackground}>
          <Text bold>
            Enter for each of your child how much you are paying to sum up the final amount
          </Text>
        </Box>

        <Box>
          {studentList.map((student) => {
            return (
              <StudentItem
                student={student}
                editStudent={editStudent}
                removeStudent={removeStudent}
                key={`${student?.id}-${student?.term?.term_id}-${student?.month}-${student.year}`}
                isMulti={isMulti}
                currency={currency}
              />
            );
          })}
        </Box>

        <Box pad="20px 0 10px 0" align="right">
          <Text block bold size={Theme.H4} margin="20px 0 40px 0">
            <Currency amount={totalPerChild} />
          </Text>
          <Spacer space={3} />
          <Text>Total Amount</Text>
        </Box>
      </Box>
    </SideSheet>
  );
};

export default RecordBankPayment;
