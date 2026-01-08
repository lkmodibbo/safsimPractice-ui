import {
  Box,
  Button,
  DropDown,
  FlexiPagination,
  Grid,
  Input,
  Loader,
  Table,
} from '@flexisaf/flexibull2';
import { Fragment, useMemo, useState } from 'react';

import { Theme } from 'config/theme';

import { MessageDto } from 'generated';
import { useNotificationGet } from './hooks/useNotification.service';
import CreateNotificationModal from './modals/CreateNotification';
import ViewNotificationModal from './modals/ViewNotification';

import PosthogFeedbackWidget from 'components/posthogFeedbackWidget';
import usePermissions from 'general-hooks/usePermissions';
import { useNavigate } from 'react-router-dom';
import { NPS_ID } from 'utils/constants';
import { PRIVILEGES } from 'utils/privileges';
import { renderChannelList, renderEmailList, renderNotificationStatus } from './style';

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
    title: 'Start Date',
    dataIndex: 'startDate',
    key: 'startDate',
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

export const NotificationConfiguration = (): JSX.Element => {
  const history = useNavigate();

  const {
    isLoading,
    notificationContent,
    searchText,
    totalElements,
    page,
    limit,
    setOffset,
    setLimit,
    setSearchText,
    refetch,
    reset,
  } = useNotificationGet();

  const [openCreateModal, setOpenCreateModal] = useState<boolean>(false);
  const [editMode, setEditMode] = useState<boolean>(false);
  const [openViewModal, setOpenViewModal] = useState<boolean>(false);
  const [notificationData, setNotificationData] = useState<MessageDto>({});
  const list = notificationContent;

  const { checkPermission } = usePermissions();
  const messageNotificationCreate_P = useMemo(
    () => checkPermission(PRIVILEGES.MESSAGE_NOTIFICATION_CREATE),
    [checkPermission],
  );

  const messageUpdate_P = useMemo(
    () => checkPermission(PRIVILEGES.MESSAGE_NOTIFICATION_UPDATE),
    [checkPermission],
  );

  const { onOpenFeedback, FeedbackModal } = PosthogFeedbackWidget({
    id: NPS_ID,
    type: 'NPS',
    time_ms: 5000,
    question: 'How likely are you to recommend SAFSIMS to other schools?',
  });
  const handleCreateCallback = () => {
    setSearchText('');
    reset();
    onOpenFeedback();
  };

  const handleOpenCreateModal = () => {
    history('/notification/create');
  };
  const handleOpenEditModal = (data: MessageDto): void => {
    history(`/notification/edit/${data?.id}`);
  };

  const handleMenuClick = (elem: MessageDto) => {
    return [
      {
        onClick: () => {
          setOpenViewModal(true);
          setNotificationData(elem);
        },
        label: 'View More',
        iconLeft: 'saf-eye',
        privilege: true,
      },
      {
        onClick: () => handleOpenEditModal(elem),
        label: 'Edit Schedule',
        iconLeft: 'saf-edit-2',
        privilege:
          elem?.channels?.find((channel) => channel?.name === 'SMS') && messageUpdate_P
            ? false
            : true,
      },
    ].filter(({ privilege }) => privilege === true);
  };

  return (
    <Fragment>
      <Box margin="0 0 18px 0">
        <Grid
          default="minmax(auto, 400px)  minmax(auto, 300px) auto max-content max-content"
          sm="1fr"
        >
          <Input
            name="search"
            placeholder="Search by notification title"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
          />
          <Box>
            {/* <Select
              block
              //   value={statusTagValue}
              placeholder="Select status"
              options={[
                { label: 'Active', value: 'ACTIVE' },
                { label: 'Inactive', value: 'INACTIVE' },
                { label: 'All', value: '' },
              ]}
            /> */}
          </Box>
          <Box />
          {messageNotificationCreate_P && (
            <Button onClick={() => handleOpenCreateModal()}>Add Notification</Button>
          )}
        </Grid>

        {isLoading ? (
          <Box pad="150px 0">
            <Loader color={Theme.PrimaryColor} section />
          </Box>
        ) : (
          <Fragment>
            <Table
              naked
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
                    return (
                      <tr key={index}>
                        <td key="title" data-label="title">
                          {elem.title}
                        </td>
                        <td key="recipients" data-label="recipients">
                          <Box display="flex" style={{ alignitems: 'center' }}>
                            {elem?.recipients && renderEmailList(elem.recipients, 2)}
                          </Box>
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
                        <td key="type" data-label="type">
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
                              <Box
                                round
                                background={Theme.PrimaryFade}
                                fontColor={Theme.PrimaryGrey}
                                pad="2px 5px"
                              >
                                <i className="saf-more" />
                              </Box>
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
      {openCreateModal ? (
        <CreateNotificationModal
          open={openCreateModal}
          onClose={() => setOpenCreateModal(false)}
          callBack={handleCreateCallback}
          notificationData={notificationData}
          editMode={editMode}
        />
      ) : null}

      {openViewModal ? (
        <ViewNotificationModal
          open={openViewModal}
          onClose={() => setOpenViewModal(false)}
          item={notificationData}
        />
      ) : null}

      <FeedbackModal />
    </Fragment>
  );
};
