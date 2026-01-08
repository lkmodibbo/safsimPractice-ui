import { Box, CardSection, DashCard, FlexiPie, Grid, Tabs, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { darken, lighten } from 'polished';
import { Fragment, useContext, useEffect, useMemo } from 'react';
import { connect, useSelector } from 'react-redux';
import { createStructuredSelector } from 'reselect';
import { ThemeContext } from 'styled-components';

import { fetchStaffsStatsStart } from 'redux/staff/actions';

import PageTitleComponent from 'components/PageTitleComponent';
import { selectStats } from 'redux/staff/selectors';
import { Loadable } from 'utils/ComponentLoader';

const StaffTab = Loadable(() => import('./tabs/staff'), 'StaffTab');
const ProfileRequestTab = Loadable(() => import('./tabs/profileRequest'), 'ProfileRequestTab');

import usePermissions from 'general-hooks/usePermissions';
import { select_school_admin, select_super_admin } from 'redux/privileges/selectors';
import { PRIVILEGES } from 'utils/privileges';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';
import RolesTab from './tabs/Roles';

interface IStats {
  total: number;
  total_academic: number;
  total_active: number;
  total_females: number;
  total_inactive: number;
  total_males: number;
  total_non_academic: number;
}

interface IStaffManagement {
  stats: IStats;
  fetchStaffsStats: () => void;
  // profileRequest: boolean;
}

const StaffManagement = ({ stats, fetchStaffsStats }: IStaffManagement) => {
  const ThemeDefault = useContext<any>(ThemeContext);

  const padding = useBreakpointValue({ base: '30px 20px', md: '30px 36px' });

  const superAdmin = useSelector(select_super_admin);
  const schoolAdmin = useSelector(select_school_admin);

  // ##### S T A R T : P E R M I S S I O N
  const { checkPermission } = usePermissions();
  const staffEdit_P = useMemo(
    () => checkPermission([PRIVILEGES.STAFF_EDIT, PRIVILEGES.STAFF_PROFILE_EDIT]),
    [checkPermission],
  );

  useEffect(() => {
    fetchStaffsStats();
  }, [fetchStaffsStats]);

  return (
    <Box pad={padding}>
      <PageTitleComponent title="Staff" />
      <Box margin="0 0 40px 0" maxWidth="1200px">
        <Grid default="150px repeat(3, 1fr)" md="150px repeat(3, 1fr)" sm="1fr" gap="20px">
          <DashCard
            elevate="none"
            color={lighten(0.45, ThemeDefault.PrimaryOrange)}
            style={{ border: `1px solid ${ThemeDefault.PrimaryOrange}` }}
          >
            <CardSection valign="center">
              <Box align="center">
                <i
                  className="saf-staff"
                  style={{
                    fontSize: '60px',
                    color: ThemeDefault.PrimaryOrange,
                  }}
                />
              </Box>
            </CardSection>
          </DashCard>
          <DashCard elevate="none" color={darken(0.28, ThemeDefault.PrimaryOrange)}>
            <CardSection topLeft>
              <Text size="26px">{stats?.total}</Text>
            </CardSection>
            <CardSection bottomLeft>Total Staff</CardSection>
            <CardSection topRight>
              <Text block color="palegreen">
                Active Staff
              </Text>
              <Text size="16px">{stats?.total_active}</Text>
            </CardSection>
            <CardSection bottomRight>
              <Text block color="tomato">
                Deactivated Staff
              </Text>
              <Text size="16px">{stats?.total_inactive}</Text>
            </CardSection>
          </DashCard>
          <DashCard elevate="none">
            <CardSection left style={{ width: '120px', alignItems: 'flex-end' }}>
              <FlexiPie
                doughnut
                radius={40}
                // width={150}
                thickness={5}
                xData={[`Male`, `Female`]}
                colors={['#5BB1F2', '#ea2a8a']}
                yData={[
                  {
                    uv: stats?.total_males,
                  },
                  {
                    uv: stats?.total_females,
                  },
                ]}
              />
            </CardSection>
            <CardSection topRight>
              <Text block color="#5BB1F2" size="16px">
                {stats?.total_males}
              </Text>{' '}
              <Text color={Theme.PrimaryFontColor}>Male </Text>
            </CardSection>
            <CardSection bottomRight>
              <Text block color="#ea2a8a" size="16px">
                {stats?.total_females}
              </Text>{' '}
              <Text color={Theme.PrimaryFontColor}>Female</Text>
            </CardSection>
          </DashCard>
          <DashCard elevate="none">
            <CardSection left style={{ width: '120px', alignItems: 'flex-end' }}>
              <FlexiPie
                doughnut
                radius={40}
                // width={150}
                thickness={5}
                xData={[`Academic Staff`, `Non Academic Staff`]}
                colors={[Theme.PrimaryGreen, '#949398FF']}
                yData={[
                  {
                    uv: stats?.total_academic,
                  },
                  {
                    uv: stats?.total_non_academic,
                  },
                ]}
              />
            </CardSection>
            <CardSection topRight>
              <Text block color={Theme.PrimaryGreen} size="16px">
                {stats?.total_academic}
              </Text>
              <Text color={Theme.PrimaryFontColor}>Academic Staff</Text>
            </CardSection>
            <CardSection bottomRight>
              <Text block color="#949398FF" size="16px">
                {stats?.total_non_academic}
              </Text>
              <Text color={Theme.PrimaryFontColor}>Non Academic Staff</Text>
            </CardSection>
          </DashCard>
        </Grid>
      </Box>
      <Tabs padContent="35px 0 0 0">
        <div
          // @ts-ignore
          label="Staff"
          className="my-other-step"
          persist={false}
        >
          <StaffTab total={stats?.total} />
        </div>
        {staffEdit_P ? (
          <div
            // @ts-ignore
            label="Profile Request"
            persist={false}
          >
            <ProfileRequestTab />
          </div>
        ) : (
          <Fragment />
        )}
        {superAdmin || schoolAdmin ? (
          <div
            // @ts-ignore
            label="Roles"
            persist={false}
          >
            <RolesTab />
          </div>
        ) : null}
      </Tabs>
    </Box>
  );
};

const mapStateToProps = createStructuredSelector({
  stats: selectStats,
  // profileRequest: select_safsims_staff_profile_edit,
});

const mapDispatchToProps = (dispatch) => ({
  fetchStaffsStats: () => dispatch(fetchStaffsStatsStart()),
});

export default connect(mapStateToProps, mapDispatchToProps)(StaffManagement);
function checkPermission(STAFF_PROFILE_EDIT: string) {
  throw new Error('Function not implemented.');
}
