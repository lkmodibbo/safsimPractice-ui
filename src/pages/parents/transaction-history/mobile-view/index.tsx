import {
  Avatar,
  Badge,
  Box,
  Button,
  FlexiPagination,
  Grid,
  Loader,
  PageTitle,
  Spacer,
  Text,
} from '@flexisaf/flexibull2';
import Currency from 'components/Currency';
import { default as MonthlyDatePicker } from 'components/datepicker';
import { DatePicker } from 'components/datepicker/CustomDatepicker';
import { Theme } from 'config/theme';
import useIsTermlySetup from 'general-hooks/useIsTermlySetup';
import { SchoolFeesTransactionDto } from 'generated';
import moment from 'moment';
import { useState } from 'react';
import { nameOrder } from 'utils/utils';

interface IProps {
  transactions: SchoolFeesTransactionDto[];
  dateData: any[];
  setDateData: (data: any) => void;
  fetchId?: string;
  loadingReceipt?: boolean;
  loadingTransactions?: boolean;
  viewReceipt: (id: string) => void;
  handleRetry: (transaction: SchoolFeesTransactionDto) => void;
  paginationProps: any;
  statusFilter: () => JSX.Element;
  selectedDate: any;
  setSelectedDate: (val: any) => void;
}

const TransactionHistoryMobile = (props: IProps) => {
  const [showFilter, setShowFilter] = useState<boolean>(false);

  const {
    setDateData,
    dateData,
    transactions,
    handleRetry,
    viewReceipt,
    loadingReceipt,
    fetchId,
    paginationProps,
    loadingTransactions,
    statusFilter,
    selectedDate,
    setSelectedDate,
  } = props;

  const { pageOptions, totalElements, limit, setOffset, setLimit, page } = paginationProps;

  const isTermly = useIsTermlySetup();

  return (
    <Box pad="0 0 80px 0">
      <PageTitle>
        <Text size={Theme.H6}> Transaction History </Text>
      </PageTitle>
      {/* filters */}
      <Box pad="10px 20px">
        <Grid sm="1fr 1fr" alignItems="center">
          <div />
          <Box align="right">
            <Button
              pale
              color="rgba(0, 0, 0, 0)"
              fontColor={Theme.PrimaryColor}
              onClick={() => setShowFilter(!showFilter)}
              iconLeft={<i className="saf-filter" style={{ fontSize: '15px' }} />}
            >
              {showFilter ? 'Hide filter' : 'Filter list'}
            </Button>
          </Box>
        </Grid>
      </Box>
      {showFilter ? (
        <Box
          style={{
            borderTop: `1px solid ${Theme.PrimaryBorderColor}`,
            borderBottom: `1px solid ${Theme.PrimaryBorderColor}`,
          }}
        >
          <Box
            pad="10px 20px"
            margin="10px 0"
            style={{
              borderBottom: `1px solid ${Theme.PrimaryBorderColor}`,
            }}
          >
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
              <Box style={{ display: 'flex', marginTop: '20px' }} width="100%">
                <Box pad="0 5px 0 0">
                  <DatePicker
                    label="Select Range"
                    onChange={(val) => setDateData((prev) => [moment(val), prev[1]])}
                    value={dateData[0]?.isValid() ? dateData[0] : undefined}
                  />
                </Box>
                <Box pad="22px 0">
                  <DatePicker
                    onChange={(val) => setDateData((prev) => [prev[0], moment(val)])}
                    value={dateData[1]?.isValid() ? dateData[1] : undefined}
                  />
                </Box>
              </Box>
            )}
          </Box>
          <Box pad="10px 20px">
            <Box style={{ display: 'flex', marginTop: '20px' }} width="100%">
              {statusFilter()}
            </Box>
          </Box>
        </Box>
      ) : null}
      {/* card list */}
      <Box pad="20px">
        {loadingTransactions ? (
          <>
            <Box pad="150px 0px">
              <Loader section color={Theme.PrimaryColor} />
            </Box>
          </>
        ) : (
          <>
            {transactions.length > 0 ? (
              transactions.map((item) => (
                <Box
                  key={item.id}
                  style={{
                    border: `1px solid ${Theme.PrimaryBorderColor}`,
                    borderRadius: Theme.SecondaryRadius,
                    marginBottom: '20px',
                  }}
                >
                  <Box
                    pad="20px 15px"
                    display="flex"
                    style={{
                      borderBottom: `1px solid ${Theme.PrimaryBorderColor}`,
                      alignItems: 'center',
                    }}
                  >
                    <Box width="60%" display="flex" style={{ alignItems: 'center' }}>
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
                    <Box width="40%" align="right">
                      {item.payment_status === 'SUCCESSFUL' && (
                        <Badge color={Theme.PrimaryGreen} label="Successful" />
                      )}
                      {item.payment_status === 'FAILED' && (
                        <Badge color={Theme.PrimaryRed} label="Failed" />
                      )}
                      {item.payment_status === 'PENDING' && (
                        <Badge color={Theme.PrimaryOrange} label="Pending" />
                      )}
                    </Box>
                  </Box>
                  <Box pad="10px 20px">
                    <Grid sm="1fr">
                      <Box margin="10px 0">
                        <Text uppercase block size="10px">
                          Referrence Number
                        </Text>
                        <Spacer space={6} />
                        <Text>{item.id}</Text>
                      </Box>
                    </Grid>
                    <Grid sm="1fr 1fr">
                      <Box margin="10px 0">
                        <Text uppercase block size="10px">
                          Term - Session
                        </Text>
                        <Spacer space={6} />
                        <Text>
                          {item.term?.term_name} - {item.term?.session_id}
                        </Text>
                      </Box>
                      <Box margin="10px 0">
                        <Text uppercase block size="10px">
                          Amount
                        </Text>
                        <Spacer space={6} />
                        <Text>
                          <Currency amount={item.amount || 0} />
                        </Text>
                      </Box>
                    </Grid>
                    <Grid sm="1fr">
                      <Box margin="10px 0">
                        <Text uppercase block size="10px">
                          Date
                        </Text>
                        <Spacer space={6} />
                        <Text>{moment(item.payment_date).format('llll')}</Text>
                      </Box>
                    </Grid>
                  </Box>
                  <Box
                    pad="20px 15px"
                    align="center"
                    style={{
                      borderTop: `1px solid ${Theme.PrimaryBorderColor}`,
                      alignItems: 'center',
                    }}
                  >
                    {item.payment_status === 'SUCCESSFUL' && (
                      <Button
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
                        color={Theme.PrimaryFontColor}
                        fontColor={Theme.PrimaryFontColor}
                        pale
                        onClick={() => handleRetry(item)}
                      >
                        <Text size="11px">Retry Payment</Text>
                      </Button>
                    )}
                  </Box>
                </Box>
              ))
            ) : (
              <Box pad="20px 0 40px">
                <Box
                  style={{
                    border: `1px solid ${Theme.PrimaryBorderColor}`,
                    borderRadius: Theme.SecondaryRadius,
                    padding: '30px 20px',
                    backgroundColor: '#fff',
                  }}
                >
                  <Box align="center" pad="20px 0">
                    <i
                      className="saf-receipt-2"
                      style={{ fontSize: '60px', color: Theme.PrimaryGrey }}
                    />
                  </Box>
                  <Box align="center" pad="10px 0">
                    <Text block bold size="18px">
                      No Transaction Records
                    </Text>
                    <Spacer space={10} />
                    <Text block color={Theme.PrimaryGrey}>
                      There are no payment transactions available for the selected period.
                    </Text>
                  </Box>
                </Box>
              </Box>
            )}
          </>
        )}
        {transactions.length > 0 && (
          <FlexiPagination
            pageCounts={pageOptions}
            itemsDisplayed
            total={totalElements}
            pageSize={limit}
            onChange={(page) => setOffset(page - 1)}
            changePageSize={({ value }) => setLimit(value)}
            current={page}
          />
        )}
      </Box>
    </Box>
  );
};

export default TransactionHistoryMobile;
