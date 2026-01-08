import {
  Avatar,
  Badge,
  Box,
  Button,
  EmptyState,
  FlexiPagination,
  Grid,
  Loader,
  PageTitle,
  Select,
  Table,
  Text,
} from '@flexisaf/flexibull2';

import Currency from 'components/Currency';
import { default as MonthlyDatePicker } from 'components/datepicker';
import { DatePicker } from 'components/datepicker/CustomDatepicker';
import { Theme } from 'config/theme';
import useIsTermlySetup from 'general-hooks/useIsTermlySetup';
import useTagManager from 'general-hooks/useTagManager';
import { SchoolFeesTransactionDto } from 'generated';
import moment from 'moment';
import { useEffect, useState } from 'react';
import Media from 'react-media';
import { useSelector } from 'react-redux';
import { selectCurrentTermObject, selectSchoolInfo } from 'redux/configuration/selector';
import { selectCurrentUser } from 'redux/users/selectors';
import { nameOrder } from 'utils/utils';
import useSingleReceiptFetch from '../hooks/useSingleReceiptFetch';
import useTransactionsByParentFetch from '../hooks/useTransactionsByParentFetch';
import ReceiptModal from '../school-fees/modals/receipt';
import RetryTransaction from '../school-fees/modals/retryTransaction';
import TransactionHistoryMobile from './mobile-view';

type IOption = {
  value: null | string;
  label: string;
};

const STATUS_OPTION = [
  { value: null, label: 'All' },
  { value: 'SUCCESSFUL', label: 'Successful' },
  { value: 'PENDING', label: 'Pending' },
  { value: 'FAILED', label: 'Failed' },
];

const TransactionHistory = () => {
  const user = useSelector(selectCurrentUser);
  const currentTerm = useSelector(selectCurrentTermObject);
  const currentUser = useSelector(selectCurrentUser);
  const { submitPushEvent } = useTagManager();

  const schoolInfo = useSelector(selectSchoolInfo);
  const photo = schoolInfo?.basic_school_information_dto?.logo;
  const schoolName = schoolInfo?.basic_school_information_dto?.school_name;

  const [status, setStatus] = useState<IOption>({ value: null, label: 'All' });
  const [activeTransaction, setActiveTransaction] = useState<SchoolFeesTransactionDto | undefined>(
    undefined,
  );

  useEffect(() => {
    if (currentUser?.parent_id) {
      submitPushEvent('parentPaymentHistoryView', 'PARENT');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [fetchId, setFetchId] = useState<string | undefined>(undefined);
  const {
    receipt,
    loading: loadingReceipt,
    setReceipt,
  } = useSingleReceiptFetch({
    id: fetchId,
  });

  const [showReceipt, setShowReceipt] = useState<boolean>(false);
  const [retry, setRetry] = useState<boolean>(false);

  const viewReceipt = (id: string) => {
    setFetchId(id);
    setShowReceipt(true);
  };

  const handleRetry = (transaction: SchoolFeesTransactionDto) => {
    setActiveTransaction(transaction);
    setRetry(true);
  };

  const [dateData, setDateData] = useState<any>([undefined, moment()]);
  const [selectedDate, setSelectedDate] = useState<string>(moment().toISOString());

  const filterParams = {
    parentId: user?.parent_id,
  };

  const isTermly = useIsTermlySetup();

  if (isTermly && dateData[0] && dateData[1] && dateData[1] > dateData[0]) {
    filterParams['min'] = dateData[0];
    filterParams['max'] = dateData[1];
  }

  if (!isTermly && selectedDate) {
    filterParams['min'] = moment(selectedDate).startOf('month');
    filterParams['max'] = moment(selectedDate).endOf('month');
  }

  if (status?.value) {
    filterParams['status'] = status.value;
  }

  const {
    loading,
    transactions,
    refetchTransactions,
    limit,
    setOffset,
    setLimit,
    totalElements,
    page,
    pageOptions,
  } = useTransactionsByParentFetch(filterParams);

  const renderStatusFilter = () => {
    return (
      <Select
        label="Status"
        block
        placeholder="Select status"
        options={STATUS_OPTION}
        onChange={(elem) => setStatus(elem)}
        style={{ width: '200px' }}
      />
    );
  };

  return (
    <>
      <Media query="(max-width: 480px)">
        {(matches) => {
          return matches ? (
            <TransactionHistoryMobile
              transactions={transactions}
              setDateData={setDateData}
              dateData={dateData}
              fetchId={fetchId}
              handleRetry={handleRetry}
              loadingReceipt={loadingReceipt}
              loadingTransactions={loading}
              viewReceipt={viewReceipt}
              paginationProps={{ pageOptions, totalElements, limit, setOffset, setLimit, page }}
              statusFilter={renderStatusFilter}
              selectedDate={selectedDate}
              setSelectedDate={setSelectedDate}
            />
          ) : (
            <>
              <Box pad="30px 36px">
                <PageTitle>
                  <Text size={Theme.H6}> Transaction History </Text>
                </PageTitle>

                <Box>
                  <Grid default="max-content max-content max-content">
                    {!isTermly ? (
                      <Box style={{ display: 'flex' }} margin="20px 0">
                        <MonthlyDatePicker
                          label="month/year"
                          hideDay
                          value={selectedDate}
                          onDateChange={(date) =>
                            setSelectedDate(moment(date).startOf('month').toISOString())
                          }
                        />
                      </Box>
                    ) : (
                      <Box style={{ display: 'flex', padding: '0' }} width="400px">
                        <Box pad="0 5px">
                          <DatePicker
                            width="100%"
                            label="Start Date"
                            onChange={(val) => setDateData((prev) => [moment(val), prev[1]])}
                            value={dateData[0]?.isValid() ? dateData[0] : undefined}
                          />
                        </Box>
                        <Box pad="0 0">
                          <DatePicker
                            width="100%"
                            label="End Date"
                            onChange={(val) => setDateData((prev) => [prev[0], moment(val)])}
                            value={dateData[1]?.isValid() ? dateData[1] : undefined}
                          />
                        </Box>
                      </Box>
                    )}
                    <Box pad="22px 0" margin="0 0 0 20px">
                      {renderStatusFilter()}
                    </Box>
                    {/* <Box>
                      <Checkbox
                        checked={showAll}
                        onChange={(e) => {
                          e.stopPropagation();
                          if (e.target.checked) {
                            setShowAll(true);
                          } else {
                            setShowAll(false);
                          }
                        }}
                        size="20px"
                        label={'Show all'}
                      />
                    </Box> */}
                  </Grid>
                  {loading ? (
                    <>
                      <Box pad="150px 0px">
                        <Loader section color={Theme.PrimaryColor} />
                      </Box>
                    </>
                  ) : transactions?.length ? (
                    <>
                      <Table striped cellPad="15px 20px">
                        <table className="hidden-print">
                          <thead>
                            <tr>
                              <th>S/N</th>
                              <th>Child</th>
                              <th>Referrence Number</th>
                              <th>Term - Session</th>
                              <th>Amount Paid (₦)</th>
                              <th>Date</th>
                              <th>Status</th>
                              <th></th>
                            </tr>
                          </thead>
                          <tbody>
                            {transactions?.map((item, index) => (
                              <tr key={item.id}>
                                <td>{index + 1}</td>
                                <td>
                                  <Box display="flex" style={{ alignItems: 'center' }}>
                                    <Avatar
                                      round
                                      src={item.student?.profile_picture}
                                      size="30px"
                                      name={nameOrder({ data: item.student })}
                                    />
                                    <Text style={{ marginLeft: '10px' }}>
                                      {nameOrder({ data: item.student })}
                                    </Text>
                                  </Box>
                                </td>
                                <td> {item.id} </td>
                                <td>
                                  {item.term?.term_name} - {item.term?.session_id}
                                </td>
                                <td>
                                  <Currency amount={item.amount || 0} />
                                </td>
                                <td> {moment(item.payment_date).format('llll')}</td>
                                <td>
                                  {item.payment_status === 'SUCCESSFUL' && (
                                    <Badge color={Theme.PrimaryGreen} label="Successful" />
                                  )}
                                  {item.payment_status === 'FAILED' && (
                                    <Badge color={Theme.PrimaryRed} label="Failed" />
                                  )}
                                  {item.payment_status === 'PENDING' && (
                                    <Badge color={Theme.PrimaryOrange} label="Pending" />
                                  )}
                                </td>
                                <td>
                                  {item.payment_status === 'SUCCESSFUL' && (
                                    <Button
                                      height={30}
                                      color={Theme.PrimaryFontColor}
                                      fontColor={Theme.PrimaryFontColor}
                                      pale
                                      onClick={() => viewReceipt(item.id!)}
                                      progress={loadingReceipt && fetchId === item.id}
                                    >
                                      <Text size="11px">View receipt</Text>
                                    </Button>
                                  )}
                                  {item.payment_status === 'PENDING' && (
                                    <Button
                                      height={30}
                                      color={Theme.PrimaryFontColor}
                                      fontColor={Theme.PrimaryFontColor}
                                      pale
                                      onClick={() => handleRetry(item)}
                                    >
                                      <Text size="11px">Retry</Text>
                                    </Button>
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </Table>
                      <FlexiPagination
                        pageCounts={pageOptions}
                        itemsDisplayed
                        total={totalElements}
                        pageSize={limit}
                        onChange={(page) => setOffset(page - 1)}
                        changePageSize={({ value }) => setLimit(value)}
                        current={page}
                      />
                    </>
                  ) : (
                    <>
                      <Box>
                        <EmptyState
                          type="documents"
                          title="There are no transactions for the selected date."
                        />
                      </Box>
                    </>
                  )}
                </Box>
              </Box>
            </>
          );
        }}
      </Media>
      {receipt && (
        <ReceiptModal
          open={showReceipt}
          close={() => {
            setShowReceipt(false);
            setFetchId(undefined);
            setReceipt(undefined);
            document.body.style.overflow = 'auto';
          }}
          receipt={receipt}
          photo={photo}
          schoolName={schoolName}
        />
      )}

      {retry && (
        <RetryTransaction
          open={retry}
          close={() => {
            setActiveTransaction(undefined);
            setRetry(!retry);
          }}
          item={activeTransaction}
          callback={refetchTransactions}
        />
      )}
    </>
  );
};

export default TransactionHistory;
