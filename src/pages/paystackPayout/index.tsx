import {
  Badge,
  Box,
  Checkbox,
  Datepicker,
  FlexiPagination,
  Grid,
  Loader,
  PageTitle,
  Select,
  Table,
  Text,
} from '@flexisaf/flexibull2';
import EmptyFolder from 'assets/folderEmpty.svg';
import Currency from 'components/Currency';
import { CustomEmptyState } from 'components/EmptyState';
import { Theme } from 'config/theme';
import moment from 'moment';
import { useState } from 'react';
import { SelectOptionType } from 'utils/types';
import { usePaystackPayoutGet } from './hooks/usePaystackPayoutGet';

const PaystackPayout = () => {
  const [selectedStatus, setSelectedStatus] = useState<SelectOptionType>();
  const [dateDataRange, setDateDataRange] = useState<any>();

  const {
    payouts,
    loading,
    refetch,
    limit,
    offset,
    setOffset,
    setLimit,
    totalElements,
    setPageable,
    page,
    pageOptions,
    searchText,
    debouncedSearchText,
    setSearchText,
  } = usePaystackPayoutGet({
    status: selectedStatus?.value,
    startDate: moment(dateDataRange?.[0]).format('YYYY-MM-DD'),
    endDate: moment(dateDataRange?.[1]).format('YYYY-MM-DD'),
  });

  const statusOptions = [
    { label: 'Successful', value: 'success' },
    { label: 'Processing', value: 'processing' },
    { label: 'Pending', value: 'pending' },
    { label: 'Failed', value: 'failed' },
  ];
  return (
    <div>
      <Box>
        <PageTitle>
          <Text size={Theme.H6}>Expenses</Text>
        </PageTitle>

        <div>
          <Grid default="minmax(auto, 150px)  auto max-content max-content" sm="1fr">
            <Select
              placeholder="Select status"
              spaceRight
              width="100%"
              isClearable
              value={selectedStatus}
              options={statusOptions}
              onChange={(e) => setSelectedStatus(e)}
            />
            <Box />
            <Box>
              <Datepicker
                range
                block
                onChange={(val) => setDateDataRange(val)}
                value={dateDataRange}
                placeholder="Select date range"
                style={{ width: '375px' }}
              />
            </Box>
          </Grid>
        </div>

        {loading ? (
          <Box pad="150px 0">
            <Loader color={Theme.PrimaryColor} section />
          </Box>
        ) : payouts?.length ? (
          <div>
            <Table striped naked hasShadow cellPad="12px 15px">
              <table>
                <thead>
                  <tr>
                    <th>
                      <Checkbox size="15px" />
                    </th>
                    <th>Date</th>
                    <th>Amount</th>
                    <th>Reference No.</th>
                  </tr>
                </thead>
                <tbody>
                  {payouts?.map?.((payout, index) => {
                    return (
                      <>
                        <tr key={index}>
                          <td style={{ width: '5%' }}>
                            {' '}
                            <Checkbox size="15px" />
                          </td>
                          <td>
                            <Text>
                              {moment(payout?.settlement_date).format('MMM DD, YYYY, HH:mm A')}
                            </Text>
                          </td>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                              <Currency amount={payout?.total_amount} />
                              {payout?.status === 'success' ? (
                                <Badge color={Theme.PrimaryGreen} label="Succeeded" />
                              ) : (
                                <Badge color={Theme.PrimaryRed} label="Failed" />
                              )}
                            </div>
                          </td>
                          <td>
                            <Text>{payout?.id}</Text>
                          </td>
                        </tr>
                      </>
                    );
                  })}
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
          </div>
        ) : (
          <CustomEmptyState
            image={EmptyFolder}
            title="Nothing to see here"
            info="You have no data to display here."
          />
        )}
      </Box>
    </div>
  );
};

export default PaystackPayout;
