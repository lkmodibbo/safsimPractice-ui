import {
  Avatar,
  Box,
  Button,
  EmptyState,
  Grid,
  Loader,
  PageTitle,
  Spacer,
  Tabs,
  Tag,
  Text,
} from '@flexisaf/flexibull2';
import { UserCard } from 'components/userCard';
import { Theme } from 'config/theme';
import React, { useEffect, useState } from 'react';
import { connect } from 'react-redux';
import { createStructuredSelector } from 'reselect';
import { nameOrder } from 'utils/utils';
import { DocViewer, ProfileImg } from './styles';
import UserProfileRequestTab from './tabs/profileRequest';

import { fetchLgaStart, fetchStatesStart } from 'redux/global-store/actions';

import PermissionChecker from 'components/permissionChecker';
import moment from 'moment';
import DeleteDocumentModal from 'pages/staff-management/modals/deleteDocumentModal';
import UploadDocumentModal from 'pages/staff-management/modals/uploadDocumentModal';
import { transparentize } from 'polished';
import { useNavigate } from 'react-router-dom';
import {
  select_safsims_admin_profile_r,
  select_safsims_manage_profile_edit_request,
} from 'redux/privileges/selectors';
import {
  deleteStaffDocumentsStart,
  documentUploadStart,
  handleDeleteModalDocumentAction,
  handleDocumentModalAction,
  handleEditAction,
  openWizardAction,
  resetEverythingAction,
  sendPasswordResetLinkStart,
} from 'redux/staff/actions';
import {
  selectWizard as selectAdminWizard,
  selectDeleteDocumentModal,
  selectDocumentLoading,
  selectDocumentModal,
  selectIsLoading,
  selectResetLoading,
} from 'redux/staff/selectors';
import {
  downloadUserDocStart,
  editUserBio,
  fetchUserDocsStart,
  openWizardActionUser,
  resetEverythingActionUser,
} from 'redux/users/actions';
import {
  selectActiveUserType,
  selectCurrentUser,
  selectIsLoading as selectLoading,
  selectUserDocuments,
  selectWizard,
} from 'redux/users/selectors';
import styled from 'styled-components';
import ChangeEmail from './userModal/changeEmailModal';

import { selectUserRoles } from 'redux/internal-roles/selectors';

import usePermissions from 'general-hooks/usePermissions';
import ChangePassword from 'pages/staff-management/modals/staffModal/changeUserPasswordModal';
import { fetchUserRolesStart } from 'redux/internal-roles/actions';
import { saveParentBioAction } from 'redux/parent/actions';
import { PRIVILEGES } from 'utils/privileges';
import { UserProfileProps } from './interface';
import EditParentWizard from './userModal/editParentWizard';
import EditUserWizard from './userModal/editUserWizard';

const ToggleTag = styled.span`
  padding: 5px;
  background-color: ${(props) => props.color};
  border-radius: 5px;
`;

const UserProfile: React.FC<UserProfileProps> = ({
  handleToEdit,
  fetchStates,
  fetchLga,
  user,
  wizard,
  openWizard,
  resetEverything,
  documents,
  fetchDocuments,
  downloadDocument,
  loading,
  manageProfileEdit,
  handleToEditAdmin,
  resetEverythingAdmin,
  openAdminWizard,
  wizardAdmin,
  // adminProfileView,
  handleDocumentModal,
  documentModal,
  documentLoading,
  documentUpload,
  deleteDocumentModal,
  handleDeleteModalDocument,
  staffLoading,
  deleteStaffDocuments,
  activeUserType,
  userRoles,
  fetchUserRoles,
  saveParentBio,
  sendPasswordResetLink,
  resetLoading,
}) => {
  const [changeEmailModal, setChangeEmailModal] = useState(false);
  const [changePasswordModal, setChangePasswordModal] = useState(false);

  const user_id = user?.id;
  const siteUserType = activeUserType;

  const history = useNavigate();

  const fetchUserDocuments = () => {
    const fetchLink = 'staff';
    if (siteUserType === 'staff') {
      fetchDocuments(user_id, fetchLink);
      fetchUserRoles({ user_id: user.staff_ums_id });
    }
  };

  useEffect(() => {
    fetchUserDocuments();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [parentEditWizard, setParentEditWizard] = useState(false);

  const handleClose = () => {
    openWizard(false);
    resetEverything();
  };

  const handleCloseAdmin = () => {
    openAdminWizard(false);
    resetEverythingAdmin();
  };

  const [currentDocument, setCurrentDocument] = useState({});

  const handleDeleteDocumentModal = (document) => {
    setCurrentDocument(document);
    handleDeleteModalDocument(deleteDocumentModal);
  };

  const userData = user ? user : {};

  const state = userData?.state ? userData?.state.state_name : '--/--';
  const lga = userData?.lga ? userData?.lga.lga_name : '--/--';

  function capitalizeFirstLetter(string) {
    return string.charAt(0).toUpperCase() + string.slice(1).toLowerCase();
  }

  const { checkPermission } = usePermissions();

  const adminProfileView = checkPermission(PRIVILEGES.ADMIN_PROFILE_VIEW);

  const handleEdit = () => {
    const userBio = {
      ...userData,
      user_id: userData?.user_id,
      id: userData?.id,
      other_names: userData?.other_names,
      first_name: userData?.first_name,
      surname: userData?.surname,
      email: userData?.email,
      phone: userData?.phone,
      image: userData?.profile_pic,
      dob: userData?.dob?.substring(0, 10),
      marital_status: userData?.marital_status
        ? {
            label: userData?.marital_status.toLowerCase() === 'SINGLE' ? 'Single' : 'Married',
            value: userData?.marital_status,
          }
        : undefined,
      country: {
        label: userData?.country && userData?.country.name,
        value: userData?.country && userData?.country,
        iso3: userData?.country && userData?.country.iso3,
      },
      state: {
        label: userData?.state && userData?.state.state_name,
        value: userData?.state && userData?.state,
      },
      lga: {
        label: userData?.lga && userData?.lga.lga_name,
        value: userData?.lga && userData?.lga,
      },
      home_address: userData?.home_address,
    };

    const otherInfo = {
      nok_first_name: userData?.nok_first_name,
      nok_surname: userData?.nok_surname,
      nok_other_name: userData?.nok_other_names,
      nok_relationship: userData?.nok_relationship,
      nok_email: userData?.nok_email,
      nok_phone: userData?.nok_phone,
      nok_address: userData?.nok_address,
    };

    if (userData?.country && userData?.country.country_code) {
      fetchStates({ value: userData?.country.country_code });
    }
    if (userData?.state && userData?.state.state_id) {
      fetchLga({ value: userData?.state.state_id });
    }
    // Edit User
    if (adminProfileView) {
      handleToEditAdmin(user, userBio, otherInfo);
    } else {
      handleToEdit(userBio);
    }
  };

  const isSuperAdmin = userRoles && userRoles.find((role) => role.name === 'ONBOARDING_ROLE');

  return (
    <Box pad="5px 15px">
      {/* {wizardAdmin && adminProfileView ? (
        <CreateStaff open={wizardAdmin} onClose={handleCloseAdmin} edit />
      ) : null} */}
      <PageTitle>
        <Text size={Theme.H6}>Welcome {userData?.first_name}</Text>
      </PageTitle>
      <Box pad="15px 0">
        <Grid
          default="1fr"
          gap="24px"
          style={{
            boxShadow: `0 0 0 4px rgba(237, 237, 237, .25)`,
            border: '1px solid #EDEDED',
            borderRadius: Theme.SecondaryRadius,
            padding: '16px',
          }}
        >
          <Grid default="auto max-content">
            <Box display="flex" style={{ alignItems: 'center', gap: '16px' }}>
              <Box style={{ position: 'relative' }}>
                {userData?.profile_pic && <Avatar curved size="88px" src={userData?.profile_pic} />}
              </Box>
              <Box margin="auto 0">
                {userData?.first_name && (
                  <Box>
                    <Text block bold size={Theme.H6}>
                      {nameOrder({ data: userData })}
                    </Text>
                    <Spacer />
                    <Box display="flex" style={{ alignItems: 'center', gap: '10px' }}>
                      <Text size={Theme.Paragraph} color={Theme.PrimaryFontColor}>
                        {userData?.user_id || ''}
                      </Text>
                      {isSuperAdmin?.name && (
                        <>
                          &bull;
                          <Text bold size={Theme.Paragraph}>
                            ⭐ Super Admin
                          </Text>{' '}
                        </>
                      )}
                    </Box>
                  </Box>
                )}
                <Box pad="10px 0">
                  {userData?.active_status && (
                    <Box
                      round
                      pad="3px 5px"
                      display="inline-block"
                      background={
                        userData?.active_status === 'ACTIVE'
                          ? `${transparentize(0, Theme.PrimaryGreen)}`
                          : `${transparentize(0, Theme.PrimaryRed)}`
                      }
                    >
                      {userData?.active_status === 'ACTIVE' ? (
                        <Text
                          uppercase
                          size={Theme.Small}
                          color={Theme.PrimaryWhite}
                          style={{ fontWeight: '500' }}
                        >
                          {' '}
                          Active{' '}
                        </Text>
                      ) : (
                        <Text
                          uppercase
                          size={Theme.Small}
                          color={Theme.PrimaryWhite}
                          style={{ fontWeight: '500' }}
                        >
                          {' '}
                          Inactive{' '}
                        </Text>
                      )}
                    </Box>
                  )}
                </Box>
              </Box>
            </Box>
            {(siteUserType === 'staff' ||
              siteUserType === 'admin' ||
              siteUserType === 'parent') && (
              <Box display="inline-flex" style={{ alignItems: 'center' }}>
                <PermissionChecker permission={!manageProfileEdit}>
                  <Box pad="10px 0">
                    <Button plain onClick={() => handleEdit()} pale block width="100%">
                      Request profile edit
                    </Button>
                  </Box>
                </PermissionChecker>
                <Box pad="10px 0" display={siteUserType === 'parent' ? 'none' : 'inherit'}>
                  <Button
                    pale
                    color={Theme.PrimaryColor}
                    fontColor={Theme.PrimaryColor}
                    onClick={() => setChangeEmailModal(true)}
                    spaceRight
                    iconLeft={<i className="saf-mail-02" />}
                  >
                    Change email
                  </Button>
                </Box>
                <Box
                  pad="10px 0"
                  display={
                    siteUserType === 'parent' || siteUserType === 'staff' ? 'inherit' : 'none'
                  }
                >
                  <Button
                    pale
                    color={Theme.PrimaryColor}
                    fontColor={Theme.PrimaryColor}
                    onClick={() => setChangePasswordModal(true)}
                    spaceRight
                    iconLeft={<i className="saf-mail-02" />}
                  >
                    Change Password
                  </Button>
                </Box>
                <PermissionChecker permission={manageProfileEdit}>
                  <Box pad="10px 0">
                    <Button
                      color={Theme.PrimaryColor}
                      onClick={
                        siteUserType === 'parent'
                          ? () => setParentEditWizard(true)
                          : () => history(`/staff-management/edit-staff/${userData?.id}`)
                      }
                      iconLeft={<i className="saf-edit-2" />}
                    >
                      Edit profile
                    </Button>
                  </Box>
                </PermissionChecker>
              </Box>
            )}
          </Grid>

          <Box pad="24px 0 0 0" style={{ borderTop: '1px solid #EDEDED' }}>
            {userRoles &&
              userRoles.map((elem, index) => {
                if (elem.name === 'ONBOARDING_ROLE') {
                  return null;
                }
                return (
                  <Tag
                    solid
                    small
                    color="#EDEDED"
                    fontColor={Theme.PrimaryFontColor}
                    spaceRight
                    style={{ marginBottom: '10px' }}
                    key={index}
                  >
                    <Text
                      // bold
                      uppercase
                      size={Theme.Small}
                      style={{
                        textAlign: 'center',
                        fontWeight: '600',
                      }}
                    >
                      {elem.name}
                    </Text>
                  </Tag>
                );
              })}
          </Box>

          <Box pad="24px 0 0 0" style={{ borderTop: '1px solid #EDEDED' }}>
            <Grid default="1fr 1fr 1fr 1fr 1fr" sm="repeat(2, 1fr)">
              <Box display="inline-block" pad="10px 0" margin="0 20px 0 0">
                <Text color="#737373" size="12px">
                  First Name
                </Text>
                <Spacer space={8} />
                <Text size="14px" block style={{ fontWeight: '600' }}>
                  {userData?.first_name || '--/--'}
                </Text>
              </Box>
              <Box display="inline-block" pad="10px 0" margin="0 20px 0 0">
                <Text color="#737373" size="12px">
                  Surname
                </Text>
                <Spacer space={8} />
                <Text size="14px" block style={{ fontWeight: '600' }}>
                  {userData?.surname || '--/--'}
                </Text>
              </Box>
              <Box display="inline-block" pad="10px 0" margin="0 20px 0 0">
                <Text color="#737373" size="12px">
                  Other Name
                </Text>
                <Spacer space={8} />
                <Text size="14px" block style={{ fontWeight: '600' }}>
                  {userData?.other_names || '--/--'}
                </Text>
              </Box>
              <Box display="inline-block" pad="10px 0" margin="0 20px 0 0">
                <Text color="#737373" size="12px">
                  Gender
                </Text>
                <Spacer space={8} />
                <Text size="14px" block style={{ fontWeight: '600' }}>
                  {(userData?.gender && capitalizeFirstLetter(userData?.gender)) || '--/--'}
                </Text>
              </Box>
              <Box display="inline-block" pad="10px 0" margin="0 20px 0 0">
                <Text color="#737373" size="12px">
                  Date of Birth
                </Text>
                <Spacer space={8} />
                <Text size="14px" block style={{ fontWeight: '600' }}>
                  {moment(userData?.dob).format('YYYY-MM-DD') || '--/--'}
                </Text>
              </Box>
            </Grid>
            <Grid default="1fr 1fr 1fr 1fr 1fr" sm="repeat(2, 1fr)">
              <Box display="inline-block" pad="10px 0" margin="0 20px 0 0">
                <Text color="#737373" size="12px">
                  Country
                </Text>
                <Spacer space={8} />
                <Text size="14px" block style={{ fontWeight: '600' }}>
                  {(userData?.country && userData?.country.name) || '--/--'}
                </Text>
              </Box>
              <Box display="inline-block" pad="10px 0" margin="0 20px 0 0">
                <Text color="#737373" size="12px">
                  State of Origin
                </Text>
                <Spacer space={8} />
                <Text size="14px" block style={{ fontWeight: '600' }}>
                  {state || '--/--'}
                </Text>
              </Box>
              <Box display="inline-block" pad="10px 0" margin="0 20px 0 0">
                <Text color="#737373" size="12px">
                  LGA
                </Text>
                <Spacer space={8} />
                <Text size="14px" block style={{ fontWeight: '600' }}>
                  {lga || '--/--'}
                </Text>
              </Box>
              <Box display="inline-block" pad="10px 0" margin="0 20px 0 0">
                <Text color="#737373" size="12px">
                  Marital Status
                </Text>
                <Spacer space={8} />
                <Text size="14px" block style={{ fontWeight: '600' }}>
                  {userData?.marital_status === 'SINGLE' ? 'Single' : 'Married'}
                </Text>
              </Box>
              {userData?.staff_type && (
                <Box display="inline-block" pad="10px 0" margin="0 20px 0 0">
                  <Text color="#737373" size="12px">
                    Staff Type
                  </Text>
                  <Spacer space={8} />
                  <Text size="14px" block style={{ fontWeight: '600' }}>
                    {userData?.staff_type}
                  </Text>
                </Box>
              )}
            </Grid>
          </Box>

          <Box pad="24px 0 0 0" style={{ borderTop: '1px solid #EDEDED' }}>
            <Grid default="repeat(3, 1fr)" sm="repeat(1, 1fr)" gap="10px">
              <Box
                display="flex"
                pad="10px 0"
                margin="0 20px 0 0"
                style={{ alignItems: 'center', gap: '8px' }}
              >
                <Box
                  display="flex"
                  height="46px"
                  width="46px"
                  background="#EEFBF2"
                  style={{
                    borderRadius: '999px',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Text size={Theme.H5} color="#1A8149">
                    <i className="saf-telephone" />
                  </Text>
                </Box>
                <Box>
                  <Text color="#737373" size="12px">
                    Phone Number
                  </Text>
                  <Spacer space={8} />
                  <Text size="14px" block style={{ fontWeight: '600' }}>
                    {userData?.phone || '--/--'}
                  </Text>
                </Box>
              </Box>
              <Box
                display="flex"
                pad="10px 0"
                margin="0 20px 0 0"
                style={{ alignItems: 'center', gap: '8px' }}
              >
                <Box
                  display="flex"
                  height="46px"
                  width="46px"
                  background="#F0F7FE"
                  style={{
                    borderRadius: '999px',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Text size={Theme.H5} color="#387ADF">
                    <i className="saf-mail-02" />
                  </Text>
                </Box>
                <Box>
                  <Text color="#737373" size="12px">
                    Email Address
                  </Text>
                  <Spacer space={8} />
                  <Text size="14px" block style={{ fontWeight: '600' }}>
                    {userData?.email || '--/--'}
                  </Text>
                </Box>
              </Box>
              <Box
                display="flex"
                pad="10px 0"
                margin="0 20px 0 0"
                style={{ alignItems: 'center', gap: '8px' }}
              >
                <Box
                  display="flex"
                  height="46px"
                  width="46px"
                  background="#F5F2FF"
                  style={{
                    borderRadius: '999px',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Text size={Theme.H5} color="#9865CA">
                    <i className="saf-home" />
                  </Text>
                </Box>
                <Box>
                  <Text color="#737373" size="12px">
                    Home / Contract Address
                  </Text>
                  <Spacer space={8} />
                  <Text size="14px" block style={{ fontWeight: '600' }}>
                    {userData?.home_address || '--/--'}
                  </Text>
                </Box>
              </Box>
            </Grid>
          </Box>
        </Grid>
      </Box>
      {loading ? (
        <Box pad="150px 0">
          <Loader color={Theme.PrimaryColor} section />
        </Box>
      ) : (
        <Box pad="30px 0">
          <Tabs padContent="35px 0 0 0" bgColor={Theme.PrimaryWhite}>
            {siteUserType === 'parents' ? (
              <div
                // @ts-ignore
                label={'Children'}
                disabled={false}
                persist={false}
              >
                <Box pad="30px 0">
                  <Grid default="24.5% 24.5% 24.5% 24.5%">
                    {user?.linked_students?.map((student, index) => {
                      const child = student.student;
                      return (
                        <UserCard
                          style={{ cursor: 'pointer' }}
                          key={index}
                          dashedBorder
                          pad="40px"
                          onClick={() => history(`/student-profile/${child.id}`)}
                        >
                          <ProfileImg src={child.profile_pic} height="110px" width="110px" />
                          <Spacer />
                          <Text block bold size="20px">
                            {nameOrder({ data: child })}
                          </Text>
                          <Spacer />
                          <Text size="16px">
                            {child?.class_level_name
                              ? `${child?.class_level_name} ${child?.arm_name}`
                              : ''}
                          </Text>
                          <Spacer />
                          <Text size="12px"> {child.student_id} </Text>
                        </UserCard>
                      );
                    })}
                  </Grid>
                </Box>
              </div>
            ) : null}

            {siteUserType === 'staff' || siteUserType === 'admin' ? (
              <Box label={'Other Information'} disabled={false} persist={false}>
                <Box>
                  <Box pad="15px 0">
                    <Text bold block size="20px" style={{ margin: '0 0 6px 0' }}>
                      Next of Kin
                    </Text>
                    <Text size="13px">Below is your next of kin's Information</Text>
                  </Box>
                  <Grid default="repeat(4, 1fr)" sm="repeat(2, 1fr)" gap="10px">
                    <Box pad="10px 0">
                      <Text size="16px" bold block>
                        {userData?.nok_first_name || '--/--'}
                      </Text>
                      <Text color="#737373" size="12px">
                        Next of Kin's First Name
                      </Text>
                    </Box>
                    <Box pad="10px 0">
                      <Text size="16px" bold block>
                        {userData?.nok_surname || '--/--'}
                      </Text>
                      <Text color="#737373" size="12px">
                        Next of Kin's Surname
                      </Text>
                    </Box>
                    <Box pad="10px 0">
                      <Text size="16px" bold block>
                        {userData?.nok_other_names || '--/--'}
                      </Text>
                      <Text color="#737373" size="12px">
                        Next of Kin's Other Name
                      </Text>
                    </Box>
                    <Box pad="10px 0">
                      <Text size="16px" bold block>
                        {userData?.nok_email || '--/--'}
                      </Text>
                      <Text color="#737373" size="12px">
                        Next of Kin's Email Address
                      </Text>
                    </Box>
                    <Box pad="10px 0">
                      <Text size="16px" bold block>
                        {userData?.nok_phone || '--/--'}
                      </Text>
                      <Text color="#737373" size="12px">
                        Next of Kin's Phone Number
                      </Text>
                    </Box>
                    <Box pad="10px 0">
                      <Text size="16px" bold block>
                        {userData?.nok_relationship || '--/--'}
                      </Text>
                      <Text color="#737373" size="12px">
                        Next of Kin's Relationship
                      </Text>
                    </Box>
                  </Grid>
                  <Grid default="100%">
                    <Box pad="25px 0 10px">
                      <Text size="16px" bold block>
                        {userData?.nok_address || '--/--'}
                      </Text>
                      <Text color="#737373" size="12px">
                        Next of Kin's Address
                      </Text>
                    </Box>
                  </Grid>
                </Box>
              </Box>
            ) : null}

            {siteUserType === 'staff' || siteUserType === 'admin' ? (
              <Box label={'Documents'} disabled={false} persist={false}>
                <PermissionChecker permission={adminProfileView}>
                  <Box align="right">
                    <Button onClick={() => handleDocumentModal(documentModal)}>
                      Upload Document
                    </Button>
                  </Box>
                </PermissionChecker>
                <Box>
                  {documents?.length > 0 ? (
                    <Grid default="25% 25% 25% 25%" sm="repeat(1, 1fr)" gap="10px">
                      {documents.map((document) => {
                        return (
                          <Box key={document.key} align="center" pad="5px">
                            <DocViewer
                              handleDownload={() => {
                                downloadDocument(document.document_name, {
                                  document_key: document.aws_s3_key,
                                });
                              }}
                              handleDelete={() => {
                                handleDeleteDocumentModal(document);
                              }}
                              fileType={
                                <span
                                  style={{
                                    color: '#FFF',
                                    background: Theme.PrimaryRed,
                                    borderRadius: Theme.PrimaryRadius,
                                    padding: '5px 10px',
                                  }}
                                >
                                  PDF
                                </span>
                              }
                            >
                              <Box align="center">
                                <Text
                                  bold
                                  block
                                  size="15px"
                                  style={{ marginBottom: '15px', cursor: 'pointer' }}
                                  onClick={() => {
                                    downloadDocument(document.document_name, {
                                      document_key: document.aws_s3_key,
                                    });
                                  }}
                                >
                                  {document.document_name}
                                </Text>
                              </Box>
                            </DocViewer>
                          </Box>
                        );
                      })}
                    </Grid>
                  ) : (
                    <EmptyState
                      type="documents"
                      label="There are currently no documents."
                      action={
                        <Box align="center">
                          <PermissionChecker permission={adminProfileView}>
                            <Button
                              width={200}
                              spaceRight
                              onClick={() => handleDocumentModal(documentModal)}
                            >
                              Upload Document
                            </Button>
                          </PermissionChecker>
                        </Box>
                      }
                    />
                  )}
                </Box>
              </Box>
            ) : null}

            {siteUserType === 'staff' ? (
              <Box label={'Edit Requests'} disabled={false} persist={false}>
                <UserProfileRequestTab />
              </Box>
            ) : null}
          </Tabs>
        </Box>
      )}

      {wizard ? (
        <EditUserWizard open={wizard} onClose={handleClose} usertype={siteUserType} form={null} />
      ) : null}
      {siteUserType === 'parent' ? (
        <EditParentWizard
          open={parentEditWizard}
          onClose={() => setParentEditWizard(false)}
          user={user}
          fetchStates={fetchStates}
          fetchLga={fetchLga}
          saveParentBio={saveParentBio}
          usertype={siteUserType}
        />
      ) : null}
      {changeEmailModal ? (
        <ChangeEmail
          open={changeEmailModal}
          onClose={() => setChangeEmailModal(false)}
          user={user}
        />
      ) : null}
      {changePasswordModal ? (
        <ChangePassword
          open={changePasswordModal}
          close={() => setChangePasswordModal(false)}
          user={user}
          buttonLoading={resetLoading}
          sendPasswordResetLink={sendPasswordResetLink}
          type={siteUserType}
        />
      ) : null}

      <UploadDocumentModal
        open={documentModal}
        onClose={() => handleDocumentModal(documentModal)}
        documentUpload={documentUpload}
        staff={userData}
        isLoading={documentLoading}
      />
      <DeleteDocumentModal
        open={deleteDocumentModal}
        close={handleDeleteModalDocument}
        isLoading={staffLoading}
        currentDocument={currentDocument}
        deleteDocument={() => deleteStaffDocuments(user.staff_id, currentDocument, true)}
      />
    </Box>
  );
};

const mapStateToProps = createStructuredSelector({
  user: selectCurrentUser,
  documentModal: selectDocumentModal,
  documentLoading: selectDocumentLoading,
  documents: selectUserDocuments,
  loading: selectLoading,
  wizard: selectWizard,
  wizardAdmin: selectAdminWizard,
  manageProfileEdit: select_safsims_manage_profile_edit_request,
  adminProfileView: select_safsims_admin_profile_r,
  deleteDocumentModal: selectDeleteDocumentModal,
  staffLoading: selectIsLoading,
  activeUserType: selectActiveUserType,
  userRoles: selectUserRoles,
  resetLoading: selectResetLoading,
});

const mapDispatchToProps = (dispatch) => ({
  fetchStates: (data: any) => dispatch(fetchStatesStart(data)),
  fetchLga: (data: any) => dispatch(fetchLgaStart(data)),
  openWizard: (wizard) => dispatch(openWizardActionUser(wizard)),
  resetEverything: () => dispatch(resetEverythingActionUser()),
  handleToEdit: (data: any) => dispatch(editUserBio(data)),
  fetchDocuments: (id, link) => dispatch(fetchUserDocsStart(id, link)),
  downloadDocument: (document_name, data) => dispatch(downloadUserDocStart(document_name, data)),
  handleToEditAdmin: (editUser, staffBio, otherInfo) =>
    dispatch(handleEditAction(editUser, staffBio, otherInfo)),
  handleDocumentModal: (documentModal) => dispatch(handleDocumentModalAction(documentModal)),
  documentUpload: (staff_id, id, data, fromUser) =>
    dispatch(documentUploadStart(staff_id, id, data)),
  resetEverythingAdmin: () => dispatch(resetEverythingAction()),
  openAdminWizard: (wizard) => dispatch(openWizardAction(wizard)),
  handleDeleteModalDocument: (deleteDocumentModal) =>
    dispatch(handleDeleteModalDocumentAction(deleteDocumentModal)),
  deleteStaffDocuments: (staff_id, data, fromUser) =>
    dispatch(deleteStaffDocumentsStart(staff_id, data, fromUser)),
  fetchUserRoles: (data: any) => dispatch(fetchUserRolesStart(data)),
  saveParentBio: (data: any) => dispatch(saveParentBioAction(data)),
  sendPasswordResetLink: async (data: { username: string }) => {
    return dispatch(sendPasswordResetLinkStart(data));
  },
});

export default connect(mapStateToProps, mapDispatchToProps)(UserProfile);
