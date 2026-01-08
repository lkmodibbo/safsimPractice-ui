/* eslint-disable prettier/prettier */
import moment from 'moment';
import { Fragment, useEffect, useMemo, useState } from 'react';

import {
  Avatar,
  Box,
  Button,
  ButtonGroup,
  DropDown,
  FlexiPagination,
  Grid,
  Input,
  Loader,
  Notify,
  Select,
  Spacer,
  Table,
  Tag,
  Text,
} from '@flexisaf/flexibull2';
import EmptyFolder from 'assets/emptyFolder.svg';
import { Badge } from 'components/Badge';
import { CustomEmptyState } from 'components/EmptyState';
import { Theme } from 'config/theme';
import Media from 'react-media';
import { connect } from 'react-redux';
import { createStructuredSelector } from 'reselect';

import { fetchLgaStart, fetchStatesStart } from 'redux/global-store/actions';

import {
  adminResetPasswordStart,
  bulkStaffUploadStart,
  deleteStaffStart,
  downloadXLSXTempleteStart,
  fetchStaffsStart,
  filterStaffsStart,
  handleBulkModalAction,
  handleDeleteModalAction,
  handleEditAction,
  handleResetModalAction,
  handleStaffProfileAction,
  openWizardAction,
  resetEverythingAction,
  sendPasswordResetLinkStart,
} from 'redux/staff/actions';

import {
  selectBulkModal,
  selectDeleteModal,
  selectDownloading,
  selectIsLoading,
  selectListOfStaffs,
  selectLoading,
  selectResetModal,
  selectStaffProfileData,
  selectStats,
  selectWizard,
} from 'redux/staff/selectors';

import { fetchInternalRolesStart, fetchUserRolesStart } from 'redux/internal-roles/actions';

import { useNavigate } from 'react-router-dom';

import {
  select_safsims_staff_create,
  select_safsims_staff_delete,
  select_safsims_staff_edit,
  select_safsims_staff_profile_view,
  select_safsims_staff_reset_password,
  select_safsims_staff_view,
} from 'redux/privileges/selectors';
import { Wrapper } from '../../../components/filterWrapper/wrapper';

import PermissionChecker from 'components/permissionChecker';
import { IStaffDto } from 'pages/safsims-configuration/classArmProfile/interface';
import { darken } from 'polished';
import styled from 'styled-components';
import { Loadable } from 'utils/ComponentLoader';
import ChangeEmailModal from '../modals/ChangeEmailModal';
import { IOtherInfo, IStaffBio } from '../staff-interfaces';

import PosthogFeedbackWidget from 'components/posthogFeedbackWidget';
import usePermissions from 'general-hooks/usePermissions';
import useStaffsGet from 'general-hooks/useStaffsGet';
import { AdminRestControllerService, SignupRestControllerService } from 'generated';
import useGenerateExcel from 'pages/broadsheet/broadsheets/hooks/useExcelGenerator';
import { handleFeedBackAction } from 'redux/parent/actions';
import { selectFeedbackModal } from 'redux/parent/selectors';
import { NPS_ID, school_id } from 'utils/constants';
import { apiWrapper } from 'utils/http-client';
import { PRIVILEGES } from 'utils/privileges';
import { handleError, nameOrder } from 'utils/utils';
import useSendActivationLink from '../hooks/useSendActivationLink';
import { useStaffReport } from '../hooks/useStaffReport';
import SendBulkActivationModal from '../modals/sendBulkActivationModal';
import StaffReport from '../staffReport';

const CreateStaff = Loadable(() => import('../modals/staffModal/createStaffWizard'), 'CreateStaff');
const StaffBulkUpload = Loadable(() => import('../modals/bulkUpload'), 'StaffBulkUpload');
const DeleteStaffModal = Loadable(() => import('../modals/deleteStaffModal'), 'DeleteStaffModal');
const ResetPassword = Loadable(
  () => import('../modals/resetPasswordModal'),
  'ResetPasswordComponent',
);

const columns = [
  {
    title: 'Staff',
    dataIndex: 'staff',
    key: 'name',
  },
  {
    title: 'Gender',
    dataIndex: 'gender',
    key: 'gender',
  },
  {
    title: 'Staff Type',
    dataIndex: 'staff_type',
    key: 'staff_type',
  },
  {
    title: 'Phone Number',
    dataIndex: 'phone_number',
    key: 'phone_number',
  },
  {
    title: 'Email',
    dataIndex: 'email',
    key: 'email',
  },
  {
    title: 'Date Created',
    dataIndex: 'date_created',
    key: 'dateCreated',
  },
  {
    title: 'Status',
    dataIndex: 'status',
    key: 'status',
  },
  {
    title: 'Actions',
    dataIndex: '',
    key: 'operations',
  },
];

const excelColumn = [
  { header: 'S/NO', key: 'serial_no', width: 10 },
  { header: 'Staff ID.', key: 'staff_id', width: 20 },
  { header: 'First Name', key: 'first_name', width: 32 },
  { header: 'Surname', key: 'surname', width: 15 },
  { header: 'Other Name', key: 'other_names', width: 10 },
  { header: 'Gender', key: 'gender', width: 10 },
  { header: 'Email', key: 'email', width: 40 },
  { header: 'Phone', key: 'phone', width: 25 },
  { header: 'Marital Status', key: 'marital_status', width: 28 },
  { header: 'Home Address', key: 'home_address', width: 50 },
  { header: 'Staff Type', key: 'staff_type', width: 20 },
  { header: 'Status', key: 'active_status', width: 10 },
  { header: 'Next of kin First Name', key: 'nok_first_name', width: 25 },
  { header: 'Next of kin Surname', key: 'nok_surname', width: 25 },
  { header: 'Next of kin Other Names', key: 'nok_other_names', width: 25 },
  { header: 'Next of kin Relationship', key: 'nok_relationship', width: 25 },
  { header: 'Next of kin Email', key: 'nok_email', width: 25 },
  { header: 'Next of kin Phone', key: 'nok_phone', width: 25 },
  { header: 'Next of kin Address', key: 'nok_address', width: 50 },
];

const ProfileCard = styled.div`
  border-radius: ${Theme.SecondaryRadius};
  background-color: #fff;
  position: relative;
  border: 1px solid ${Theme.PrimaryBorderColor};
`;

interface IStaffTab {
  openWizard: (data: boolean) => void;
  wizard: boolean;
  resetEverything: () => void;
  fetchStaffs: (data: { offset: number; limit: number }) => void;
  listOfStaffs: any[];
  handleToEdit: (editUser: IStaffDto, staffBio: IStaffBio, otherInfo: IOtherInfo) => void;
  fetchStates: (data: { value: string }) => void;
  fetchLga: (data: { value: string }) => void;
  handleStaffProfileData: (data: IStaffDto) => void;
  downloadXLSXTemplete: () => void;
  bulkStaffUpload: (fileName: string, data: FormData) => void;
  bulkModal: boolean;
  handleBulkModal: (data: boolean) => void;
  isLoading: boolean;
  loading: boolean;
  total: number;
  deleteModal: boolean;
  handleDeleteModal: (data: boolean) => void;
  deleteStaff: (id: string, isProfile?: boolean, callback?: () => void) => void;
  staffCreate: boolean;
  staffEdit: boolean;
  staffDelete: boolean;
  resetModal: boolean;
  handleResetModal: (data: boolean) => void;
  adminResetPassword: (data: any) => void;
  sendPasswordResetLink: (data: any) => void;
  fetchUserRoles: (data: { user_id: string }) => void;
  fetchInternalRoles: () => void;
  downloading: boolean;
  staffResetPassword: boolean;
  staffProfile: boolean;
  feedbackToggle: boolean;
  handleFeedbackToggle: (data: boolean) => void;
}

const StaffTab = ({
  openWizard,
  wizard,
  resetEverything,
  fetchStaffs,
  // listOfStaffs,
  handleToEdit,
  fetchStates,
  fetchLga,
  handleStaffProfileData,
  downloadXLSXTemplete,
  bulkStaffUpload,
  bulkModal,
  handleBulkModal,
  isLoading,
  //loading,
  total,
  deleteModal,
  handleDeleteModal,
  deleteStaff,
  // staffCreate,
  // staffEdit,
  // staffDelete,
  resetModal,
  handleResetModal,
  adminResetPassword,
  sendPasswordResetLink,
  fetchUserRoles,
  fetchInternalRoles,
  downloading,
  // staffResetPassword,
  staffProfile,
  feedbackToggle,
  handleFeedbackToggle,
}: IStaffTab) => {
  const [staffData, setStaffData] = useState<any>({});
  const [openSendBulkActivation, setOpenBulkActivationLink] = useState<boolean>(false);

  const { downloadExcel } = useGenerateExcel();

  // ##### S T A R T  : P E R M I S S I O N
  const { checkPermission } = usePermissions();

  const staffEdit_P = useMemo(
    () => checkPermission([PRIVILEGES.STAFF_PROFILE_EDIT, PRIVILEGES.STAFF_EDIT]),
    [checkPermission],
  );

  const staffResetPassword_P = useMemo(
    () => checkPermission(PRIVILEGES.STAFF_RESET_PASSWORD),
    [checkPermission],
  );

  const staffCreate_P = useMemo(() => checkPermission(PRIVILEGES.STAFF_CREATE), [checkPermission]);

  const staffCreateBulk_P = useMemo(
    () => checkPermission(PRIVILEGES.STAFF_BULK_CREATE),
    [checkPermission],
  );

  const staffDelete_P = useMemo(() => checkPermission(PRIVILEGES.STAFF_DELETE), [checkPermission]);
  // ##### E N D  : P E R M I S S I O N

  const [staffTagValue, setStaffTagValue] = useState({
    label: 'Select staff type',
    value: '',
  });
  const [statusTagValue, setStatusTagValue] = useState({
    label: 'Select status',
    value: '',
  });

  const {
    loadingReport,
    allStaff,
    staffListElementRef,
    staffType,
    setLoadingReport,
    getAllStaff,
    handleDowload,
  } = useStaffReport({
    activeStatus: statusTagValue?.value as 'ACTIVE' | 'INACTIVE',
    staffType: staffTagValue?.value as 'ACADEMIC' | 'NON_ACADEMIC',
  });

  const handleDownloadStaffPdf = () => {
    getAllStaff(() => {
      handleDowload();

      setTimeout(() => {
        setLoadingReport(false);
      }, 10000);
    });
  };

  const handleDownloadStaffExcel = async () => {
    const data = await getAllStaff();

    downloadExcel({
      fileName: 'Report Staff list ',
      column: excelColumn,
      tableData: data.staffs.map((staff, index) => ({
        serial_no: ++index,
        ...staff,
      })),
    });

    setLoadingReport(false);
  };

  const handleCloseBulkActivationModal = () => {
    setOpenBulkActivationLink(false);
  };

  useEffect(() => {
    const data = {
      offset: 0,
      limit: 10,
    };
    fetchStaffs(data);
    fetchInternalRoles();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function shortenEmail(string) {
    let email;
    if (string?.length > 15) {
      email = string.slice(0, 13);
      return `${email}...`;
    } else {
      return string;
    }
  }

  const [sortConfig, setSortConfig] = useState({ key: undefined, direction: 'asc' });

  const handleSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const paginationDefault = {
    offset: 0,
    limit: 10,
  };

  const filterPayload = {
    ...paginationDefault,
    activeStatus: statusTagValue?.value as 'ACTIVE' | 'INACTIVE',
    staffType: staffTagValue?.value as 'ACADEMIC' | 'NON_ACADEMIC',
    sortBy: sortConfig.key,
    sortDir: sortConfig.direction,
  };

  const {
    staffs: listOfStaffs,
    loading,
    setSearchText,
    limit,
    setOffset,
    setLimit,
    totalElements,
    page,
    pageOptions,
  } = useStaffsGet(filterPayload);

  const staffs = listOfStaffs.map((staff) => {
    return {
      staff: nameOrder({ data: staff }),
      id: staff.id,
      staff_id: staff.staff_id,
      staff_ums_id: staff.staff_ums_id,
      gender: staff.gender === 'MALE' ? 'M' : 'F',
      staff_type: staff.staff_type === 'ACADEMIC' ? staff.staff_type : 'NON ACADEMIC',
      phone_number: staff.phone,
      longEmail: staff?.email,
      email: shortenEmail(staff?.email),
      date_created: moment(staff.date_created).format('YYYY-MM-DD'),
      status: staff.active_status,
      profile_pic: `${staff?.profile_pic}?id=${Date.now()}`,
    };
  });

  const handleClose = () => {
    openWizard(false);
    resetEverything();
  };

  useEffect(() => {
    resetEverything();
  }, [resetEverything]);
  const history = useNavigate();

  const handleEdit = (id) => {
    const staff: any = listOfStaffs.find((item) => item.id === id);

    const staffBio = {
      ...staff,
      gender: staff.gender,
      staff_type: staff.staff_type,
      staff_id: staff.staff_id,
      other_names: staff.other_names,
      first_name: staff.first_name,
      surname: staff.surname,
      email: staff.email,
      phone: staff.phone,
      dob: staff.dob ? staff.dob.substring(0, 10) : '',
      marital_status: {
        label: staff.marital_status === 'SINGLE' ? 'Single' : 'Married',
        value: staff.marital_status,
      },
      country: {
        label: staff?.country && staff?.country.name,
        value: staff?.country && staff?.country,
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
      home_address: staff.home_address,
    };

    const otherInfo = {
      nok_first_name: staff.nok_first_name,
      nok_surname: staff.nok_surname,
      nok_other_name: staff.nok_other_names,
      nok_relationship: staff.nok_relationship,
      nok_email: staff.nok_email,
      nok_phone: staff.nok_phone,
      nok_address: staff.nok_address,
    };
    //  handleToEdit(staff, staffBio, otherInfo);
    history(`/staff-management/edit-staff/${staff?.id}`);
  };

  const { sendBulkActivationLink, sendingLink } = useSendActivationLink();

  const handleDelete = (id) => {
    const staff = listOfStaffs.find((item) => item.id === id);
    setStaffData(staff);
    handleDeleteModal(deleteModal);
  };

  const handleResetPassword = (id) => {
    const staff = listOfStaffs.find((item) => item.id === id);
    setStaffData(staff);
    handleResetModal(resetModal);
  };

  const handleStaffProfile = (id, staff_ums_id) => {
    viewProfile(id);
    fetchUserRoles({ user_id: staff_ums_id });
  };

  const [emailChangeModal, setEmailChangeModal] = useState(false);
  const [emailChangeID, setEmailChangeID] = useState(undefined);
  const [oldEmail, setOldEmail] = useState(undefined);
  const [linkLoading, setLinkLoading] = useState(false);

  const handleResendLink = async (user_id, email) => {
    setLinkLoading(true);
    try {
      await apiWrapper(() =>
        SignupRestControllerService.resendVerificationLinkUsingPost({
          xTenantId: school_id,
          resendVerificationLinkRequest: { username: email, verification_type: 'LINK' },
        }),
      );
      Notify(`Activation link sent to ${email}.`, { position: 'top-right' });
      setLinkLoading(false);
      setEmailChangeID(undefined);
      setEmailChangeModal(false);
    } catch (error) {
      setLinkLoading(false);
      handleError(error);
    }
  };

  const handleChangeEmail = async (user_id, email) => {
    setLinkLoading(true);
    try {
      await apiWrapper(() =>
        AdminRestControllerService.changeUserEmailUsingPost({
          xTenantId: school_id,
          adminChangeUserEmailRequest: { user_id: user_id, email: email, user_type: 'STAFF' },
        }),
      );
      Notify(`Email has been successfully changed to ${email}.`, { position: 'top-right' });
      setLinkLoading(false);
      setEmailChangeID(undefined);
      setEmailChangeModal(false);
    } catch (error) {
      setLinkLoading(false);
      handleError(error);
    }
  };

  const handleEmailChange = (id, email) => {
    setEmailChangeID(id);
    setOldEmail(email);
    setEmailChangeModal(true);
  };

  const handleMenu = (id, staff_ums_id, email) => {
    return [
      {
        onClick: () => {
          handleStaffProfile(id, staff_ums_id);
        },
        label: 'View Profile',
        iconLeft: 'saf-eye',
        privilege: true,
      },
      {
        onClick: () => handleEdit(id),
        label: 'Edit Staff',
        iconLeft: 'saf-edit-2',
        privilege: staffEdit_P,
      },
      {
        onClick: () => handleResetPassword(id),
        label: 'Reset Password',
        iconLeft: 'saf-password-check',
        privilege: staffResetPassword_P,
      },
      {
        onClick: () => handleResendLink(id, email),
        label: 'Resend Activation Link',
        iconLeft: 'saf-link-1',
        privilege: staffResetPassword_P,
      },
      {
        onClick: () => handleEmailChange(id, email),
        label: 'Change Email',
        iconLeft: 'saf-sms-edit',
        privilege: staffEdit_P,
      },
      {
        onClick: () => {
          handleDelete(id);
        },
        label: 'Delete Staff',
        iconLeft: 'saf-trash',
        color: Theme.PrimaryRed,
        privilege: staffDelete_P,
      },
    ].filter(({ privilege }) => privilege === true);
  };

  const viewProfile = (id) => {
    const staff: any = listOfStaffs.find((item) => item.id === id);
    handleStaffProfileData(staff);
    history(`/staff-profile/${id}`);
  };

  const handleSendBulkActivationLink = () => {
    setOpenBulkActivationLink(true);
  };

  const { onOpenFeedback, FeedbackModal } = PosthogFeedbackWidget({
    id: NPS_ID,
    type: 'NPS',
    question: 'How likely are you to recommend SAFSIMS to other schools?',
  });
  useEffect(() => {
    if (feedbackToggle) {
      onOpenFeedback();
      handleFeedbackToggle(false);
    }
  }, [feedbackToggle, onOpenFeedback, handleFeedbackToggle]);

  const navigate = useNavigate();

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
        const staffTypeTag = (arr) => {
          const staffTypeItem = arr.filter((item) => item.key === 'staff-type')[0];
          return (
            <Tag
              onClose={(e) => {
                removeTag(staffTypeItem, fetchStaffs);
                setStaffTagValue({ label: 'Select staff type', value: '' });
              }}
              round
              spaceRight
            >
              {staffTypeItem.value === 'ACADEMIC' ? 'ACADEMIC' : 'NON ACADEMIC'}
            </Tag>
          );
        };
        const staffStatusTag = (arr) => {
          const statusTypeItem = arr?.find((item) => item.key === 'active-status');
          return (
            <Tag
              onClose={(e) => {
                removeTag(statusTypeItem, fetchStaffs);
                setStatusTagValue({ label: 'Select status', value: '' });
              }}
              round
              spaceRight
            >
              {statusTypeItem.value === 'ACTIVE'
                ? 'ACTIVE'
                : statusTypeItem.value === 'INACTIVE'
                ? 'INACTIVE'
                : 'ALL'}
            </Tag>
          );
        };
        return (
          <Box>
            <Box margin="0 0 18px 0">
              <Grid
                default="minmax(auto, 200px)  minmax(auto, 180px)  minmax(auto, 150px) auto max-content max-content max-content max-content"
                md="minmax(auto, 400px)  minmax(auto, 300px) auto max-content max-content max-content"
                sm="1fr"
              >
                <Input
                  name="search"
                  placeholder="Search staff"
                  onKeyUp={(e) => {
                    setSearchText(e.target.value);
                  }}
                />
                <Box>
                  <Select
                    block
                    value={staffTagValue}
                    placeholder="Select staff type"
                    options={[
                      { label: 'Academic', value: 'ACADEMIC' },
                      { label: 'Non Academic', value: 'NON_ACADEMIC' },
                    ]}
                    onChange={(e) => {
                      filter(e, 'staff-type', fetchStaffs);
                      setStaffTagValue(e);
                    }}
                  />
                </Box>
                <Box>
                  <Select
                    block
                    value={statusTagValue}
                    placeholder="Select status"
                    options={[
                      { label: 'Active', value: 'ACTIVE' },
                      { label: 'Inactive', value: 'INACTIVE' },
                      { label: 'All', value: '' },
                    ]}
                    onChange={(e) => {
                      filter(e, 'active-status', fetchStaffs);
                      setStatusTagValue(e);
                    }}
                  />
                </Box>
                <Box />

                <PermissionChecker
                  permission={checkPermission([
                    PRIVILEGES.STAFF_CREATE,
                    PRIVILEGES.STAFF_BULK_CREATE,
                  ])}
                >
                  <>
                    {staffResetPassword_P ? (
                      <Button
                        className="my-other-third-step"
                        plain
                        color={Theme.PrimaryFontColor}
                        fontColor={Theme.PrimaryFontColor}
                        onClick={handleSendBulkActivationLink}
                        iconLeft={<i className="saf-send"></i>}
                      >
                        Send Bulk Activation
                      </Button>
                    ) : null}
                    <DropDown
                      width="109px"
                      label={
                        <Button
                          pale
                          color={Theme.PrimaryBorderColor}
                          fontColor={Theme.PrimaryFontColor}
                          iconRight={<i className="flexibull-angle-down" />}
                          progress={loadingReport}
                          disabled={loadingReport}
                        >
                          Export as
                        </Button>
                      }
                      menuAlign="bottom left"
                    >
                      <li onClick={handleDownloadStaffPdf}>
                        {' '}
                        <span className="saf-document-text" /> Pdf Report
                      </li>
                      <li onClick={handleDownloadStaffExcel}>
                        <span className="saf-document" /> Excel Report
                      </li>
                    </DropDown>
                    {staffCreate_P || staffCreateBulk_P ? (
                      <ButtonGroup>
                        {staffCreateBulk_P ? (
                          <Button
                            className="my-other-third-step"
                            pale
                            // color="rgba(0,0,0,0)"
                            onClick={() => handleBulkModal(bulkModal)}
                          >
                            Bulk Upload Staff
                          </Button>
                        ) : null}
                        {staffCreate_P ? (
                          <Button
                            className="my-other-step"
                            onClick={() => history('/staff-management/create-staff')}
                          >
                            Create Staff
                          </Button>
                        ) : null}
                      </ButtonGroup>
                    ) : null}
                  </>
                </PermissionChecker>
              </Grid>
            </Box>
            {tags.length ? (
              <Box pad="30px 0px 10px 0px">
                {fitersKeys.includes('staff-type') ? staffTypeTag(Tags) : null}
                {fitersKeys.includes('active-status') ? staffStatusTag(Tags) : null}
              </Box>
            ) : null}
            <Box>
              {loading ? (
                <Box pad="150px 0">
                  <Loader color={Theme.PrimaryColor} section />
                </Box>
              ) : (
                <Fragment>
                  {staffs.length ? (
                    <Fragment>
                      <Media query="(max-width: 480px)">
                        {(matches) => {
                          return matches ? (
                            <Grid sm="1fr">
                              {staffs &&
                                staffs.map((elem, index) => {
                                  const id = elem.id;
                                  const staff_id = elem.staff_id;
                                  const staff_ums_id = elem.staff_ums_id;
                                  const staff_name = elem.staff;
                                  const status = elem.status;
                                  const longEmail = elem.longEmail;
                                  const profile_pic = elem.profile_pic;
                                  const gender = elem.gender;
                                  const staff_type = elem.staff_type;
                                  const phone_number = elem.phone_number;
                                  const email = elem.email;
                                  const date_created = elem.date_created;

                                  return (
                                    <ProfileCard key={`${index}-${elem?.id}`}>
                                      <Box pad="15px">
                                        <Grid sm="max-content auto" gap="15px" alignItems="center">
                                          <Box
                                            style={{
                                              position: 'absolute',
                                              top: '15px',
                                              right: '15px',
                                            }}
                                          >
                                            <DropDown
                                              label={
                                                <Button
                                                  color={Theme.PrimaryFade}
                                                  fontColor={Theme.PrimaryGrey}
                                                  pad="0 10px"
                                                  icon={<i className="saf-more" />}
                                                />
                                              }
                                              menuAlign="bottom right"
                                              trigger="click"
                                              menuList={handleMenu(id, staff_ums_id, longEmail)}
                                            />
                                          </Box>
                                          <Box onClick={() => viewProfile(id)}>
                                            <Avatar
                                              round
                                              src={profile_pic}
                                              size="30px"
                                              name={staff_name}
                                            />
                                          </Box>
                                          <Box onClick={() => viewProfile(id)}>
                                            <Text
                                              block
                                              size={Theme.Paragraph}
                                              style={{ fontWeight: '500' }}
                                            >
                                              {staff_name}
                                            </Text>
                                            <Spacer />
                                            <Text color={Theme.PrimaryGrey} size={Theme.Paragraph}>
                                              {staff_id}
                                            </Text>
                                            <Text
                                              color={Theme.PrimaryGrey}
                                              size={Theme.Paragraph}
                                              style={{ margin: '0 5px' }}
                                            >
                                              &#x2022;
                                            </Text>
                                            <Text color={Theme.PrimaryGrey} size={Theme.Paragraph}>
                                              {email}
                                            </Text>
                                            <Spacer />
                                          </Box>
                                        </Grid>
                                      </Box>
                                      <Box
                                        pad="5px 15px"
                                        style={{
                                          borderTop: `1px solid ${Theme.PrimaryBorderColor}`,
                                        }}
                                      >
                                        <Grid sm="max-content auto" gap="15px" alignItems="center">
                                          <Box>
                                            {status === 'ACTIVE' ? (
                                              <Tag
                                                color={Theme.PrimaryGreen}
                                                style={{
                                                  border: 'none',
                                                  borderRadius: Theme.SecondaryRadius,
                                                  cursor: 'pointer',
                                                  padding: '10px',
                                                }}
                                              >
                                                <Text
                                                  size={Theme.Small}
                                                  color={darken(0.2, Theme.PrimaryGreen)}
                                                  bold
                                                >
                                                  Active
                                                </Text>
                                              </Tag>
                                            ) : (
                                              <Tag
                                                color={Theme.PrimaryRed}
                                                style={{
                                                  border: 'none',
                                                  borderRadius: Theme.SecondaryRadius,
                                                  cursor: 'pointer',
                                                }}
                                              >
                                                <Text
                                                  size={Theme.Small}
                                                  color={darken(0.2, Theme.PrimaryRed)}
                                                >
                                                  Inactive
                                                </Text>
                                              </Tag>
                                            )}
                                          </Box>
                                          <Box></Box>
                                        </Grid>
                                      </Box>
                                    </ProfileCard>
                                  );
                                })}
                            </Grid>
                          ) : (
                            <Table
                              naked
                              hasShadow
                              striped
                              cellPad="12px 15px"
                              style={{
                                paddingBottom: '100px',
                                marginBottom: '-150px',
                              }}
                            >
                              <table>
                                <thead>
                                  <tr>
                                    {columns &&
                                      columns.map((elem, index) => {
                                        return (
                                          <th key={elem.key ? elem.key : index}>
                                            {elem.title}
                                            {['name', 'gender', 'dateCreated'].includes(
                                              elem?.key,
                                            ) && (
                                              <i
                                                className={`demo-icon ${
                                                  sortConfig.key === elem.key &&
                                                  sortConfig.direction === 'asc'
                                                    ? 'saf-arrow-up-2'
                                                    : 'saf-arrow-down-1'
                                                }`}
                                                title={`Sort in ${
                                                  sortConfig.key === elem.key &&
                                                  sortConfig.direction === 'asc'
                                                    ? 'Descending'
                                                    : 'Ascending'
                                                } Order`}
                                                onClick={() => handleSort(elem.key)}
                                                style={{ cursor: 'pointer' }}
                                              ></i>
                                            )}
                                          </th>
                                        );
                                      })}
                                  </tr>
                                </thead>
                                <tbody>
                                  {staffs &&
                                    staffs.map((elem, index) => {
                                      const id = elem.id;
                                      const staff_id = elem.staff_id;
                                      const staff_ums_id = elem.staff_ums_id;
                                      const staff_name = elem.staff;
                                      const status = elem.status;
                                      const longEmail = elem.longEmail;
                                      const profile_pic = elem.profile_pic;
                                      const gender = elem.gender;
                                      const staff_type = elem.staff_type;
                                      const phone_number = elem.phone_number;
                                      const email = elem.email;
                                      const date_created = elem.date_created;

                                      return (
                                        <tr key={index}>
                                          <td key="staff" data-label="staff">
                                            <Box
                                              onClick={
                                                staffProfile &&
                                                checkPermission([
                                                  PRIVILEGES.STAFF_PROFILE_VIEW1,
                                                  PRIVILEGES.STAFF_PROFILE_VIEW2,
                                                ])
                                                  ? () => handleStaffProfile(id, staff_ums_id)
                                                  : null
                                              }
                                              display="inline-flex"
                                              style={{
                                                alignItems: 'center',
                                                cursor: 'pointer',
                                              }}
                                            >
                                              <Avatar
                                                round
                                                src={
                                                  profile_pic
                                                    ? profile_pic
                                                    : 'https://safsims.s3.us-east-2.amazonaws.com/default.svg'
                                                }
                                                size="24px"
                                                name={staff_name}
                                              />
                                              <Box style={{ marginLeft: '10px' }}>
                                                <Text block>{staff_name}</Text>
                                                <Text color={Theme.PrimaryColor}>{staff_id}</Text>
                                              </Box>
                                            </Box>
                                          </td>
                                          <td scope="row" data-label={'gender'}>
                                            {gender}
                                          </td>
                                          <td scope="row" data-label={'staff_type'}>
                                            {staff_type}
                                          </td>
                                          <td scope="row" data-label={'phone_number'}>
                                            {phone_number}
                                          </td>
                                          <td scope="row" data-label={'email'}>
                                            {email}
                                          </td>
                                          <td scope="row" data-label={'date_created'}>
                                            {date_created}
                                          </td>
                                          <td key="status" data-label="status">
                                            {status === 'ACTIVE' ? (
                                              <Badge color={Theme.PrimaryGreen} label="active" />
                                            ) : (
                                              <Badge color={Theme.PrimaryRed} label="inactive" />
                                            )}
                                          </td>
                                          <td key="action" data-label="action">
                                            <DropDown
                                              label={
                                                <Box
                                                  round
                                                  background={Theme.PrimaryFade}
                                                  pad="2px 5px"
                                                >
                                                  <i className="saf-more" />
                                                </Box>
                                              }
                                              menuAlign="bottom right"
                                              menuList={handleMenu(id, staff_ums_id, longEmail)}
                                            />
                                          </td>
                                        </tr>
                                      );
                                    })}
                                </tbody>
                              </table>
                            </Table>
                          );
                        }}
                      </Media>

                      <Box pad="20px" margin="40px 0 0 0">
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
                    </Fragment>
                  ) : (
                    <CustomEmptyState
                      image={EmptyFolder}
                      title="There are currently no records."
                      action={
                        <Box align="center">
                          {staffCreate_P ? (
                            <Button onClick={() => history('/staff-management/create-staff')}>
                              Create Staff
                            </Button>
                          ) : null}
                        </Box>
                      }
                    />
                  )}
                  <StaffReport
                    staffs={allStaff}
                    staffType={staffType}
                    forwardedRef={staffListElementRef}
                  />
                </Fragment>
              )}
            </Box>
            {/* {wizard ? <CreateStaff open={wizard} onClose={handleClose} /> : null} */}
            {bulkModal ? (
              <StaffBulkUpload
                downloadXLSXTemplete={downloadXLSXTemplete}
                open={bulkModal}
                isLoading={isLoading}
                downloading={downloading}
                onClose={() => {
                  handleBulkModal(bulkModal);
                }}
                bulkStaffUpload={bulkStaffUpload}
              />
            ) : null}
            <DeleteStaffModal
              open={deleteModal}
              close={handleDeleteModal}
              staffData={staffData}
              isLoading={isLoading}
              deleteStaff={() => deleteStaff(staffData?.id)}
            />

            <SendBulkActivationModal
              isLoading={sendingLink}
              open={openSendBulkActivation}
              sendAtivationLink={() => {
                sendBulkActivationLink('STAFF');
              }}
              close={handleCloseBulkActivationModal}
            />

            {emailChangeID && (
              <ChangeEmailModal
                open={emailChangeModal}
                oldEmail={oldEmail}
                id={emailChangeID}
                close={() => {
                  setEmailChangeID(undefined);
                  setOldEmail(undefined);
                  setEmailChangeModal(false);
                }}
                isLoading={linkLoading}
                handleChangeEmail={handleChangeEmail}
              />
            )}

            {resetModal ? (
              <ResetPassword
                open={resetModal}
                user={staffData}
                buttonLoading={isLoading}
                close={() => handleResetModal(resetModal)}
                adminResetPassword={adminResetPassword}
                sendPasswordResetLink={sendPasswordResetLink}
                type="staff"
              />
            ) : null}
            <FeedbackModal />
          </Box>
        );
      }}
    />
  );
};

const mapStateToProps = createStructuredSelector({
  listOfStaffs: selectListOfStaffs,
  wizard: selectWizard,
  staffProfileData: selectStaffProfileData,
  bulkModal: selectBulkModal,
  isLoading: selectIsLoading,
  loading: selectLoading,
  deleteModal: selectDeleteModal,
  stats: selectStats,
  staffView: select_safsims_staff_view,
  staffCreate: select_safsims_staff_create,
  staffEdit: select_safsims_staff_edit,
  staffResetPassword: select_safsims_staff_reset_password,
  staffProfile: select_safsims_staff_profile_view,
  staffDelete: select_safsims_staff_delete,
  resetModal: selectResetModal,
  downloading: selectDownloading,
  feedbackToggle: selectFeedbackModal,
});

const mapDispatchToProps = (dispatch) => ({
  fetchStates: (data) => dispatch(fetchStatesStart(data)),
  fetchLga: (data) => dispatch(fetchLgaStart(data)),
  openWizard: (wizard) => dispatch(openWizardAction(wizard)),
  resetEverything: () => dispatch(resetEverythingAction()),
  downloadXLSXTemplete: () => dispatch(downloadXLSXTempleteStart()),
  fetchStaffs: (data) => dispatch(fetchStaffsStart(data)),
  filterStaffs: (data) => dispatch(filterStaffsStart(data)),
  handleToEdit: (editUser, staffBio, otherInfo) =>
    dispatch(handleEditAction(editUser, staffBio, otherInfo)),
  handleStaffProfileData: (staffProfileData) =>
    dispatch(handleStaffProfileAction(staffProfileData)),
  bulkStaffUpload: (fileName, data) => dispatch(bulkStaffUploadStart(fileName, data)),
  handleBulkModal: (bulkModal) => dispatch(handleBulkModalAction(bulkModal)),
  handleDeleteModal: (deleteModal) => dispatch(handleDeleteModalAction(deleteModal)),
  deleteStaff: (id, isProfile, callback) => dispatch(deleteStaffStart(id, isProfile, callback)),
  handleResetModal: (resetModal) => dispatch(handleResetModalAction(resetModal)),
  adminResetPassword: (data) => dispatch(adminResetPasswordStart(data)),
  sendPasswordResetLink: (data) => dispatch(sendPasswordResetLinkStart(data)),
  fetchInternalRoles: () => dispatch(fetchInternalRolesStart()),
  fetchUserRoles: (data) => dispatch(fetchUserRolesStart(data)),
  handleFeedbackToggle: (bool) => dispatch(handleFeedBackAction(bool)),
});

export default connect(mapStateToProps, mapDispatchToProps)(StaffTab);
