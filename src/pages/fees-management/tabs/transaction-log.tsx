import {
  Avatar,
  Box,
  Button,
  Datepicker,
  FlexiPagination,
  Grid,
  Input,
  Loader,
  Notify,
  Select,
  Table,
  Tag,
  Text,
} from '@flexisaf/flexibull2';
import EmptyFees from 'assets/emptyFees.svg';
import { Badge } from 'components/Badge';
import Currency from 'components/Currency';
import { CustomEmptyState } from 'components/EmptyState';
import { default as MonthlyDatePicker } from 'components/datepicker';
import { Theme } from 'config/theme';
import ExcelJS from 'exceljs';
import saveAs from 'file-saver';
import useIsTermlySetup from 'general-hooks/useIsTermlySetup';
import useTransactionLogs from 'hooks/useTransactionLogs';
import moment from 'moment';
import RetryTransaction from 'pages/parents/school-fees/modals/retryTransaction';
import { Fragment, useEffect, useMemo, useState } from 'react';
import { connect } from 'react-redux';
import { selectTermStartDate } from 'redux/configuration/selector';
import { getTransactionLogStart } from 'redux/invoice/actions';
import {
  selectLogLoader,
  selectTotalLog,
  selectTransactionLogDetails,
} from 'redux/invoice/selectors';
import { createStructuredSelector } from 'reselect';
import { FIX_ANY } from 'utils/types';
import { nameOrder } from 'utils/utils';
import { Wrapper } from '../../../components/filterWrapper/wrapper';
import TransactionDetailsModal from '../modals/transaction_details_modal';

const columns = [
  {
    title: 'Child',
    dataIndex: 'child',
    key: 'child',
  },
  {
    title: 'Date Created',
    dataIndex: 'date_created',
    key: 'date_created',
  },
  {
    title: 'Amount Paid',
    dataIndex: 'amount',
    key: 'amount',
  },
  {
    title: 'Payment Method',
    dataIndex: 'payment_method',
    key: 'payment_method',
  },
  {
    title: 'Status',
    dataIndex: 'payment_status',
    key: 'payment_status',
  },
  {
    title: 'Actions',
    dataIndex: '',
    key: 'operations',
  },
];

// Excel export columns - exclude Actions column
const excelColumns = [
  { header: 'Student Name', key: 'child', width: 30 },
  { header: 'Date Created', key: 'date_created', width: 20 },
  { header: 'Amount Paid', key: 'amount', width: 15 },
  { header: 'Payment Method', key: 'payment_method', width: 15 },
  { header: 'Status', key: 'payment_status', width: 15 },
  { header: 'Student ID', key: 'student_id', width: 15 },
  { header: 'Class', key: 'class', width: 15 },
  { header: 'Term', key: 'term', width: 15 },
  { header: 'Transaction Ref', key: 'safsims_transaction_ref', width: 30 },
];

const pageOptions = [
  { value: 10, label: '10 Rows' },
  { value: 20, label: '20 Rows' },
  { value: 50, label: '50 Rows' },
];

const paymentMethodOptions = [
  {
    label: 'CASH',
    value: 'CASH',
  },
  {
    label: 'POS',
    value: 'POS',
  },
  {
    label: 'BANK DEPOSIT',
    value: 'BANK_DEPOSIT',
  },
  {
    label: 'FLUTTERWAVE',
    value: 'FLUTTERWAVE',
  },
  {
    label: 'PAYSTACK',
    value: 'PAYSTACK',
  },
  {
    label: 'BANK TRANSFER',
    value: 'BANK_TRANSFER',
  },
  {
    label: 'STRIPE',
    value: 'STRIPE',
  },
];

type DataType = {
  start_date: string;
  end_date: string;
  page_param: {
    limit: number;
    offset: number;
  };
  payment_status?: string;
  payment_method?: string;
  search_text?: string;
};

type TransactionLogEntry = {
  id: any;
  student_id: any;
  class: string;
  profile_picture: any;
  child: string;
  session: any;
  term: any;
  date_created: any;
  amount: any;
  payment_method: any;
  payment_status: any;
  invoice_items: any;
  approved_by: any;
  safsims_transaction_ref: any;
  student: any;
};

type TransactionProps = {
  logLoader: boolean;
  transactionLogDetails: FIX_ANY[];
  getTransactionLog: (data: DataType) => void;
  termStartDate: string;
  totalLogs: number;
};

const TransactionLog = ({
  logLoader,
  transactionLogDetails,
  getTransactionLog,
  termStartDate,
  totalLogs,
}: TransactionProps) => {
  const page_param = {
    limit: 10,
    offset: 0,
  };

  const start = termStartDate
    ? moment(termStartDate).format('YYYY-MM-DD')
    : moment(new Date()).format('YYYY-MM-DD');

  const [end_date, setEndDate] = useState(() => moment(new Date()).format('YYYY-MM-DD'));
  const [start_date, setStartDate] = useState(start);
  const data: DataType = {
    start_date,
    end_date,
    page_param,
  };

  const [datePickerValue, setDatePickerValue] = useState<any | null>(null);
  const [requestData, saveRequestData] = useState(data);
  const [transactionSummary, setTransactionSummary] = useState({});
  const [modal, setModal] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const { fetchAllTransactionLogs, isLoading } = useTransactionLogs();

  useEffect(() => {
    getTransactionLog(requestData);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [requestData]);

  const logs = useMemo(
    () =>
      transactionLogDetails?.map((log) => {
        const { transaction, invoice_items } = log;
        const {
          id,
          student,
          amount,
          date_created,
          payment_method,
          payment_status,
          term,
          approved_by,
          safsims_transaction_ref,
        } = transaction ?? {};
        return {
          id,
          student_id: student?.student_id,
          class: `${student.class_level_name} ${student.arm_name}`,
          profile_picture: student?.profile_picture,
          child: nameOrder({ data: student }),
          session: term?.session_id,
          term: term?.term_name,
          date_created,
          amount,
          payment_method,
          payment_status,
          invoice_items,
          approved_by,
          safsims_transaction_ref,
          student,
        };
      }) ?? [],
    [transactionLogDetails],
  );

  const filterByDateRange = (e) => {
    if (e !== null) {
      const newStart = moment(e[0]).format('YYYY-MM-DD');
      const newEnd = moment(e[1]).format('YYYY-MM-DD');
      setStartDate(newStart);
      setEndDate(newEnd);
      setDatePickerValue(e);
      saveRequestData((prev) => ({ ...prev, start_date: newStart, end_date: newEnd }));
    } else {
      setDatePickerValue(e);
      saveRequestData((prev) => ({
        ...prev,
        start_date: moment(termStartDate).format('YYYY-MM-DD'),
        end_date: moment().format('YYYY-MM-DD'),
      }));
    }
  };

  const filterByMonths = (date) => {
    setSelectedDate(moment(date).startOf('month').toISOString());
    saveRequestData((prev) => ({
      ...prev,
      start_date: moment(date).startOf('month').format('YYYY-MM-DD'),
      end_date: moment(date).endOf('month').format('YYYY-MM-DD'),
    }));
  };

  const removeStatusCallback = () => {
    const newPayload = { ...requestData };
    delete newPayload.payment_status;
    saveRequestData(newPayload);
  };

  const removeMethodCallback = () => {
    const newPayload = { ...requestData };
    delete newPayload.payment_method;
    saveRequestData(newPayload);
  };

  const filterByStatus = (data) => {
    saveRequestData((prev) => ({ ...prev, payment_status: data.payment_status }));
  };

  const filterByPaymentMethod = (data) => {
    saveRequestData((prev) => ({ ...prev, payment_method: data.payment_method }));
  };

  const searchCallBack = (data) => {
    saveRequestData((prev) => ({ ...prev, search_text: data.search }));
  };

  const paginationCallBack = (data) => {
    saveRequestData((prev) => ({ ...prev, page_param: data }));
  };

  const handleTransactionDetails = (id) => {
    const data = logs?.filter((log) => {
      return log.id === id;
    })[0];
    setTransactionSummary(data);
    setModal(true);
  };

  const [statusTagValue, setStatusTagValue] = useState({ label: 'Select status', value: '' });
  const [paymentTagValue, setPaymentTagValue] = useState({ label: 'Payment method', value: '' });
  const [selectedDate, setSelectedDate] = useState<string>(moment().toISOString());

  const resetTag = (tag) => {
    if (tag === 'status') setStatusTagValue({ label: 'Select status', value: '' });
    if (tag === 'method') setPaymentTagValue({ label: 'Payment method', value: '' });
  };

  const isTermly = useIsTermlySetup();

  const [openRetryTransactionModal, setOpenRetryTransactionModal] = useState<any>(null);

  // Function to download transaction logs as Excel
  const downloadTransactionLogs = async () => {
    try {
      setIsDownloading(true);

      // Use the hook to fetch all transaction logs
      const allLogs = await fetchAllTransactionLogs({
        start_date: requestData.start_date,
        end_date: requestData.end_date,
        ...(requestData.payment_status && { payment_status: requestData.payment_status }),
        ...(requestData.payment_method && { payment_method: requestData.payment_method }),
        ...(requestData.search_text && { search_text: requestData.search_text }),
      });

      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet('Transaction Logs');

      worksheet.columns = excelColumns;

      const headerRow = worksheet.getRow(1);
      headerRow.font = { bold: true };
      headerRow.alignment = { vertical: 'middle', horizontal: 'center' };

      if (!allLogs?.length) {
        Notify('No transaction logs available to download', { status: 'warning' });
        setIsDownloading(false);
        return;
      }

      allLogs.forEach((log) => {
        const formattedAmount = log.amount ? `₦${parseFloat(log.amount).toLocaleString('en')}` : '';
        const formattedDate = log.date_created
          ? moment(log.date_created).format('DD/MM/YYYY HH:mm')
          : '';

        worksheet.addRow({
          child: log.child || '',
          date_created: formattedDate,
          amount: formattedAmount,
          payment_method: log.payment_method || '',
          payment_status: log.payment_status || '',
          student_id: log.student_id || '',
          class: log.class || '',
          term: log.term || '',
          safsims_transaction_ref: log.safsims_transaction_ref || '',
        });
      });

      worksheet.columns.forEach((column) => {
        column.width = column.width || 15;
      });

      worksheet.eachRow((row, rowNumber) => {
        if (rowNumber > 1) {
          row.eachCell((cell) => {
            cell.alignment = { vertical: 'middle' };
            cell.border = { top: { style: 'thin' }, bottom: { style: 'thin' } };
          });
        }
      });

      const startDateStr = moment(requestData.start_date).format('DD-MM-YYYY');
      const endDateStr = moment(requestData.end_date).format('DD-MM-YYYY');
      let fileName = `Transaction_Logs_${startDateStr}_to_${endDateStr}`;

      if (requestData.payment_status) {
        fileName += `_Status-${requestData.payment_status}`;
      }
      if (requestData.payment_method) {
        fileName += `_Method-${requestData.payment_method}`;
      }
      if (requestData.search_text) {
        fileName += `_Search-${requestData.search_text}`;
      }

      const buffer = await workbook.xlsx.writeBuffer();
      saveAs(new Blob([buffer], { type: 'application/octet-stream' }), `${fileName}.xlsx`);
      Notify(`Download complete: ${allLogs.length} transaction records exported`, {
        position: 'top-right',
        status: 'success',
      });
    } catch (error) {
      Notify('Failed to download transaction logs', { status: 'error' });
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <Wrapper
      render={(
        handlePagination,
        changePageSize,
        search,
        currentPage,
        pageSize,
        filter,
        allFilters,
        removeTag,
      ) => {
        const filtersKeys: any[] = [];

        // Define tag renderers
        const statusTag = (arr) => {
          filtersKeys.push('payment_status');
          return (
            <Tag
              key={`tag-${arr.key}`}
              onClose={() => {
                removeTag(arr);
                resetTag('status');
                removeStatusCallback();
              }}
              round
              spaceRight
            >
              Status: {arr.val}
            </Tag>
          );
        };

        const methodTag = (arr) => {
          filtersKeys.push('payment_method');
          return (
            <Tag
              key={`tag-${arr.key}`}
              onClose={() => {
                removeTag(arr);
                resetTag('method');
                removeMethodCallback();
              }}
              round
              spaceRight
            >
              Payment Method: {arr.val}
            </Tag>
          );
        };

        return (
          <Fragment>
            <Grid
              default="minmax(auto, 400px) minmax(auto, 200px) minmax(auto, 250px) auto minmax(auto, 120px)"
              sm="1fr"
            >
              <Input
                name="search"
                placeholder="Search by name"
                onKeyUp={(e) => search(e, searchCallBack)}
                spaceTop
              />
              <Select
                placeholder="select status"
                spaceTop
                style={{ width: '100%' }}
                value={statusTagValue}
                options={[
                  {
                    label: 'Successful',
                    value: 'SUCCESSFUL',
                  },
                  {
                    label: 'Pending',
                    value: 'PENDING',
                  },
                ]}
                onChange={(e) => {
                  filter(e, 'payment_status', filterByStatus);
                  setStatusTagValue(e);
                }}
              />
              <Select
                placeholder="Payment method"
                spaceTop
                value={paymentTagValue}
                options={paymentMethodOptions.map((option) => {
                  return {
                    label: option.label,
                    value: option.value,
                  };
                })}
                onChange={(e) => {
                  filter(e, 'payment_method', filterByPaymentMethod);
                  setPaymentTagValue(e);
                }}
              />
              {!isTermly ? (
                <Box>
                  <MonthlyDatePicker
                    label="month/year"
                    hideDay
                    value={selectedDate}
                    onDateChange={(date) => filterByMonths(date)}
                  />
                </Box>
              ) : (
                <div style={{ zIndex: 2 }}>
                  <Datepicker
                    label="Start date "
                    label2="End date"
                    range
                    onChange={(e) => filterByDateRange(e)}
                    value={datePickerValue}
                    spaceTop
                  />
                </div>
              )}

              <Box style={{ display: 'flex', alignItems: 'flex-end', paddingBottom: '5px' }}>
                <Button
                  iconLeft={<i className="saf-fi-rr-download" />}
                  onClick={downloadTransactionLogs}
                  progress={isDownloading || isLoading}
                  disabled={isDownloading || logLoader || isLoading || !logs?.length}
                >
                  Download
                </Button>
              </Box>
            </Grid>

            {allFilters && allFilters.length > 0 && (
              <Box pad="30px 0px 10px 0px">
                {allFilters.map((arr) => {
                  if (arr.key === 'payment_status') {
                    return statusTag(arr);
                  } else if (arr.key === 'payment_method') {
                    return methodTag(arr);
                  } else {
                    return null;
                  }
                })}
              </Box>
            )}

            {logLoader || isLoading ? (
              <Box pad="150px 0">
                <Loader color={Theme.PrimaryColor} section />
              </Box>
            ) : (
              <Fragment>
                {!logs?.length ? (
                  <CustomEmptyState
                    image={EmptyFees}
                    title="Your log is empty"
                    info="No transaction has been logged"
                  />
                ) : (
                  <>
                    <Table naked hasShadow striped cellPad="12px 15px">
                      <table>
                        <thead>
                          <tr>
                            {columns &&
                              columns.map((elem, index) => {
                                return <th key={elem.key ? elem.key : index}>{elem.title}</th>;
                              })}
                          </tr>
                        </thead>
                        <tbody>
                          {logs?.map((elem, index) => {
                            const id = elem.id;
                            return (
                              <tr key={index}>
                                <td key="child" data-label="child">
                                  <Box display="inline-flex" style={{ alignItems: 'center' }}>
                                    <Avatar
                                      round
                                      src={elem.profile_picture}
                                      name={elem.child}
                                      size="30px"
                                    />
                                    <Box style={{ marginLeft: '10px' }}>
                                      <Text block>{elem.child}</Text>
                                      <Text color={Theme.PrimaryColor} size="10px">
                                        {elem.student_id}
                                      </Text>
                                    </Box>
                                  </Box>
                                </td>
                                <td key="date_created" data-label="date_created">
                                  {moment(elem.date_created).format('DD/MM/YYYY - HH:MM')}
                                </td>
                                <td key="amount_paid" data-label="amount_paid">
                                  {' '}
                                  <Text>
                                    <Currency amount={elem.amount} />
                                  </Text>
                                </td>
                                <td key="payment_method" data-label="payment_method">
                                  {elem.payment_method?.split('_').join(' ')}
                                </td>
                                <td key="payment_status" data-label="payment_status">
                                  {elem.payment_status === 'SUCCESSFUL' ? (
                                    <Badge color={Theme.PrimaryGreen} label="Successful" />
                                  ) : elem.payment_status === 'PENDING' ? (
                                    <Badge color={Theme.PrimaryOrange} label="Pending" />
                                  ) : (
                                    <Badge color={Theme.PrimaryRed} label="Failed" />
                                  )}
                                </td>
                                <td key="action" data-label="action">
                                  <Button
                                    onClick={() => handleTransactionDetails(id)}
                                    color={Theme.PrimaryFontColor}
                                    height={35}
                                  >
                                    View Details
                                  </Button>
                                  {elem?.payment_status?.toUpperCase() === 'PENDING' && (
                                    <Button
                                      color={Theme.PrimaryFontColor}
                                      fontColor={Theme.PrimaryFontColor}
                                      pale
                                      onClick={() => setOpenRetryTransactionModal(elem)}
                                      height={35}
                                      style={{ marginLeft: '5px' }}
                                    >
                                      Re-Query
                                    </Button>
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </Table>
                    <Box pad="20px">
                      <FlexiPagination
                        pageCounts={pageOptions}
                        itemsDisplayed
                        total={totalLogs}
                        pageSize={pageSize}
                        onChange={(page) => handlePagination(page, paginationCallBack)}
                        changePageSize={(pageSize) => changePageSize(pageSize, paginationCallBack)}
                        current={currentPage}
                      />
                    </Box>
                  </>
                )}
              </Fragment>
            )}
            <TransactionDetailsModal
              open={modal}
              close={() => setModal(false)}
              details={transactionSummary}
            />
            {openRetryTransactionModal?.id && (
              <RetryTransaction
                open={openRetryTransactionModal?.id ? true : false}
                close={() => setOpenRetryTransactionModal(null)}
                item={openRetryTransactionModal}
                callback={() => getTransactionLog(requestData)}
              />
            )}
          </Fragment>
        );
      }}
    />
  );
};

const mapStateToProps = createStructuredSelector({
  transactionLogDetails: selectTransactionLogDetails,
  logLoader: selectLogLoader,
  termStartDate: selectTermStartDate,
  totalLogs: selectTotalLog,
});

const mapDispatchToProps = (dispatch) => ({
  getTransactionLog: (data) => dispatch(getTransactionLogStart(data)),
});

export default connect(mapStateToProps, mapDispatchToProps)(TransactionLog);
