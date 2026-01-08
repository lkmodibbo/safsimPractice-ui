import {
  Box,
  Button,
  DropDown,
  EmptyState,
  FlexiPagination,
  Grid,
  Input,
  Loader,
  Select,
  Table,
  Tag,
  Text,
} from '@flexisaf/flexibull2';
import Chat from 'assets/Chat.svg';
import { Badge } from 'components/Badge';
import InforBubble from 'components/alert/InforBubble';
import { Theme } from 'config/theme';
import moment from 'moment';
import { IStaffDto } from 'pages/safsims-configuration/classArmProfile/interface';
import { Img } from 'pages/staff-management/styles';
import { Fragment, useEffect } from 'react';
import { connect } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  fetchEditRequestsStart,
  filterEditRequestsStart,
  handleEditRequestAction,
} from 'redux/staff/actions';
import {
  selectIsLoading,
  selectLoading,
  selectProfileEditRequests,
  selectTotalRequests,
} from 'redux/staff/selectors';
import { createStructuredSelector } from 'reselect';
import { nameOrder } from 'utils/utils';
import { Wrapper } from '../../../components/filterWrapper/wrapper';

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

interface IProfileEditRequest {
  request_id: string;
  staff: IStaffDto;
  approval_status: string;
  edit_staff_request_data: IStaffDto;
  date_created: string;
  date_approved: string;
  decline_reason: string | null;
  date_declined: string | null;
}

interface IProfileRequestTab {
  profileEditRequests: IProfileEditRequest[];
  fetchRequests: (data: { offset: number; limit: number }) => void;
  handleEditRequestAction: (data: IProfileEditRequest) => void;
  filterRequests: (data: any) => void;
  loading: boolean;
  total: number;
}

const ProfileRequestTab = (props: IProfileRequestTab) => {
  const {
    profileEditRequests,
    fetchRequests,
    handleEditRequestAction,
    filterRequests,
    loading,
    total,
  } = props;
  const history = useNavigate();

  useEffect(() => {
    fetchRequests({ offset: 0, limit: 10 });
  }, [fetchRequests]);

  const viewRequest = (id) => {
    const request = profileEditRequests.filter((item) => {
      return item.request_id === id;
    })[0];
    handleEditRequestAction(request);
    history(`/request-review/${encodeURIComponent(id)}`);
  };

  const pageOptions = [
    { value: 10, label: '10 Rows' },
    { value: 20, label: '20 Rows' },
    { value: 50, label: '50 Rows' },
  ];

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
        const fitersKeys: any[] = [];
        const Tags: any[] = [];
        for (const key in allFilters) {
          fitersKeys.push(key);
          Tags.push({ key, value: allFilters[key] });
        }
        const tags = Tags.filter((item) => item.key !== 'limit' && item.key !== 'offset');
        const approvalStatusTag = (arr) => {
          const approvalStatusItem = arr.filter((item) => item.key === 'approvalType')[0];
          return (
            <Tag onClose={(e) => removeTag(approvalStatusItem, fetchRequests)} round spaceRight>
              {approvalStatusItem.value}
            </Tag>
          );
        };

        return (
          <Box>
            <InforBubble
              // icon="saf-information"
              img={Chat}
              header="Explainer"
              info="Staff profile request is a log of all the edit profile request that has been sent in by various staff, you can choose to either approve or decline request"
            />
            <Box margin="30px 0 18px 0">
              <Grid default="minmax(auto, 300px)  minmax(auto, 180px) auto">
                <Input
                  name="search"
                  placeholder="Search"
                  onKeyUp={(e) => search(e, fetchRequests)}
                  block
                />
                <Select
                  block
                  placeholder="Select status"
                  options={[
                    { label: 'Approved', value: 'APPROVED' },
                    { label: 'Pending', value: 'PENDING' },
                    { label: 'Declined', value: 'DECLINED' },
                  ]}
                  onChange={(e) => filter(e, 'approvalType', filterRequests)}
                />
                <Box />
              </Grid>
            </Box>
            {tags.length ? (
              <Box pad="30px 0px 10px 0px">
                {fitersKeys.includes('approvalType') ? approvalStatusTag(Tags) : null}
              </Box>
            ) : null}
            <Box>
              {loading ? (
                <Box pad="150px 0">
                  <Loader color={Theme.PrimaryColor} section />
                </Box>
              ) : (
                <Fragment>
                  {profileEditRequests.length ? (
                    <>
                      <Table
                        naked
                        hasShadow
                        striped
                        cellPad="12px 15px"
                        style={{ paddingBottom: '100px', marginBottom: '-150px' }}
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
                                        <Img src={profile_pic} height="30px" width="30px" />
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
                                      {status.toLowerCase() === 'declined' ? (
                                        <Badge
                                          color={Theme.PrimaryPrimaryRedGreen}
                                          label="Declined"
                                        />
                                      ) : status.toLowerCase() === 'approved' ? (
                                        <Badge color={Theme.PrimaryGreen} label="Approved" />
                                      ) : (
                                        <Badge label="Pending" />
                                      )}
                                    </td>
                                    <td key="action" data-label="action">
                                      {status.toLowerCase() === 'pending' && (
                                        <DropDown
                                          label={
                                            <Button
                                              onClick={() => viewRequest(request_id)}
                                              color={Theme.PrimaryFontColor}
                                              fontColor="#fff"
                                              pad="0 20px"
                                              height={32}
                                            >
                                              <Text size="10px">View Request</Text>
                                            </Button>
                                          }
                                        />
                                      )}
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
                          total={total}
                          pageSize={pageSize}
                          onChange={(page) => handlePagination(page, fetchRequests)}
                          changePageSize={(pageSize) => changePageSize(pageSize, fetchRequests)}
                          current={currentPage}
                        />
                      </Box>
                    </>
                  ) : (
                    <EmptyState type="users" title="There are currently no records." />
                  )}
                </Fragment>
              )}
            </Box>
          </Box>
        );
      }}
    />
  );
};

const mapStateToProps = createStructuredSelector({
  profileEditRequests: selectProfileEditRequests,
  isLoading: selectIsLoading,
  loading: selectLoading,
  total: selectTotalRequests,
});

const mapDispatchToProps = (dispatch) => ({
  fetchRequests: (data) => dispatch(fetchEditRequestsStart(data)),
  handleEditRequestAction: (data) => dispatch(handleEditRequestAction(data)),
  filterRequests: (data) => dispatch(filterEditRequestsStart(data)),
});

export default connect(mapStateToProps, mapDispatchToProps)(ProfileRequestTab);
