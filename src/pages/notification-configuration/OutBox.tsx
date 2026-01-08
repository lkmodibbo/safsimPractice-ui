import {
  Box,
  Button,
  DropDown,
  FlexiPagination,
  Grid,
  Input,
  Loader,
  Table,
  Text,
} from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { Fragment, useState } from 'react';
import { renderChannelList, renderEmailList, renderNotificationStatus } from './style';

import { MessageDto } from 'generated';
import { useOutboxGet } from './hooks/useNotification.service';
import ViewNotificationModal from './modals/ViewNotification';
import ViewRecipientModal from './modals/viewRecipient';

const columns = [
  {
    title: 'Title',
    dataIndex: 'title',
    key: 'title',
  },
  {
    title: 'Recipient',
    dataIndex: 'recipient',
    key: 'recipient',
  },
  {
    title: 'Channel',
    dataIndex: 'media',
    key: 'media',
  },
  {
    title: 'Type',
    dataIndex: 'type',
    key: 'type',
  },
  {
    title: 'Date',
    dataIndex: 'Date',
    key: 'Date',
  },
  {
    title: 'Status',
    dataIndex: 'status',
    key: 'status',
  },
  {
    title: 'Actions',
    dataIndex: '',
    key: 'operations',
  },
];

const pageOptions = [
  { value: 10, label: '10 Rows' },
  { value: 20, label: '20 Rows' },
  { value: 50, label: '50 Rows' },
];

const OutBox = (): JSX.Element => {
  const [openViewModal, setOpenViewModal] = useState<boolean>(false);
  const [openRecipientModal, setOpenRecipientModal] = useState<boolean>(false);
  const [notificationData, setNotificationData] = useState<MessageDto>({});
  const {
    isLoading,
    outboxContent,
    searchText,
    totalElements,
    page,
    limit,
    setOffset,
    setLimit,
    setSearchText,
    reset,
  } = useOutboxGet();

  const handleMenuClick = (elem: MessageDto) => {
    return [
      {
        onClick: () => {
          setNotificationData(elem);
          setOpenViewModal(true);
        },
        label: 'View More',
        iconLeft: 'saf-eye',
        privilege: true,
      },
      {
        onClick: () => {
          setNotificationData(elem);
          setOpenRecipientModal(true);
        },
        label: 'Delivery Report',
        iconLeft: 'saf-receipt-text',
        privilege: true,
      },
    ];
  };

  return (
    <Fragment>
      <Box margin="0 0 18px 0">
        <Grid default="max-content auto max-content" md="max-content auto max-content" sm="1fr">
          <Input
            name="search"
            placeholder="Search by notification title"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            width="300px"
          />
          <Box />
          <Button
            // plain
            color="#fff"
            fontColor={Theme.PrimaryColor}
            onClick={() => reset()}
            title="reFreseh"
            icon={<i className="saf-refresh" />}
          >
            {' '}
            <Text> Refresh </Text>{' '}
          </Button>
        </Grid>

        {isLoading ? (
          <Box pad="150px 0">
            <Loader color={Theme.PrimaryColor} section />
          </Box>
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
                  {outboxContent?.map((elem, index) => {
                    return (
                      <tr key={index}>
                        <td key="title" data-label="title">
                          <b>{elem.title}</b>
                        </td>
                        <td key="recipients" data-label="recipients">
                          {elem?.recipients && renderEmailList(elem.recipients, 2)}
                        </td>
                        <td key="channels" data-label="channels">
                          {renderChannelList(elem?.channels ? elem.channels : [])}
                        </td>
                        <td key="type" data-label="type">
                          {elem?.type && elem.type.replace('_', ' ')}
                          <br />
                          {elem?.type === 'RECURRING' && (
                            <i style={{ fontSize: '10px' }}>
                              Interval: {elem?.frequency} <span className="saf-repeate-music" />{' '}
                            </i>
                          )}
                        </td>
                        <td key="date" data-label="date">
                          {`${elem.start_date} ${elem.time}`}
                          <br />
                          {elem.type === 'RECURRING' && (
                            <i style={{ fontSize: '10px' }}>Last: {elem.last_sent_date} </i>
                          )}
                        </td>
                        <td key="status" data-label="status">
                          {elem.status && renderNotificationStatus(elem.status)}
                        </td>
                        <td key="action" data-label="action">
                          <DropDown
                            label={
                              <Button
                                color={Theme.PrimaryFade}
                                fontColor={Theme.PrimaryGrey}
                                pad="0 10px"
                                icon={<i className="saf-more" />}
                              />
                            }
                            menuAlign="bottom right"
                            menuList={handleMenuClick(elem)}
                          />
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
      {openViewModal ? (
        <ViewNotificationModal
          open={openViewModal}
          onClose={() => setOpenViewModal(false)}
          item={notificationData}
        />
      ) : null}

      {openRecipientModal ? (
        <ViewRecipientModal
          open={openRecipientModal}
          onClose={() => setOpenRecipientModal(false)}
          item={notificationData}
        />
      ) : null}
    </Fragment>
  );
};

export default OutBox;
