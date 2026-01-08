import { Button, Modal, ModalBody, ModalClose, Wizard } from '@flexisaf/flexibull2';
import React, { useState } from 'react';
import { connect } from 'react-redux';
import { createStructuredSelector } from 'reselect';
import ReviewAndComplete from './reviewAndComplete';
import UserBio from './userBio';

import {
  fetchCountriesStart,
  fetchLgaStart,
  fetchStatesStart,
  resetLgaAction,
} from 'redux/global-store/actions';

import {
  selectButtonLoading,
  selectEdit,
  selectSaveButtonLoading,
  selectUserBio,
} from 'redux/users/selectors';

import { selectCountries, selectLga, selectStates } from 'redux/global-store/selectors';
import { createProfileEditRequest, editUserBio } from 'redux/users/actions';
import { EditUserWizardProps } from '../interface';
import OtherInformation from './otherInformation';

const EditUserWizard: React.FC<EditUserWizardProps> = ({
  open,
  form,
  fetchCountries,
  fetchStates,
  fetchLga,
  countries,
  states,
  lga,
  resetLga,
  onClose,
  userBio,
  saveUserBio,
  usertype,
  buttonLoading,
  createEditRequest,
  edit,
  saveButtonLoading,
}) => {
  const [inProcess, setInProcess] = useState(false);
  const [isStaffBio, setStaffBio] = useState(true);
  const [isOtherInfo, setOtherInfo] = useState(true);
  const [view, setView] = useState(0);

  const handleEditUser = () => {
    const state = states.filter((state) => {
      return state?.state_pk?.state_id === userBio?.state?.value;
    })[0];

    const filteredLga = lga.filter((item) => {
      return item.lga_name === userBio.lga.value;
    })[0];

    const user: any = {
      id: userBio.id,
      staff_id: userBio.id,
      first_name: userBio.first_name,
      surname: userBio.surname,
      other_names: userBio.other_names,
      email: userBio.email,
      phone: userBio.phone,
      dob: userBio.dob,
      marital_status: userBio.marital_status.value,
      country: {
        country_code: userBio.country.value.country_code,
        iso3: userBio.country.iso3,
        name: userBio.country.label,
      },
      state,
      home_address: userBio.home_address,
      lga: filteredLga,
      nok_first_name: userBio.nok_first_name,
      nok_surname: userBio.nok_surname,
      nok_other_names: userBio.nok_other_name,
      nok_phone: userBio.nok_phone,
      nok_relationship: userBio.nok_relationship,
      nok_address: userBio.nok_address,
      nok_email: userBio.nok_email,
    };

    createEditRequest(user);
  };

  const close = () => {
    setView(0);
    onClose();
  };

  const resetWizard = () => {
    setStaffBio(false);
    setOtherInfo(false);

    setStaffBio(true);
    setOtherInfo(true);
    setView(0);
  };

  return (
    <Modal onClose={onClose} a center={false} open={open}>
      <ModalBody width="95vw">
        <ModalClose onClick={onClose}>&times;</ModalClose>
        <Wizard
          title="Edit Your Profile"
          autoProceed={false}
          view={view}
          disableLabels
          finish={
            <>
              <Button pale height={48} width={180} spaceRight>
                {' '}
                Save and Create another{' '}
              </Button>
              <Button
                height={48}
                width={120}
                iconLeft={<i className="flexibull-angle-right" />}
                onClick={() => setInProcess(!inProcess)}
                progress={inProcess}
              >
                Finish
              </Button>
            </>
          }
          onClose={close}
        >
          <div title="Bio Data">
            {isStaffBio ? (
              <UserBio
                countries={countries}
                states={states}
                lga={lga}
                fetchStates={fetchStates}
                fetchLga={fetchLga}
                setView={setView}
                view={view}
                resetLga={resetLga}
                userBio={userBio}
                saveUserBio={saveUserBio}
              />
            ) : null}
          </div>
          <div title="Other Information">
            <OtherInformation
              setView={setView}
              view={view}
              otherInfo={userBio}
              saveOtherInfo={saveUserBio}
            />
          </div>
          <div title="Review and Complete">
            <ReviewAndComplete
              setView={setView}
              view={view}
              userBio={userBio}
              handleEditUser={handleEditUser}
              buttonLoading={buttonLoading}
              edit={edit}
              saveButtonLoading={saveButtonLoading}
              usertype={usertype}
            />
          </div>
        </Wizard>
      </ModalBody>
    </Modal>
  );
};

const mapStateToProps = createStructuredSelector({
  countries: selectCountries,
  states: selectStates,
  lga: selectLga,
  userBio: selectUserBio,
  buttonLoading: selectButtonLoading,
  edit: selectEdit,
  saveButtonLoading: selectSaveButtonLoading,
});

const mapDispatchToProps = (dispatch) => ({
  fetchCountries: () => dispatch(fetchCountriesStart()),
  fetchStates: (data: any) => dispatch(fetchStatesStart(data)),
  fetchLga: (data: any) => dispatch(fetchLgaStart(data)),
  resetLga: () => dispatch(resetLgaAction()),
  saveUserBio: (data: any) => dispatch(editUserBio(data)),
  createEditRequest: (data: any) => dispatch(createProfileEditRequest(data)),
});

export default connect(mapStateToProps, mapDispatchToProps)(EditUserWizard);
