import {
  Avatar,
  Box,
  Button,
  ButtonGroup,
  CardSection,
  DashCard,
  DropDown,
  FlexiPagination,
  Grid,
  Input,
  Loader,
  Notify,
  Select,
  Spacer,
  Table,
  Tabs,
  Tag,
  Text,
} from '@flexisaf/flexibull2';
import EmptyFolder from 'assets/emptyFolder.svg';
import { Badge } from 'components/Badge';
import { CustomEmptyState } from 'components/EmptyState';
import { Theme } from 'config/theme';
import { darken, lighten, transparentize } from 'polished';
import { Fragment, useContext, useEffect, useMemo, useState } from 'react';
import Media from 'react-media';
import { connect, useSelector } from 'react-redux';
import { createStructuredSelector } from 'reselect';
import styled, { ThemeContext } from 'styled-components';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';
import { Wrapper } from '../../components/filterWrapper/wrapper';
import { OverlappingUsers } from '../../components/OverlappingImg';
import ResetPassword from '../staff-management/modals/resetPasswordModal';
import ParentBulkUpload from './modals/bulkUpload';
import DeleteParentModal from './modals/deleteParent';

import {
  adminResetPasswordStart,
  handleResetModalAction,
  sendPasswordResetLinkStart,
} from 'redux/staff/actions';

import { selectDownloading, selectResetLoading, selectResetModal } from 'redux/staff/selectors';

import {
  selectBulkModal,
  selectDeleteModal,
  selectFeedbackModal,
  selectIsLoading,
  selectLoading,
  selectParentList,
  selectParentWizard,
  selectStats,
  selectTotal,
} from 'redux/parent/selectors';

import {
  bulkParentUploadStart,
  closeFeedBackAction,
  deleteParentStart,
  downloadXLSXTempleteStart,
  fetchParentsStart,
  fetchParentStatsStart,
  filterStaffsStart,
  handleBulkModalAction,
  handleDeleteModalAction,
  handleEditAction,
  handleParentProfileAction,
  handleStaffProfileAction,
  openWizardAction,
  resetEverythingAction,
} from 'redux/parent/actions';

import { fetchLgaStart, fetchStatesStart } from 'redux/global-store/actions';

import ChangeEmailModal from 'pages/staff-management/modals/ChangeEmailModal';
import { useNavigate } from 'react-router-dom';
import {
  select_safsims_parent_create,
  select_safsims_parent_delete,
  select_safsims_parent_edit,
  select_safsims_parent_link_children,
  select_safsims_parent_reset_password,
  select_safsims_parent_view,
} from 'redux/privileges/selectors';
import { apiWrapper } from 'utils/http-client';
import { handleError, nameOrder } from 'utils/utils';
import { ILinkedChild, IParentBio, IParentDto } from './parent-interfaces';
import SignupApproval from './signup-approval';

import PosthogFeedbackWidget from 'components/posthogFeedbackWidget';
import useCurrentTermGet from 'general-hooks/useCurrentTermGet';
import useParentsGet from 'general-hooks/useParentsGet';
import usePermissions from 'general-hooks/usePermissions';
import { AdminRestControllerService, ParentDto, SignupRestControllerService } from 'generated';
import useSendActivationLink from 'pages/staff-management/hooks/useSendActivationLink';
import SendBulkActivationModal from 'pages/staff-management/modals/sendBulkActivationModal';
import { selectSchoolInfo } from 'redux/configuration/selector';
import { CSAT_ID, school_id } from 'utils/constants';
import { PRIVILEGES } from 'utils/privileges';
import { useGenerateExcel } from './hooks/useExcelGenerate';
import { useParentReport } from './hooks/useParentReport';
import MessageParentModal from './modals/MessageParentModal';
import ParentLinkChildrenReport from './ParentLinkChildrenReport';
import ParentReport from './parentReport';

const columns = [
  {
    title: 'Parent',
    dataIndex: 'parent',
    key: 'name',
  },
  {
    title: 'Email Address',
    dataIndex: 'email_address',
    key: 'email_address',
  },
  {
    title: 'Phone Number',
    dataIndex: 'phone_number',
    key: 'phone_number',
  },
  {
    title: 'Occupation',
    dataIndex: 'occupation',
    key: 'occupation',
  },
  {
    title: 'Children/Wards',
    dataIndex: 'children_ward',
    key: 'children_ward',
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
  { header: 'S/N', key: 'serial_no', width: 12 },
  { header: 'First Name', key: 'first_name', width: 16 },
  { header: 'Surname', key: 'surname', width: 16 },
  { header: 'Other name', key: 'other_names', width: 16 },
  { header: 'Email', key: 'email', width: 32 },
  { header: 'Gender', key: 'gender', width: 14 },
  { header: 'Occupation', key: 'occupation', width: 16 },
  { header: 'Phone', key: 'phone', width: 16 },
  { header: 'Linked students', key: 'linked_students', width: 50 },
];

const ProfileCard = styled.div`
  border-radius: ${Theme.SecondaryRadius};
  background-color: #fff;
  position: relative;
  border: 1px solid ${Theme.PrimaryBorderColor};
`;

interface IParentProps {
  parentList: IParentDto[];
  loading: boolean;
  fetchParents: (data: any) => void;
  handleParentProfile: (data: any) => void;
  openWizard: (val: boolean) => void;
  wizard: boolean;
  resetEverything: () => void;
  handleToEdit: (parent: ParentDto, parentBio: IParentBio, linkedChilds: ILinkedChild[]) => void;
  fetchStates: (e: any) => void;
  fetchLga: (e: any) => void;
  downloadXLSXTemplete: () => void;
  bulkParentUpload: (fileName: string, data: FormData) => void;
  bulkModal: boolean;
  handleBulkModal: (val: boolean) => void;
  isLoading: boolean;
  total: number;
  stats: {
    total: number;
    linked_students: number;
    unlinked_students: number;
    parents_in_current_term: number;
  };
  fetchParentStats: () => void;
  deleteModal: boolean;
  handleDeleteModal: (val: boolean) => void;
  deleteParent: (data: string) => void;
  parentView: boolean;
  parentCreate: boolean;
  parentEdit: boolean;
  parentDelete: boolean;
  parentLinkChildren: boolean;
  parentResetPassword: boolean;
  resetModal: boolean;
  handleResetModal: (val: boolean) => void;
  adminResetPassword: (data: { user_id: string; password: string }) => Promise<void>;
  sendPasswordResetLink: (data: { username: string }) => Promise<void>;
  resetLoading: boolean;
  downloading: boolean;
  feedbackToggle: boolean;
  onCloseFeedbackToggle: () => void;
}

const ParentManagement = ({
  // parentList,
  // loading,
  // fetchParents,
  handleParentProfile,
  openWizard,
  wizard,
  resetEverything,
  handleToEdit,
  fetchStates,
  fetchLga,
  downloadXLSXTemplete,
  bulkParentUpload,
  bulkModal,
  handleBulkModal,
  isLoading,
  total,
  stats,
  fetchParentStats,
  deleteModal,
  handleDeleteModal,
  deleteParent,
  parentView,
  parentCreate,
  parentEdit,
  parentDelete,
  parentLinkChildren,
  parentResetPassword,
  resetModal,
  handleResetModal,
  adminResetPassword,
  sendPasswordResetLink,
  resetLoading,
  downloading,
  feedbackToggle,
  onCloseFeedbackToggle,
}: IParentProps) => {
  const schoolInfo = useSelector(selectSchoolInfo);
  const [parentData, setParentData] = useState<any>({});
  const [openMessageParentModal, setOpenMessageParentModal] = useState(false);
  const ThemeDefault = useContext<any>(ThemeContext);
  const [openSendBulkActivation, setOpenBulkActivationLink] = useState<boolean>(false);
  const { sendBulkParentActivationLink, sendingLink } = useSendActivationLink();
  const { currentTerm } = useCurrentTermGet();

  // ####### S T A R T :   P E R M I S S I O N
  const { checkPermission } = usePermissions();
  const parentCreate_P = useMemo(() => checkPermission(PRIVILEGES.STAFF_CREATE), [checkPermission]);
  const parentBulkCreate_P = useMemo(
    () => checkPermission(PRIVILEGES.STAFF_BULK_CREATE),
    [checkPermission],
  );
  const parentProfileView_P = useMemo(
    () => checkPermission([PRIVILEGES.STAFF_PROFILE_VIEW1, PRIVILEGES.STAFF_PROFILE_VIEW2]),
    [checkPermission],
  );
  const parentEdit_P = useMemo(
    () => checkPermission([PRIVILEGES.STAFF_EDIT, PRIVILEGES.STAFF_PROFILE_EDIT]),
    [checkPermission],
  );
  const parentResetPass_P = useMemo(
    () => checkPermission(PRIVILEGES.STAFF_RESET_PASSWORD),
    [checkPermission],
  );
  const parentDelete_P = useMemo(() => checkPermission(PRIVILEGES.STAFF_DELETE), [checkPermission]);
  // ####### E N D :   P E R M I S S I O N

  const {
    allParent,
    parentListElementRef,
    parentLinkChildrenRef,
    loadingParentReport,
    setLoadingParentReport,
    getAllParent,
    handleDowload,
    handleDownloadParentLinkChildren,
    currentTermParents,
    getAllParentsByTerm,
  } = useParentReport();
  const { downloadExcelParent } = useGenerateExcel({ schoolInfo: schoolInfo });

  const handleDownloadParentListExcel = async () => {
    const data = await getAllParent();
    downloadExcelParent({
      fileName: 'Report Parent List',
      column: excelColumn,
      parents: data.parents,
    });
    setLoadingParentReport(false);
  };

  const handleDownloadParentListExcelForTerm = async () => {
    const data = await getAllParentsByTerm();
    downloadExcelParent({
      fileName: 'Report Parent List For The Term',
      column: excelColumn,
      parents: data.parents,
    });
    setLoadingParentReport(false);
  };

  const handleDownloadParentListPdf = () => {
    getAllParent(() => {
      handleDowload();

      setTimeout(() => {
        setLoadingParentReport(false);
      }, 10000);
    });
  };

  const handleDownloadLinkedChildrenPdf = () => {
    getAllParentsByTerm(() => {
      handleDownloadParentLinkChildren();

      setTimeout(() => {
        setLoadingParentReport(false);
      }, 10000);
    });
  };

  const handleCloseBulkActivationModal = () => {
    setOpenBulkActivationLink(false);
  };

  useEffect(() => {
    fetchParentStats();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const history = useNavigate();

  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });

  const handleSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };
  const [statusTagValue, setStatusTagValue] = useState({
    label: 'Select status',
    value: '',
  });

  const {
    parents: parentList,
    loading,
    setSearchText,
    limit,
    setOffset,
    setLimit,
    totalElements,
    page,
    pageOptions,
    fetchParents,
  } = useParentsGet({
    sortBy: sortConfig.key,
    sortDir: sortConfig.direction,
    activeStatus: statusTagValue?.value,
  });

  const listOfParents = parentList?.map((parent) => {
    return {
      parent: nameOrder({ data: parent }),
      email_address: parent?.email,
      phone_number: parent?.phone,
      occupation: parent?.occupation,
      status: parent?.active_status,
      parent_id: parent?.parent_id,
      image: `${parent?.profile_pic}?id=${Date.now()}`,
      children: parent?.linked_students?.map((studentLink) => ({
        id: studentLink?.student?.id,
        name: `${studentLink?.student?.first_name} ${studentLink?.student?.surname}`,
        gender: studentLink?.student?.gender,
        class: studentLink?.student?.class_level_name,
        dob: studentLink?.student?.dob,
        status: studentLink?.student?.active_status,
        relationship: studentLink?.relationship_type,
        profile_pic: studentLink?.student?.profile_pic,
      })),
    };
  });

  const viewProfile = (id) => {
    if (parentProfileView_P) {
      history(`/parent-profile/${id}`);
    }
  };

  const handleEdit = (id) => {
    const parent = parentList.filter((item) => {
      return item.parent_id === id;
    })[0];

    const parentBio: any = {
      gender: parent.gender,
      parent_id: parent.parent_id,
      other_names: parent.other_names,
      first_name: parent.first_name,
      surname: parent.surname,
      email: parent.email,
      phone: parent.phone,
      image: parent.profile_pic,
      occupation: parent.occupation,
      country: {
        label: parent?.country && parent?.country.name,
        value: parent?.country,
        iso3: parent?.country && parent?.country.iso3,
      },
      // @ts-ignore
      city: parent?.city
        ? {
            // @ts-ignore
            label: parent?.city && parent?.city.name,
            // @ts-ignore
            value: parent?.city,
          }
        : null,
      state: parent?.state
        ? {
            label: parent?.state.state_name,
            value: parent?.state,
          }
        : null,
      lga: parent?.lga
        ? {
            label: parent?.lga.lga_name,
            value: parent?.lga,
          }
        : null,
      home_address: parent.home_address,
    };

    const linkedChilds: any = parent?.linked_students?.map((item) => {
      return {
        relationship_type: item.relationship_type,
        ...item.student,
      };
    });
    // handleToEdit(parent, parentBio, linkedChilds);
    history(`/parent-management/edit-parent/${parent?.parent_id}`);
  };

  const handleDelete = (id) => {
    const parent = parentList.filter((item) => {
      return item.parent_id === id;
    })[0];

    setParentData(parent);
    handleDeleteModal(deleteModal);
  };

  const handleSendMessage = (id) => {
    const parent = parentList?.find((item) => {
      return item.parent_id === id;
    });

    setParentData(parent);
    setOpenMessageParentModal(true);
  };

  const handleResetPassword = (id) => {
    const parent = parentList.filter((item) => {
      return item.parent_id === id;
    })[0];

    setParentData(parent);
    handleResetModal(resetModal);
  };

  const [emailChangeModal, setEmailChangeModal] = useState(false);
  const [emailChangeID, setEmailChangeID] = useState(undefined);
  const [oldEmail, setOldEmail] = useState(undefined);
  const [linkLoading, setLinkLoading] = useState(false);

  const handleEmailChange = (id, email) => {
    setEmailChangeID(id);
    setOldEmail(email);
    setEmailChangeModal(true);
  };

  const handleResendLink = async (user_id, email) => {
    try {
      await apiWrapper(() =>
        SignupRestControllerService.resendVerificationLinkUsingPost({
          xTenantId: school_id,
          resendVerificationLinkRequest: { username: email, verification_type: 'LINK' },
        }),
      );
      Notify(`Activation link sent to ${email}.`, { position: 'top-right' });
    } catch (error) {
      handleError(error);
    }
  };

  const handleChangeEmail = async (user_id, email) => {
    setLinkLoading(true);
    try {
      await apiWrapper(() =>
        AdminRestControllerService.changeUserEmailUsingPost({
          xTenantId: school_id,
          adminChangeUserEmailRequest: { user_id: user_id, email: email, user_type: 'PARENT' },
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

  const handleMenu = (id, email) => {
    return [
      {
        onClick: () => {
          handleEdit(id);
        },
        label: 'Edit Parent',
        iconLeft: 'saf-user-edit',
        privilege: parentEdit_P,
      },
      {
        onClick: () => viewProfile(id),
        label: 'View Profile',
        iconLeft: 'saf-eye',
        privilege: parentProfileView_P,
      },
      {
        onClick: () => handleResetPassword(id),
        label: 'Reset Password',
        iconLeft: 'saf-check',
        privilege: parentResetPass_P,
      },
      {
        onClick: () => handleResendLink(id, email),
        label: 'Resend Activation Link',
        iconLeft: 'saf-link-1',
        privilege: parentResetPass_P,
      },
      {
        onClick: () => handleEmailChange(id, email),
        label: 'Change Email',
        iconLeft: 'saf-sms-edit',
        privilege: parentResetPass_P,
      },
      {
        onClick: () => handleSendMessage(id),
        label: 'Message',
        iconLeft: 'saf-messages-2',
        privilege: parentEdit_P,
      },
      {
        onClick: () => {
          viewProfile(id);
        },
        label: 'Link Children',
        iconLeft: 'saf-user-search',
        privilege: parentEdit_P,
      },
      {
        onClick: () => {
          handleDelete(id);
        },
        label: 'Delete Parent',
        iconLeft: 'saf-trash',
        privilege: parentDelete_P,
        color: Theme.PrimaryRed,
      },
    ].filter(({ privilege }) => privilege === true);
  };

  const handleClose = () => {
    openWizard(false);
    resetEverything();
  };

  useEffect(() => {
    resetEverything();
  }, [resetEverything]);

  const padding = useBreakpointValue({ base: '30px 20px', md: '30px 36px' });

  const { onOpenFeedback, FeedbackModal } = PosthogFeedbackWidget({
    id: CSAT_ID,
    type: 'CSAT',
    question: 'How satisfied are you with using SAFSIMS?',
  });
  useEffect(() => {
    if (feedbackToggle) {
      onOpenFeedback();
      onCloseFeedbackToggle();
    }
  }, [feedbackToggle, onOpenFeedback, onCloseFeedbackToggle]);

  return (
    <>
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
          const statusTag = (arr) => {
            const statusItem = arr.filter((item) => item.key === 'status')[0];
            return (
              <Tag
                onClose={(e) => {
                  removeTag(statusItem, fetchParents);
                  setStatusTagValue({ label: 'Select status', value: '' });
                }}
                round
                spaceRight
              >
                {statusItem.value === 'ACTIVE' ? 'ACTIVE' : 'INACTIVE'}
              </Tag>
            );
          };

          return (
            <Box pad={padding}>
              <Tabs padContent="20px 0">
                <div
                  // @ts-ignore
                  label="Parent"
                  persist={false}
                >
                  <Fragment>
                    <Box margin="0 0 40px 0">
                      <Grid
                        default="150px repeat(4, 1fr)"
                        md="150px repeat(4, 1fr)"
                        sm="1fr"
                        gap="20px"
                      >
                        <DashCard
                          color={lighten(0.47, ThemeDefault.PrimaryGreen)}
                          style={{ border: `1px solid ${ThemeDefault.PrimaryGreen}` }}
                        >
                          <CardSection valign="center">
                            <Box align="center">
                              <i
                                className="saf-family"
                                style={{
                                  fontSize: '60px',
                                  color: ThemeDefault.PrimaryGreen,
                                }}
                              />
                            </Box>
                          </CardSection>
                        </DashCard>
                        <DashCard
                          icon={<span className="saf-user-tick" />}
                          iconColor={Theme.PrimaryWhite}
                          color={Theme.PrimaryColor}
                        >
                          <CardSection topLeft>
                            <Box
                              display="flex"
                              width="50px"
                              height="50px"
                              background={transparentize(0.8, Theme.PrimaryWhite)}
                              style={{
                                borderRadius: '100%',
                                alignItems: 'center',
                                justifyContent: 'center',
                              }}
                            >
                              <Text size={Theme.H6} color={Theme.PrimaryWhite}>
                                <i className="saf-user-tick"></i>
                              </Text>
                            </Box>
                          </CardSection>
                          <CardSection bottomLeft>
                            <Text block size="24px">
                              {stats.parents_in_current_term}
                            </Text>
                            <Spacer />
                            <Text size="12px">Parents in current term</Text>
                          </CardSection>
                        </DashCard>
                        <DashCard icon iconColor={Theme.PrimaryGreen} color="white">
                          <CardSection topLeft>
                            <Box
                              display="flex"
                              width="50px"
                              height="50px"
                              background={lighten(0.45, Theme.PrimaryGreen)}
                              style={{
                                borderRadius: '100%',
                                alignItems: 'center',
                                justifyContent: 'center',
                              }}
                            >
                              <Text size={Theme.H5} color={Theme.PrimaryGreen}>
                                <i className="saf-profile-circle"></i>
                              </Text>
                            </Box>
                          </CardSection>
                          <CardSection bottomLeft>
                            <Text block size="24px">
                              {stats.total}
                            </Text>
                            <Spacer />
                            <Text size="12px">Total no. of Parents</Text>
                          </CardSection>
                        </DashCard>
                        <DashCard icon iconColor={Theme.PrimaryBlue} color="white">
                          <CardSection topLeft>
                            <Box
                              display="flex"
                              width="50px"
                              height="50px"
                              background={lighten(0.3, Theme.PrimaryBlue)}
                              style={{
                                borderRadius: '100%',
                                alignItems: 'center',
                                justifyContent: 'center',
                              }}
                            >
                              <Text size={Theme.H5} color={Theme.PrimaryBlue}>
                                <i className="saf-link-circle"></i>
                              </Text>
                            </Box>
                          </CardSection>
                          <CardSection bottomLeft>
                            <Text block size="24px">
                              {stats.linked_students}
                            </Text>
                            <Spacer />
                            <Text size="12px">Students Linked</Text>
                          </CardSection>
                        </DashCard>
                        <DashCard icon iconColor={Theme.PrimaryRed} color="white">
                          <CardSection topLeft>
                            <Box
                              display="flex"
                              width="50px"
                              height="50px"
                              background={lighten(0.45, Theme.PrimaryRed)}
                              style={{
                                borderRadius: '100%',
                                alignItems: 'center',
                                justifyContent: 'center',
                              }}
                            >
                              <Text size={Theme.H5} color={Theme.PrimaryRed}>
                                <i className="saf-slash"></i>
                              </Text>
                            </Box>
                          </CardSection>
                          <CardSection bottomLeft>
                            <Text block size="24px">
                              {stats.unlinked_students}
                            </Text>
                            <Spacer />
                            <Text size="12px">Students Not-linked</Text>
                          </CardSection>
                        </DashCard>
                      </Grid>
                    </Box>
                    <Box>
                      <Box margin="0 0 18px 0">
                        <Grid
                          default="minmax(auto, 200px)  minmax(auto, 180px) auto max-content max-content max-content max-content"
                          md="minmax(auto, 200px)  minmax(auto, 180px) auto max-content max-content max-content"
                          sm="1fr"
                        >
                          <Input
                            placeholder="search parent"
                            name="search"
                            onKeyUp={(e) => setSearchText(e.target.value)}
                          />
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
                                setStatusTagValue(e);
                              }}
                            />
                          </Box>
                          <Box />
                          <>
                            {parentCreate_P || parentBulkCreate_P ? (
                              <Button
                                className="my-other-third-step"
                                plain
                                color={Theme.PrimaryFontColor}
                                fontColor={Theme.PrimaryFontColor}
                                onClick={() => setOpenBulkActivationLink(true)}
                                iconLeft={<i className="saf-send"></i>}
                              >
                                Send Bulk Activation
                              </Button>
                            ) : null}
                            <DropDown
                              label={
                                <Button
                                  pale
                                  color={Theme.PrimaryBorderColor}
                                  fontColor={Theme.PrimaryFontColor}
                                  iconRight={<i className="flexibull-angle-down" />}
                                  progress={loadingParentReport}
                                  disabled={loadingParentReport}
                                >
                                  Export
                                </Button>
                              }
                              menuAlign="bottom left"
                            >
                              <li onClick={handleDownloadParentListPdf}>
                                <span className="saf-document-text" />
                                Pdf Report For All Parents
                              </li>
                              <li onClick={handleDownloadLinkedChildrenPdf}>
                                <span className="saf-user-tag" />
                                Pdf Report For Parents in Current Term
                              </li>
                              <li onClick={handleDownloadParentListExcelForTerm}>
                                <span className="saf-document" />
                                Excel Report For Parents in Current Term
                              </li>
                              <li onClick={handleDownloadParentListExcel}>
                                <span className="saf-document" />
                                Excel Report For All Parents
                              </li>
                            </DropDown>
                            {parentCreate_P || parentBulkCreate_P ? (
                              <ButtonGroup>
                                {parentBulkCreate_P ? (
                                  <Button
                                    pale
                                    // color="rgba(0,0,0,0)"
                                    onClick={() => handleBulkModal(bulkModal)}
                                  >
                                    {' '}
                                    Bulk Upload Parent
                                  </Button>
                                ) : null}
                                {parentCreate_P ? (
                                  <Button
                                    onClick={() => history('/parent-management/create-parent')}
                                  >
                                    Create Parent
                                  </Button>
                                ) : null}
                              </ButtonGroup>
                            ) : null}
                          </>
                        </Grid>
                      </Box>

                      {tags.length ? (
                        <Box pad="30px 0px 10px 0px">
                          {fitersKeys.includes('status') ? statusTag(Tags) : null}
                        </Box>
                      ) : null}
                    </Box>
                    <Box>
                      {loading ? (
                        <Box pad="150px 0">
                          <Loader color={Theme.PrimaryColor} section />
                        </Box>
                      ) : (
                        <Fragment>
                          {listOfParents.length > 0 ? (
                            <Fragment>
                              <Media query="(max-width: 480px)">
                                {(matches) => {
                                  return matches ? (
                                    <Grid sm="1fr">
                                      {listOfParents &&
                                        listOfParents.map((elem, index) => {
                                          const id = elem.parent_id;
                                          const parent_name = elem.parent;
                                          const status = elem.status;
                                          const image = elem.image;
                                          const email = elem.email_address;
                                          const phoneNo = elem.phone_number;
                                          const occupation = elem.occupation;

                                          return (
                                            <ProfileCard key={id}>
                                              <Box pad="15px">
                                                <Grid
                                                  sm="max-content auto"
                                                  gap="15px"
                                                  alignItems="center"
                                                >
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
                                                      menuList={handleMenu(id, email)}
                                                    />
                                                  </Box>
                                                  <Box onClick={() => viewProfile(id)}>
                                                    <Avatar
                                                      round
                                                      src={
                                                        image
                                                          ? image
                                                          : 'https://safsims.s3.us-east-2.amazonaws.com/default.svg'
                                                      }
                                                      size="50px"
                                                      name={parent_name}
                                                    />
                                                  </Box>
                                                  <Box onClick={() => viewProfile(id)}>
                                                    <Text
                                                      block
                                                      size={Theme.Paragraph}
                                                      style={{ fontWeight: '500' }}
                                                    >
                                                      {parent_name}
                                                    </Text>
                                                    <Spacer />
                                                    <Text
                                                      color={Theme.PrimaryGrey}
                                                      size={Theme.Paragraph}
                                                    >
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
                                                onClick={() => viewProfile(id)}
                                              >
                                                <Grid
                                                  sm="max-content auto"
                                                  gap="15px"
                                                  alignItems="center"
                                                >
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
                                                  <Box>
                                                    <Text
                                                      color={Theme.PrimaryGrey}
                                                      size={Theme.Paragraph}
                                                    >
                                                      <b>occupation:</b> {occupation}
                                                    </Text>
                                                  </Box>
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
                                                    {['name', 'occupation'].includes(elem?.key) && (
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
                                          {listOfParents &&
                                            listOfParents.map((elem, index) => {
                                              const id = elem.parent_id;
                                              const parent_name = elem.parent;
                                              const status = elem.status;
                                              const image = elem.image;
                                              const email = elem.email_address;
                                              const phoneNo = elem.phone_number;
                                              const occupation = elem.occupation;
                                              const children = elem.children;

                                              return (
                                                <tr key={index}>
                                                  <td key="parent" data-label="parent">
                                                    <Box
                                                      onClick={() => viewProfile(id)}
                                                      display="inline-flex"
                                                      style={{
                                                        alignItems: 'center',
                                                        cursor: 'pointer',
                                                      }}
                                                    >
                                                      <Avatar
                                                        round
                                                        src={
                                                          image
                                                            ? image
                                                            : 'https://safsims.s3.us-east-2.amazonaws.com/default.svg'
                                                        }
                                                        size="24px"
                                                        name={parent_name}
                                                      />
                                                      <Box style={{ marginLeft: '10px' }}>
                                                        <Text block>{parent_name}</Text>
                                                      </Box>
                                                    </Box>
                                                  </td>

                                                  <td scope="row" data-label={'email'}>
                                                    {email}
                                                  </td>
                                                  <td scope="row" data-label={'phoneNo'}>
                                                    {phoneNo}
                                                  </td>
                                                  <td scope="row" data-label={'occupation'}>
                                                    {occupation}
                                                  </td>
                                                  <td
                                                    scope="row"
                                                    key="children_ward"
                                                    data-label="children_ward"
                                                  >
                                                    <OverlappingUsers>
                                                      {children
                                                        ? children.map((item, index) => {
                                                            return (
                                                              <Avatar
                                                                data-title={item?.name}
                                                                onClick={() =>
                                                                  history(
                                                                    `/student-profile/${item.id}`,
                                                                  )
                                                                }
                                                                key={item.id}
                                                                className="member-overlap-item"
                                                                src={
                                                                  item.profile_pic ||
                                                                  'https://safsims.s3.us-east-2.amazonaws.com/default.svg'
                                                                }
                                                                size="30px"
                                                                round
                                                              />
                                                            );
                                                          })
                                                        : ''}
                                                    </OverlappingUsers>
                                                  </td>
                                                  <td key="status" data-label="status">
                                                    {status === 'ACTIVE' ? (
                                                      <Badge
                                                        color={Theme.PrimaryGreen}
                                                        label="active"
                                                      />
                                                    ) : (
                                                      <Badge
                                                        color={Theme.PrimaryRed}
                                                        label="inactive"
                                                      />
                                                    )}
                                                  </td>
                                                  <td key="action" data-label="action">
                                                    <DropDown
                                                      label={
                                                        <Box
                                                          round
                                                          background={Theme.PrimaryFade}
                                                          fontColor={Theme.PrimaryGrey}
                                                          pad="2px 5px"
                                                        >
                                                          <i className="saf-more" />
                                                        </Box>
                                                      }
                                                      menuAlign="bottom right"
                                                      menuList={handleMenu(id, email)}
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
                              title="No record found"
                              info="There are currently no records, click the button below to create a parent"
                              action={
                                <Box align="center">
                                  {parentCreate_P ? (
                                    <Button
                                      onClick={() => history('/parent-management/create-parent')}
                                    >
                                      Create Parent
                                    </Button>
                                  ) : null}
                                </Box>
                              }
                            />
                          )}
                        </Fragment>
                      )}
                      {/* {wizard ? <CreateParent open={wizard} onClose={handleClose} /> : null} */}
                      <DeleteParentModal
                        open={deleteModal}
                        close={handleDeleteModal}
                        parentData={parentData}
                        isLoading={isLoading}
                        deleteParent={() => deleteParent(parentData.parent_id)}
                      />
                      <SendBulkActivationModal
                        isLoading={sendingLink}
                        open={openSendBulkActivation}
                        sendAtivationLink={() => {
                          sendBulkParentActivationLink();
                        }}
                        close={handleCloseBulkActivationModal}
                      />
                      <ParentBulkUpload
                        open={bulkModal}
                        downloadXLSXTemplete={downloadXLSXTemplete}
                        isLoading={isLoading}
                        downloading={downloading}
                        onClose={() => {
                          handleBulkModal(bulkModal);
                        }}
                        bulkParentUpload={bulkParentUpload}
                      />
                      {resetModal ? (
                        <ResetPassword
                          open={resetModal}
                          user={parentData}
                          buttonLoading={resetLoading}
                          close={() => handleResetModal(resetModal)}
                          adminResetPassword={adminResetPassword}
                          sendPasswordResetLink={sendPasswordResetLink}
                          type="parent"
                        />
                      ) : null}
                    </Box>
                  </Fragment>
                </div>
                <div
                  // @ts-ignore
                  label="Signup Approval"
                  persist={false}
                >
                  <SignupApproval />
                </div>
              </Tabs>
            </Box>
          );
        }}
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

      <ParentReport parents={allParent} forwardedRef={parentListElementRef} />
      <MessageParentModal
        open={openMessageParentModal}
        close={() => {
          setOpenMessageParentModal(false);
        }}
        parent={parentData}
      />
      <ParentLinkChildrenReport
        currentTerm={currentTerm}
        parents={currentTermParents}
        forwardedRef={parentLinkChildrenRef}
      />

      <FeedbackModal />
    </>
  );
};

const mapStateToProps = createStructuredSelector({
  parentList: selectParentList,
  loading: selectLoading,
  wizard: selectParentWizard,
  bulkModal: selectBulkModal,
  deleteModal: selectDeleteModal,
  isLoading: selectIsLoading,
  total: selectTotal,
  stats: selectStats,
  parentView: select_safsims_parent_view,
  parentCreate: select_safsims_parent_create,
  parentEdit: select_safsims_parent_edit,
  parentDelete: select_safsims_parent_delete,
  parentLinkChildren: select_safsims_parent_link_children,
  parentResetPassword: select_safsims_parent_reset_password,
  resetModal: selectResetModal,
  resetLoading: selectResetLoading,
  downloading: selectDownloading,
  feedbackToggle: selectFeedbackModal,
});

const mapDispatchToProps = (dispatch) => ({
  fetchParents: (data) => dispatch(fetchParentsStart(data)),
  handleParentProfile: (parentInfo) => dispatch(handleParentProfileAction(parentInfo)),
  fetchStates: (data) => dispatch(fetchStatesStart(data)),
  fetchLga: (data) => dispatch(fetchLgaStart(data)),
  openWizard: (wizard) => dispatch(openWizardAction(wizard)),
  fetchParentStats: () => dispatch(fetchParentStatsStart()),
  downloadXLSXTemplete: () => dispatch(downloadXLSXTempleteStart()),
  filterStaffs: (data) => dispatch(filterStaffsStart(data)),
  handleToEdit: (editUser, staffBio, otherInfo) =>
    dispatch(handleEditAction(editUser, staffBio, otherInfo)),
  handleStaffProfileData: (staffProfileData) =>
    dispatch(handleStaffProfileAction(staffProfileData)),
  bulkParentUpload: (filename, data) => dispatch(bulkParentUploadStart(filename, data)),
  handleBulkModal: (bulkModal) => dispatch(handleBulkModalAction(bulkModal)),
  handleDeleteModal: (deleteModal) => dispatch(handleDeleteModalAction(deleteModal)),
  deleteParent: (id) => dispatch(deleteParentStart(id)),
  resetEverything: () => dispatch(resetEverythingAction()),
  handleResetModal: (resetModal) => dispatch(handleResetModalAction(resetModal)),
  adminResetPassword: async (data: { user_id: string; password: string }) => {
    return dispatch(adminResetPasswordStart(data));
  },
  sendPasswordResetLink: async (data: { username: string }) => {
    return dispatch(sendPasswordResetLinkStart(data));
  },
  onCloseFeedbackToggle: () => dispatch(closeFeedBackAction()),
});

export default connect(mapStateToProps, mapDispatchToProps)(ParentManagement);
