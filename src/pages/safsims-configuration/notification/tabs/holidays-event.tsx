import { Box, Button, Grid, Loader, Select, Spacer, Table, Tag, Text } from '@flexisaf/flexibull2';
import EmptryEvent from 'assets/event-empty.svg';
import { CustomEmptyState } from 'components/EmptyState';
import { Theme } from 'config/theme';
import useAllTermsGet from 'general-hooks/term-hooks/useAllTermsGet';
import usePermissions from 'general-hooks/usePermissions';
import moment from 'moment';
import { useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  handleActivityData,
  handleActivityModal,
  handleDeleteActivityModal,
} from 'redux/configuration/actions';
import {
  selectActivityData,
  selectActivityModal,
  selectClassLevelsList,
  selectCurrentTermObject,
  selectDeleteActivityModal,
} from 'redux/configuration/selector';
import styled from 'styled-components';
import { PRIVILEGES } from 'utils/privileges';
import { SelectOptionType } from 'utils/types';
import useActivityGet from '../hooks/useActivityGet';
import CreateActivity, { EventType } from '../modals/createActivity';
import DeleteActivity from '../modals/deleteActivity';

const Panel = styled(Box)`
  margin-top: 38px;
  border-radius: ${Theme.SecondaryRadius} ${Theme.SecondaryRadius} 0 0;
  border: 1px solid ${Theme.PrimaryBorderColor};
  position: sticky;
  bottom: 0;
  height: auto;
  background-color: #fff;
  display: flex;

  .studentList {
    width: 100%;
    height: 100%;
    position: relative;

    & .flexi-select {
      height: 60px;
      border-right: 1px solid ${Theme.PrimaryBorderColor};
      box-shadow: none;
      & .flexi__control {
        border: none;
        box-shadow: none;
        /* border-right: 1px solid ${Theme.PrimaryBorderColor}; */
      }
    }

    & .flexi-input {
      height: 60px;
      width: 220px;
      border: none;
      box-shadow: none;
    }

    & table {
      font-family: arial, sans-serif;
      border-collapse: collapse;
      width: 100%;

      & td,
      th {
        border: 1px solid ${Theme.PrimaryBorderColor};
        border-bottom: none;
        text-align: left;
        padding: 20px 12px;

        &:first-child {
          border-left: none;
        }
        &:last-child {
          border-right: none;
        }

        /* &:nth-child(3) {
          width: 20%;
        } */
      }

      & th {
        font-weight: 400;
        border-top: none;
      }

      & tr:nth-child(even) {
        background-color: ${Theme.PrimaryFade};
      }
    }
  }
  .classList {
    width: 40%;
    background-color: #fafafa;
    height: 100%;
    border-radius: 0 ${Theme.SecondaryRadius} 0 0;
  }
`;

const HolidayEvents = () => {
  const [editEvent, setEditEvent] = useState(false);
  const [selectedClass, setSelectedClass] = useState<SelectOptionType>();

  const classLevelsList = useSelector(selectClassLevelsList);

  const currentTermInfo = useSelector(selectCurrentTermObject);

  const activityData = useSelector(selectActivityData);
  const activityModal = useSelector(selectActivityModal);
  const deleteModal = useSelector(selectDeleteActivityModal);

  const [selectedTerm, setSelectedTerm] = useState<SelectOptionType>({
    label: `${currentTermInfo.school_term_definition?.term_definition?.description} ${currentTermInfo?.session}`,
    value: currentTermInfo,
  });

  const { terms } = useAllTermsGet({});

  const allClassLevelsIds = classLevelsList?.map((level) => level?.id);

  const dispatch = useDispatch();
  const format = 'YYYY-MM-DD';
  const startDate = selectedTerm?.value?.start_date
    ? moment(selectedTerm?.value?.start_date).format(format)
    : undefined;
  const endDate = selectedTerm?.value?.end_date
    ? moment(selectedTerm?.value?.end_date).format(format)
    : undefined;

  const { dataLoading, activities, fetchActivities } = useActivityGet({
    startDate,
    endDate,
  });

  const handleEditEventModal = (id) => {
    const activity = activities?.find((activity) => activity?.id === id);
    dispatch(handleActivityData(activity));
    dispatch(handleActivityModal(true));
    setEditEvent(true);
  };

  const handleDeleteEventModal = (id) => {
    const activity = activities?.find((activity) => activity?.id === id);
    dispatch(handleActivityData(activity));
    dispatch(handleDeleteActivityModal(!deleteModal));
  };

  const handleModalClose = () => {
    dispatch(handleActivityModal(false));
    setEditEvent(false);
  };

  const filtered = activities?.filter((item) =>
    item?.class_levels?.find((x) => x?.class_level_id === selectedClass?.value),
  );

  const { checkPermission } = usePermissions();

  const calendarCreate_P = useMemo(
    () => checkPermission(PRIVILEGES.CALENDAR_CREATE),
    [checkPermission],
  );

  const calendarDelete_P = useMemo(
    () => checkPermission(PRIVILEGES.CALENDAR_DELETE),
    [checkPermission],
  );

  const calendarEdit_P = useMemo(
    () => checkPermission(PRIVILEGES.CALENDAR_EDIT),
    [checkPermission],
  );

  return (
    <Box>
      {dataLoading ? (
        <Box pad="150px 0">
          <Loader color={Theme.PrimaryColor} section />
        </Box>
      ) : (
        <Box>
          <Panel>
            <div className="studentList">
              <Box pad="20px" style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}>
                <Text block uppercase size="10px">
                  {/* {selectedTerm?.value?.school_term_definition?.name} */}
                  Current Term
                </Text>
                <Spacer />
                <Text size="18px">
                  {selectedTerm?.value?.school_term_definition?.name}{' '}
                  <Text size="12px">
                    {' '}
                    - {selectedTerm?.value?.session?.name || selectedTerm?.value?.session}{' '}
                  </Text>{' '}
                </Text>
              </Box>
              <Box style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}>
                <Grid default="max-content auto max-content " alignItems="center" gap="0">
                  <Select
                    placeholder="Select class"
                    options={classLevelsList?.map((item) => {
                      return {
                        label: item?.short_name,
                        value: item?.id,
                      };
                    })}
                    isClearable
                    onChange={(e) => setSelectedClass(e)}
                  />
                  <Select
                    placeholder="Select term"
                    options={terms.map((item) => {
                      return {
                        label: `${item?.school_term_definition?.term_definition?.description} ${item?.session?.id}`,
                        value: item,
                      };
                    })}
                    value={selectedTerm}
                    onChange={(e) => setSelectedTerm(e)}
                  />
                  <Box align="right" width="100%" vAlign pad="0 20px 0 0">
                    {calendarCreate_P && (
                      <Button
                        spaceLeft="40px"
                        spaceRight
                        onClick={() => dispatch(handleActivityModal(!activityModal))}
                      >
                        {' '}
                        Add activity{' '}
                      </Button>
                    )}
                  </Box>
                  <Box />
                </Grid>
              </Box>
              {activities?.length ? (
                <Box>
                  <Table
                    striped
                    cellPad="12px 15px"
                    style={{
                      // marginBottom: '100px',
                      marginTop: '0px',
                      borderRadius: '0px',
                      borderTop: '0px',
                      borderRight: 'none',
                      borderLeft: 'none',
                    }}
                  >
                    <table>
                      <tr>
                        <th>S/N</th>
                        <th style={{ width: '12%' }}>Activity</th>
                        <th>Date</th>
                        <th>Time</th>
                        <th>Type</th>
                        <th style={{ width: '30%' }}>Assigned Class</th>
                        <th>Action</th>
                      </tr>
                      {(selectedClass ? filtered : activities)?.map((activity, index) => (
                        <tr>
                          <td>{index + 1}</td>
                          <td>
                            <Box display="flex" style={{ alignItems: 'center' }}>
                              <Text style={{ marginLeft: '10px' }}>{activity?.name}</Text>
                            </Box>
                          </td>
                          <td>
                            <i className="saf-calendar-1" style={{ marginRight: '3px' }} />
                            <Text>
                              {moment(activity?.start_date).format('MMM Do, YYYY')} -{' '}
                              {moment(activity?.end_date).format('MMM Do, YYYY')}
                            </Text>
                            {/* <Tag
                            color={Theme.PrimaryFontColor}
                            solid
                            spaceRight
                            style={{ borderRadius: '5px' }}
                          >
                            <i className="saf-calendar-1" style={{ marginRight: '3px' }} />
                            <Text>
                              {moment(activity?.start_date).format('MMM Do, YYYY')} -{' '}
                              {moment(activity?.end_date).format('MMM Do, YYYY')}
                            </Text>
                          </Tag> */}
                          </td>
                          <td>
                            <i className="saf-clock" style={{ marginRight: '3px' }} />
                            {activity?.all_day
                              ? 'All day'
                              : `
                          ${moment(activity?.start_date).format('h:mm A')} -
                          ${moment(activity?.end_date).format('h:mm A')}`}
                          </td>
                          <td>
                            {activity?.event_type === EventType.ACTIVITY ? (
                              <Tag
                                color="#ECDBFE"
                                fontColor={Theme.PrimaryFontColor}
                                solid
                                spaceRight
                                style={{ borderRadius: '5px' }}
                              >
                                <Text>Event</Text>
                              </Tag>
                            ) : (
                              <Tag
                                color="#FBDEC8"
                                fontColor={Theme.PrimaryFontColor}
                                solid
                                spaceRight
                                style={{ borderRadius: '5px' }}
                              >
                                <Text>Holiday</Text>
                              </Tag>
                            )}
                          </td>
                          <td>
                            {allClassLevelsIds.length === activity?.class_levels?.length ? (
                              <Tag
                                color={Theme.PrimaryBorderColor}
                                fontColor={Theme.PrimaryFontColor}
                                solid
                                spaceRight
                                style={{ borderRadius: '5px' }}
                              >
                                All Classes
                              </Tag>
                            ) : (
                              activity?.class_levels?.map((level) => (
                                <Tag
                                  color={Theme.PrimaryBorderColor}
                                  fontColor={Theme.PrimaryFontColor}
                                  solid
                                  spaceRight
                                  style={{ borderRadius: '5px', marginBottom: '10px' }}
                                >
                                  {allClassLevelsIds.length === activity?.class_levels?.length
                                    ? 'All Classes'
                                    : level?.short_name}
                                </Tag>
                              ))
                            )}
                          </td>
                          <td>
                            {calendarDelete_P && (
                              <Button
                                pale
                                color={Theme.PrimaryRed}
                                fontColor={Theme.PrimaryRed}
                                spaceRight
                                onClick={() => handleDeleteEventModal(activity?.id)}
                              >
                                {' '}
                                Delete{' '}
                              </Button>
                            )}
                            {calendarEdit_P && (
                              <Button
                                pale
                                color="#0066F5"
                                fontColor="#0066F5"
                                onClick={() => handleEditEventModal(activity?.id)}
                              >
                                {' '}
                                Edit{' '}
                              </Button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </table>
                  </Table>
                </Box>
              ) : (
                <Box>
                  <CustomEmptyState
                    image={EmptryEvent}
                    title="Nothing to see here"
                    info={`No calendar event for ${selectedTerm?.value?.school_term_definition?.name} - ${selectedTerm?.value?.session?.name} has been created, 
                              click the button below to get started`}
                    action={
                      calendarCreate_P ? (
                        <Button onClick={() => dispatch(handleActivityModal(!activityModal))}>
                          Add activity
                        </Button>
                      ) : null
                    }
                  />
                </Box>
              )}
            </div>
          </Panel>
        </Box>
      )}
      <CreateActivity
        open={activityModal}
        close={() => handleModalClose()}
        currentTerm={selectedTerm}
        editEvent={editEvent}
        activityData={activityData}
        setEditEvent={setEditEvent}
        fetchActivities={() =>
          fetchActivities({
            startDate,
            endDate,
          })
        }
      />
      <DeleteActivity
        open={deleteModal}
        close={() => dispatch(handleDeleteActivityModal(!deleteModal))}
        activityData={activityData}
        callback={() =>
          fetchActivities({
            startDate,
            endDate,
          })
        }
      />
    </Box>
  );
};

export default HolidayEvents;
