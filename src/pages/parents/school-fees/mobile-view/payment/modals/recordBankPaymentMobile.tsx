import {
  Box,
  Button,
  Grid,
  Input,
  Notify,
  Select,
  SideSheet,
  Spacer,
  Text,
} from '@flexisaf/flexibull2';
import Currency from 'components/Currency';
import { DatePicker } from 'components/datepicker/CustomDatepicker';
import { Uploader } from 'components/fileUploader/Uploader';
import { Theme } from 'config/theme';
import useCurrency from 'general-hooks/useCurrency';
import useGetBanks from 'general-hooks/useGetBanks';
import useIsTermlySetup from 'general-hooks/useIsTermlySetup';
import { BasicStudentInfo, TermDto } from 'generated';
import useOfflinePaymentPost from 'pages/parents/hooks/useOfflinePaymentPost';
import StudentItem from 'pages/parents/modals/components/studentItem';
import { useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { selectCurrentUser } from 'redux/users/selectors';
import { MonthType } from 'utils/types';
import { returnUpdatedList } from 'utils/utils';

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
    month: MonthType;
    year: number;
  };
};

type Values = {
  bank: string;
  accountNumber?: string;
  tellerNumber: string;
  accountName: string;
  amountPaid: string | number;
  paymentDate: moment.Moment | undefined;
  bankName?: string;
};

const RecordBankPaymentMobile = ({ open, close, students, isMulti, termId, monthYear }: Props) => {
  const { loading, banks } = useGetBanks();

  const currency = useCurrency();
  const isTermly = useIsTermlySetup();

  const totalBalance = students.reduce((t, a) => t + (a.amount || 0), 0);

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
    setFile(e?.file);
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

  return (
    <SideSheet open={open} onClose={close} height="90vh" bottom style={{ position: 'relative' }}>
      <Box
        pad="24px"
        background={Theme.PrimaryWhite}
        width="100%"
        style={{
          position: 'absolute',
          overflow: 'hidden',
          top: 'auto',
          bottom: '0px',
          // left: '0px',
          borderTop: `1px solid ${Theme.PrimaryBorderColor}`,
        }}
      >
        <Grid sm="1fr 1fr">
          <Button
            pale
            color={Theme.PrimaryFontColor}
            fontColor={Theme.PrimaryFontColor}
            style={{ width: '100%' }}
            onClick={onClose}
          >
            {' '}
            Cancel{' '}
          </Button>
          <Button onClick={onSubmit} progress={posting} spaceLeft style={{ width: '100%' }}>
            Submit record
          </Button>
        </Grid>
      </Box>
      <Box
        pad="24px"
        background={Theme.PrimaryWhite}
        style={{ overflow: 'auto', position: 'fixed', top: '0', bottom: '88px' }}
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

        <Box margin="30px 0 0">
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
          <Box margin="10px 0 0">
            <Input
              placeholder="Enter account name"
              spaceTop="35px"
              spaceRight
              width="100%"
              label="School Account name"
              required
              name="accountName"
              value={values.accountName}
              onChange={handleChange}
            />
          </Box>
          <Box margin="10px 0 0">
            <Input
              placeholder="Enter teller number"
              spaceTop="35px"
              spaceRight
              width="100%"
              label="Teller no."
              block={false}
              name="tellerNumber"
              value={values.tellerNumber}
              onChange={handleChange}
            />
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
              {File ? <p>File: {File.name}</p> : null}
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

          <Box margin="10px 0 0">
            {studentList.map((student) => (
              <StudentItem
                student={student}
                editStudent={editStudent}
                removeStudent={removeStudent}
                key={`${student?.id}-${student?.term?.term_id}-${student?.month}-${student.year}`}
                isMulti={isMulti}
                currency={currency}
              />
            ))}
          </Box>

          <Box pad="20px 0 10px 0" align="right">
            <Text block bold size={Theme.H4} margin="20px 0 40px 0">
              <Currency amount={totalPerChild} />
            </Text>
            <Spacer space={3} />
            <Text>Total Amount</Text>
          </Box>
        </Box>
      </Box>
    </SideSheet>
  );
};

export default RecordBankPaymentMobile;
