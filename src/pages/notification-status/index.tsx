import {
  Box,
  Button,
  Datepicker,
  EmptyState,
  FlexiPagination,
  Grid,
  Input,
  Loader,
  PageTitle,
  Select,
  Table,
  Text,
} from '@flexisaf/flexibull2';
import { Fragment, useState } from 'react';
import useMessageLogService from './hooks/useMessageLogService';

import { Theme } from 'config/theme';
import moment from 'moment';

import { renderChannelList, renderNotificationStatus } from './style';

const columns = [
  {
    title: 'Recipient',
    dataIndex: 'recipient',
    key: 'recipient',
  },
  {
    title: 'User Type',
    dataIndex: 'userType',
    key: 'userType',
  },
  {
    title: 'Channel',
    dataIndex: 'media',
    key: 'media',
  },
  {
    title: 'Sent To',
    dataIndex: 'to',
    key: 'to',
  },
  {
    title: 'Date/Time Sent',
    dataIndex: 'dateSent',
    key: 'dateSent',
  },
  {
    title: 'Status',
    dataIndex: 'status',
    key: 'status',
  },
];

const pageOptions = [
  { value: 10, label: '10 Rows' },
  { value: 20, label: '20 Rows' },
  { value: 50, label: '50 Rows' },
];

export const NotificationStatus = () => {
  const [status, setStatus] = useState({});
  const [userType, setUserType] = useState({});
  const [channel, setChannel] = useState({});
  const [dateDataRange, setDateDataRange] = useState<any>('');
  const {
    loading,
    messageLog,
    searchText,
    setSearchText,
    limit,
    setLimit,
    setOffset,
    page,
    totalElements,
    pageOptions,
  } = useMessageLogService(status, userType, channel, dateDataRange);

  const [advanceFilter, setFilter] = useState(false);
  const toggleAdvancedFilter = () => {
    setFilter(!advanceFilter);
  };

  const list = messageLog.content ? messageLog.content : [];

  const handleStatus = (e) => {
    setStatus(e);
  };
  const handleUserType = (e) => {
    setUserType(e);
  };
  const handleChannel = (e) => {
    setChannel(e);
  };

  return (
    <Fragment>
      <Box pad="30px 36px">
        <PageTitle>
          {' '}
          <Text bold size={Theme.H6}>
            Notification Delivery Status
          </Text>{' '}
        </PageTitle>
        <Box margin="0 0 18px 0">
          <Grid
            default="minmax(auto, 400px)  minmax(auto, 300px) auto max-content max-content"
            sm="1fr"
          >
            <Input
              name="search"
              placeholder="Search by name & ID"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
            />
            <Box>
              <Select
                block
                placeholder="Select status"
                options={[
                  { label: 'All', value: '' },
                  { label: 'Sent', value: 'SENT' },
                  { label: 'Pending', value: 'PENDING' },
                  { label: 'Delivered', value: 'DELIVERED' },
                  { label: 'Read', value: 'READ' },
                  { label: 'Failed', value: 'FAILED' },
                ]}
                onChange={(e) => handleStatus(e)}
              />
            </Box>
            <Box />
            <Button
              pale
              iconLeft={<i className="saf-filter" style={{ fontSize: '15px' }} />}
              onClick={toggleAdvancedFilter}
            >
              {' '}
              Advance filter{' '}
            </Button>
          </Grid>
          {advanceFilter ? (
            <Box
              pad="30px 0"
              margin="15px 0"
              style={{
                borderTop: '1px dashed #d1d1d1',
                borderBottom: '1px dashed #d1d1d1',
              }}
            >
              <Grid
                default="minmax(auto, 400px)  minmax(auto, 300px) auto max-content max-content"
                sm="1fr"
              >
                <Select
                  block
                  placeholder="Select user type"
                  options={[
                    { label: 'Parent', value: 'PARENT' },
                    { label: 'Staff', value: 'STAFF' },
                  ]}
                  onChange={(e) => handleUserType(e)}
                />
                <Select
                  block
                  placeholder="Select channel"
                  options={[
                    { label: 'WhatsApp', value: 'WHATSAPP' },
                    { label: 'Email', value: 'EMAIL' },
                  ]}
                  onChange={(e) => handleChannel(e)}
                />
                <Datepicker
                  range
                  block
                  label={
                    <Text size="10px" color={Theme.PrimaryGrey}>
                      Start date / End date
                    </Text>
                  }
                  onChange={(val) => setDateDataRange(val)}
                  value={dateDataRange}
                  spaceTop="50px"
                  style={{ width: '375px', marginTop: '2px' }}
                />
              </Grid>
            </Box>
          ) : null}

          {loading ? (
            <Box pad="150px 0">
              <Loader color={Theme.PrimaryColor} section />
            </Box>
          ) : !list?.length ? (
            <EmptyState type="documents" title="Sorry, there are no records." />
          ) : (
            <Fragment>
              <Table
                striped
                cellPad="12px 15px"
                style={{
                  paddingBottom: '100px',
                  marginBottom: '-150px',
                }}
              >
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
                    {list.map((elem, index) => {
                      const modified = elem.last_modified
                        ? moment(elem.last_modified).format('YYYY-MM-DD')
                        : '';
                      const modified_sent = elem.date_sent
                        ? moment(elem.date_sent).format('YYYY-MM-DD')
                        : '';
                      const modified_time = elem.date_sent
                        ? moment(elem.date_sent).format('h:mm:ss a')
                        : '';

                      return (
                        <tr key={index}>
                          <td key="recipients" data-label="recipients">
                            <Box
                              display="inline-flex"
                              style={{
                                alignItems: 'center',
                                cursor: 'pointer',
                              }}
                            >
                              <Box style={{ marginLeft: '10px' }}>
                                <Text block>
                                  {elem.recipient?.full_name ? elem.recipient.full_name : 'UNKNOWN'}
                                </Text>
                                <Text color={Theme.PrimaryColor}>{elem.recipient?.custom_id}</Text>
                              </Box>
                            </Box>
                          </td>
                          <td key="userType" data-label="userType">
                            {elem.recipient?.user_type}
                          </td>
                          <td key="channels" data-label="channels">
                            {renderChannelList(
                              elem?.message_channel_type ? elem.message_channel_type : '',
                            )}
                          </td>
                          <td key="to" data-label="to">
                            {elem?.to}
                          </td>
                          <td key="dateSent" data-label="dateSent">
                            {modified_sent}
                            <br />
                            <span style={{ fontSize: '10px' }}>
                              Time: {modified_time} <span className="saf-clock" />{' '}
                            </span>
                          </td>
                          <td key="status" data-label="status">
                            {elem.status && renderNotificationStatus(elem.status)}{' '}
                            <div style={{ lineHeight: '1rem' }}> {modified}</div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </Table>
              <Box pad="20px" margin="40px 0 0 0">
                <FlexiPagination
                  pageCounts={pageOptions}
                  itemsDisplayed
                  total={totalElements}
                  pageSize={limit}
                  onChange={(page) => setOffset(page - 1)}
                  changePageSize={({ value }) => setLimit(value)}
                  current={page}
                />
              </Box>
            </Fragment>
          )}
        </Box>
      </Box>
    </Fragment>
  );
};

export default NotificationStatus;
