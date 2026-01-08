import { Box, Loader, PageTitle, Text } from '@flexisaf/flexibull2';
import { useEffect, useRef, useState } from 'react';
import { connect } from 'react-redux';
import { createStructuredSelector } from 'reselect';
import LinkChild from './linkChild';
import ParentBio from './parentBio';
import ReviewAndComplete from './reviewAndComplete';

import {
  fetchCountriesStart,
  fetchLgaStart,
  fetchStatesStart,
  resetLgaAction,
} from 'redux/global-store/actions';

import {
  createParentStart,
  editParentStart,
  handleEditAction,
  linkChildStart,
  saveAndCreateAnotherParentStart,
  saveLinkedChildAction,
  saveParentBioAction,
  unlinkChildStart,
  updateParentPictureStart,
} from 'redux/parent/actions';

import {
  selectButtonLoading,
  selectEditUser,
  selectLinkedChildren,
  selectOtherInfo,
  selectParentBio,
  selectSaveButtonLoading,
} from 'redux/parent/selectors';

import BreadCrumbs from 'components/breadcrumb';
import CustomWizard, { CustomWizardRef } from 'components/CustomWizard';
import { Theme } from 'config/theme';
import useParentGet from 'general-hooks/useParentGet';
import { ParentDto } from 'generated';
import { ILinkedChild, IParentBio, IParentDto } from 'pages/parent-management/parent-interfaces';
import {
  ICountry,
  ILga,
  IState,
  IStudentDto,
} from 'pages/safsims-configuration/classArmProfile/interface';
import { useNavigate, useParams } from 'react-router-dom';
import { selectCountries, selectLga, selectStates } from 'redux/global-store/selectors';
import { fetchTotalStudentsStart } from 'redux/student/action';
import { selectAllStudents } from 'redux/student/selectors';

interface ICreateParentProps {
  open: boolean;
  fetchCountries: () => void;
  fetchStates: (e: any) => void;
  fetchLga: (e: any) => void;
  countries: ICountry[];
  states: IState[];
  lga: ILga[];
  resetLga: () => void;
  onClose: () => void;
  parentBio: IParentBio;
  saveParentBio: (data: IParentBio) => void;
  buttonLoading: boolean;
  createParent: (data: any, callback?: () => void) => void;
  editParent: (data: any, callback?: () => void) => void;
  edit: boolean;
  editUser: IParentDto;
  saveButtonLoading: boolean;
  saveLinkedChilds: (data: ILinkedChild[]) => void;
  linkedChildren: ILinkedChild[];
  saveAndCreateAnotherParent: (data: any, callback: () => void) => void;
  updateParentPicture: (data: FormData, id: string) => void;
  unlinkChild: (data: any) => void;
  handleLinkChild: (data: any, childrenList: any) => void;
  allStudents: IStudentDto[];
  getAllStudents: () => void;
  handleToEdit: (parent: ParentDto, parentBio: IParentBio, linkedChilds: ILinkedChild[]) => void;
}

const CreateParent = ({
  open,
  fetchStates,
  fetchLga,
  countries,
  states,
  lga,
  resetLga,
  onClose,
  parentBio,
  saveParentBio,
  buttonLoading,
  createParent,
  editParent,
  edit,
  editUser,
  saveButtonLoading,
  saveLinkedChilds,
  linkedChildren,
  saveAndCreateAnotherParent,
  updateParentPicture,
  unlinkChild,
  handleLinkChild,
  allStudents,
  getAllStudents,
  handleToEdit,
}: ICreateParentProps) => {
  useEffect(() => {
    getAllStudents();
  }, [getAllStudents]);

  const [inProcess, setInProcess] = useState(false);
  const [isParentBio, setParentBio] = useState(true);
  const [isLinkedStudent, setLinkedStudent] = useState(true);
  const [view, setView] = useState(0);
  const [file, setFile] = useState<any>(null);
  const [profileImage, setProfileImage] = useState<string | null>(null);

  const { id } = useParams();
  const { parent, loadingParent } = useParentGet({ id });

  useEffect(() => {
    if (edit && parent) {
      const parentBio = {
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
      handleToEdit(parent, parentBio as IParentBio, linkedChilds);
    }
  }, [edit, parent, handleToEdit]);

  const navigate = useNavigate();

  const close = () => {
    setView(0);
    setFile(null);
    onClose();
  };

  const handleCreateParent = () => {
    let parent;
    const studentLink =
      linkedChildren &&
      linkedChildren.map((item) => {
        return { student_id: item.id, relationship_type: item.relationship_type };
      });

    if (edit) {
      const student_link =
        linkedChildren &&
        linkedChildren.map((item) => {
          return {
            parent_id: editUser.parent_id,
            relationship_type: item.relationship_type,
            student_id: item.id,
          };
        });

      parent = {
        ...editUser,
        first_name: parentBio.first_name,
        surname: parentBio.surname,
        other_names: parentBio.other_names,
        gender: parentBio.gender,
        email: parentBio.email,
        phone: parentBio.phone,
        postal_code: parentBio.postal_code,
        home_address: parentBio.home_address,
        country: parentBio?.country?.value,
        state: parentBio?.state?.value,
        lga: parentBio?.lga?.value,
        city: parentBio?.city?.value,
        student_link,
        occupation: parentBio.occupation,
      };

      editParent(parent, () => {
        navigate('/parent-management');
      });
    } else {
      parent = {
        first_name: parentBio.first_name,
        surname: parentBio.surname,
        other_name: parentBio.other_names,
        gender: parentBio.gender,
        email: parentBio.email,
        phone: parentBio.phone,
        postal_code: parentBio.postal_code,
        home_address: parentBio.home_address,
        country: parentBio?.country?.value,
        state: parentBio?.state?.value,
        lga: parentBio?.lga?.value,
        city: parentBio?.city?.value,
        student_link: studentLink,
        occupation: parentBio.occupation,
      };

      const data = new FormData();
      data.append('photo', file);
      data.append('parent', JSON.stringify(parent));

      createParent(data, () => {
        navigate('/parent-management');
      });
    }
  };

  const resetWizard = () => {
    setParentBio(false);
    setLinkedStudent(false);

    setParentBio(true);
    setLinkedStudent(true);
    setView(0);
    setFile(null);
  };

  const handleSaveAndCreateAnother = () => {
    const studentLink =
      linkedChildren &&
      linkedChildren.map((item) => {
        return { student_id: item.id, relationship_type: item?.relationship_type?.toUpperCase() };
      });

    const parent = {
      first_name: parentBio.first_name,
      surname: parentBio.surname,
      other_name: parentBio.other_names,
      gender: parentBio.gender,
      email: parentBio.email,
      phone: parentBio.phone,
      postal_code: parentBio.postal_code,
      home_address: parentBio.home_address,
      country: parentBio?.country?.value,
      state: parentBio?.state?.value,
      lga: parentBio?.lga?.value,
      city: parentBio?.city?.value,
      student_link: studentLink,
      occupation: parentBio.occupation,
    };

    const data = new FormData();
    data.append('photo', file);
    data.append('parent', JSON.stringify(parent));

    saveAndCreateAnotherParent(data, resetWizard);
  };

  const handleUpdatePicture = (file, image) => {
    const data = new FormData();
    data.append('photo', file);
    updateParentPicture(data, parentBio.parent_id);
  };

  const wizardRef = useRef<CustomWizardRef>(null);

  const steps = [
    {
      title: 'Step 1: Bio Data',
      component: (
        <div title="Bio Data">
          {isParentBio ? (
            <ParentBio
              countries={countries}
              states={states}
              lga={lga}
              fetchStates={fetchStates}
              fetchLga={fetchLga}
              setView={setView}
              view={view}
              resetLga={resetLga}
              parentBio={parentBio}
              saveParentBio={saveParentBio}
              setFile={setFile}
              file={file}
              edit={edit}
              handleUpdatePicture={handleUpdatePicture}
              goNext={() => wizardRef.current?.next()}
              setProfileImage={setProfileImage}
            />
          ) : null}
        </div>
      ),
    },
    {
      title: 'Step 2: Link Children',
      component: (
        <div title="Link Children">
          {isLinkedStudent ? (
            <LinkChild
              setView={setView}
              view={view}
              edit={edit}
              saveLinkedChilds={saveLinkedChilds}
              linkedChildren={linkedChildren}
              unlinkChild={unlinkChild}
              linkChild={handleLinkChild}
              editUser={editUser}
              allStudents={allStudents}
              parentBio={parentBio}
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
            parentBio={parentBio}
            setView={setView}
            view={view}
            edit={edit}
            handleCreateParent={handleCreateParent}
            linkedChildren={linkedChildren}
            buttonLoading={buttonLoading}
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
          Parent Management
        </Text>
      </PageTitle>
      <Box pad="0 20px">
        <BreadCrumbs
          links={[{ path: `/parent-management`, text: 'Parents' }]}
          last={`${edit ? 'Edit Parent' : 'Create Parent'}`}
        />
      </Box>

      <Box>
        {edit && loadingParent ? (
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
  parentBio: selectParentBio,
  otherInfo: selectOtherInfo,
  buttonLoading: selectButtonLoading,
  // edit: selectEdit,
  editUser: selectEditUser,
  saveButtonLoading: selectSaveButtonLoading,
  linkedChildren: selectLinkedChildren,
  allStudents: selectAllStudents,
});

const mapDispatchToProps = (dispatch) => ({
  fetchCountries: () => dispatch(fetchCountriesStart()),
  fetchStates: (data) => dispatch(fetchStatesStart(data)),
  fetchLga: (data) => dispatch(fetchLgaStart(data)),
  resetLga: () => dispatch(resetLgaAction()),
  saveParentBio: (data) => dispatch(saveParentBioAction(data)),
  saveLinkedChilds: (data) => dispatch(saveLinkedChildAction(data)),
  createParent: (data, callback) => dispatch(createParentStart(data, callback)),
  editParent: (data, callback) => dispatch(editParentStart(data, callback)),
  saveAndCreateAnotherParent: (data, callback) =>
    dispatch(saveAndCreateAnotherParentStart(data, callback)),
  updateParentPicture: (data, id) => dispatch(updateParentPictureStart(data, id)),
  unlinkChild: (data) => dispatch(unlinkChildStart(data)),
  handleLinkChild: (data, listOfSelectedStudents) =>
    dispatch(linkChildStart(data, listOfSelectedStudents)),
  getAllStudents: () => dispatch(fetchTotalStudentsStart()),
  handleToEdit: (editUser, parentBio, otherInfo) =>
    dispatch(handleEditAction(editUser, parentBio, otherInfo)),
});

export default connect(mapStateToProps, mapDispatchToProps)(CreateParent);
