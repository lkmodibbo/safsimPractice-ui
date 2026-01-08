import { Box, Loader, PageTitle, Text } from '@flexisaf/flexibull2';
import { useEffect, useRef, useState } from 'react';
import { connect } from 'react-redux';
import { selectCountries, selectLga, selectStates } from 'redux/global-store/selectors';
import {
  createStudentStart,
  editStudentStart,
  handleEditAction,
  handleRecreateAction,
  resetEverythingAction,
  saveAndCreateAnotherStart,
  saveStudentBioAction,
  saveStudentOtherInfoAction,
  updateStudentPhotoStart,
} from 'redux/student/action';
import {
  selectButtonProgress,
  selectSaveButtonLoading,
  selectStudentBio,
  selectStudentOtherInfo,
  selectStudentProfileData,
} from 'redux/student/selectors';
import { createStructuredSelector } from 'reselect';

import {
  fetchCountriesStart,
  fetchLgaStart,
  fetchStatesStart,
  resetLgaAction,
} from 'redux/global-store/actions';

import BreadCrumbs from 'components/breadcrumb';
import CustomWizard, { CustomWizardRef } from 'components/CustomWizard';
import { Theme } from 'config/theme';
import useStudentGet from 'general-hooks/useStudentGet';
import { StudentDto } from 'generated';
import { useNavigate, useParams } from 'react-router-dom';
import { StudentBioType } from '../../student-interfaces';
import ReviewAndComplete from './ReviewComplete';
import StudentBioTab from './StudentBioTab';

type Props = {
  open: boolean;
  close(): void;
  createStudent: (data: FormData, callback?: () => void) => void;
  edit: boolean;
  buttonProgress: boolean;
  studentOtherInfo?;
  countries: Record<string, unknown>[];
  states: Record<string, unknown>[];
  lga: Record<string, unknown>[];
  studentBio: StudentBioType;
  fetchCountries: () => Record<string, unknown>[];
  fetchStates: (e: any) => Record<string, unknown>[];
  fetchLga: (e: any) => Record<string, unknown>[];
  resetLga(): void;
  saveStudentBio(): void;
  updateStudentPhoto: (data: FormData, id?: string) => void;
  editStudent: (student: StudentBioType, callback?: () => void) => void;
  studentProfileData: StudentBioType;
  resetEverything(): void;
  saveAndCreateAnotherStudent: (data: FormData, resetModal: () => void) => void;
  saveButtonLoading: boolean;
  resetData(): void;
  handleEditStudent: (
    studentProfileData: StudentDto,
    studentBio: StudentBioType,
    studentOtherInfo: any,
  ) => void;
};

const CreateStudent = ({
  open,
  close,
  createStudent,
  edit,
  buttonProgress,
  countries,
  states,
  lga,
  studentBio,
  fetchCountries,
  fetchStates,
  fetchLga,
  resetLga,
  saveStudentBio,
  updateStudentPhoto,
  editStudent,
  studentProfileData,
  resetEverything,
  saveAndCreateAnotherStudent,
  saveButtonLoading,
  resetData,
  handleEditStudent,
}: Props) => {
  const [inProcess, setInProcess] = useState(false);
  const [view, setView] = useState(0);
  const [file, setFile] = useState<any>(null);
  const [isStudentBio, setStudentBio] = useState(true);
  const [profileImage, setProfileImage] = useState<string | null>(null);

  const { id } = useParams();
  const { student, loadingStudent } = useStudentGet({ id });

  useEffect(() => {
    if (edit && student) {
      const studentBio = {
        student_id: student?.student_id,
        first_name: student?.first_name,
        surname: student?.surname,
        other_names: student?.other_names,
        gender: student?.gender,
        email: student?.email,
        phone: student?.phone,
        dob: student?.dob,
        height: student?.height,
        weight: student?.weight,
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
        home_address: student?.home_address,
      };
      const studentOtherInfo = {};
      handleEditStudent(student, studentBio as StudentBioType, studentOtherInfo);
    }
  }, [edit, student, handleEditStudent]);

  useEffect(() => {
    fetchCountries();
  }, [fetchCountries]);

  const handleUpdatePicture = (file, image) => {
    const data = new FormData();
    data.append('photo', file);
    updateStudentPhoto(data, studentProfileData?.id);
  };

  const navigate = useNavigate();

  const handleCreateStudent = () => {
    let student;
    const state = states?.filter((state) => {
      return state.state_id === studentBio?.state?.value;
    })[0];
    const filteredLga = lga?.filter((item) => {
      return item.lga_name === studentBio?.lga?.value;
    })[0];

    if (edit) {
      student = {
        ...studentProfileData,
        student_id: studentBio.student_id,
        first_name: studentBio.first_name,
        surname: studentBio.surname,
        other_names: studentBio.other_names,
        gender: studentBio.gender,
        email: studentBio.email,
        phone: studentBio.phone,
        dob: studentBio.dob,
        height: studentBio.height,
        weight: studentBio.weight,
        country: studentBio?.country?.value,
        state: studentBio?.state?.value,
        lga: studentBio?.lga?.value,
        city: studentBio?.city?.value,
        postal_code: studentBio?.postal_code,
        home_address: studentBio.home_address,
      };
      editStudent(student, () => {
        navigate('/student-management');
      });
    } else {
      student = {
        student_id: studentBio.student_id,
        first_name: studentBio.first_name,
        surname: studentBio.surname,
        other_names: studentBio.other_names,
        gender: studentBio.gender,
        email: studentBio.email,
        phone: studentBio.phone,
        dob: studentBio.dob,
        height: studentBio.height,
        weight: studentBio.weight,
        country: studentBio?.country?.value,
        state: studentBio?.state?.value,
        lga: studentBio?.lga?.value,
        city: studentBio?.city?.value,
        postal_code: studentBio.postal_code,
        home_address: studentBio.home_address,
      };

      const data = new FormData();
      data.append('photo', file);
      data.append('student', JSON.stringify(student));

      createStudent(data, () => {
        navigate('/student-management');
      });
    }
  };

  const onClose = () => {
    setView(0);
    setFile(null);
    close();
    resetEverything();
  };

  const resetModal = () => {
    setStudentBio(false);

    setStudentBio(true);
    resetData();
    setView(0);
    setFile(null);
  };

  const handleSaveAndCreateAnother = () => {
    const state = states.filter((state) => {
      return state.state_id === studentBio?.state?.value;
    })[0];
    const filteredLga = lga.filter((item) => {
      return item.lga_name === studentBio?.lga?.value;
    })[0];

    const student = {
      student_id: studentBio.student_id,
      first_name: studentBio.first_name,
      surname: studentBio.surname,
      other_names: studentBio.other_names,
      gender: studentBio.gender,
      email: studentBio.email,
      phone: studentBio.phone,
      dob: studentBio.dob,
      height: studentBio.height,
      weight: studentBio.weight,
      country: studentBio?.country?.value,
      state: studentBio?.state?.value,
      lga: studentBio?.lga?.value,
      city: studentBio?.city?.value,
      postal_code: studentBio.postal_code,
      home_address: studentBio.home_address,
    };

    const data = new FormData();
    data.append('photo', file);
    data.append('student', JSON.stringify(student));

    saveAndCreateAnotherStudent(data, resetModal);
  };

  const wizardRef = useRef<CustomWizardRef>(null);

  const steps = [
    {
      title: 'Step 1: Bio Data',
      component: (
        <div title="Bio Data">
          {isStudentBio ? (
            <StudentBioTab
              countries={countries}
              fetchStates={fetchStates}
              states={states}
              lga={lga}
              fetchLga={fetchLga}
              resetLga={resetLga}
              setView={setView}
              view={view}
              studentBio={studentBio}
              saveStudentBio={saveStudentBio}
              setFile={setFile}
              file={file}
              edit={edit}
              studentProfileData={studentProfileData}
              handleUpdatePicture={handleUpdatePicture}
              goNext={() => wizardRef.current?.next()}
              setProfileImage={setProfileImage}
            />
          ) : null}
        </div>
      ),
    },
    {
      title: 'Step 2: Preview and Complete',
      component: (
        <div title="Review and Complete">
          <ReviewAndComplete
            handleCreateStudent={handleCreateStudent}
            buttonProgress={buttonProgress}
            view={view}
            setView={setView}
            studentBio={studentBio}
            edit={edit}
            studentProfileData={studentProfileData}
            handleSaveAndCreateAnother={handleSaveAndCreateAnother}
            saveButtonLoading={saveButtonLoading}
            goPrevious={() => wizardRef.current?.previous()}
            profileImage={profileImage}
          />
        </div>
      ),
    },
  ];

  return (
    <>
      <PageTitle>
        <Text size={Theme.H6} bold>
          Student Management
        </Text>
      </PageTitle>
      <Box pad="0 20px">
        <BreadCrumbs
          links={[{ path: `/student-management`, text: 'Students' }]}
          last={`${edit ? 'Edit Student' : 'Create Student'}`}
        />
      </Box>

      <Box>
        {edit && loadingStudent ? (
          <Box pad="150px 0">
            <Loader color={Theme.PrimaryColor} section />
          </Box>
        ) : (
          <CustomWizard ref={wizardRef} steps={steps} />
        )}
      </Box>
    </>
  );
};

const mapStateToProps = createStructuredSelector({
  // edit: selectEdit,
  buttonProgress: selectButtonProgress,
  studentOtherInfo: selectStudentOtherInfo,
  countries: selectCountries,
  states: selectStates,
  lga: selectLga,
  studentBio: selectStudentBio,
  studentProfileData: selectStudentProfileData,
  saveButtonLoading: selectSaveButtonLoading,
});

const mapDispatchToProps = (dispatch) => ({
  createStudent: (data, callback) => dispatch(createStudentStart(data, callback)),
  fetchCountries: () => dispatch(fetchCountriesStart()),
  fetchStates: (data) => dispatch(fetchStatesStart(data)),
  fetchLga: (data) => dispatch(fetchLgaStart(data)),
  resetLga: () => dispatch(resetLgaAction()),
  saveStudentBio: (data) => dispatch(saveStudentBioAction(data)),
  saveStudentOtherInfo: (data) => dispatch(saveStudentOtherInfoAction(data)),
  editStudent: (data, callback) => dispatch(editStudentStart(data, callback)),
  resetEverything: () => dispatch(resetEverythingAction()),
  updateStudentPhoto: (data, id) => dispatch(updateStudentPhotoStart(data, id)),
  saveAndCreateAnotherStudent: (data, callback) =>
    dispatch(saveAndCreateAnotherStart(data, callback)),
  resetData: () => dispatch(handleRecreateAction()),
  handleEditStudent: (studentProfileData, studentBio, studentOtherInfo) =>
    dispatch(handleEditAction(studentProfileData, studentBio, studentOtherInfo)),
});
export default connect(mapStateToProps, mapDispatchToProps)(CreateStudent);
