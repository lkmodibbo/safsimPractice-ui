import { Box, Loader, PageTitle, Text } from '@flexisaf/flexibull2';
import {
  ICountry,
  ILga,
  IStaffDto,
  IState,
} from 'pages/safsims-configuration/classArmProfile/interface';
import { useEffect, useRef, useState } from 'react';
import { connect } from 'react-redux';
import { createStructuredSelector } from 'reselect';
import OtherInformation from './otherInformation';
import ReviewAndComplete from './reviewAndComplete';
import StaffBio from './staffBio';

import {
  fetchCountriesStart,
  fetchLgaStart,
  fetchStatesStart,
  resetLgaAction,
} from 'redux/global-store/actions';

import {
  createStaffStart,
  editStaffStart,
  handleEditAction,
  saveAndCreateAnotherStaffStart,
  saveOtherInfoAction,
  saveStaffBioAction,
  updateStaffPictureStart,
  updateStaffSignatureStart,
} from 'redux/staff/actions';

import {
  selectButtonLoading,
  selectEditUser,
  selectOtherInfo,
  selectSaveButtonLoading,
  selectStaffBio,
} from 'redux/staff/selectors';

import BreadCrumbs from 'components/breadcrumb';
import CustomWizard, { CustomWizardRef } from 'components/CustomWizard';
import { Theme } from 'config/theme';
import { StaffDto } from 'generated';
import useStaffGet from 'pages/staff-management/hooks/useStaffGet';
import { IOtherInfo, IStaffBio } from 'pages/staff-management/staff-interfaces';
import { useNavigate, useParams } from 'react-router-dom';
import { selectCountries, selectLga, selectStates } from 'redux/global-store/selectors';
import { selectCurrentUser } from 'redux/users/selectors';

interface ICreateStaff {
  open: boolean;
  fetchCountries: () => void;
  fetchStates: (e: any) => void;
  fetchLga: (e: any) => void;
  countries: ICountry[];
  states: IState[];
  lga: ILga[];
  resetLga: () => void;
  onClose: () => void;
  staffBio: IStaffBio;
  saveStaffBio: (data: any) => void;
  otherInfo: IOtherInfo;
  saveOtherInfo: (data: any) => void;
  buttonLoading: boolean;
  createStaff: (data: any, callback?: () => void) => void;
  editStaff: (data: any, callback?: () => void) => void;
  edit: boolean;
  editUser: IStaffDto;
  saveButtonLoading: boolean;
  saveAndCreateAnotherStaff: (data: any, callback: () => void) => void;
  updateStaffPicture: (val: { data: FormData; id: string; isCurrentUser: boolean }) => void;
  updateStaffSignature: (val: { data: FormData; id: string; isCurrentUser: boolean }) => void;
  currentUser: any;
  handleToEdit: (editUser: StaffDto, staffBio: IStaffBio, otherInfo: IOtherInfo) => void;
}

const CreateStaff = ({
  open,
  fetchCountries,
  fetchStates,
  fetchLga,
  countries,
  states,
  lga,
  resetLga,
  onClose,
  staffBio,
  saveStaffBio,
  otherInfo,
  saveOtherInfo,
  buttonLoading,
  createStaff,
  editStaff,
  edit,
  editUser,
  saveButtonLoading,
  saveAndCreateAnotherStaff,
  updateStaffPicture,
  updateStaffSignature,
  currentUser,
  handleToEdit,
}: ICreateStaff) => {
  const [inProcess, setInProcess] = useState(false);
  const [isStaffBio, setStaffBio] = useState(true);
  const [isOtherInfo, setOtherInfo] = useState(true);
  const [view, setView] = useState(0);
  const [file, setFile] = useState<any>(null);
  const [signatureFile, setSignatureFile] = useState<any>(null);
  const [profileImage, setProfileImage] = useState<string | null>(null);

  const { id } = useParams();
  const { staff, loadingStaff } = useStaffGet({ id });

  useEffect(() => {
    if (edit && staff) {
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
        dob: staff?.dob ? staff.dob.substring(0, 10) : '',
        marital_status: {
          label: staff?.marital_status === 'SINGLE' ? 'Single' : 'Married',
          value: staff?.marital_status,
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
      handleToEdit(staff, staffBio as IStaffBio, otherInfo as IOtherInfo);
    }
  }, [edit, staff, handleToEdit]);
  const navigate = useNavigate();

  const handleCreateStaff = () => {
    let staff;
    if (edit) {
      staff = {
        ...editUser,
        staff_id: staffBio.staff_id,
        first_name: staffBio.first_name,
        surname: staffBio.surname,
        other_names: staffBio.other_names,
        gender: staffBio.gender,
        email: staffBio.email,
        phone: staffBio.phone,
        dob: staffBio.dob,
        marital_status: staffBio.marital_status.value,
        country: staffBio?.country?.value,
        state: staffBio?.state?.value,
        lga: staffBio?.lga?.value,
        city: staffBio?.city?.value,
        staff_type: staffBio.staff_type,
        nok_first_name: otherInfo.nok_first_name,
        nok_surname: otherInfo.nok_surname,
        nok_other_names: otherInfo.nok_other_name,
        nok_phone: otherInfo.nok_phone,
        nok_relationship: otherInfo.nok_relationship,
        postal_code: staffBio.postal_code,
        home_address: staffBio.home_address,
        nok_address: otherInfo.nok_address,
        nok_email: otherInfo.nok_email,
        isCurrentUser: currentUser.id === editUser.id,
      };

      editStaff(staff, () => {
        navigate('/staff-management');
      });
    } else {
      staff = {
        staff_id: staffBio.staff_id,
        first_name: staffBio.first_name,
        surname: staffBio.surname,
        other_names: staffBio.other_names,
        gender: staffBio.gender,
        email: staffBio.email,
        phone: staffBio.phone,
        dob: staffBio.dob,
        marital_status: staffBio.marital_status.value,
        country: staffBio?.country?.value,
        state: staffBio?.state?.value,
        lga: staffBio?.lga?.value,
        city: staffBio?.city?.value,
        staff_type: staffBio.staff_type,
        nok_first_name: otherInfo.nok_first_name,
        nok_surname: otherInfo.nok_surname,
        nok_other_names: otherInfo.nok_other_name,
        nok_phone: otherInfo.nok_phone,
        nok_relationship: otherInfo.nok_relationship,
        postal_code: staffBio.postal_code,
        home_address: staffBio.home_address,
        nok_address: otherInfo.nok_address,
        nok_email: otherInfo.nok_email,
      };

      const data = new FormData();
      data.append('photo', file);
      data.append('signature', signatureFile);
      data.append('staff', JSON.stringify(staff));

      createStaff(data, () => {
        navigate('/staff-management');
      });
    }
  };

  const close = () => {
    setView(0);
    setFile(null);
    setSignatureFile(null);
    onClose();
  };

  const resetWizard = () => {
    setStaffBio(false);
    setOtherInfo(false);

    setStaffBio(true);
    setOtherInfo(true);
    setView(0);
    setFile(null);
    setSignatureFile(null);
  };
  const handleSaveAndCreateAnother = () => {
    const staff = {
      staff_id: staffBio.staff_id,
      first_name: staffBio.first_name,
      surname: staffBio.surname,
      other_names: staffBio.other_names,
      gender: staffBio.gender,
      email: staffBio.email,
      phone: staffBio.phone,
      dob: staffBio.dob,
      marital_status: staffBio.marital_status.value,
      country: staffBio?.country?.value,
      state: staffBio?.state?.value,
      lga: staffBio?.lga?.value,
      city: staffBio?.city?.value,
      staff_type: staffBio.staff_type,
      nok_first_name: otherInfo.nok_first_name,
      nok_surname: otherInfo.nok_surname,
      nok_other_names: otherInfo.nok_other_name,
      nok_phone: otherInfo.nok_phone,
      nok_relationship: otherInfo.nok_relationship,
      postal_code: staffBio.postal_code,
      home_address: staffBio.home_address,
      nok_address: otherInfo.nok_address,
      nok_email: otherInfo.nok_email,
    };

    const data = new FormData();
    data.append('photo', file);
    data.append('staff', JSON.stringify(staff));

    saveAndCreateAnotherStaff(data, resetWizard);
  };

  const handleUpdatePicture = (file, image) => {
    const data = new FormData();
    data.append('photo', file);
    updateStaffPicture({ data, id: editUser.id, isCurrentUser: currentUser.id === editUser.id });
  };

  const handleSignatureUpdate = (file, image) => {
    const data = new FormData();
    data.append('signature', file);
    updateStaffSignature({ data, id: editUser.id, isCurrentUser: currentUser.id === editUser.id });
  };

  const wizardRef = useRef<CustomWizardRef>(null);

  const steps = [
    {
      title: 'Step 1: Bio Data',
      component: (
        <div title="Bio Data">
          {isStaffBio ? (
            <StaffBio
              countries={countries}
              states={states}
              lga={lga}
              fetchStates={fetchStates}
              fetchLga={fetchLga}
              setView={setView}
              view={view}
              resetLga={resetLga}
              staffBio={staffBio}
              // staff={staff}
              saveStaffBio={saveStaffBio}
              setFile={setFile}
              setSignatureFile={setSignatureFile}
              signatureFile={signatureFile}
              file={file}
              edit={edit}
              editUser={editUser}
              currentUser={currentUser}
              handleUpdatePicture={handleUpdatePicture}
              handleSignatureUpdate={handleSignatureUpdate}
              goNext={() => wizardRef.current?.next()}
              setProfileImage={setProfileImage}
            />
          ) : null}
        </div>
      ),
    },
    {
      title: 'Step 2: Next of Kin',
      component: (
        <div title="Other Information">
          {isOtherInfo ? (
            <OtherInformation
              setView={setView}
              view={view}
              otherInfo={otherInfo}
              saveOtherInfo={saveOtherInfo}
              goNext={() => wizardRef.current?.next()}
              goPrevious={() => wizardRef.current?.previous()}
            />
          ) : null}
        </div>
      ),
    },
    {
      title: 'Step 3: Preview and Complete',
      component: (
        <div title="Review and Complete">
          <ReviewAndComplete
            setView={setView}
            view={view}
            staffBio={staffBio}
            otherInfo={otherInfo}
            handleCreateStaff={handleCreateStaff}
            buttonLoading={buttonLoading}
            edit={edit}
            saveButtonLoading={saveButtonLoading}
            handleSaveAndCreateAnother={handleSaveAndCreateAnother}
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
          Staff Management
        </Text>
      </PageTitle>
      <Box pad="0 20px">
        <BreadCrumbs
          links={[{ path: `/staff-management`, text: 'Staff' }]}
          last={`${edit ? 'Edit Staff' : 'Create Staff'}`}
        />
      </Box>

      <Box>
        {edit && loadingStaff ? (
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
  countries: selectCountries,
  states: selectStates,
  lga: selectLga,
  staffBio: selectStaffBio,
  otherInfo: selectOtherInfo,
  buttonLoading: selectButtonLoading,
  // edit: selectEdit,
  editUser: selectEditUser,
  saveButtonLoading: selectSaveButtonLoading,
  currentUser: selectCurrentUser,
});

const mapDispatchToProps = (dispatch) => ({
  fetchCountries: () => dispatch(fetchCountriesStart()),
  fetchStates: (data) => dispatch(fetchStatesStart(data)),
  fetchLga: (data) => dispatch(fetchLgaStart(data)),
  resetLga: () => dispatch(resetLgaAction()),
  saveStaffBio: (data) => dispatch(saveStaffBioAction(data)),
  saveOtherInfo: (data) => dispatch(saveOtherInfoAction(data)),
  createStaff: (data, callback) => dispatch(createStaffStart(data, callback)),
  editStaff: (data, callback) => dispatch(editStaffStart(data, callback)),
  saveAndCreateAnotherStaff: (data, callback) =>
    dispatch(saveAndCreateAnotherStaffStart(data, callback)),
  updateStaffPicture: (data) => dispatch(updateStaffPictureStart(data)),
  updateStaffSignature: (data) => dispatch(updateStaffSignatureStart(data)),
  handleToEdit: (editUser, staffBio, otherInfo) =>
    dispatch(handleEditAction(editUser, staffBio, otherInfo)),
});

export default connect(mapStateToProps, mapDispatchToProps)(CreateStaff);
