import { Box, Button, EmptyState, Loader, Select, Table, Text } from '@flexisaf/flexibull2';
import Currency from 'components/Currency';
import DatePicker from 'components/datepicker';
import PermissionChecker from 'components/permissionChecker';
import { Theme } from 'config/theme';
import useGroupTermsBySessions from 'general-hooks/term-hooks/useGroupTermsBySessions';
import useIsTermlySetup from 'general-hooks/useIsTermlySetup';
import usePermissions from 'general-hooks/usePermissions';
import moment from 'moment';
import ReceiptModal from 'pages/parents/school-fees/modals/receipt';
import { Fragment, useEffect, useState } from 'react';
import { connect } from 'react-redux';
import { getSessionStart } from 'redux/configuration/actions';
import {
  selectAllExistingTerms,
  selectCurrentSession,
  selectCurrentTerm,
  selectSchoolInfo,
  selectSessionsInfo,
} from 'redux/configuration/selector';
import {
  fetchPaymentReceiptsStart,
  handleReceiptModal,
  setActiveReceipt,
} from 'redux/invoice/actions';
import {
  selectActiveReceipt,
  selectIsLoading,
  selectListOfTerms,
  selectReceiptModal,
  selectReceipts,
} from 'redux/invoice/selectors';
import {
  select_safsims_fees_delete,
  select_safsims_student_receipt_view,
} from 'redux/privileges/selectors';
import { createStructuredSelector } from 'reselect';
import styled from 'styled-components';
import { PRIVILEGES } from 'utils/privileges';
import { FIX_ANY } from 'utils/types';
import useDeleteOfflinePayment from '../hooks/useDeleteOfflinePayment';

const CardView = styled.div`
  color: #727272;
`;

const columns = [
  {
    title: 'ID',
    dataIndex: 'id',
    key: 'id',
  },
  {
    title: 'Full Name',
    dataIndex: 'fullname',
    key: 'fullname',
  },
  {
    title: 'Cost(₦)',
    dataIndex: 'cost',
    key: 'cost',
  },
  {
    title: 'Discount(₦)',
    dataIndex: 'discount',
    key: 'discount',
  },
  {
    title: 'Expected(₦)',
    dataIndex: 'expected',
    key: 'expected',
  },
  {
    title: 'Paid(₦)',
    dataIndex: 'paid',
    key: 'paid',
  },
  {
    title: 'Outstanding(₦)',
    dataIndex: 'outstanding',
    key: 'outstanding',
  },
  {
    title: 'Date of payment',
    dataIndex: 'date_of_payment',
    key: 'date_of_payment',
  },
  {
    title: 'Actions',
    dataIndex: '',
    key: 'operations',
  },
];

const OfflinePaymentOptions = ['CASH', 'BANK_DEPOSIT', 'POS'];

type PaymentHistoryProps = {
  sessionsInfo: FIX_ANY[];
  isLoading: boolean;
  receiptModal: boolean;
  receipts: FIX_ANY[];
  activeReceipt: FIX_ANY;
  schoolInfo: FIX_ANY;
  getSessions(): void;
  fetchPaymentReceipts: (data: {
    'student-id': string;
    'session-id'?: string;
    year?: number;
  }) => void;
  student_id: string;
  listOfTerms: FIX_ANY[];
  handleReceiptModal: (val: boolean) => void;
  setActiveReceipt: (data: FIX_ANY) => void;
  currentTerm: string;
  currentSession: string;
  allExistingTerms: FIX_ANY[];
  receiptView: boolean;
  deletePayment: boolean;
};

const PaymentHistory = ({
  sessionsInfo,
  isLoading,
  receiptModal,
  receipts,
  activeReceipt,
  schoolInfo,
  getSessions,
  fetchPaymentReceipts,
  student_id,
  listOfTerms,
  handleReceiptModal,
  setActiveReceipt,
  currentTerm,
  currentSession,
  allExistingTerms,
  receiptView,
  deletePayment,
}: PaymentHistoryProps) => {
  const [visibleReceipts, setVisibleReceipts] = useState<any[]>([]);

  const [selectedDate, setSelectedDate] = useState(() => ({
    date: moment().toISOString(),
    month: moment().format('MMMM').toUpperCase(),
    year: parseInt(moment().format('YYYY')),
  }));

  const isTermly = useIsTermlySetup();

  const {
    selectTermOptions,
    selectedTerm,
    sessionValue,
    setSelectTermOptions,
    setSelectedTerm,
    setSessionValue,
    groupedTermsBySessions,
  } = useGroupTermsBySessions({});

  useEffect(() => {
    getSessions();
    if (isTermly) {
      fetchPaymentReceipts({ 'student-id': student_id, 'session-id': sessionValue?.label });
    } else {
      fetchPaymentReceipts({ 'student-id': student_id, year: selectedDate?.year });
    }
  }, [
    student_id,
    sessionValue?.label,
    fetchPaymentReceipts,
    getSessions,
    isTermly,
    selectedDate?.year,
  ]);

  useEffect(() => {
    if (isTermly) {
      setVisibleReceipts(
        receipts?.filter(({ term }) => term.term_id === selectedTerm?.value?.term_id),
      );
    } else {
      setVisibleReceipts(receipts?.filter((receipt) => receipt?.month === selectedDate?.month));
    }
  }, [receipts, isTermly, selectedDate, selectedTerm]);

  const filterReceipt = (termId) => {
    let receiptArray: any[] = [];
    receiptArray = receipts.filter(({ term }) => term.term_id === selectedTerm?.value?.term_id);

    setVisibleReceipts(receiptArray);
  };

  const filterReceiptByMonth = (date) => {
    let receiptArray: any[] = [];
    receiptArray = receipts.filter((receipt) => receipt?.month === date?.month);

    setVisibleReceipts(receiptArray);
  };

  const photo = schoolInfo?.basic_school_information_dto?.logo;
  const schoolName = schoolInfo?.basic_school_information_dto?.school_name;

  const { loading, deleteOfflinePayment } = useDeleteOfflinePayment(() =>
    fetchPaymentReceipts({ 'student-id': student_id, 'session-id': sessionValue?.label }),
  );

  const pageOptions = [
    { value: 10, label: '10 Rows' },
    { value: 20, label: '20 Rows' },
    { value: 50, label: '50 Rows' },
  ];

  const { checkPermission } = usePermissions();

  return (
    <Box>
      <Box>
        {isTermly ? (
          <Box style={{ display: 'flex' }}>
            <Box>
              <Select
                placeholder="Select session"
                label={<Text size="9px">Session</Text>}
                style={{ width: '150px' }}
                spaceRight
                value={sessionValue}
                options={Object.keys(groupedTermsBySessions).map((item) => ({
                  label: item,
                  value: groupedTermsBySessions[item],
                }))}
                onChange={(e) => {
                  setSessionValue(e);
                  setSelectedTerm(null);
                  setSelectTermOptions(e.value);
                }}
              />
            </Box>
            <Box>
              <Select
                placeholder="Select term"
                label={<Text size="9px">Term</Text>}
                style={{ width: '150px' }}
                value={selectedTerm}
                options={selectTermOptions?.map((item) => ({
                  label: item?.school_term_definition?.name,
                  value: item,
                }))}
                onChange={(e) => {
                  setSelectedTerm(e);
                  filterReceipt(e.value.term_id);
                }}
              />
            </Box>
          </Box>
        ) : (
          <Box style={{ display: 'flex' }} margin="20px 0">
            <DatePicker
              label={<Text size="10px">Month/Year</Text>}
              hideDay
              value={selectedDate?.date}
              onDateChange={(date) => {
                const value = moment(date).startOf('month');
                setSelectedDate({
                  date: value.toISOString(),
                  month: value.format('MMMM').toUpperCase(),
                  year: parseInt(value.format('YYYY')),
                });
                filterReceiptByMonth(selectedDate);
              }}
            />
          </Box>
        )}
      </Box>

      <Box>
        {isLoading ? (
          <Box pad="150px 0">
            <Loader color={Theme.PrimaryColor} section />
          </Box>
        ) : (
          <Fragment>
            {visibleReceipts.length ? (
              <Fragment>
                <Table firstColBorder cellPad="12px 15px">
                  <table>
                    <thead>
                      <tr>
                        <th>Payment Method</th>
                        <th>{/* Item Name */}</th>
                        <th>{/* Quantity */}</th>
                        <th>Amount Paid</th>
                        <th>Payment Date</th>
                        <th>Payment Recorded By</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {visibleReceipts.map((item, index) => (
                        <>
                          <tr key={index}>
                            <td>
                              {' '}
                              <Text size="14px">
                                {item?.payment_method?.split('_').join(' ')}
                              </Text>{' '}
                            </td>
                            <td />
                            <td />
                            <td>
                              {' '}
                              <Text size="14px">
                                {' '}
                                <Currency amount={item.amount_paid} />{' '}
                              </Text>{' '}
                            </td>
                            <td>
                              {' '}
                              <Text size="14px">
                                {moment(item?.payment_date).format('YYYY-MM-DD')}
                              </Text>{' '}
                            </td>
                            <td>
                              {' '}
                              <Text size="14px">
                                {item?.payment_method === 'PAYSTACK' ||
                                item?.payment_method === 'STRIPE'
                                  ? ''
                                  : item?.created_by?.full_name}
                              </Text>
                            </td>
                            <td>
                              <PermissionChecker
                                permission={checkPermission([
                                  PRIVILEGES.STUDENT_RECEIPT_VIEW,
                                  PRIVILEGES.STUDENT_RECEIPT_VIEW2,
                                ])}
                              >
                                <Button
                                  pale
                                  onClick={() => {
                                    setActiveReceipt(item);
                                    handleReceiptModal(receiptModal);
                                  }}
                                >
                                  {' '}
                                  View Receipt{' '}
                                </Button>
                              </PermissionChecker>
                              <PermissionChecker permission={deletePayment}>
                                <Button
                                  onClick={() => deleteOfflinePayment(item.transaction_id)}
                                  style={{ cursor: 'pointer', marginLeft: '5px' }}
                                  color={Theme.PrimaryRed}
                                  size="10px"
                                  progress={loading}
                                  {...(!OfflinePaymentOptions.includes(item.payment_method) && {
                                    title: 'Online payments cannot be deleted',
                                  })}
                                  disabled={!OfflinePaymentOptions.includes(item.payment_method)}
                                >
                                  <i className="saf-trash" />
                                </Button>
                              </PermissionChecker>
                            </td>
                          </tr>
                          {/* nested row  */}
                          {item?.student_invoice_items &&
                            item?.student_invoice_items.map((item, index) => (
                              <tr key={index}>
                                <td />
                                <td>{item.payable_item.name}</td>
                                <td>{item.quantity}</td>
                                <td>
                                  <Currency amount={item?.unit_price * item?.quantity} />{' '}
                                </td>
                                <td />
                                <td />
                              </tr>
                            ))}
                        </>
                      ))}
                    </tbody>
                  </table>
                </Table>
              </Fragment>
            ) : (
              <EmptyState type="users" title="There are currently no records." />
            )}
          </Fragment>
        )}
      </Box>
      <ReceiptModal
        open={receiptModal}
        close={() => handleReceiptModal(receiptModal)}
        receipt={activeReceipt}
        photo={photo}
        schoolName={schoolName}
      />
    </Box>
  );
};

const mapStateToProps = createStructuredSelector({
  isLoading: selectIsLoading,
  listOfTerms: selectListOfTerms,
  receipts: selectReceipts,
  receiptModal: selectReceiptModal,
  activeReceipt: selectActiveReceipt,
  schoolInfo: selectSchoolInfo,
  sessionsInfo: selectSessionsInfo,
  currentTerm: selectCurrentTerm,
  currentSession: selectCurrentSession,
  allExistingTerms: selectAllExistingTerms,
  receiptView: select_safsims_student_receipt_view,
  deletePayment: select_safsims_fees_delete,
});

const mapDispatchToProps = (dispatch) => ({
  fetchPaymentReceipts: (data) => dispatch(fetchPaymentReceiptsStart(data)),
  getSessions: (data) => dispatch(getSessionStart(data)),
  handleReceiptModal: (data) => dispatch(handleReceiptModal(data)),
  setActiveReceipt: (data) => dispatch(setActiveReceipt(data)),
});

export default connect(mapStateToProps, mapDispatchToProps)(PaymentHistory);
