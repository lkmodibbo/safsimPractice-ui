import {
  Avatar,
  Box,
  FlexiPagination,
  Grid,
  Input,
  Loader,
  PageTitle,
  Spacer,
  Table,
  Text,
} from '@flexisaf/flexibull2';
import LHistory from 'assets/login-history.svg';
import { CustomEmptyState } from 'components/EmptyState';
import BreadCrumbs from 'components/breadcrumb';
import { Theme } from 'config/theme';
import moment from 'moment';
import useLoginHistoryGet from './hooks/useLoginHistoryGet';

const LoginHistory = () => {
  const header = [
    {
      title: 'Staff Information',
      key: 'staff_info',
    },
    {
      title: 'User Type',
      key: 'user_type',
    },
    {
      title: 'Browser',
      key: 'browser',
    },
    {
      title: 'Access Type',
      key: 'access_type',
    },
    {
      title: 'Location',
      key: 'location',
    },
    {
      title: 'IP Address',
      key: 'ip_address',
    },
    {
      title: 'Date/Time',
      key: 'date_time',
    },
  ];

  enum DeviceTypesEnum {
    MOBILE = 'Mobile',
    COMPUTER = 'Computer',
  }

  const accessType = (type) => {
    if (type === 'iOS' || type === 'Android') return DeviceTypesEnum.MOBILE;
    else return DeviceTypesEnum.COMPUTER;
  };

  const {
    loading,
    loginHistory,
    limit,
    offset,
    setOffset,
    setLimit,
    totalElements,
    setPageable,
    page,
    setPage,
    pageOptions,
    searchText,
    setSearchText,
    debouncedSearchText,
  } = useLoginHistoryGet();

  return (
    <Box pad="30px 36px">
      <PageTitle>
        <Text size={Theme.H6}>Login History</Text>
      </PageTitle>

      <BreadCrumbs
        links={[{ path: `/configurations`, text: 'Configurations' }]}
        last={`login History`}
      />
      <Spacer space={30} />

      <Box>
        <Grid>
          <Input
            placeholder="Search by name & ID"
            width="220px"
            onChange={(e) => setSearchText(e.target.value)}
          />
        </Grid>
        {loading ? (
          <Box pad="150px 0">
            <Loader color={Theme.PrimaryColor} section />
          </Box>
        ) : (
          <Box>
            {loginHistory.length > 0 ? (
              <Box>
                <Table naked hasShadow striped cellPad="12px 15px">
                  <table>
                    <thead>
                      <tr>
                        {header &&
                          header.map((elem, index) => {
                            return (
                              <th scope="row" key={elem.key ? elem.key : index}>
                                {elem.title}
                              </th>
                            );
                          })}
                      </tr>
                    </thead>
                    <tbody>
                      {loginHistory &&
                        loginHistory?.map((elem, index) => {
                          return (
                            <tr key={index}>
                              <td key={index}>
                                <Box display="flex" style={{ alignItems: 'center' }}>
                                  <Box>
                                    <Avatar round src="" size="28px" name={elem?.user_full_name} />
                                  </Box>
                                  <Box margin="0 0 0 10px">
                                    <Text block size="13px">
                                      {elem?.user_full_name}
                                    </Text>
                                    <Text color={Theme.PrimaryColor}>{elem?.user_custom_id}</Text>
                                  </Box>
                                </Box>
                              </td>
                              <td>
                                <Text>{elem?.user_types && elem?.user_types.join(', ')}</Text>
                              </td>
                              <td>
                                <Text>{elem?.browser}</Text>
                              </td>
                              <td>
                                <Box display="flex" style={{ alignItems: 'center' }}>
                                  <Box>
                                    {accessType(elem?.system_name) === 'Mobile' ? (
                                      <i className="saf-mobile" />
                                    ) : (
                                      <i className="saf-monitor" />
                                    )}
                                  </Box>
                                  <Box margin="0 0 0 5px">
                                    <Text>{elem?.system_name}</Text>
                                  </Box>
                                </Box>
                              </td>
                              <td>
                                <Text>
                                  {elem?.city ? elem?.city : '--/--'},{' '}
                                  {elem?.country ? elem?.country?.name : '--/--'}
                                </Text>
                              </td>
                              <td>
                                <Text>{elem?.ip_address}</Text>
                              </td>
                              <td>
                                <Text>
                                  {moment(elem?.login_time).format('DD / MM / YYYY - h:mm a')}
                                </Text>
                              </td>
                            </tr>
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
                  onChange={(page) => {
                    setOffset(page - 1);
                  }}
                  changePageSize={({ value }) => setLimit(value)}
                  current={page}
                />
              </Box>
            ) : (
              <CustomEmptyState
                image={LHistory}
                title="Your log is empty"
                info="There are currently no records logged."
              />
            )}
          </Box>
        )}
      </Box>
    </Box>
  );
};

export default LoginHistory;
