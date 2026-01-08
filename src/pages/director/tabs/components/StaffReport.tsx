import {
  Avatar,
  Box,
  Button,
  FlexiPagination,
  Grid,
  Input,
  Loader,
  Select,
  Spacer,
  Table,
  Tag,
  Text,
} from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import useStaffsGet, { StaffType } from 'general-hooks/useStaffsGet';
import useStaffsStatisticsGet from 'general-hooks/useStaffsStatisticsGet';
import { darken } from 'polished';
import { useState } from 'react';
import Media from 'react-media';
import styled from 'styled-components';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';
import { nameOrder } from 'utils/utils';

const ProfileCard = styled.div`
  border-radius: ${Theme.SecondaryRadius};
  background-color: #fff;
  position: relative;
  border: 1px solid ${Theme.PrimaryBorderColor};
`;

const StaffReport = () => {
  const [staffType, setStaffType] = useState<StaffType>(undefined);

  const { loadingStats, staffsStats } = useStaffsStatisticsGet();
  const {
    staffs,
    loading,
    setOffset,
    setLimit,
    totalElements,
    page,
    pageOptions,
    setSearchText,
    searchText,
    limit,
  } = useStaffsGet({});

  const [sectionCollapse, setSectionCollapse] = useState<boolean>(false);

  const titlePadding = useBreakpointValue({ base: '15px', md: '20px 36px' });
  const contentPadding = useBreakpointValue({ base: '28px 15px', md: '45px 36px' });
  const tablePadding = useBreakpointValue({ base: '20px 15px', md: '20px 36px' });

  return (
    <Box
      margin="0 0 30px"
      background="#fff"
      style={{
        border: `1px solid ${Theme.PrimaryBorderColor}`,
        borderRadius: Theme.SecondaryRadius,
      }}
    >
      <Box
        pad={titlePadding}
        style={{ alignItems: 'center', borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}
      >
        <Grid default="auto max-content">
          <Box>
            <Text block bold size="20px">
              Staff Report
            </Text>
            <Spacer space={10} />
            <Text color={Theme.PrimaryGrey}>
              Total staff, active & inactive staff, Male vs Female distribution, Academic vs
              Non-academic staff
            </Text>
          </Box>
          <Box>
            <Button
              pale
              color={Theme.PrimaryGrey}
              fontColor={Theme.PrimaryGrey}
              onClick={() => setSectionCollapse(!sectionCollapse)}
            >
              {sectionCollapse ? 'Open' : 'Collapse'}
            </Button>
          </Box>
        </Grid>
      </Box>
      {sectionCollapse ? null : (
        <>
          <Box pad={contentPadding}>
            <Grid default="25% 25% 25% 25%" sm="1fr" alignItems="center">
              <Box display="flex" style={{ alignItems: 'center' }}>
                <Box margin="0 0 0 25px">
                  <Text block bold size="25px">
                    {staffsStats?.total || 0}
                  </Text>
                  <Text color={Theme.PrimaryGrey}>No. Of Staffs</Text>
                </Box>
              </Box>
              <Box pad="0 20px" display={titlePadding === '0px 15px' ? 'inline-flex' : 'block'}>
                <Box margin="0 6px">
                  <Text block bold color={Theme.PrimaryGreen} size="16px">
                    {staffsStats?.total_active || 0}
                  </Text>
                  <Text>No. Active Staffs</Text>
                </Box>
                <Spacer space={30} />
                <Box margin="0 6px">
                  <Text block bold color={Theme.PrimaryRed} size="16px">
                    {staffsStats?.total_inactive || 0}
                  </Text>
                  <Text>No. Inactive Staffs</Text>
                </Box>
              </Box>
              <Box pad="0 20px" display={titlePadding === '0px 15px' ? 'inline-flex' : 'block'}>
                <Box margin="0 6px">
                  <Text block bold color="#383A3F" size="16px">
                    {staffsStats?.total_females || 0}
                  </Text>
                  <Text>Female staff</Text>
                </Box>
                <Spacer space={30} />
                <Box margin="0 6px">
                  <Text block bold color="#9D9DB7" size="16px">
                    {staffsStats?.total_males || 0}
                  </Text>
                  <Text>Male staff</Text>
                </Box>
              </Box>
              <Box pad="0 20px" display={titlePadding === '0px 15px' ? 'inline-flex' : 'block'}>
                <Box margin="0 6px">
                  <Text block bold color="#0066F5" size="16px">
                    {staffsStats?.total_academic || 0}
                  </Text>
                  <Text>Academic staff</Text>
                </Box>
                <Spacer space={30} />
                <Box margin="0 6px">
                  <Text block bold color="#EF7E23" size="16px">
                    {staffsStats?.total_non_academic || 0}
                  </Text>
                  <Text>Non academic staff</Text>
                </Box>
              </Box>
            </Grid>
          </Box>
          <Box pad={tablePadding} style={{ borderTop: `1px solid ${Theme.PrimaryBorderColor}` }}>
            <Grid default="max-content max-content max-content" sm="1fr">
              <Input
                placeholder="Search"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                style={{ width: titlePadding === '0px 15px' ? '100%' : '300px' }}
              />
              <Select
                placeholder="Filter staff type"
                isClearable
                options={[
                  { label: 'Academic', value: 'ACADEMIC' },
                  { label: 'Non-academic', value: 'NON_ACADEMIC' },
                ]}
                onChange={(val) => {
                  if (val) setStaffType(val.value);
                  else setStaffType(undefined);
                }}
                style={{ width: titlePadding === '0px 15px' ? '100%' : '180px' }}
              />
              <Select
                isClearable
                placeholder="Filter status"
                options={[
                  { label: 'Active', value: 'ACTIVE' },
                  { label: 'Inactive', value: 'INACTIVE' },
                ]}
                style={{ width: titlePadding === '0px 15px' ? '100%' : '180px' }}
                //   onChange={(val) => {
                //     if (val) set(val.value);
                //     else setStaffType(undefined);
                //   }}
              />
            </Grid>
            {loading ? (
              <Box pad="100px 0">
                <Loader section color={Theme.PrimaryColor} />
              </Box>
            ) : (
              <Media query="(max-width: 480px)">
                {(matches) => {
                  return matches ? (
                    <Grid sm="1fr" style={{ marginTop: '20px' }}>
                      {staffs.length
                        ? staffs.map((staff) => {
                            const staffName = nameOrder({ data: staff });
                            return (
                              <ProfileCard>
                                <Box
                                  pad="15px"
                                  display="flex"
                                  style={{ justifyContent: 'space-between' }}
                                >
                                  <Box display="flex" style={{ alignItems: 'center' }}>
                                    <Avatar
                                      round
                                      size="30px"
                                      src={staff.profile_pic || ''}
                                      name={staffName}
                                    />
                                    <Box margin="0 0 0 10px">
                                      <Text block>{staffName}</Text>
                                      <Text size="10px" uppercase color={Theme.PrimaryGrey}>
                                        {staff.staff_id}
                                      </Text>
                                    </Box>
                                  </Box>
                                  <Box>
                                    <Tag
                                      color={
                                        staff?.active_status === 'ACTIVE'
                                          ? Theme.PrimaryGreen
                                          : Theme.PrimaryRed
                                      }
                                      style={{
                                        border: 'none',
                                        borderRadius: Theme.SecondaryRadius,
                                        cursor: 'pointer',
                                      }}
                                    >
                                      <Text
                                        color={darken(
                                          0.2,
                                          staff?.active_status === 'ACTIVE'
                                            ? Theme.PrimaryGreen
                                            : Theme.PrimaryRed,
                                        )}
                                      >
                                        {staff.active_status && staff.active_status}
                                      </Text>
                                    </Tag>
                                  </Box>
                                </Box>
                                <Box
                                  pad="10px 15px"
                                  style={{
                                    borderTop: `1px solid ${Theme.PrimaryBorderColor}`,
                                  }}
                                >
                                  <Grid sm="1fr 1fr">
                                    <Box>
                                      <Text block> Gender </Text>
                                      <Text style={{ fontWeight: '700' }}>{staff.gender}</Text>
                                    </Box>
                                    <Box>
                                      <Text block> Staff Type </Text>
                                      <Text style={{ fontWeight: '700' }}>{staff.staff_type}</Text>
                                    </Box>
                                  </Grid>
                                </Box>
                              </ProfileCard>
                            );
                          })
                        : null}
                    </Grid>
                  ) : (
                    <Table naked hasShadow striped cellPad="12px 15px">
                      <table>
                        <thead>
                          <tr>
                            <th>Staff</th>
                            <th>Gender</th>
                            <th>Staff Type</th>
                            <th>Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {staffs.length ? (
                            staffs.map((staff) => {
                              const staffName = nameOrder({ data: staff });
                              return (
                                <tr key={staff.id}>
                                  <td>
                                    <Box display="flex" style={{ alignItems: 'center' }}>
                                      <Avatar
                                        round
                                        size="30px"
                                        src={staff.profile_pic || ''}
                                        name={staffName}
                                      />
                                      <Box margin="0 0 0 10px">
                                        <Text block>{staffName}</Text>
                                        <Text size="10px" uppercase color={Theme.PrimaryGrey}>
                                          {staff.staff_id}
                                        </Text>
                                      </Box>
                                    </Box>
                                  </td>
                                  <td>{staff.gender}</td>
                                  <td>{staff.staff_type}</td>
                                  <td>
                                    <Tag
                                      color={
                                        staff?.active_status === 'ACTIVE'
                                          ? Theme.PrimaryGreen
                                          : Theme.PrimaryRed
                                      }
                                      style={{
                                        border: 'none',
                                        borderRadius: Theme.SecondaryRadius,
                                        cursor: 'pointer',
                                      }}
                                    >
                                      <Text
                                        color={darken(
                                          0.2,
                                          staff?.active_status === 'ACTIVE'
                                            ? Theme.PrimaryGreen
                                            : Theme.PrimaryRed,
                                        )}
                                      >
                                        {staff.active_status && staff.active_status}
                                      </Text>
                                    </Tag>
                                  </td>
                                </tr>
                              );
                            })
                          ) : (
                            <></>
                          )}
                        </tbody>
                      </table>
                    </Table>
                  );
                }}
              </Media>
            )}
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
        </>
      )}
    </Box>
  );
};

export default StaffReport;
