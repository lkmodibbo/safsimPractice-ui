import {
  Avatar,
  Box,
  Button,
  EmptyState,
  Grid,
  Loader,
  PageTitle,
  Select,
  Spacer,
  Switch,
  Tabs,
  Tag,
  Text,
} from '@flexisaf/flexibull2';
import { MyCropper } from 'components/ImageUploader/cropper';
import { Theme } from 'config/theme';
import React, { Fragment, useCallback, useEffect, useMemo, useState } from 'react';
import { connect, useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import {
  deleteStaffDocumentsStart,
  deleteStaffStart,
  documentUploadStart,
  downloadStaffDocumentsStart,
  fetchListStaffDocumentsStart,
  handleDeleteModalAction,
  handleDeleteModalDocumentAction,
  handleDocumentModalAction,
  handleEditAction,
  handleEditPictureOnProfileAction,
  openWizardAction,
  resetEverythingAction,
  staffStatusStart,
  updateStaffPictureStart,
} from 'redux/staff/actions';
import {
  selectDeleteDocumentModal,
  selectDeleteModal,
  selectDocumentLoading,
  selectDocumentModal,
  selectIsLoading,
  selectListOfDocuments,
  selectLoading,
  selectProfilePictureEdit,
  selectStaffProfileData,
  selectWizard,
} from 'redux/staff/selectors';
import { createStructuredSelector } from 'reselect';
import { nameOrder, stringToHslColor } from 'utils/utils';
import useImageUpdate from './hooks/useImageUpdate';
import DeleteDocumentModal from './modals/deleteDocumentModal';
import DeleteStaffModal from './modals/deleteStaffModal';
import UploadDocumentModal from './modals/uploadDocumentModal';
import { DocViewer, UpdatePhoto } from './styles';

import { fetchLgaStart, fetchStatesStart } from 'redux/global-store/actions';

import {
  selectAssignRolesModal,
  selectButtonLoading,
  selectRoles,
  selectUserRoles,
} from 'redux/internal-roles/selectors';

import {
  assignRolesModalAction,
  assignRolesStart,
  fetchUserRolesStart,
} from 'redux/internal-roles/actions';

import { selectCurrentUser } from 'redux/users/selectors';

import {
  select_safsims_staff_create,
  select_safsims_staff_delete,
  select_safsims_staff_delete_document,
  select_safsims_staff_edit,
  select_school_admin,
  select_super_admin,
} from 'redux/privileges/selectors';

import moment from 'moment';

import { transparentize } from 'polished';
import { createForm } from 'rc-form';
import styled from 'styled-components';
import BreadCrumbs from '../../components/breadcrumb';

import PermissionChecker from 'components/permissionChecker';
import usePermissions from 'general-hooks/usePermissions';
import useUserRolesGet from 'general-hooks/useUserRolesGet';
import { IStaffDto } from 'pages/safsims-configuration/classArmProfile/interface';
import Media from 'react-media';
import { PRIVILEGES } from 'utils/privileges';
import useAssignUserRole from './hooks/useAssignUserRole';
import useSendActivationLink from './hooks/useSendActivationLink';
import useStaffGet from './hooks/useStaffGet';
import useUpdateActiveStatus from './hooks/useUpdateActiveStatus';

const ToggleTag = styled.div`
  padding: 5px 5px 5px 0;
  background-color: ${(props) => props.color};
  border-radius: 50px;
`;

interface StaffProfileProps {
  staffProfileData: IStaffDto;
  staffStatus: (data: any) => void;
  handleToEdit: (staff: any, staffBio: any, otherInfo: any) => void;
  openWizard: (data: boolean) => void;
  wizard: boolean;
  resetEverything: () => void;
  fetchStates: (data: { value: string }) => void;
  fetchLga: (data: { value: string }) => void;
  profilePictureEdit: boolean;
  handleEditPictureOnProfile: (data: boolean) => void;
  updateStaffPicture: (val: { data: FormData; id: string }) => void;
  deleteModal: boolean;
  handleDeleteModal: (val: boolean) => void;
  deleteStaff: (id: string, isProfile: boolean, callback: () => void) => void;
  isLoading: boolean;
  documentModal: boolean;
  handleDocumentModal: (val: boolean) => void;
  documentUpload: (staff_id: string, id: string, data: FormData) => void;
  documentLoading: boolean;
  fetchListStaffDocuments: (data: string) => void;
  listOfDocuments: any[];
  loading: boolean;
  downloadStaffDocuments: (
    document_name: string,
    data: {
      document_key: string;
    },
  ) => void;
  deleteDocumentModal: boolean;
  handleDeleteModalDocument: (val: boolean) => void;
  deleteStaffDocuments: (staff_id: string, data: any, fromUser?: any) => void;
  assignRolesModal: boolean;
  buttonLoading: boolean;
  handleAssignRolesModal: (val: boolean) => void;
  roles: any[];
  form;
  staffRoles: any[];
  assignRoles: (data: { user_id: string; roles: any[] }) => void;
  staffEdit: boolean;
  staffDelete: boolean;
  staffCreate: boolean;
  deleteDocument: boolean;
  currentUser: any;
  fetchUserRoles: (data: { user_id: string | undefined }) => any;
}

const StaffProfile = ({
  staffProfileData,
  staffStatus,
  handleToEdit,
  openWizard,
  wizard,
  resetEverything,
  fetchStates,
  fetchLga,
  profilePictureEdit,
  handleEditPictureOnProfile,
  updateStaffPicture,
  deleteModal,
  handleDeleteModal,
  deleteStaff,
  isLoading,
  documentModal,
  handleDocumentModal,
  documentUpload,
  documentLoading,
  fetchListStaffDocuments,
  listOfDocuments,
  loading,
  downloadStaffDocuments,
  deleteDocumentModal,
  handleDeleteModalDocument,
  deleteStaffDocuments,
  assignRolesModal,
  buttonLoading,
  handleAssignRolesModal,
  roles,
  form,
  assignRoles,
  staffEdit,
  staffDelete,
  staffCreate,
  deleteDocument,
  currentUser,
}: StaffProfileProps) => {
  const { getFieldProps, getFieldError, validateFields } = form;

  const history = useNavigate();
  const { id } = useParams();

  // ##### S T A R T  : P E R M I S S I O N
  const { checkPermission } = usePermissions();

  const staffEdit_P = useMemo(
    () => checkPermission([PRIVILEGES.STAFF_PROFILE_EDIT, PRIVILEGES.STAFF_EDIT]),
    [checkPermission],
  );
  // ##### E N D  : P E R M I S S I O N

  const { loadingStaff, staff, refetchStaff } = useStaffGet({
    id,
  });
  const { updateActiveStatus } = useUpdateActiveStatus();

  const { roles: staffRoles, onRefetch } = useUserRolesGet({ id: staff?.staff_ums_id });

  useEffect(() => {
    if (staff) {
      fetchListStaffDocuments(staff?.id || '');
    }
    return () => {
      handleAssignRolesModal(false);
    };
  }, [fetchListStaffDocuments, handleAssignRolesModal, staff]);

  const [currentDocument, setCurrentDocument] = useState({});
  const [isSignature, setIsSignature] = useState(false);

  const { updateImage, imageLoading, updateSignature } = useImageUpdate({ staffId: staff?.id });

  const handleSwitch = (e) => {
    e.stopPropagation();

    if (staff) {
      const status = e.target.checked ? 'ACTIVE' : 'INACTIVE';
      staff.active_status = status;

      updateActiveStatus(staff);
    }
  };

  function capitalizeFirstLetter(string) {
    return string.charAt(0).toUpperCase() + string.slice(1).toLowerCase();
  }

  const handleEdit = () => {
    const staffBio = {
      ...staff,
      gender: staff?.gender,
      staff_type: staff?.staff_type,
      staff_id: staff?.staff_id,
      other_names: staff?.other_names,
      first_name: staff?.first_name,
      surname: staff?.surname,
      email: staff?.email,
      phone: staff?.phone,
      dob: staff?.dob?.substring(0, 10),
      marital_status: {
        label: staff?.marital_status === 'SINGLE' ? 'Single' : 'Married',
        value: staff?.marital_status,
      },
      country: {
        label: staff?.country && staff?.country.name,
        value: staff?.country,
        iso3: staff?.country && staff?.country.iso3,
      },
      // @ts-ignore
      city: staff?.city
        ? {
            // @ts-ignore
            label: staff?.city && staff?.city.name,
            // @ts-ignore
            value: staff?.city,
          }
        : null,
      state: staff?.state
        ? {
            label: staff?.state.state_name,
            value: staff?.state,
          }
        : null,
      lga: staff?.lga
        ? {
            label: staff?.lga.lga_name,
            value: staff?.lga,
          }
        : null,
      home_address: staff?.home_address,
    };

    const otherInfo = {
      nok_first_name: staff?.nok_first_name,
      nok_surname: staff?.nok_surname,
      nok_other_name: staff?.nok_other_names,
      nok_relationship: staff?.nok_relationship,
      nok_email: staff?.nok_email,
      nok_phone: staff?.nok_phone,
      nok_address: staff?.nok_address,
    };

    handleToEdit(staff, staffBio, otherInfo);
  };

  const handleClose = () => {
    openWizard(false);
    resetEverything();
  };

  const handleUpdatePhoto = useCallback(
    (file) => {
      const data = new FormData();
      data.append('photo', file);
      updateImage(data, () => {
        handleEditPictureOnProfile(false);
        refetchStaff();
      });
    },
    [updateImage, handleEditPictureOnProfile, refetchStaff],
  );

  const handleUpdateSignature = useCallback(
    (file) => {
      const data = new FormData();
      data.append('signature', file);
      updateSignature(data, () => {
        setIsSignature(false);
        refetchStaff();
      });
    },
    [updateSignature, refetchStaff],
  );

  const state = staff?.state?.state_name;
  const lga = staff?.lga && staff?.lga.lga_name;

  const callback = () => {
    history('/staff-management');
  };

  const handleDeleteDocumentModal = (document) => {
    setCurrentDocument(document);
    handleDeleteModalDocument(deleteDocumentModal);
  };

  const isSuperAdmin = staffRoles && staffRoles.find((role) => role.name === 'ONBOARDING_ROLE');
  const isFinanceManager = staffRoles && staffRoles.find((role) => role.name === 'Finance Manager');
  const isFeeAdmin = staffRoles && staffRoles.find((role) => role.name === 'Fees Admin');
  const isDirector = staffRoles && staffRoles.find((role) => role.name === 'DIRECTOR');

  const superAdmin = useSelector(select_super_admin);
  const schoolAdmin = useSelector(select_school_admin);

  const modiRoles = useMemo(
    () =>
      roles?.filter((role) => {
        if (role?.name === 'ONBOARDING_ROLE' && !superAdmin) {
          return false;
        }

        if (role?.name === 'Fees Admin' && !superAdmin) {
          return false;
        }

        if (role?.name === 'DIRECTOR' && !superAdmin) {
          return false;
        }

        if (role?.name === 'Finance Manager' && !superAdmin) {
          return false;
        }

        return true;
      }),
    [roles, superAdmin],
  );

  const { assignRole, loading: loadingSave } = useAssignUserRole();
  const handleUpdate = () => {
    validateFields(async (err, values) => {
      if (!err) {
        const assigned_roles = values?.roles?.map((role) => {
          return {
            role_id: role.value,
          };
        });

        if (staff) {
          const data = {
            user_id: staff?.staff_ums_id || '',
            roles: assigned_roles ? assigned_roles : [],
          };
          const { success, response } = await assignRole(data);
          if (success) {
            // Update the staff profile to have new data
            handleAssignRolesModal(false);
            onRefetch();
          }
        }
      }
    });
  };

  const { sendActivationLink, sendingLink } = useSendActivationLink();

  let errors;

  return loadingStaff ? (
    <>
      <Box pad="150px 0px">
        <Loader section color={Theme.PrimaryColor} />
      </Box>
    </>
  ) : (
    <>
      <Box pad="30px 36px">
        <BreadCrumbs
          links={[{ path: '/staff-management', text: 'Staff' }]}
          last={nameOrder({ data: staff })}
        />
        {/* {wizard ? <CreateStaff open={wizard} onClose={handleClose} edit /> : null} */}
        {staff && (
          <DeleteStaffModal
            open={deleteModal}
            close={handleDeleteModal}
            staffData={staff}
            isLoading={isLoading}
            deleteStaff={() => {
              if (staff) {
                deleteStaff(staff?.id || '', true, callback);
              }
            }}
          />
        )}
        <DeleteDocumentModal
          open={deleteDocumentModal}
          close={handleDeleteModalDocument}
          isLoading={isLoading}
          currentDocument={currentDocument}
          deleteDocument={() => deleteStaffDocuments(staff?.id || '', currentDocument)}
        />
        <PageTitle>
          <Text size={Theme.H6}>Staff Management</Text>
        </PageTitle>
        <Box pad="15px 0">
          <Media query="(max-width: 480px)">
            {(matches) => {
              return matches ? (
                <Box align="center">
                  <Box display="inline-flex" style={{ alignItems: 'center' }}>
                    {profilePictureEdit ? (
                      <Box align="center">
                        {/* <ImageUploader
                          mini
                          onChange={handleUpdatePhoto}
                          loading={imageLoading}
                          imageName="school_logo"
                          placeholder={photo}
                        /> */}
                        <UpdatePhoto>
                          <MyCropper
                            imageName="student_photo"
                            loading={imageLoading}
                            onUpload={handleUpdatePhoto}
                          />
                          <Button
                            pale
                            color={Theme.PrimaryGrey}
                            fontColor={Theme.PrimaryGrey}
                            // elevate="low"
                            onClick={() => handleEditPictureOnProfile(false)}
                            style={{ width: '100%', marginTop: '10px' }}
                          >
                            Cancel
                          </Button>
                        </UpdatePhoto>
                      </Box>
                    ) : (
                      <Box align="center">
                        <Avatar
                          round
                          size="120px"
                          src={`${staff?.profile_pic}?id=${Date.now()}`}
                          name={nameOrder({ data: staff })}
                        />
                        <PermissionChecker permission={staffEdit_P}>
                          <>
                            <UpdatePhoto>
                              <Button
                                color="#FFF"
                                fontColor={Theme.PrimaryGrey}
                                round
                                elevate="low"
                                onClick={() => handleEditPictureOnProfile(true)}
                              >
                                Upload Photo
                              </Button>
                            </UpdatePhoto>
                          </>
                        </PermissionChecker>
                      </Box>
                    )}
                  </Box>
                  {isSignature ? (
                    <Box align="center">
                      <UpdatePhoto>
                        <MyCropper
                          imageName="staff_signature"
                          loading={imageLoading}
                          onUpload={handleUpdateSignature}
                        />
                        <Button
                          pale
                          color={Theme.PrimaryGrey}
                          fontColor={Theme.PrimaryGrey}
                          // elevate="low"
                          onClick={() => setIsSignature(false)}
                          style={{ width: '100%', marginTop: '10px' }}
                        >
                          Cancel
                        </Button>
                      </UpdatePhoto>
                    </Box>
                  ) : (
                    <Box align="center">
                      <Avatar
                        round
                        size="144px"
                        src={`${staff?.signature}?id=${Date.now()}`}
                        name={nameOrder({ data: staff })}
                      />
                      <PermissionChecker permission={staffEdit_P}>
                        <>
                          <UpdatePhoto>
                            <Button
                              color="#FFF"
                              fontColor={Theme.PrimaryGrey}
                              round
                              elevate="low"
                              onClick={() => setIsSignature(true)}
                            >
                              Upload signature
                            </Button>
                          </UpdatePhoto>
                        </>
                      </PermissionChecker>
                    </Box>
                  )}
                  <Box margin="10px 0">
                    <Text block bold size="18px">
                      {nameOrder({ data: staff })}
                    </Text>
                    <Text block size="13px" color={Theme.PrimaryGrey} style={{ marginTop: '2px' }}>
                      {staff?.staff_id}
                    </Text>
                    <PermissionChecker permission={staffEdit_P}>
                      <Box
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          marginTop: '20px',
                          justifyContent: 'center',
                        }}
                      >
                        <Fragment>
                          <ToggleTag
                            color={
                              staff?.active_status === 'ACTIVE'
                                ? `${transparentize(0.8, '#3FAA9E')}`
                                : `${transparentize(0.8, Theme.PrimaryRed)}`
                            }
                          >
                            <Switch
                              size={15}
                              disabled={currentUser.id === staff?.id}
                              onChange={(e) => handleSwitch(e)}
                              checked={staff?.active_status === 'ACTIVE'}
                              elevate="high"
                              color="#3FAA9E"
                              uncheckColor={Theme.PrimaryRed}
                              label={
                                staff?.active_status === 'ACTIVE' ? (
                                  <Text color="#3FAA9E" bold size="13px">
                                    Active
                                  </Text>
                                ) : (
                                  <Text color={Theme.PrimaryRed} bold size="13px">
                                    Inactive
                                  </Text>
                                )
                              }
                            />
                          </ToggleTag>
                        </Fragment>
                      </Box>
                    </PermissionChecker>
                    <Box margin="30px 0 0">
                      {isSuperAdmin?.name && (
                        <Box margin="10px 0">
                          {' '}
                          <Text uppercase bold size="15px">
                            ⭐&nbsp; Super Admin
                          </Text>{' '}
                        </Box>
                      )}

                      <Fragment>
                        <Box margin="0 0 15px 0">
                          {' '}
                          <Text uppercase bold size="10px" color={Theme.PrimaryGrey}>
                            Roles
                          </Text>{' '}
                        </Box>
                        <Box display="">
                          {assignRolesModal ? (
                            <Box display="flex" style={{ alignItems: 'center' }}>
                              <Select
                                placeholder="Select Roles"
                                isMulti
                                closeMenuOnSelect={false}
                                spaceRight
                                style={{
                                  minWidth: '200px',
                                  width: 'auto',
                                  maxWidth: '600px',
                                }}
                                options={
                                  modiRoles
                                    ? modiRoles.map((role) => {
                                        return {
                                          label: `${
                                            role.name === 'ONBOARDING_ROLE'
                                              ? 'Super Admin'
                                              : role.name
                                          }`,
                                          value: role.id,
                                        };
                                      })
                                    : []
                                }
                                {...getFieldProps('roles', {
                                  initialValue: staffRoles.map((role) => {
                                    return {
                                      label:
                                        role.name === 'ONBOARDING_ROLE' ? 'Super Admin' : role.name,
                                      value: role.id,
                                    };
                                  }),
                                })}
                              />
                              <Button spaceRight progress={loadingSave} onClick={handleUpdate}>
                                <Text size="11px">Update</Text>
                              </Button>
                              <Button
                                color="rgba(0,0,0,0)"
                                fontColor={Theme.PrimaryGrey}
                                style={{ padding: 0 }}
                                onClick={() => handleAssignRolesModal(false)}
                                icon={
                                  <Text size="25px">
                                    <i className="saf-fi-rr-cross-circle" />
                                  </Text>
                                }
                              />
                            </Box>
                          ) : (
                            <React.Fragment>
                              {staffRoles &&
                                staffRoles.map((elem, index) => {
                                  if (elem.name === 'ONBOARDING_ROLE') {
                                    return null;
                                  }
                                  return (
                                    <Tag
                                      solid
                                      small
                                      color={stringToHslColor(elem.name, 70, 80)}
                                      fontColor={stringToHslColor(elem.name, 50, 30)}
                                      spaceRight
                                      style={{ marginBottom: '10px' }}
                                      key={index}
                                    >
                                      <Text
                                        bold
                                        uppercase
                                        size="9px"
                                        style={{
                                          opacity: 0.8,
                                          textAlign: 'center',
                                        }}
                                      >
                                        {elem.name}
                                      </Text>
                                    </Tag>
                                  );
                                })}

                              <PermissionChecker permission={staffEdit_P}>
                                <>
                                  {staff?.staff_ums_id ? (
                                    <>
                                      {superAdmin ||
                                      (schoolAdmin &&
                                        !isSuperAdmin &&
                                        !isFinanceManager &&
                                        !isFeeAdmin &&
                                        !isDirector) ? (
                                        <Button
                                          color="rgba(0, 0, 0, 0)"
                                          fontColor={Theme.PrimaryColor}
                                          iconLeft={<i className="saf-fi-rr-edit" />}
                                          onClick={() => handleAssignRolesModal(true)}
                                        >
                                          Assign roles
                                        </Button>
                                      ) : (
                                        <span />
                                      )}
                                    </>
                                  ) : (
                                    <>
                                      <Button
                                        progress={sendingLink}
                                        onClick={() =>
                                          sendActivationLink(staff?.id, staff?.email, refetchStaff)
                                        }
                                      >
                                        Send Activation Link
                                      </Button>
                                    </>
                                  )}
                                </>
                              </PermissionChecker>
                            </React.Fragment>
                          )}
                        </Box>
                      </Fragment>
                    </Box>
                  </Box>
                  <Box display="inline-flex" style={{ alignItems: 'center' }}>
                    <PermissionChecker permission={staffEdit_P}>
                      <Box pad="10px 0">
                        <Button
                          pale
                          onClick={() => history(`/staff-management/edit-staff/${id}`)}
                          spaceRight
                        >
                          Edit Profile
                        </Button>
                      </Box>
                    </PermissionChecker>
                    {/* <PermissionChecker permission={staffDelete}>
                      <Box pad="10px 0">
                        <Button
                          color={Theme.PrimaryRed}
                          onClick={() => handleDeleteModal(deleteModal)}
                        >
                          Delete Staff
                        </Button>
                      </Box>
                    </PermissionChecker> */}
                  </Box>
                </Box>
              ) : (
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
                      {profilePictureEdit ? (
                        <Box>
                          {/* <UpdatePhoto> */}
                          <MyCropper
                            imageName="student_photo"
                            loading={imageLoading}
                            onUpload={handleUpdatePhoto}
                          />
                          <Button
                            pale
                            color={Theme.PrimaryGrey}
                            fontColor={Theme.PrimaryGrey}
                            // elevate="low"
                            onClick={() => handleEditPictureOnProfile(false)}
                            style={{ width: '100%', marginTop: '10px' }}
                          >
                            Cancel
                          </Button>
                          {/* </UpdatePhoto> */}
                        </Box>
                      ) : (
                        <Box style={{ position: 'relative' }}>
                          <Avatar
                            curved
                            size="88px"
                            src={`${staff?.profile_pic}?id=${Date.now()}`}
                            name={nameOrder({ data: staff })}
                          />
                          <PermissionChecker permission={staffEdit_P}>
                            <UpdatePhoto>
                              <Button
                                // pale
                                pad="0 4px"
                                color={Theme.PrimaryColor}
                                width={32}
                                height={32}
                                // fontColor={Theme.PrimaryColor}
                                icon={<i className="saf-image" />}
                                elevate="low"
                                onClick={() => handleEditPictureOnProfile(true)}
                                style={{ borderRadius: '999px' }}
                              />
                            </UpdatePhoto>
                          </PermissionChecker>
                        </Box>
                      )}

                      <Box margin="auto 0">
                        <Box>
                          <Text block bold size={Theme.H6}>
                            {nameOrder({ data: staff })}
                          </Text>
                          <Spacer />
                          <Box display="flex" style={{ alignItems: 'center', gap: '10px' }}>
                            <Text size={Theme.Paragraph} color={Theme.PrimaryFontColor}>
                              {staff?.staff_id || ''}
                            </Text>
                            &bull;
                            <Text size={Theme.Paragraph} color={Theme.PrimaryFontColor}>
                              {staff?.email || ''}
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
                        <Box>
                          {isSignature ? (
                            <Box align="center">
                              {/* <UpdatePhoto> */}
                              <MyCropper
                                imageName="staff_signature"
                                loading={imageLoading}
                                onUpload={handleUpdateSignature}
                              />
                              <Button
                                pale
                                color={Theme.PrimaryGrey}
                                fontColor={Theme.PrimaryGrey}
                                // elevate="low"
                                onClick={() => setIsSignature(false)}
                                style={{ width: '100%', marginTop: '10px' }}
                              >
                                Cancel
                              </Button>
                              {/* </UpdatePhoto> */}
                            </Box>
                          ) : (
                            <>
                              {staff?.signature?.length ? (
                                <Box>
                                  <Text size={Theme.H5}>
                                    {' '}
                                    <i className="saf-signature" />{' '}
                                  </Text>
                                  <PermissionChecker permission={staffEdit_P}>
                                    <Text
                                      color={Theme.PrimaryColor}
                                      onClick={() => setIsSignature(true)}
                                    >
                                      Update signature
                                    </Text>
                                  </PermissionChecker>
                                </Box>
                              ) : (
                                <Box pad="13px 0 0">
                                  <Text color={Theme.PrimaryGrey} style={{ marginRight: '4px' }}>
                                    {' '}
                                    Staff has no signature updated
                                  </Text>
                                  <PermissionChecker permission={staffEdit_P}>
                                    <Text
                                      color={Theme.PrimaryColor}
                                      onClick={() => setIsSignature(true)}
                                    >
                                      Upload signature
                                    </Text>
                                  </PermissionChecker>
                                </Box>
                              )}
                            </>
                          )}
                        </Box>
                      </Box>
                    </Box>
                    <PermissionChecker permission={staffEdit_P}>
                      <Box display="inline-flex" style={{ alignItems: 'center' }}>
                        <Box
                          margin="0 16px 0 0"
                          pad="0 16px"
                          style={{ borderRight: `1px solid ${Theme.PrimaryBorderColor}` }}
                        >
                          <Switch
                            size={16}
                            disabled={currentUser.id === staff?.id}
                            onChange={(e) => handleSwitch(e)}
                            checked={staff?.active_status === 'ACTIVE'}
                            color="#23AE7E"
                            height="auto"
                            uncheckColor={Theme.PrimaryRed}
                            label={
                              staff?.active_status === 'ACTIVE' ? (
                                <Text size={Theme.Paragraph}> Active </Text>
                              ) : (
                                <Text color={Theme.PrimaryRed} size={Theme.Paragraph}>
                                  {' '}
                                  Inactive{' '}
                                </Text>
                              )
                            }
                          />
                        </Box>

                        <Box pad="10px 0">
                          <Button
                            onClick={() => history(`/staff-management/edit-staff/${id}`)}
                            spaceRight
                            iconLeft={<i className="saf-edit-2" />}
                          >
                            Edit
                          </Button>
                        </Box>

                        {/* <PermissionChecker permission={staffDelete}>
                        <Box pad="10px 0">
                          <Button
                            color={Theme.PrimaryRed}
                            onClick={() => handleDeleteModal(deleteModal)}
                            iconLeft={<i className="saf-trash" />}
                          >
                            Delete
                          </Button>
                        </Box>
                      </PermissionChecker> */}
                      </Box>
                    </PermissionChecker>
                  </Grid>

                  <Box pad="24px 0 0 0" style={{ borderTop: '1px solid #EDEDED' }}>
                    {assignRolesModal ? (
                      <Box display="flex" style={{ alignItems: 'center' }}>
                        <Select
                          placeholder="Select Roles"
                          isMulti
                          closeMenuOnSelect={false}
                          spaceRight
                          style={{
                            minWidth: '350px',
                            width: 'auto',
                            maxWidth: '400px',
                          }}
                          options={
                            modiRoles
                              ? modiRoles.map((role) => {
                                  return {
                                    label: `${
                                      role.name === 'ONBOARDING_ROLE' ? 'Super Admin' : role.name
                                    }`,
                                    value: role.id,
                                  };
                                })
                              : []
                          }
                          {...getFieldProps('roles', {
                            initialValue: staffRoles.map((role) => {
                              return {
                                label: role.name === 'ONBOARDING_ROLE' ? 'Super Admin' : role.name,
                                value: role.id,
                              };
                            }),
                          })}
                        />
                        <Button spaceRight progress={loadingSave} onClick={handleUpdate}>
                          <Text size="11px">Update</Text>
                        </Button>
                        <Button
                          color="rgba(0,0,0,0)"
                          fontColor={Theme.PrimaryFontColor}
                          style={{ padding: 0 }}
                          onClick={() => handleAssignRolesModal(false)}
                          icon={
                            <Text size="25px">
                              <i className="saf-close-circle" />
                            </Text>
                          }
                        />
                      </Box>
                    ) : (
                      <Box display="flex" style={{ alignItems: 'center' }}>
                        <Text size={Theme.H6}> Roles : &nbsp; </Text>
                        <Box>
                          {staffRoles &&
                            staffRoles.map((elem, index) => {
                              return (
                                <Tag
                                  solid
                                  small
                                  // color={stringToHslColor(elem.name, 70, 90)}
                                  // fontColor={stringToHslColor(elem.name, 40, 20)}
                                  color="#EDEDED"
                                  fontColor={Theme.PrimaryFontColor}
                                  spaceRight
                                  // style={{ marginBottom: '10px' }}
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
                                    {elem.name === 'ONBOARDING_ROLE' ? 'Super Admin' : elem?.name}
                                  </Text>
                                </Tag>
                              );
                            })}
                        </Box>
                        <Box>
                          <PermissionChecker permission={staffEdit_P}>
                            <>
                              {staff?.staff_ums_id ? (
                                <>
                                  {superAdmin ||
                                  (schoolAdmin &&
                                    !isSuperAdmin &&
                                    !isFinanceManager &&
                                    !isFeeAdmin &&
                                    !isDirector) ? (
                                    <Button
                                      plain
                                      color={Theme.PrimaryFade}
                                      fontColor={Theme.PrimaryColor}
                                      iconLeft={
                                        <i className="saf-add" style={{ fontSize: Theme.H6 }} />
                                      }
                                      onClick={() => handleAssignRolesModal(true)}
                                    >
                                      <Text size={Theme.Paragraph}>Assign roles</Text>
                                    </Button>
                                  ) : (
                                    <Box />
                                  )}
                                </>
                              ) : (
                                <>
                                  <Button
                                    progress={sendingLink}
                                    onClick={() => sendActivationLink(staff?.id, staff?.email)}
                                  >
                                    Send Activation Link
                                  </Button>
                                </>
                              )}
                            </>
                          </PermissionChecker>
                        </Box>
                      </Box>
                    )}
                  </Box>

                  <Box pad="24px 0 0 0" style={{ borderTop: '1px solid #EDEDED' }}>
                    <Grid default="1fr 1fr 1fr 1fr 1fr" sm=" 1fr 1fr">
                      <Box display="inline-block" pad="10px 0" margin="0 20px 0 0">
                        <Text color="#737373" size="12px">
                          First Name
                        </Text>
                        <Spacer space={8} />
                        <Text size="14px" block style={{ fontWeight: '600' }}>
                          {staff?.first_name || '--/--'}
                        </Text>
                      </Box>
                      <Box display="inline-block" pad="10px 0" margin="0 20px 0 0">
                        <Text color="#737373" size="12px">
                          Surname
                        </Text>
                        <Spacer space={8} />
                        <Text size="14px" block style={{ fontWeight: '600' }}>
                          {staff?.surname || '--/--'}
                        </Text>
                      </Box>
                      <Box display="inline-block" pad="10px 0" margin="0 20px 0 0">
                        <Text color="#737373" size="12px">
                          Other Name
                        </Text>
                        <Spacer space={8} />
                        <Text size="14px" block style={{ fontWeight: '600' }}>
                          {staff?.other_names || '--/--'}
                        </Text>
                      </Box>
                      <Box display="inline-block" pad="10px 0" margin="0 20px 0 0">
                        <Text color="#737373" size="12px">
                          Gender
                        </Text>
                        <Spacer space={8} />
                        <Text size="14px" block style={{ fontWeight: '600' }}>
                          {(staff?.gender && capitalizeFirstLetter(staff?.gender)) || '--/--'}
                        </Text>
                      </Box>
                      <Box display="inline-block" pad="10px 0" margin="0 20px 0 0">
                        <Text color="#737373" size="12px">
                          Date of Birth
                        </Text>
                        <Spacer space={8} />
                        <Text size="14px" block style={{ fontWeight: '600' }}>
                          {moment(staff?.dob).format('YYYY-MM-DD') || '--/--'}
                        </Text>
                      </Box>
                    </Grid>
                    <Grid default="1fr 1fr 1fr 1fr 1fr" sm=" 1fr 1fr">
                      <Box display="inline-block" pad="10px 0" margin="0 20px 0 0">
                        <Text color="#737373" size="12px">
                          Country
                        </Text>
                        <Spacer space={8} />
                        <Text size="14px" block style={{ fontWeight: '600' }}>
                          {staff?.country?.name || ''}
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
                          {staff?.marital_status === 'SINGLE' ? 'Single' : 'Married'}
                        </Text>
                      </Box>
                      <Box display="inline-block" pad="10px 0" margin="0 20px 0 0">
                        <Text color="#737373" size="12px">
                          Staff Type
                        </Text>
                        <Spacer space={8} />
                        <Text size="14px" block style={{ fontWeight: '600' }}>
                          {staff?.staff_type && capitalizeFirstLetter(staff?.staff_type)}
                        </Text>
                      </Box>
                    </Grid>
                  </Box>

                  <Box pad="24px 0 0 0" style={{ borderTop: '1px solid #EDEDED' }}>
                    <Grid default="max-content max-content auto" sm=" 1fr 1fr" gap="54px">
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
                            {staff?.phone || '--/--'}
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
                            {staff?.email || '--/--'}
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
                            {staff?.home_address
                              ? `${staff.home_address}${
                                  staff.postal_code ? ', ' + staff.postal_code : ''
                                }`
                              : '--/--'}
                          </Text>
                        </Box>
                      </Box>
                    </Grid>
                  </Box>
                </Grid>
              );
            }}
          </Media>
        </Box>
        <Box pad="30px 0">
          <Tabs padContent="35px 0 0 0">
            <div
              // @ts-ignore
              label="Other Information"
              persist={false}
            >
              <Box>
                <Box pad="15px 0">
                  <Text bold block size="20px" style={{ margin: '0 0 6px 0' }}>
                    {' '}
                    Next of Kin
                  </Text>
                  <Text size="13px">Below is your next of kin's Information</Text>
                </Box>
                <Grid default="1fr 1fr 1fr 1fr" sm=" 1fr 1fr">
                  <Box pad="10px 0">
                    <Text size="16px" bold block>
                      {staff?.nok_first_name || '--/--'}
                    </Text>
                    <Text color="#737373" size="12px">
                      Next of Kin's First Name
                    </Text>
                  </Box>
                  <Box pad="10px 0">
                    <Text size="16px" bold block>
                      {staff?.nok_surname || '--/--'}
                    </Text>
                    <Text color="#737373" size="12px">
                      Next of Kin's Surname
                    </Text>
                  </Box>
                  <Box pad="10px 0">
                    <Text size="16px" bold block>
                      {staff?.nok_other_names || '--/--'}
                    </Text>
                    <Text color="#737373" size="12px">
                      Next of Kin's Other Name
                    </Text>
                  </Box>
                  <Box pad="10px 0">
                    <Text size="16px" bold block>
                      {staff?.nok_email || '--/--'}
                    </Text>
                    <Text color="#737373" size="12px">
                      Next of Kin's Email Address
                    </Text>
                  </Box>
                  <Box pad="10px 0">
                    <Text size="16px" bold block>
                      {staff?.nok_phone || '--/--'}
                    </Text>
                    <Text color="#737373" size="12px">
                      Next of Kin's Phone Number
                    </Text>
                  </Box>
                  <Box pad="10px 0">
                    <Text size="16px" bold block>
                      {staff?.nok_relationship || '--/--'}
                    </Text>
                    <Text color="#737373" size="12px">
                      Next of Kin's Relationship
                    </Text>
                  </Box>
                </Grid>
                <Grid default="1fr">
                  <Box pad="10px 0">
                    <Text size="16px" bold block>
                      {staff?.nok_address || '--/--'}
                    </Text>
                    <Text color="#737373" size="12px">
                      Next of Kin's Address
                    </Text>
                  </Box>
                </Grid>
              </Box>
            </div>
            <div
              // @ts-ignore
              label="Documents"
              aria-label="Payment History tab"
              persist={false}
            >
              <PermissionChecker permission={staffEdit_P}>
                <Box align="right">
                  <Button onClick={() => handleDocumentModal(documentModal)}>
                    Upload Document
                  </Button>
                </Box>
              </PermissionChecker>
              <Box style={{ marginTop: '20px' }}>
                {loading ? (
                  <Box pad="150px 0">
                    <Loader color={Theme.PrimaryColor} section />
                  </Box>
                ) : (
                  <Fragment>
                    {listOfDocuments?.length ? (
                      <Grid default="repeat(5, 1fr)" sm="1fr">
                        {listOfDocuments?.map((document) => {
                          return (
                            <Box key={document.aws_s3_key} align="center">
                              <DocViewer
                                handleDownload={() => {
                                  downloadStaffDocuments(document.document_name, {
                                    document_key: document.aws_s3_key,
                                  });
                                }}
                                deleteDocument={deleteDocument}
                                handleDelete={() => {
                                  handleDeleteDocumentModal(document);
                                }}
                                name={document.document_name}
                              />
                            </Box>
                          );
                        })}
                      </Grid>
                    ) : (
                      <EmptyState
                        type="documents"
                        title="There are currently no documents."
                        action={
                          <Box align="center">
                            <PermissionChecker permission={staffEdit_P}>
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
                  </Fragment>
                )}
              </Box>
            </div>
          </Tabs>
        </Box>
        {documentModal && staff ? (
          <UploadDocumentModal
            open={documentModal}
            onClose={() => handleDocumentModal(documentModal)}
            documentUpload={documentUpload}
            staff={staff}
            isLoading={documentLoading}
          />
        ) : null}
      </Box>
    </>
  );
};

const mapStateToProps = createStructuredSelector({
  staffProfileData: selectStaffProfileData,
  wizard: selectWizard,
  profilePictureEdit: selectProfilePictureEdit,
  deleteModal: selectDeleteModal,
  isLoading: selectIsLoading,
  documentModal: selectDocumentModal,
  documentLoading: selectDocumentLoading,
  listOfDocuments: selectListOfDocuments,
  loading: selectLoading,
  deleteDocumentModal: selectDeleteDocumentModal,
  assignRolesModal: selectAssignRolesModal,
  buttonLoading: selectButtonLoading,
  roles: selectRoles,
  staffRoles: selectUserRoles,
  staffCreate: select_safsims_staff_create,
  staffEdit: select_safsims_staff_edit,
  staffDelete: select_safsims_staff_delete,
  deleteDocument: select_safsims_staff_delete_document,
  currentUser: selectCurrentUser,
});

const mapDispatchToProps = (dispatch) => ({
  fetchStates: (data) => dispatch(fetchStatesStart(data)),
  fetchLga: (data) => dispatch(fetchLgaStart(data)),
  staffStatus: (data) => dispatch(staffStatusStart(data)),
  openWizard: (wizard) => dispatch(openWizardAction(wizard)),
  handleEditPictureOnProfile: (status) => dispatch(handleEditPictureOnProfileAction(status)),
  resetEverything: () => dispatch(resetEverythingAction()),
  handleToEdit: (editUser, staffBio, otherInfo) =>
    dispatch(handleEditAction(editUser, staffBio, otherInfo)),
  updateStaffPicture: (data) => dispatch(updateStaffPictureStart(data)),
  handleDeleteModal: (deleteModal) => dispatch(handleDeleteModalAction(deleteModal)),
  handleDocumentModal: (documentModal) => dispatch(handleDocumentModalAction(documentModal)),
  deleteStaff: (id, isProfile, callback) => dispatch(deleteStaffStart(id, isProfile, callback)),
  documentUpload: (staff_id, id, data) => dispatch(documentUploadStart(staff_id, id, data)),
  downloadStaffDocuments: (document_name, data) =>
    dispatch(downloadStaffDocumentsStart(document_name, data)),
  deleteStaffDocuments: (staff_id, data, fromUser) =>
    dispatch(deleteStaffDocumentsStart(staff_id, data, fromUser)),
  fetchListStaffDocuments: (id) => dispatch(fetchListStaffDocumentsStart(id)),
  handleDeleteModalDocument: (deleteDocumentModal) =>
    dispatch(handleDeleteModalDocumentAction(deleteDocumentModal)),
  handleAssignRolesModal: (assignRolesModal) => dispatch(assignRolesModalAction(assignRolesModal)),
  assignRoles: (data) => dispatch(assignRolesStart(data)),
  fetchUserRoles: (data) => dispatch(fetchUserRolesStart(data)),
});

export default connect(mapStateToProps, mapDispatchToProps)(createForm()(StaffProfile));
