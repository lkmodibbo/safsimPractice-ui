import moment from 'moment';
import { connect } from 'react-redux';

import { Box, Grid, PageTitle, Spacer, Text } from '@flexisaf/flexibull2';
import BreadCrumbs from 'components/breadcrumb';
import { Theme } from 'config/theme';
import { selectIsLoading, selectLoading, selectViewEditRequest } from 'redux/users/selectors';
import { createStructuredSelector } from 'reselect';
import { nameOrder } from 'utils/utils';
import { DiffLiner, DiffViewer, ProfileImg } from './styles';

const ViewRequest = ({ editRequest }: { editRequest: any }) => {
  const staff = editRequest?.staff;
  const changesMade = editRequest?.edit_staff_request_data;

  const compare = (key1: string, key2?: string) => {
    return key2
      ? staff[key1] || changesMade[key1]
        ? JSON.stringify(staff[key1]) !== JSON.stringify(changesMade[key1])
        : false
      : staff[key1] || changesMade[key1]
      ? staff[key1] !== changesMade[key1]
      : false;
  };

  return (
    <Box pad="30px 36px">
      <PageTitle>
        {' '}
        <Text bold size={Theme.H6}>
          View Request
        </Text>
      </PageTitle>
      <BreadCrumbs
        links={[{ path: '/user-profile', text: 'Back' }]}
        last={nameOrder({ data: staff })}
      />
      <Box style={{ borderRadius: '20px', backgroundColor: '#F7F9FC' }}>
        <Box pad="40px 32px">
          <Text size="14px">Request Review Panel</Text>
          <Grid default="50% 50%" style={{ alignItems: 'center' }}>
            <Box margin="25px 0 0 0" display="flex" style={{ alignItems: 'center' }}>
              <Box>
                <ProfileImg height="100px" width="100px" src={staff?.profile_pic} />
              </Box>
              <Box margin="0 0 0 20px">
                <Text block bold size="16px">
                  {nameOrder({ data: staff })}
                </Text>
                <Spacer />
                <Text block size="12px">
                  {staff?.staff_id}
                </Text>
              </Box>
            </Box>
          </Grid>
        </Box>
        {/* <Grid default="50% 50%"> */}
        <Box display="flex">
          <DiffViewer
            title="Current File"
            style={{ borderBottomLeftRadius: '20px', borderRight: '1px dashed #A7B6C7' }}
          >
            <Box pad="50px 15px">
              {compare('first_name') && (
                <DiffLiner
                  title="First Name"
                  value={staff?.first_name ? staff?.first_name : '-'}
                  bgColor={Theme.PrimaryRed}
                />
              )}
              {compare('surname') && (
                <DiffLiner
                  title="Surname"
                  value={staff?.surname ? staff?.surname : '-'}
                  bgColor={Theme.PrimaryRed}
                />
              )}
              {compare('other_names') && (
                <DiffLiner
                  title="Other Name"
                  value={staff?.other_names ? staff?.other_names : '-'}
                  bgColor={Theme.PrimaryRed}
                />
              )}
              {compare('email') && (
                <DiffLiner
                  title="Email Address"
                  value={staff?.email ? staff?.email : '-'}
                  bgColor={Theme.PrimaryRed}
                />
              )}
              {compare('phone') && (
                <DiffLiner
                  title="Phone No."
                  value={staff?.phone ? staff?.phone : '-'}
                  bgColor={Theme.PrimaryRed}
                />
              )}
              {compare('dob') && (
                <DiffLiner
                  title="Date of Birth"
                  value={staff?.dob ? moment(staff?.dob).format('YYYY-MM-DD') : '-'}
                  bgColor={Theme.PrimaryRed}
                />
              )}
              {compare('marital_status') && (
                <DiffLiner
                  title="Marital Status"
                  value={staff?.marital_status ? staff?.marital_status : '-'}
                  bgColor={Theme.PrimaryRed}
                />
              )}
              {compare('country', 'name') && (
                <DiffLiner
                  title="Country"
                  value={staff?.country ? staff?.country.name : '-'}
                  bgColor={Theme.PrimaryRed}
                />
              )}
              {compare('state', 'state_name') && (
                <DiffLiner
                  title="State"
                  value={staff?.state ? staff?.state?.state_name : '-'}
                  bgColor={Theme.PrimaryRed}
                />
              )}
              {compare('lga', 'lga_name') && (
                <DiffLiner
                  title="LGA"
                  value={staff?.lga ? staff?.lga?.lga_name : '-'}
                  bgColor={Theme.PrimaryRed}
                />
              )}
              {compare('home_address') && (
                <DiffLiner
                  title="Home Address"
                  value={staff?.home_address ? staff?.home_address : '-'}
                  bgColor={Theme.PrimaryRed}
                />
              )}
              {compare('nok_first_name') && (
                <DiffLiner
                  title="Nok First Name"
                  value={staff?.nok_first_name ? staff?.nok_first_name : '-'}
                  bgColor={Theme.PrimaryRed}
                />
              )}
              {compare('nok_surname') && (
                <DiffLiner
                  title="Nok Surname"
                  value={staff?.nok_surname ? staff?.nok_surname : '-'}
                  bgColor={Theme.PrimaryRed}
                />
              )}
              {compare('nok_other_names') && (
                <DiffLiner
                  title="Nok Other Name"
                  value={staff?.nok_other_names ? staff?.nok_other_names : '-'}
                  bgColor={Theme.PrimaryRed}
                />
              )}
              {compare('nok_phone') && (
                <DiffLiner
                  title="Nok Phone"
                  value={staff?.nok_phone ? staff?.nok_phone : '-'}
                  bgColor={Theme.PrimaryRed}
                />
              )}
              {compare('nok_relationship') && (
                <DiffLiner
                  title="Nok Relationship"
                  value={staff?.nok_relationship ? staff?.nok_relationship : '-'}
                  bgColor={Theme.PrimaryRed}
                />
              )}
              {compare('nok_address') && (
                <DiffLiner
                  title="Nok Address"
                  value={staff?.nok_address ? staff?.nok_address : '-'}
                  bgColor={Theme.PrimaryRed}
                />
              )}
              {compare('nok_email') && (
                <DiffLiner
                  title="Nok Email"
                  value={staff?.nok_email ? staff?.nok_email : '-'}
                  bgColor={Theme.PrimaryRed}
                />
              )}
            </Box>
          </DiffViewer>
          <DiffViewer title="Changes made" style={{ borderBottomRightRadius: '20px' }}>
            <Box pad="50px 15px">
              {compare('first_name') && (
                <DiffLiner
                  title="First Name"
                  value={changesMade?.first_name ? changesMade?.first_name : '-'}
                  bgColor={Theme.PrimaryGreen}
                />
              )}
              {compare('surname') && (
                <DiffLiner
                  title="Surname"
                  value={changesMade?.surname ? changesMade?.surname : '-'}
                  bgColor={Theme.PrimaryGreen}
                />
              )}
              {compare('other_names') && (
                <DiffLiner
                  title="Other Name"
                  value={changesMade?.other_names ? changesMade?.other_names : '-'}
                  bgColor={Theme.PrimaryGreen}
                />
              )}
              {compare('email') && (
                <DiffLiner
                  title="Email Address"
                  value={changesMade?.email ? changesMade?.email : '-'}
                  bgColor={Theme.PrimaryGreen}
                />
              )}
              {compare('phone') && (
                <DiffLiner
                  title="Phone No."
                  value={changesMade?.phone ? changesMade?.phone : '-'}
                  bgColor={Theme.PrimaryGreen}
                />
              )}
              {compare('dob') && (
                <DiffLiner
                  title="Date of Birth"
                  value={changesMade?.dob ? moment(changesMade?.dob).format('YYYY-MM-DD') : '-'}
                  bgColor={Theme.PrimaryGreen}
                />
              )}
              {compare('marital_status') && (
                <DiffLiner
                  title="Marital Status"
                  value={changesMade?.marital_status ? changesMade?.marital_status : '-'}
                  bgColor={Theme.PrimaryGreen}
                />
              )}
              {compare('country', 'name') && (
                <DiffLiner
                  title="Country"
                  value={changesMade?.country ? changesMade?.country.name : '-'}
                  bgColor={Theme.PrimaryGreen}
                />
              )}
              {compare('state', 'state_name') && (
                <DiffLiner
                  title="State"
                  value={changesMade?.state ? changesMade?.state.state_name : '-'}
                  bgColor={Theme.PrimaryGreen}
                />
              )}
              {compare('lga', 'lga_name') && (
                <DiffLiner
                  title="LGA"
                  value={changesMade?.lga ? changesMade?.lga.lga_name : '-'}
                  bgColor={Theme.PrimaryGreen}
                />
              )}
              {compare('home_address') && (
                <DiffLiner
                  title="Home Address"
                  value={changesMade?.home_address ? changesMade?.home_address : '-'}
                  bgColor={Theme.PrimaryGreen}
                />
              )}
              {compare('nok_first_name') && (
                <DiffLiner
                  title="Nok First Name"
                  value={changesMade?.nok_first_name ? changesMade?.nok_first_name : '-'}
                  bgColor={Theme.PrimaryGreen}
                />
              )}
              {compare('nok_surname') && (
                <DiffLiner
                  title="Nok Surname"
                  value={changesMade?.nok_surname ? changesMade?.nok_surname : '-'}
                  bgColor={Theme.PrimaryGreen}
                />
              )}
              {compare('nok_other_names') && (
                <DiffLiner
                  title="Nok Other Name"
                  value={changesMade?.nok_other_names ? changesMade?.nok_other_names : '-'}
                  bgColor={Theme.PrimaryGreen}
                />
              )}
              {compare('nok_phone') && (
                <DiffLiner
                  title="Nok Phone"
                  value={changesMade?.nok_phone ? changesMade?.nok_phone : '-'}
                  bgColor={Theme.PrimaryGreen}
                />
              )}
              {compare('nok_relationship') && (
                <DiffLiner
                  title="Nok Relationship"
                  value={changesMade?.nok_relationship ? changesMade?.nok_relationship : '-'}
                  bgColor={Theme.PrimaryGreen}
                />
              )}
              {compare('nok_address') && (
                <DiffLiner
                  title="Nok Address"
                  value={changesMade?.nok_address ? changesMade?.nok_address : '-'}
                  bgColor={Theme.PrimaryGreen}
                />
              )}
              {compare('nok_email') && (
                <DiffLiner
                  title="Nok Email"
                  value={changesMade?.nok_email ? changesMade?.nok_email : '-'}
                  bgColor={Theme.PrimaryGreen}
                />
              )}
            </Box>
          </DiffViewer>
        </Box>
        {/* </Grid> */}
      </Box>
    </Box>
  );
};

const mapStateToProps = createStructuredSelector({
  editRequest: selectViewEditRequest,
  isLoading: selectIsLoading,
  loading: selectLoading,
});

const mapDispatchToProps = (dispatch) => ({});

export default connect(mapStateToProps, mapDispatchToProps)(ViewRequest);
