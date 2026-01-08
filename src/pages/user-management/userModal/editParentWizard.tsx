import { Button, Modal, ModalBody, ModalClose, Wizard } from '@flexisaf/flexibull2';
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import ReviewAndComplete from './reviewAndComplete';

import { ParentRequest } from 'generated';
import ParentBio from 'pages/parent-management/modals/parentModal/parentBio';
import useUpdateParent from 'pages/parents/hooks/useUpdateParent';
import { fetchCountriesStart } from 'redux/global-store/actions';
import { selectCountries, selectLga, selectStates } from 'redux/global-store/selectors';
import { updateParentPictureStart } from 'redux/parent/actions';
import { selectParentBio } from 'redux/parent/selectors';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';

const EditParentWizard = ({
  open,
  onClose,
  user,
  fetchStates,
  fetchLga,
  saveParentBio,
  usertype,
}) => {
  const [inProcess, setInProcess] = useState(false);
  const [view, setView] = useState(0);
  const [file, setFile] = useState<any>(null);

  const countries = useSelector(selectCountries);
  const states = useSelector(selectStates);
  const lga = useSelector(selectLga);
  const parentBio = useSelector(selectParentBio);
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(fetchCountriesStart());
  }, [dispatch]);
  const userbio = {
    ...user,
    country: {
      iso3: user.country?.iso3,
      label: user.country?.name,
      value: {
        country_code: user.country?.country_code,
        iso3: user.country?.iso3,
        name: user.country?.name,
      },
    },
    state: {
      label: user?.state && user.state?.state_name,
      value: user?.state && user?.state,
    },
    lga: user.lga && {
      label: user.lga?.lga_name,
      value: user?.lga,
    },
  };

  const { updateLoader, updateParent } = useUpdateParent(() => onClose());

  const close = () => {
    setView(0);
    onClose();
  };
  const handleUpdatePicture = (file, image) => {
    const data = new FormData();
    data.append('photo', file);
    dispatch(updateParentPictureStart(data, userbio.parent_id));
  };
  const width = useBreakpointValue({ base: '95%', md: '95vw' });

  const handleEditUser = () => {
    const state = states.filter((state) => {
      return state.state_id === parentBio.state?.value?.state_id;
    })[0];
    const filteredLga = lga.filter((item) => {
      return item.lga_name === parentBio.lga.label;
    })[0];
    const request: ParentRequest = {
      active_status: userbio.active_status,
      city: parentBio.city,
      country: parentBio.country.value,
      email: parentBio.email,
      first_name: parentBio.first_name,
      gender: parentBio.gender,
      home_address: parentBio.home_address,
      lga: filteredLga,
      occupation: parentBio.occupation,
      other_names: parentBio.other_names,
      parent_id: userbio.parent_id,
      phone: parentBio.phone,
      state,
      student_link: user?.linked_students
        ? user?.linked_students?.map((student) => {
            return {
              parent_id: userbio.parent_id,
              relationship_type: student.relationship_type,
              student_id: student.student.id,
            };
          })
        : [],
      surname: parentBio.surname,
    };
    updateParent(request);
  };

  return (
    <Modal onClose={close} a center={false} open={open}>
      <ModalBody width={width}>
        <ModalClose onClick={close}>&times;</ModalClose>
        <Wizard
          title="Edit Your Profile"
          autoProceed={false}
          view={view}
          disableLabels
          finish={
            <>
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
            <ParentBio
              countries={countries}
              states={states}
              lga={lga}
              fetchStates={fetchStates}
              fetchLga={fetchLga}
              setView={setView}
              view={view}
              edit={true}
              parentBio={userbio}
              setFile={setFile}
              file={file}
              handleUpdatePicture={handleUpdatePicture}
              saveParentBio={saveParentBio}
            />
          </div>
          <div title="Review and Complete">
            <ReviewAndComplete
              setView={setView}
              view={view}
              userBio={parentBio}
              handleEditUser={handleEditUser}
              buttonLoading={updateLoader}
              usertype={usertype}
            />
          </div>
        </Wizard>
      </ModalBody>
    </Modal>
  );
};

export default EditParentWizard;
