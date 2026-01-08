import { Avatar, Box, Button, Grid, PageTitle, Spacer, Text } from '@flexisaf/flexibull2';
import BreadCrumbs from 'components/breadcrumb';
import PermissionChecker from 'components/permissionChecker';
import { Theme } from 'config/theme';
import usePermissions from 'general-hooks/usePermissions';
import moment from 'moment';
import { useMemo } from 'react';
import { connect } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { select_safsims_staff_edit } from 'redux/privileges/selectors';
import {
  acceptProfileEditRequest,
  handleDeclineModalAction,
  rejectProfileEditRequest,
} from 'redux/staff/actions';
import {
  selectDeclineModal,
  selectEditRequest,
  selectIsLoading,
  selectLoading,
} from 'redux/staff/selectors';
import { createStructuredSelector } from 'reselect';
import { PRIVILEGES } from 'utils/privileges';
import { nameOrder } from 'utils/utils';
import DeclineModal from './modals/declineRequest';
import { DiffLiner, DiffViewer } from './styles';

interface IRequestReview {
  editRequest: any;
  acceptRequest: (data: any) => void;
  rejectRequest: (data: any) => void;
  handleDeclineModal: (data: boolean) => void;
  loading: boolean;
  isLoading: boolean;
  declineModal: boolean;
  staffEdit: boolean;
}

const RequestReview = ({
  editRequest,
  acceptRequest,
  rejectRequest,
  handleDeclineModal,
  loading,
  isLoading,
  declineModal,
  staffEdit,
}: IRequestReview) => {
  const request_id = editRequest?.request_id;
  const staff = editRequest?.staff;
  const changesMade = editRequest?.edit_staff_request_data;
  const { checkPermission } = usePermissions();
  const approveOrDeclineProfileEdit_P = useMemo(
    () => checkPermission([PRIVILEGES.APPROVE_OR_DECLINE_REQUEST]),
    [checkPermission],
  );

  const compare = (key1: string, key2?: string) => {
    return key2
      ? staff[key1] || changesMade[key1]
        ? JSON.stringify(staff[key1]) !== JSON.stringify(changesMade[key1])
        : false
      : staff[key1] || changesMade[key1]
      ? staff[key1] !== changesMade[key1]
      : false;
  };

  const rejectProfileEdit = (request_id, message) => {
    rejectRequest({ request_id, message, history });
  };

  const history = useNavigate();

  const acceptProfileRequest = (id) => {
    acceptRequest({ id, history });
  };

  return (
    <Box pad="30px 36px">
      <PageTitle>
        {' '}
        <Text size={Theme.H6}>Staff Management</Text>
      </PageTitle>
      <BreadCrumbs
        links={[{ path: '/staff-management', text: 'Back' }]}
        last={nameOrder({ data: staff })}
      />
      <Box
        style={{
          borderRadius: '20px',
          backgroundColor: `${Theme.PrimaryBackground}`,
          border: `1px solid #d1d1d1`,
        }}
      >
        <Box pad="40px">
          <Box margin="">
            <Text size="16px" bold>
              Request Review Panel
            </Text>
          </Box>
          <Grid default="repeat(2, 1fr)" sm="1fr" style={{ alignItems: 'center' }}>
            <Box margin="25px 0 0 0" display="flex" style={{ alignItems: 'center' }}>
              <Box>
                <Avatar size="100px" src={staff.profile_pic} round />
              </Box>
              <Box margin="0 0 0 20px">
                <Text block bold size="16px">
                  {nameOrder({ data: staff })}
                </Text>
                <Spacer />
                <Text block size="12px">
                  {staff.staff_id}
                </Text>
              </Box>
            </Box>
            <PermissionChecker permission={approveOrDeclineProfileEdit_P}>
              <Box align="right">
                <Button
                  color={Theme.PrimaryRed}
                  spaceRight="20px"
                  onClick={() => handleDeclineModal(declineModal)}
                >
                  {' '}
                  Decline
                </Button>
                <Button color={Theme.PrimaryGreen} onClick={() => acceptProfileRequest(request_id)}>
                  {' '}
                  Approve{' '}
                </Button>
              </Box>
            </PermissionChecker>
          </Grid>
        </Box>
        {/* <Grid default="50% 50%"> */}
        <Box display="flex">
          <DiffViewer
            title="Current File"
            style={{
              borderBottomLeftRadius: '20px',
              borderRight: '1px dashed #A7B6C7',
            }}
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
      {declineModal ? (
        <DeclineModal
          open={declineModal}
          isLoading={isLoading}
          request_id={request_id}
          rejectRequest={rejectProfileEdit}
          onClose={() => {
            handleDeclineModal(declineModal);
          }}
        />
      ) : null}
    </Box>
  );
};

const mapStateToProps = createStructuredSelector({
  editRequest: selectEditRequest,
  isLoading: selectIsLoading,
  loading: selectLoading,
  declineModal: selectDeclineModal,
  staffEdit: select_safsims_staff_edit,
});

const mapDispatchToProps = (dispatch) => ({
  acceptRequest: (payload) => dispatch(acceptProfileEditRequest(payload)),
  rejectRequest: (data) => dispatch(rejectProfileEditRequest(data)),
  handleDeclineModal: (declineModal) => dispatch(handleDeclineModalAction(declineModal)),
});

export default connect(mapStateToProps, mapDispatchToProps)(RequestReview);
