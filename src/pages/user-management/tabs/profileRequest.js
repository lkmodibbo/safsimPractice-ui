import { Box, Button, DropDown, EmptyState, Loader, Table, Tag, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import moment from 'moment';
import { Img } from 'pages/staff-management/styles';
import { Fragment, useEffect } from 'react';
import Media from 'react-media';
import { connect } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { fetchStaffEditRequestsStart, handleViewEditRequest } from 'redux/users/actions';
import {
  selectCurrentUser,
  selectEditRequests,
  selectIsLoading,
  selectLoading,
  selectTotalEditRequests,
} from 'redux/users/selectors';
import { createStructuredSelector } from 'reselect';
import { mobileMaxWidth, nameOrder } from 'utils/utils';

const columns = [
  {
    title: 'Staff',
    dataIndex: 'staff',
    key: 'staff',
  },
  {
    title: 'Date Created',
    dataIndex: 'date_created',
    key: 'date_created',
  },
  {
    title: 'Status',
    dataIndex: 'status',
    key: 'status',
  },
  {
    title: 'Action',
    dataIndex: '',
    key: 'operations',
  },
];

const UserProfileRequestTab = (props) => {
  const { profileEditRequests, fetchRequests, handleEditRequestAction, loading, total, user } =
    props;
  const history = useNavigate();

  useEffect(() => {
    fetchRequests(user?.id);
  }, [user]);

  const viewRequest = (id) => {
    const request = profileEditRequests.filter((item) => {
      return item.request_id === id;
    })[0];
    handleEditRequestAction(request);
    history(`/view-request/${encodeURIComponent(id)}`);
  };

  return (
    <Box>
      <Box margin="0 0 18px 0">
        {loading ? (
          <Box pad="150px 0">
            <Loader color={Theme.PrimaryColor} section />
          </Box>
        ) : (
          <Fragment>
            <Media queries={{ mobileView: { maxWidth: mobileMaxWidth } }}>
              {({ mobileView }) =>
                mobileView ? (
                  <>
                    <Box>
                      {profileEditRequests &&
                        profileEditRequests.map((elem, index) => {
                          const id = elem.staff.staff_id;
                          const status = elem.approval_status;
                          const staffName = nameOrder({ data: elem.staff });
                          const profile_pic = elem.staff.profile_pic;
                          const request_id = elem.request_id;
                          const created_at = moment(elem.date_created).format('YYYY-MM-DD');

                          return (
                            <Box
                              key={`${index}-${id}`}
                              margin="0 0 10px 0"
                              style={{
                                background: `#FFF`,
                                border: `0.5px solid ${Theme.PrimaryBorderColor}`,
                                borderRadius: Theme.SecondaryRadius,
                              }}
                            >
                              <Box display="flex" pad="10px">
                                <Box display="inline-flex" style={{ alignItems: 'center' }}>
                                  <Img src={profile_pic} />
                                  <Box style={{ marginLeft: '10px' }}>
                                    <Text block>{staffName}</Text>
                                    <Text color={Theme.PrimaryColor}>{id}</Text>
                                  </Box>
                                </Box>
                                <span style={{ margin: 'auto 0 auto auto' }}>
                                  {status?.toLowerCase() === 'declined' ? (
                                    <Tag pad="0 20px" color={Theme.PrimaryRed}>
                                      Declined
                                    </Tag>
                                  ) : status?.toLowerCase() === 'approved' ? (
                                    <Tag pad="0 20px" color={Theme.PrimaryGreen}>
                                      Approved
                                    </Tag>
                                  ) : (
                                    <Tag pad="0 20px" color={Theme.PrimaryGrey}>
                                      Pending
                                    </Tag>
                                  )}
                                </span>
                              </Box>
                              <Box
                                pad="10px"
                                display="flex"
                                style={{
                                  background: `${Theme.PrimaryBorderColor}80`,
                                  alignItems: 'center',
                                }}
                              >
                                <Text>
                                  <i className="saf-clock" />
                                  {created_at}
                                </Text>
                                <Button
                                  onClick={() => viewRequest(request_id)}
                                  color={Theme.PrimaryColor}
                                  pad="0 20px"
                                  pale
                                  style={{ marginLeft: 'auto' }}
                                >
                                  View Request
                                </Button>
                              </Box>
                            </Box>
                          );
                        })}
                    </Box>
                  </>
                ) : (
                  <>
                    {' '}
                    <Table striped cellPad="12px 15px">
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
                          {profileEditRequests &&
                            profileEditRequests.map((elem, index) => {
                              const id = elem.staff.staff_id;
                              const status = elem.approval_status;
                              const staffName = nameOrder({ data: elem.staff });
                              const profile_pic = elem.staff.profile_pic;
                              const request_id = elem.request_id;
                              const created_at = moment(elem.date_created).format('YYYY-MM-DD');
                              return (
                                <tr key={index}>
                                  <td key="staff" data-label="staff" style={{ width: '50%' }}>
                                    <Box display="inline-flex" style={{ alignItems: 'center' }}>
                                      <Img src={profile_pic} />
                                      <Box style={{ marginLeft: '10px' }}>
                                        <Text block>{staffName}</Text>
                                        <Text color={Theme.PrimaryColor}>{id}</Text>
                                      </Box>
                                    </Box>
                                  </td>

                                  <td key="date" data-label="date created">
                                    <Text block>{created_at}</Text>
                                  </td>

                                  <td key="status" data-label="status">
                                    {status?.toLowerCase() === 'declined' ? (
                                      <Tag pad="0 20px" color={Theme.PrimaryRed}>
                                        Declined
                                      </Tag>
                                    ) : status?.toLowerCase() === 'approved' ? (
                                      <Tag pad="0 20px" color={Theme.PrimaryGreen}>
                                        Approved
                                      </Tag>
                                    ) : (
                                      <Tag pad="0 20px" color={Theme.PrimaryGrey}>
                                        Pending
                                      </Tag>
                                    )}
                                  </td>
                                  <td key="action" data-label="action">
                                    {
                                      <DropDown
                                        label={
                                          <Button
                                            onClick={() => viewRequest(request_id)}
                                            color={Theme.PrimaryColor}
                                            pad="0 20px"
                                            pale
                                          >
                                            View Request
                                          </Button>
                                        }
                                      />
                                    }
                                  </td>
                                </tr>
                              );
                            })}
                        </tbody>
                      </table>
                    </Table>
                  </>
                )
              }
            </Media>
            {profileEditRequests.length ? (
              <></>
            ) : (
              <EmptyState type="users" title="There are currently no records." />
            )}
          </Fragment>
        )}
      </Box>
    </Box>
  );
};

const mapStateToProps = createStructuredSelector({
  profileEditRequests: selectEditRequests,
  isLoading: selectIsLoading,
  loading: selectLoading,
  total: selectTotalEditRequests,
  user: selectCurrentUser,
});

const mapDispatchToProps = (dispatch) => ({
  fetchRequests: (payload) => dispatch(fetchStaffEditRequestsStart(payload)),
  handleEditRequestAction: (data) => dispatch(handleViewEditRequest(data)),
});

export default connect(mapStateToProps, mapDispatchToProps)(UserProfileRequestTab);
