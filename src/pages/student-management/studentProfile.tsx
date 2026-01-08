/* eslint-disable prettier/prettier */
/* eslint-disable @typescript-eslint/no-unused-vars */
import {
  Avatar,
  Box,
  Button,
  EmptyState,
  Grid,
  Loader,
  PageTitle,
  Spacer,
  Switch,
  Tabs,
  Text,
} from '@flexisaf/flexibull2';
import { MyCropper } from 'components/ImageUploader/cropper';
import { Theme } from 'config/theme';
import moment from 'moment';
import { transparentize } from 'polished';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { connect } from 'react-redux';
import {
  selectCurrentStudent,
  selectDeleteDocModal,
  selectDeleteModal,
  selectDocumentLoading,
  selectDocumentModal,
  selectFile,
  selectIsLoading,
  selectLoading,
  selectModal,
  selectProfilePictureEdit,
  selectStudentActiveTab,
  selectStudentDocuments,
  selectStudentList,
  selectStudentProfileData,
} from 'redux/student/selectors';
import { createStructuredSelector } from 'reselect';
import styled from 'styled-components';
import { OverlappingUsers } from '../../components/OverlappingImg';
import BreadCrumbs from '../../components/breadcrumb';
import AccountStudentProfile from '../fees-management/student-profile-page';
import PaymentHistory from '../fees-management/student-profile-page/tabs/payment_history';
import { DocViewer, ProfileImg } from '../staff-management/styles';
import AttritionModal from './modals/attritionModal';
import GenerateTranscriptModal from './modals/generateTranscript';

import {
  deleteStudentDocsStart,
  deleteStudentStart,
  downloadStudentDocStart,
  fetchStudentDocsStart,
  fetchStudentStart,
  handleCreateModal,
  handleDeleteDocModal,
  handleEditAction,
  handlePhotoUpdateAction,
  handleSetStudentDoc,
  handleSoftDeleteAction,
  handleStudentDocModal,
  handleStudentProfileAction,
  resetEverythingAction,
  setStudentActiveTab,
  studentStatusStart,
  updateStudentPhotoStart,
  uploadStudentDocsStart,
} from 'redux/student/action';

import PermissionChecker from 'components/permissionChecker';
import Media from 'react-media';
import { useNavigate, useParams } from 'react-router-dom';
import { getSessionStart } from 'redux/configuration/actions';
import { selectCurrentTerm } from 'redux/configuration/selector';
import { fetchLgaStart, fetchStatesStart } from 'redux/global-store/actions';
import { fetchInvoicesStart, fetchPaymentReceiptsStart } from 'redux/invoice/actions';
import { selectListOfInvoices } from 'redux/invoice/selectors';
import {
  select_safsims_student_delete,
  select_safsims_student_delete_document,
  select_safsims_student_edit,
  select_safsims_student_payment_view,
  select_safsims_student_view,
} from 'redux/privileges/selectors';
import { fetchInvoicesSummariesStart } from 'redux/student-invoice-summary/actions';
import DeleteDocModal from './modals/deleteDocModal';
import DeleteStudentModal from './modals/deleteStudent';
import UploadDocumentModal from './modals/uploadDocumentModal';
import { StudentBioType, StudentCurrentDocumentType } from './student-interfaces';

import useStudentInfoByTermGet from 'general-hooks/useStudenInfoByTermGet';

import usePermissions from 'general-hooks/usePermissions';
import { PRIVILEGES } from 'utils/privileges';
import { getUrlParam, nameOrder } from 'utils/utils';
import AcademicTimeline from './academiceTimeline';
import useAcademicTimelineGet from './hooks/useAcademicTimelineGet';
import useImageUpdate from './hooks/useImageUpdate';
import useTranscriptGet from './hooks/useTranscriptGet';
import MessageStudentModal from './modals/MessageStudentModal';

const UpdatePhoto = styled.div`
  width: auto;
  /* padding: 22px 30px; */
  border-radius: 10px;
  /* background-color: ${transparentize(0.7, '#FFF')}; */
  top: -10px;
  right: -10px;
  position: absolute;
`;

const ToggleTag = styled.div`
  padding: 5px 5px 5px 0;
  background-color: ${(props) => props.color};
  border-radius: 50px;
`;

type Props = {
  studentProfileData: StudentBioType;
  changeStudentStatus: (data: StudentBioType) => void;
  handlePhotoUpdate: (val: boolean) => void;
  profilePictureEdit: boolean;
  updateStudentPhoto: (data: FormData, id?: string) => void;
  modal: boolean;
  resetEverything(): void;
  createModalDisplay: (val: boolean) => void;
  handleEditStudent;
  handleDeleteModal: (val: boolean) => void;
  fetchLga: (val: any) => Record<string, unknown>[];
  fetchStates: (val: any) => Record<string, unknown>[];
  handleStudentProfileData: (data: StudentBioType) => void;
  deleteModal: boolean;
  deleteStudent: (id?: string) => void;
  handleDocModal: (val: boolean) => void;
  fetchStudentDocs: (id: string) => StudentCurrentDocumentType[];
  uploadStudentDoc: (id1: string, id2: string, FormData) => void;
  documentModal: boolean;
  documentLoading: boolean;
  loading: boolean;
  studentDocuments: StudentCurrentDocumentType[];
  handleDeleteDocModal: (val: boolean) => void;
  deleteStudentDoc: (id?: string, doc?: StudentCurrentDocumentType) => void;
  downloadStudentDoc: (name: string, data: any) => void;
  deleteDocModal: boolean;
  isLoading: boolean;
  studentList?: StudentBioType[];
  studentActiveTab: string;
  setStudentActiveTab: (val: string) => void;
  fetchStudent: (id?: string) => StudentBioType;
  currentStudent: StudentBioType;
  getSessions(): void;
  studentEdit: boolean;
  studentDelete: boolean;
  fetchInvoiceTemplates: (val: Record<string, string>) => void;
  invoiceTemplates: Record<string, string | boolean | any[] | Record<string, unknown>>[];
  currentTerm: string;
  studentView: boolean;
  studentDocumentDelete: boolean;
  paymentHistoryView: boolean;
  File;
  setFile: (file: any) => void;
};

const StudentProfile: React.FC = ({
  studentProfileData,
  changeStudentStatus,
  handlePhotoUpdate,
  profilePictureEdit,
  updateStudentPhoto,
  modal,
  resetEverything,
  createModalDisplay,
  handleEditStudent,
  handleDeleteModal,
  fetchLga,
  fetchStates,
  handleStudentProfileData,
  deleteModal,
  deleteStudent,
  handleDocModal,
  fetchStudentDocs,
  uploadStudentDoc,
  documentModal,
  documentLoading,
  loading,
  studentDocuments,
  handleDeleteDocModal,
  deleteStudentDoc,
  downloadStudentDoc,
  deleteDocModal,
  isLoading,
  studentActiveTab,
  setStudentActiveTab,
  fetchStudent,
  currentStudent,
  getSessions,
  studentEdit,
  studentDelete,
  fetchInvoiceTemplates,
  invoiceTemplates,
  currentTerm,
  studentView,
  studentDocumentDelete,
  paymentHistoryView,
  File,
}: // setFile,
Props) => {
  const history = useNavigate();

  const { id: uuid } = useParams();
  const fromPath = getUrlParam('from');
  const fromActiveTab = getUrlParam('fromActiveTab');

  const student = currentStudent;

  // ##### S T A R T  : P E R M I S S I O N
  const { checkPermission } = usePermissions();

  const studentProfileView_P = useMemo(
    () => checkPermission([PRIVILEGES.STUDENT_PROFILE_VIEW1, PRIVILEGES.STUDENT_PROFILE_VIEW2]),
    [checkPermission],
  );

  const studentPaymentView_P = useMemo(
    () => checkPermission(PRIVILEGES.STUDENT_PAYMENT_VIEW),
    [checkPermission],
  );

  const studentDocDelete_P = useMemo(
    () => checkPermission(PRIVILEGES.STUDENT_DELETE_DOCUMENT),
    [checkPermission],
  );

  const studentCreate_P = useMemo(
    () => checkPermission(PRIVILEGES.STUDENT_CREATE),
    [checkPermission],
  );
  const studentCreateBulk_P = useMemo(
    () => checkPermission(PRIVILEGES.STUDENT_BULK_CREATE),
    [checkPermission],
  );

  const studentEdit_P = useMemo(() => checkPermission(PRIVILEGES.STUDENT_EDIT), [checkPermission]);
  const studentDelete_P = useMemo(
    () => checkPermission(PRIVILEGES.STUDENT_DELETE),
    [checkPermission],
  );
  // ##### E N D  : P E R M I S S I O N

  const { studentInfo } = useStudentInfoByTermGet({
    termId: currentTerm,
    studentId: uuid as string,
  });

  const activeTab =
    studentActiveTab === 'fees'
      ? 0
      : studentActiveTab === 'payments'
      ? 2
      : studentActiveTab === 'timeline'
      ? 3
      : studentActiveTab === 'documents'
      ? 4
      : 0;

  const [fetch, setFetch] = useState<number>(0);

  const refetch = () => setFetch((prev) => prev + 1);

  useEffect(() => {
    return () => setStudentActiveTab('');
  }, [setStudentActiveTab]);

  const [openMessageStudentModal, setOpenMessageStudentModal] = useState(false);

  useEffect(() => {
    getSessions();
    fetchStudent(uuid);
    fetchInvoiceTemplates({ term_id: currentTerm });
  }, [currentTerm, fetchInvoiceTemplates, fetchStudent, getSessions, uuid, fetch]);

  useEffect(() => {
    if (student.id) fetchStudentDocs(student.id);
  }, [student, fetchStudentDocs]);

  const [currentDocument, setCurrentDocument] = useState({} as StudentCurrentDocumentType);

  const handleDeleteDocumentModal = (document) => {
    setCurrentDocument(document);
    handleDeleteDocModal(deleteDocModal);
  };

  const state = {
    label: student?.state?.state_name || '--/--',
    value: student?.state?.state_id || '',
  };
  const lga = {
    label: (student as any)?.lga?.lga_name || '--/--',
    value: (student as any)?.lga?.lga_name || '',
  };

  const [transcriptModal, setTranscriptModal] = useState(false);
  const [attrition_Modal, setAttritionModal] = useState(false);

  const [file, setFile] = useState(null);

  const { updateImage, imageLoading } = useImageUpdate({ studentId: student.id });

  const handleSwitch = (e) => {
    const status = e.target.checked ? 'ACTIVE' : 'INACTIVE';
    student.active_status = status;
    changeStudentStatus(student);
  };

  const handleUpdatePhoto = useCallback(
    (file) => {
      const data = new FormData();
      data.append('photo', file);
      updateImage(data, () => {
        handlePhotoUpdate(false);
        refetch();
      });
    },
    [updateImage, handlePhotoUpdate],
  );

  const handleClose = () => {
    createModalDisplay(false);
    resetEverything();
  };

  const handleEdit = (id) => {
    const studentBio = {
      student_id: student.student_id,
      first_name: student.first_name,
      surname: student.surname,
      other_names: student.other_names,
      gender: student.gender,
      email: student.email,
      phone: student.phone,
      dob: student.dob,
      height: student.height,
      weight: student.weight,
      country: {
        label: student?.country && student?.country.name,
        value: student?.country,
        iso3: student?.country && student?.country.iso3,
      },
      // @ts-ignore
      city: student?.city
        ? {
            // @ts-ignore
            label: student?.city && student?.city.name,
            // @ts-ignore
            value: student?.city,
          }
        : null,
      state: student?.state
        ? {
            label: student?.state.state_name,
            value: student?.state,
          }
        : null,
      lga: student?.lga
        ? {
            // @ts-ignore
            label: student?.lga?.lga_name,
            value: student?.lga,
          }
        : null,
      home_address: student.home_address,
    };
    const studentOtherInfo = {};

    handleEditStudent(student, studentBio, studentOtherInfo);
  };

  const handleDelete = () => {
    handleStudentProfileData(student);
    handleDeleteModal(!deleteModal);
  };

  const handleDeleteStudent = () => {
    deleteStudent(studentProfileData.id);
    history(`/student-management`);
  };
  const { parents } = currentStudent;

  const { academicTimeline } = useAcademicTimelineGet({ id: student?.id as string });

  const { loadingTranscript, transcript } = useTranscriptGet({
    studentId: studentInfo?.id as string,
    armId: studentInfo?.arm_id as string,
    classLevelId: studentInfo?.class_level_id as string,
  });

  return (
    <Box pad="30px 36px">
      <DeleteDocModal
        open={deleteDocModal}
        close={() => handleDeleteDocModal(false)}
        isLoading={isLoading}
        currentDocument={currentDocument}
        deleteDocument={() => deleteStudentDoc(student.id, currentDocument)}
      />

      <PageTitle>
        {' '}
        <Text size={Theme.H6}>Student Management</Text>
      </PageTitle>
      <BreadCrumbs
        links={[
          {
            path: fromPath
              ? `/${fromPath}${fromActiveTab ? `?activeTab=${fromActiveTab}` : ''}`
              : '/student-management',
            text: fromPath ? 'Back' : 'Student',
          },
        ]}
        last={`${nameOrder({ data: student }) || '--'}`}
      />
      {loading ? (
        <Box pad="50px 0">
          <Loader color={Theme.PrimaryColor} section />
        </Box>
      ) : (
        <Box pad="15px 0">
          <Media query="(max-width: 480px)">
            {(matches) => {
              return matches ? (
                <Box align="center">
                  <Box display="inline-flex" style={{ alignItems: 'center' }}>
                    {profilePictureEdit ? (
                      <Box align="center">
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
                            onClick={() => handlePhotoUpdate(false)}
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
                          src={`${student?.profile_pic}?id=${Date.now()}`}
                          name={nameOrder({ data: student })}
                        />
                        <PermissionChecker permission={studentEdit_P}>
                          <UpdatePhoto>
                            <Button
                              color="#FFF"
                              fontColor={Theme.PrimaryGrey}
                              round
                              elevate="low"
                              onClick={() => handlePhotoUpdate(true)}
                            >
                              Upload Photo
                            </Button>
                          </UpdatePhoto>
                        </PermissionChecker>
                      </Box>
                    )}
                  </Box>
                  <Box margin="10px 0">
                    <Text block bold size="18px">{`${
                      nameOrder({ data: student }) || '--/--'
                    }`}</Text>
                    <Text block size="13px" color={Theme.PrimaryGrey} style={{ marginTop: '12px' }}>
                      {student.student_id || ''}
                    </Text>
                    <Box margin="10px 0 15px" align="center">
                      <Text size="14px" color={Theme.PrimaryGrey}>
                        <i className="saf-fi-rr-shop" />{' '}
                        <span style={{ margin: '0 0 0 0px' }}>
                          {student.class_level_name === null
                            ? ' Unassigned'
                            : ` ${student.class_level_name || ''}, ${student.arm_name || ''}`}
                        </span>
                      </Text>
                    </Box>
                    <Box
                      style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                    >
                      <ToggleTag
                        color={
                          student.active_status === 'ACTIVE'
                            ? `${transparentize(0.8, '#3FAA9E')}`
                            : `${transparentize(0.8, Theme.PrimaryRed)}`
                        }
                      >
                        <Switch
                          size={15}
                          onChange={(e) => handleSwitch(e)}
                          checked={student.active_status === 'ACTIVE'}
                          elevate="high"
                          color="#3FAA9E"
                          uncheckColor={Theme.PrimaryRed}
                          label={
                            student.active_status === 'ACTIVE' ? (
                              <Text color="#3FAA9E" bold size="13px">
                                {' '}
                                Active{' '}
                              </Text>
                            ) : (
                              <Text color={Theme.PrimaryRed} bold size="13px">
                                {' '}
                                Inactive{' '}
                              </Text>
                            )
                          }
                        />
                      </ToggleTag>
                    </Box>
                    <Box margin="15px 0">
                      <Text block bold style={{ marginBottom: '10px' }}>
                        Parents/Guardians
                      </Text>
                      <OverlappingUsers>
                        {/* <Tooltip tooltipContent="Parent name" /> */}
                        {parents &&
                          parents.map((parent, index) => {
                            if (parent?.profile_pic) {
                              return (
                                <ProfileImg
                                  data-title={nameOrder({ data: parent })}
                                  className="member-overlap-item"
                                  src={parent?.profile_pic}
                                  width="30px"
                                  height="30px"
                                  key={index}
                                />
                              );
                            } else {
                              return null;
                            }
                          })}
                      </OverlappingUsers>
                    </Box>
                    <Box display="inline-flex" style={{ alignItems: 'center' }}>
                      <PermissionChecker permission={studentEdit_P}>
                        <Box pad="10px 0">
                          <Button
                            pale
                            color={Theme.PrimaryBorderColor}
                            fontColor={Theme.PrimaryFontColor}
                            iconLeft={<i className="saf-messages-2" />}
                            onClick={() => setOpenMessageStudentModal(true)}
                            spaceRight
                          >
                            Message
                          </Button>
                        </Box>
                        <Box pad="10px 0">
                          <Button
                            pale
                            onClick={() => history(`/student-management/edit-student/${uuid}`)}
                            spaceRight
                          >
                            Edit Profile
                          </Button>
                        </Box>
                      </PermissionChecker>
                      {/* <PermissionChecker permission={studentDelete}>
                        <Box pad="10px 0">
                          <Button color={Theme.PrimaryRed} onClick={handleDelete}>
                            Delete Student
                          </Button>
                        </Box>
                      </PermissionChecker> */}
                    </Box>
                  </Box>
                </Box>
              ) : (
                <Grid
                  default="1fr"
                  md="1fr"
                  sm="1fr"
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
                              onClick={() => handlePhotoUpdate(false)}
                              style={{ width: '100%', marginTop: '10px' }}
                            >
                              Cancel
                            </Button>
                          </UpdatePhoto>
                        </Box>
                      ) : (
                        <Box style={{ position: 'relative' }}>
                          <Avatar
                            curved
                            size="88px"
                            name={nameOrder({ data: student }) || '--/--'}
                            src={`${student?.profile_pic}?id=${Date.now()}`}
                          />
                          <PermissionChecker permission={checkPermission(PRIVILEGES.STUDENT_EDIT)}>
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
                                onClick={() => handlePhotoUpdate(true)}
                                style={{ borderRadius: '999px' }}
                              />
                            </UpdatePhoto>
                          </PermissionChecker>
                        </Box>
                      )}

                      <Box margin="auto 0">
                        <Box>
                          <Text block bold size={Theme.H6}>{`${
                            nameOrder({ data: student }) || '--/--'
                          }`}</Text>
                          <Spacer />
                          <Box display="flex" style={{ alignItems: 'center', gap: '10px' }}>
                            <Text size={Theme.Paragraph} color={Theme.PrimaryFontColor}>
                              {student.student_id || ''}
                            </Text>
                            &bull;
                            <Text size={Theme.Paragraph} color={Theme.PrimaryFontColor}>
                              <span style={{ margin: '0 0 0 0px' }}>
                                {student.class_level_name === null
                                  ? ' Unassigned'
                                  : ` ${student.class_level_name || ''}, ${student.arm_name || ''}`}
                              </span>
                            </Text>
                          </Box>
                        </Box>
                        <Box>
                          {parents?.length ? (
                            <OverlappingUsers style={{ marginTop: '10px' }}>
                              {/* <Tooltip tooltipContent="Parent name" /> */}
                              {parents &&
                                parents?.map((parent, index) => {
                                  if (parent?.profile_pic) {
                                    return (
                                      <Avatar
                                        round
                                        data-title={nameOrder({ data: parent })}
                                        className="member-overlap-item"
                                        src={parent?.profile_pic}
                                        size="24px"
                                        key={index}
                                      />
                                    );
                                  } else {
                                    return null;
                                  }
                                })}
                            </OverlappingUsers>
                          ) : (
                            <Box margin="8px 0 15px">
                              <Text color={Theme.PrimaryGrey} size={Theme.Paragraph}>
                                {' '}
                                No parent assigned to child{' '}
                              </Text>
                            </Box>
                          )}
                        </Box>
                      </Box>
                    </Box>
                    <Box display="inline-flex" style={{ alignItems: 'center' }}>
                      <Box
                        margin="0 16px 0 0"
                        pad="0 16px"
                        style={{ borderRight: `1px solid ${Theme.PrimaryBorderColor}` }}
                      >
                        <Switch
                          size={16}
                          onChange={(e) => handleSwitch(e)}
                          checked={student.active_status === 'ACTIVE'}
                          color="#23AE7E"
                          height="auto"
                          uncheckColor={Theme.PrimaryRed}
                          label={
                            student.active_status === 'ACTIVE' ? (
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
                      <PermissionChecker permission={studentEdit_P}>
                        <Box pad="10px 0">
                          <Button
                            pale
                            color={Theme.PrimaryBorderColor}
                            fontColor={Theme.PrimaryFontColor}
                            iconLeft={<i className="saf-messages-2" />}
                            onClick={() => setOpenMessageStudentModal(true)}
                            spaceRight
                          >
                            Message
                          </Button>
                        </Box>
                        <Box pad="10px 0">
                          <Button
                            onClick={() => history(`/student-management/edit-student/${uuid}`)}
                            spaceRight
                            iconLeft={<i className="saf-edit-2" />}
                          >
                            Edit
                          </Button>
                        </Box>
                      </PermissionChecker>
                      {/* <PermissionChecker permission={studentDelete}>
                        <Box pad="10px 0">
                          <Button
                            color={Theme.PrimaryRed}
                            onClick={handleDelete}
                            iconLeft={<i className="saf-trash" />}
                          >
                            Delete
                          </Button>
                        </Box>
                      </PermissionChecker> */}
                    </Box>
                  </Grid>

                  <Box pad="24px 0 0 0" style={{ borderTop: '1px solid #EDEDED' }}>
                    <Grid default="1fr 1fr 1fr 1fr 1fr" md="repeat(4, 1fr)" sm=" 1fr 1fr">
                      <Box display="inline-block" pad="10px 0" margin="0 20px 0 0">
                        <Text color="#737373" size="12px">
                          First Name
                        </Text>
                        <Spacer space={8} />
                        <Text size="14px" block style={{ fontWeight: '600' }}>
                          {student?.first_name || '--/--'}
                        </Text>
                      </Box>
                      <Box display="inline-block" pad="10px 0" margin="0 20px 0 0">
                        <Text color="#737373" size="12px">
                          Surname
                        </Text>
                        <Spacer space={8} />
                        <Text size="14px" block style={{ fontWeight: '600' }}>
                          {student?.surname || '--/--'}
                        </Text>
                      </Box>
                      <Box display="inline-block" pad="10px 0" margin="0 20px 0 0">
                        <Text color="#737373" size="12px">
                          Other Name
                        </Text>
                        <Spacer space={8} />
                        <Text size="14px" block style={{ fontWeight: '600' }}>
                          {student?.other_names || '--/--'}
                        </Text>
                      </Box>
                      <Box display="inline-block" pad="10px 0" margin="0 20px 0 0">
                        <Text color="#737373" size="12px">
                          Gender
                        </Text>
                        <Spacer space={8} />
                        <Text size="14px" block style={{ fontWeight: '600' }}>
                          {student?.gender || '--/--'}
                        </Text>
                      </Box>
                      <Box display="inline-block" pad="10px 0" margin="0 20px 0 0">
                        <Text color="#737373" size="12px">
                          Date of Birth
                        </Text>
                        <Spacer space={8} />
                        <Text size="14px" block style={{ fontWeight: '600' }}>
                          {moment(student?.dob).format('YYYY-MM-DD')}
                        </Text>
                      </Box>
                    </Grid>
                    <Grid default="1fr 1fr 1fr 1fr 1fr" md="repeat(4, 1fr)" sm=" 1fr 1fr">
                      <Box display="inline-block" pad="10px 0" margin="0 20px 0 0">
                        <Text color="#737373" size="12px">
                          Country
                        </Text>
                        <Spacer space={8} />
                        <Text size="14px" block style={{ fontWeight: '600' }}>
                          {student?.country?.name}
                        </Text>
                      </Box>
                      <Box display="inline-block" pad="10px 0" margin="0 20px 0 0">
                        <Text color="#737373" size="12px">
                          State of Origin
                        </Text>
                        <Spacer space={8} />
                        <Text size="14px" block style={{ fontWeight: '600' }}>
                          {state?.label}
                        </Text>
                      </Box>
                      <Box display="inline-block" pad="10px 0" margin="0 20px 0 0">
                        <Text color="#737373" size="12px">
                          LGA
                        </Text>
                        <Spacer space={8} />
                        <Text size="14px" block style={{ fontWeight: '600' }}>
                          {lga?.label}
                        </Text>
                      </Box>
                      <Box display="inline-block" pad="10px 0" margin="0 20px 0 0">
                        <Text color="#737373" size="12px">
                          Weight (kg)
                        </Text>
                        <Spacer space={8} />
                        <Text size="14px" block style={{ fontWeight: '600' }}>
                          {student?.weight || '--/--'}
                        </Text>
                      </Box>
                      <Box display="inline-block" pad="10px 0" margin="0 20px 0 0">
                        <Text color="#737373" size="12px">
                          Height (cm)
                        </Text>
                        <Spacer space={8} />
                        <Text size="14px" block style={{ fontWeight: '600' }}>
                          {student?.height || '--/--'}
                        </Text>
                      </Box>
                    </Grid>
                  </Box>

                  <Box pad="24px 0 0 0" style={{ borderTop: '1px solid #EDEDED' }}>
                    <Grid
                      default="max-content max-content auto"
                      md="repeat(2, 1fr)"
                      sm="repeat(2, 1fr)"
                      gap="30px"
                    >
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
                            {student?.phone || '--/--'}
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
                            {student?.email || '--/--'}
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
                            {student?.home_address
                              ? `${student.home_address}${
                                  student.postal_code ? ', ' + student.postal_code : ''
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
      )}
      <Box pad="30px 0">
        <Tabs padContent="35px 0 0 0" activeTab={activeTab}>
          {studentPaymentView_P ? (
            <div
              // @ts-ignore
              label="Fees"
              // @ts-ignore
              aria-label="Fees tab"
              persist={false}
            >
              <AccountStudentProfile
                uuid={uuid || ''}
                student={student}
                parent={student.parents}
                invoiceTemplates={invoiceTemplates}
              />
            </div>
          ) : null}
          {studentPaymentView_P ? (
            <div
              // @ts-ignore
              label="Payment History"
              aria-label="Payment History tab"
              persist={false}
            >
              <PaymentHistory student_id={uuid || ''} />
            </div>
          ) : null}
          <div // @ts-ignore
            label="Academic Timeline"
            persist={false}
          >
            <AcademicTimeline
              academicTimeline={academicTimeline}
              student={student}
              transcript={transcript}
              loadingTranscript={loadingTranscript}
            />
          </div>
          <div
            // @ts-ignore
            label="Documents"
            aria-label="Documents tab"
            persist={false}
          >
            <Box>
              <PermissionChecker permission={studentEdit_P}>
                <Box align="right">
                  <Button onClick={() => handleDocModal(documentModal)}>Upload Document</Button>
                </Box>
              </PermissionChecker>

              <Box style={{ marginTop: '20px' }}>
                {loading ? (
                  <Box pad="150px 0">
                    <Loader color={Theme.PrimaryColor} section />
                  </Box>
                ) : (
                  <>
                    {studentDocuments?.length ? (
                      <Grid default="25% 25% 25% 25%">
                        {studentDocuments?.map((document) => {
                          return (
                            <Box key={document.aws_s3_key} align="center">
                              <DocViewer
                                handleDownload={() => {
                                  downloadStudentDoc(document.document_name, {
                                    document_key: document.aws_s3_key,
                                  });
                                }}
                                deleteDocument
                                handleDelete={() => {
                                  if (studentDocDelete_P) handleDeleteDocumentModal(document);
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
                                name={document.document_name}
                              >
                                <PermissionChecker permission={studentProfileView_P}>
                                  <Box align="center">
                                    <Text bold block size="15px" style={{ marginBottom: '15px' }}>
                                      {document.document_name}
                                    </Text>
                                    <Button pale> Download File</Button>
                                  </Box>
                                </PermissionChecker>
                              </DocViewer>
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
                            <PermissionChecker permission={studentEdit_P}>
                              <Button
                                width={200}
                                spaceRight
                                onClick={() => handleDocModal(documentModal)}
                              >
                                Upload Document
                              </Button>
                            </PermissionChecker>
                          </Box>
                        }
                      />
                    )}
                  </>
                )}
              </Box>
            </Box>
          </div>
        </Tabs>
      </Box>

      <UploadDocumentModal
        open={documentModal}
        onClose={() => handleDocModal(documentModal)}
        documentUpload={uploadStudentDoc}
        student={student}
        isLoading={documentLoading}
        File={File}
        setFile={setFile}
      />

      <GenerateTranscriptModal open={transcriptModal} close={() => setTranscriptModal(false)} />
      <AttritionModal open={attrition_Modal} close={() => setAttritionModal(false)} />
      {/* {modal ? <CreateStudent open={modal} close={handleClose} /> : null} */}
      <DeleteStudentModal
        open={deleteModal}
        close={() => handleDeleteModal(false)}
        deleteStudent={() => handleDeleteStudent()}
        resetEverything={resetEverything}
        studentProfileData={studentProfileData}
      />
      <MessageStudentModal
        open={openMessageStudentModal}
        close={() => {
          setOpenMessageStudentModal(false);
        }}
        student={student}
      />
    </Box>
  );
};

const mapStateToProps = createStructuredSelector({
  studentProfileData: selectStudentProfileData,
  profilePictureEdit: selectProfilePictureEdit,
  modal: selectModal,
  deleteModal: selectDeleteModal,
  isLoading: selectIsLoading,
  documentModal: selectDocumentModal,
  documentLoading: selectDocumentLoading,
  loading: selectLoading,
  studentDocuments: selectStudentDocuments,
  deleteDocModal: selectDeleteDocModal,
  studentList: selectStudentList,
  currentStudent: selectCurrentStudent,
  studentEdit: select_safsims_student_edit,
  studentView: select_safsims_student_view,
  studentDocumentDelete: select_safsims_student_delete_document,
  studentDelete: select_safsims_student_delete,
  studentActiveTab: selectStudentActiveTab,
  invoiceTemplates: selectListOfInvoices,
  currentTerm: selectCurrentTerm,
  paymentHistoryView: select_safsims_student_payment_view,
  File: selectFile,
});

const mapDispatchToProps = (dispatch) => ({
  getSessions: (data) => dispatch(getSessionStart(data)),
  changeStudentStatus: (data) => dispatch(studentStatusStart(data)),
  handlePhotoUpdate: (status) => dispatch(handlePhotoUpdateAction(status)),
  updateStudentPhoto: (data, id) => dispatch(updateStudentPhotoStart(data, id)),
  handleEditStudent: (studentProfileData, studentBio, studentOtherInfo) =>
    dispatch(handleEditAction(studentProfileData, studentBio, studentOtherInfo)),
  fetchStates: (data) => dispatch(fetchStatesStart(data)),
  fetchLga: (data) => dispatch(fetchLgaStart(data)),
  resetEverything: () => dispatch(resetEverythingAction()),
  createModalDisplay: (modal) => dispatch(handleCreateModal(modal)),
  handleDeleteModal: (deleteModal) => dispatch(handleSoftDeleteAction(deleteModal)),
  deleteStudent: (id) => dispatch(deleteStudentStart(id)),
  handleStudentProfileData: (studentProfileData) =>
    dispatch(handleStudentProfileAction(studentProfileData)),
  handleDocModal: (modal) => dispatch(handleStudentDocModal(modal)),
  fetchStudentDocs: (id) => dispatch(fetchStudentDocsStart(id)),
  uploadStudentDoc: (student_id, id, data) =>
    dispatch(uploadStudentDocsStart(student_id, id, data)),
  downloadStudentDoc: (document_name, data) =>
    dispatch(downloadStudentDocStart(document_name, data)),
  deleteStudentDoc: (student_id, data) => dispatch(deleteStudentDocsStart(student_id, data)),
  handleDeleteDocModal: (deleteDocumentModal) =>
    dispatch(handleDeleteDocModal(deleteDocumentModal)),
  fetchPaymentReceipts: (data) => dispatch(fetchPaymentReceiptsStart(data)),
  fetchStudent: (data) => dispatch(fetchStudentStart(data)),
  fetchInvoicesSummaries: (data) => dispatch(fetchInvoicesSummariesStart(data)),
  setStudentActiveTab: (data) => dispatch(setStudentActiveTab(data)),
  fetchInvoiceTemplates: (data) => dispatch(fetchInvoicesStart(data)),
  setFile: (data) => dispatch(handleSetStudentDoc(data)),
});

export default connect(mapStateToProps, mapDispatchToProps)(StudentProfile);
