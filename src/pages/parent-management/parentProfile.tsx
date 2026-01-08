import {
  Avatar,
  Box,
  Button,
  Grid,
  Loader,
  PageTitle,
  Spacer,
  Switch,
  Text,
} from '@flexisaf/flexibull2';
import { MyCropper } from 'components/ImageUploader/cropper';
import { UserCard } from 'components/userCard';
import { Theme } from 'config/theme';
import { transparentize } from 'polished';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { connect } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { createStructuredSelector } from 'reselect';
import styled from 'styled-components';
import BreadCrumbs from '../../components/breadcrumb';
import { ProfileImg } from '../staff-management/styles';
import useImageUpdate from './hooks/useImageUpdate';

import {
  selectDeleteModal,
  selectEditUser,
  selectIsLoading,
  selectLinkModal,
  selectParentInfo,
  selectParentWizard,
  selectProfilePictureEdit,
  selectUnlinkModal,
} from 'redux/parent/selectors';
import DeleteParentModal from './modals/deleteParent';
import LinkChildModal from './modals/linkChild';
import UnlinkChildModal from './modals/unlinkChild';

import {
  deleteParentStart,
  handleDeleteModalAction,
  handleEditAction,
  handleEditPictureOnProfileAction,
  handleLinkModalAction,
  handleUnlinkModalAction,
  linkChildStart,
  openWizardAction,
  parentStatusStart,
  resetEverythingAction,
  unlinkChildStart,
  updateParentPictureStart,
} from 'redux/parent/actions';

import PermissionChecker from 'components/permissionChecker';
import useParentGet from 'general-hooks/useParentGet';
import usePermissions from 'general-hooks/usePermissions';
import { ParentDto } from 'generated';
import { IStudentDto } from 'pages/safsims-configuration/classArmProfile/interface';
import Media from 'react-media';
import { fetchCountriesStart, fetchLgaStart, fetchStatesStart } from 'redux/global-store/actions';
import {
  select_safsims_parent_activate,
  select_safsims_parent_link_children,
} from 'redux/privileges/selectors';
import { fetchTotalStudentsStart } from 'redux/student/action';
import { selectAllStudents } from 'redux/student/selectors';
import { PRIVILEGES } from 'utils/privileges';
import { nameOrder } from 'utils/utils';

import MessageParentModal from './modals/MessageParentModal';
import { IParentBio } from './parent-interfaces';

const UpdatePhoto = styled.div`
  width: 100%;
  padding: 22px 30px;
  border-radius: 10px;
  background-color: ${transparentize(0.7, '#FFF')};
  margin-top: 18px;
`;

const AddChildBtn = styled.span`
  width: 50px;
  height: 50px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid #cacfd9;
  border-radius: 100%;
  background-color: transparent;
  color: #cacfd9;
  cursor: pointer;
  font-size: 30px;
  margin: 10% auto;
`;

const ToggleTag = styled.div`
  padding: 0 5px 0 0;
  background-color: ${(props) => props.color};
  border-radius: 50px;
`;

interface IParentProfileProps {
  profilePictureEdit: boolean;
  handleEditPictureOnProfile: (val: boolean) => void;
  parentStatus: (val: any) => void;
  wizard: boolean;
  openWizard: (val: boolean) => void;
  resetEverything: () => void;
  fetchStates: (e: any) => void;
  fetchLga: (e: any) => void;
  handleToEdit: (parent: ParentDto, parentBio: IParentBio, linkedChilds: unknown[]) => void;
  linkModal: boolean;
  handleLinkModal: (val: boolean) => void;
  isLoading: boolean;
  handleLinkChild: (data: any, childrenList: any, callback: () => void) => void;
  handleDeleteModal: (val: boolean) => void;
  deleteParent: (id: string, isProfile: boolean, callback: () => void) => void;
  deleteModal: boolean;
  unlinkModal: boolean;
  handleUnlinkModal: (val: boolean) => void;
  unlinkChild: (data: { student_id: string; parent_id: string }, callback: () => void) => void;
  allStudents: IStudentDto[];
  getAllStudents: () => void;
  parentActivate: boolean;
  parentLinkChildren: boolean;
}

const ParentProfile = ({
  profilePictureEdit,
  handleEditPictureOnProfile,
  parentStatus,
  wizard,
  openWizard,
  resetEverything,
  fetchStates,
  fetchLga,
  handleToEdit,
  linkModal,
  handleLinkModal,
  isLoading,
  handleLinkChild,
  handleDeleteModal,
  deleteParent,
  deleteModal,
  unlinkModal,
  handleUnlinkModal,
  unlinkChild,
  allStudents,
  getAllStudents,
  parentActivate,
  parentLinkChildren,
}: IParentProfileProps) => {
  const { id } = useParams();

  useEffect(() => {
    getAllStudents();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [studentObj, setStudentObj] = useState<any>({});
  const [openMessageParentModal, setOpenMessageParentModal] = useState(false);
  const { loadingParent, parent, refetchParent } = useParentGet({ id });
  const photo = parent?.profile_pic;
  const history = useNavigate();

  // #####   S T A R T   :   P E R M I S S I O N S
  const { checkPermission } = usePermissions();
  const parentEdit_P = useMemo(
    () => checkPermission([PRIVILEGES.STAFF_EDIT, PRIVILEGES.STAFF_PROFILE_EDIT]),
    [checkPermission],
  );
  // #####   E N D   :   P E R M I S S I O N S

  const [file, setFile] = useState(null);
  const [isDirty, setIsDirty] = useState(false);

  const { updateImage, imageLoading } = useImageUpdate({ parentId: parent?.parent_id });

  const linkedChildren = parent?.linked_students
    ? parent?.linked_students.map((item) => {
        return {
          relationship_type: item.relationship_type,
          ...item.student,
        };
      })
    : [];

  const handleUpdatePhoto = useCallback(
    (file) => {
      setFile(file);
      setIsDirty(true);
      const data = new FormData();
      data.append('photo', file);
      updateImage(data, () => {
        handleEditPictureOnProfile(false);
        refetchParent();
      });
    },
    [updateImage, handleEditPictureOnProfile, refetchParent],
  );

  const handleSwitch = (e) => {
    e.stopPropagation();
    const status = e.target.checked ? 'ACTIVE' : 'INACTIVE';
    const _parent: any = parent;
    _parent.active_status = status;

    const linkedChildren = _parent?.linked_students?.map((item) => {
      return {
        parent_id: _parent.parent_id,
        relationship_type: item.relationship_type,
        student_id: item.student.id,
      };
    });
    _parent.student_link = linkedChildren;

    delete _parent?.dob;
    parentStatus(_parent);
  };

  const handleEdit = (id) => {
    const parentBio = parent && {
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

    const linkedChildren = parent?.linked_students?.map((item) => {
      return {
        relationship_type: item.relationship_type,
        ...item.student,
      };
    });

    if (parent?.country?.country_code) {
      fetchStates({ value: parent?.country?.country_code });
    }

    if (parent?.state?.state_pk?.state_id) {
      fetchLga({ value: parent?.state?.state_pk?.state_id });
    }

    handleToEdit(parent, parentBio as IParentBio, linkedChildren as unknown[]);
  };

  const handleClose = () => {
    openWizard(false);
    resetEverything();
  };

  const callback = () => {
    history('/parent-management');
  };

  const handleUnlinkChild = (child) => {
    const data = {
      student_id: child.id,
      relationship_type: child.relationship_type,
      parent_id: parent?.parent_id,
    };

    setStudentObj(child);
    handleUnlinkModal(unlinkModal);
  };

  return loadingParent ? (
    <Loader fullscreen color={Theme.PrimaryColor} />
  ) : (
    <Box pad="30px 36px">
      <PageTitle>
        {' '}
        <Text bold title="Parent" size={Theme.H6}>
          Parent
        </Text>{' '}
      </PageTitle>
      <BreadCrumbs
        links={[{ path: '/parent-management', text: 'Parent' }]}
        last={nameOrder({ data: parent })}
      />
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
                        size="120px"
                        round
                        src={
                          parent.profile_pic
                            ? `${parent.profile_pic}?id=${Date.now()}`
                            : 'https://safsims.s3.us-east-2.amazonaws.com/default.svg'
                        }
                        alt={`${parent.first_name} photo`}
                        name={nameOrder({ data: parent })}
                      />
                      {parentEdit_P ? (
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
                      ) : null}
                    </Box>
                  )}
                </Box>
                <Box margin="10px 0">
                  <Text block bold size="18px">
                    {`${nameOrder({ data: parent }) || '--/--'}`}
                  </Text>
                  <Box margin="20px 0" display="flex">
                    <Text size="10px" color={Theme.PrimaryGrey} style={{ margin: '0 10px 0 0' }}>
                      <i className="saf-sms" style={{ fontSize: '16px' }} />{' '}
                      <span style={{ margin: '0 0 0 0px' }}>{parent.email || '--/--'}</span>
                    </Text>
                    <Text size="10px" color={Theme.PrimaryGrey} style={{ margin: '0 10px 0 0' }}>
                      <i className="saf-call" style={{ fontSize: '16px' }} />{' '}
                      <span style={{ margin: '0 0 0 0px' }}>{parent.phone || '--/--'}</span>
                    </Text>
                    <Text size="10px" color={Theme.PrimaryGrey} style={{ margin: '0 10px 0 0' }}>
                      <i className="saf-shield-tick" style={{ fontSize: '16px' }} />{' '}
                      <span style={{ margin: '0 0 0 0px' }}>{parent.occupation || '--/--'}</span>
                    </Text>
                  </Box>
                  <PermissionChecker permission={parentEdit_P}>
                    <Box
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <ToggleTag
                        color={
                          parent.active_status === 'ACTIVE'
                            ? `${transparentize(0.8, '#3FAA9E')}`
                            : `${transparentize(0.8, Theme.PrimaryRed)}`
                        }
                      >
                        <Switch
                          size={15}
                          onChange={(e) => handleSwitch(e)}
                          elevate="high"
                          color="#3FAA9E"
                          uncheckColor={Theme.PrimaryRed}
                          checked={parent.active_status === 'ACTIVE'}
                          label={
                            parent.active_status === 'ACTIVE' ? (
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
                  </PermissionChecker>
                </Box>
                <PermissionChecker permission={parentEdit_P}>
                  <Box display="inline-flex" style={{ alignItems: 'center' }}>
                    <Box pad="10px 0">
                      <Button
                        pale
                        color={Theme.PrimaryBorderColor}
                        fontColor={Theme.PrimaryFontColor}
                        iconLeft={<i className="saf-messages-2" />}
                        onClick={() => setOpenMessageParentModal(true)}
                        spaceRight
                      >
                        Message
                      </Button>
                    </Box>
                    {parentEdit_P ? (
                      <Box pad="10px 0">
                        <Button
                          pale
                          onClick={() => history(`/parent-management/edit-parent/${id}`)}
                          spaceRight
                        >
                          Edit Profile
                        </Button>
                      </Box>
                    ) : null}
                  </Box>
                </PermissionChecker>
                {/* <Box pad="10px 0">
                    <Button color={Theme.PrimaryRed} onClick={() => handleDeleteModal(deleteModal)}>
                      Delete Parent
                    </Button>
                  </Box> */}
              </Box>
            ) : (
              <Grid
                default="max-content max-content auto max-content"
                md="max-content max-content auto max-content"
                sm="1fr"
              >
                <Box display="flex">
                  {profilePictureEdit ? (
                    <Box align="center">
                      {/* <ImageUploader
                        mini
                        onChange={handleUpdatePhoto}
                        loading={imageLoading}
                        imageName="student_photo"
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
                      <ProfileImg
                        height="144px"
                        width="144px"
                        src={
                          parent.profile_pic
                            ? `${parent.profile_pic}?id=${Date.now()}`
                            : 'https://safsims.s3.us-east-2.amazonaws.com/default.svg'
                        }
                        alt={`${parent.first_name} photo`}
                      />
                      {parentEdit_P ? (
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
                      ) : null}
                    </Box>
                  )}
                </Box>

                <Box margin="0 0 0 25px">
                  <Box>
                    <Text block bold size="20px">
                      {`${nameOrder({ data: parent }) || '--/--'}`}
                    </Text>
                    <Box margin="20px 0" display="flex">
                      <Text size="13px" color={Theme.PrimaryGrey} style={{ margin: '0 10px 0 0' }}>
                        <i className="saf-sms" style={{ fontSize: '16px' }} />{' '}
                        <span style={{ margin: '0 0 0 0px' }}>{parent.email || '--/--'}</span>
                      </Text>
                      <Text size="13px" color={Theme.PrimaryGrey} style={{ margin: '0 10px 0 0' }}>
                        <i className="saf-call" style={{ fontSize: '16px' }} />{' '}
                        <span style={{ margin: '0 0 0 0px' }}>{parent.phone || '--/--'}</span>
                      </Text>
                      <Text size="13px" color={Theme.PrimaryGrey} style={{ margin: '0 10px 0 0' }}>
                        <i className="saf-shield-tick" style={{ fontSize: '16px' }} />{' '}
                        <span style={{ margin: '0 0 0 0px' }}>{parent.occupation || '--/--'}</span>
                      </Text>
                    </Box>
                  </Box>
                  <PermissionChecker permission={parentEdit_P}>
                    <Box style={{ display: 'flex', alignItems: 'center' }}>
                      <ToggleTag
                        color={
                          parent.active_status === 'ACTIVE'
                            ? `${transparentize(0.8, '#3FAA9E')}`
                            : `${transparentize(0.8, Theme.PrimaryRed)}`
                        }
                      >
                        <Switch
                          size={15}
                          onChange={(e) => handleSwitch(e)}
                          elevate="high"
                          color="#3FAA9E"
                          uncheckColor={Theme.PrimaryRed}
                          checked={parent.active_status === 'ACTIVE'}
                          label={
                            parent.active_status === 'ACTIVE' ? (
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
                  </PermissionChecker>
                </Box>

                <Box />

                <PermissionChecker permission={parentEdit_P}>
                  <Box display="inline-flex" style={{ alignItems: 'center' }}>
                    <Box pad="10px 0">
                      <Button
                        pale
                        color={Theme.PrimaryBorderColor}
                        fontColor={Theme.PrimaryFontColor}
                        iconLeft={<i className="saf-messages-2" />}
                        onClick={() => setOpenMessageParentModal(true)}
                        spaceRight
                      >
                        Message
                      </Button>
                    </Box>
                    <Box pad="10px 0">
                      {parentEdit_P ? (
                        <Button
                          pale
                          onClick={() => history(`/parent-management/edit-parent/${id}`)}
                          spaceRight
                        >
                          Edit Profile
                        </Button>
                      ) : null}
                    </Box>
                    {/* <Box pad="10px 0">
                    <Button color={Theme.PrimaryRed} onClick={() => handleDeleteModal(deleteModal)}>
                      Delete Parent
                    </Button>
                  </Box> */}
                  </Box>
                </PermissionChecker>
              </Grid>
            );
          }}
        </Media>
      </Box>
      <Box pad="30px 0">
        <Grid default="repeat(4, 1fr)" md="repeat(3, 1fr)" sm="repeat(2, 1fr)">
          {linkedChildren.map((child) => {
            return (
              <UserCard
                bgColor="#fff"
                pad="40px 20px"
                remove={parentEdit_P}
                onClose={() => handleUnlinkChild(child)}
                key={child.student_id}
              >
                <Avatar src={child.profile_pic} size="60px" round />
                <Spacer />
                <Text block bold size="18px">
                  {`${nameOrder({ data: child }) || '--/--'}`}{' '}
                </Text>
                <Spacer />
                <Text size="14px">
                  {child?.class_level_name ? `${child?.class_level_name} ${child?.arm_name}` : ''}
                </Text>
                <Spacer />
                <Text size="11px" color={Theme.PrimaryGrey}>
                  {' '}
                  {child.student_id || '--/--'}{' '}
                </Text>
              </UserCard>
            );
          })}
          <PermissionChecker permission={parentEdit_P}>
            <UserCard dashedBorder pad="40px">
              <AddChildBtn onClick={() => handleLinkModal(linkModal)}>
                <i className="saf-add" style={{ fontSize: '26px' }} />
              </AddChildBtn>
              <Text size="16px" color="#CACFD9">
                {' '}
                Link Children{' '}
              </Text>
            </UserCard>
          </PermissionChecker>
        </Grid>
      </Box>
      {/* {wizard ? <CreateParent open={wizard} onClose={handleClose} /> : null} */}
      {linkModal ? (
        <LinkChildModal
          open={linkModal}
          close={() => handleLinkModal(linkModal)}
          allStudents={allStudents}
          isLoading={isLoading}
          linkChild={handleLinkChild}
          refetchParent={refetchParent}
          parent={parent}
        />
      ) : null}

      <DeleteParentModal
        open={deleteModal}
        close={handleDeleteModal}
        parentData={parent as any}
        isLoading={isLoading}
        deleteParent={() => deleteParent(parent.parent_id as string, true, callback)}
      />
      <UnlinkChildModal
        open={unlinkModal}
        close={() => handleUnlinkModal(unlinkModal)}
        parentData={parent as any}
        isLoading={isLoading}
        student={studentObj}
        unlinkChild={() =>
          unlinkChild(
            {
              student_id: studentObj.id,
              parent_id: parent.parent_id || '',
            },
            refetchParent,
          )
        }
      />
      <MessageParentModal
        open={openMessageParentModal}
        close={() => {
          setOpenMessageParentModal(false);
        }}
        parent={parent}
      />
    </Box>
  );
};

const mapStateToProps = createStructuredSelector({
  parentInfo: selectParentInfo,
  profilePictureEdit: selectProfilePictureEdit,
  editParent: selectEditUser,
  wizard: selectParentWizard,
  linkModal: selectLinkModal,
  unlinkModal: selectUnlinkModal,
  deleteModal: selectDeleteModal,
  isLoading: selectIsLoading,
  allStudents: selectAllStudents,
  parentActivate: select_safsims_parent_activate,
  parentLinkChildren: select_safsims_parent_link_children,
});

const mapDispatchToProps = (dispatch) => ({
  fetchCountries: () => dispatch(fetchCountriesStart()),
  fetchStates: (data) => dispatch(fetchStatesStart(data)),
  handleLinkChild: (data, listOfSelectedStudents, callback) =>
    dispatch(linkChildStart(data, listOfSelectedStudents, callback)),
  fetchLga: (data) => dispatch(fetchLgaStart(data)),
  parentStatus: (data) => dispatch(parentStatusStart(data)),
  handleEditPictureOnProfile: (status) => dispatch(handleEditPictureOnProfileAction(status)),
  updateParentPicture: (data, id) => dispatch(updateParentPictureStart(data, id)),
  resetEverything: () => dispatch(resetEverythingAction()),
  openWizard: (wizard) => dispatch(openWizardAction(wizard)),
  handleLinkModal: (linkModal) => dispatch(handleLinkModalAction(linkModal)),
  handleUnlinkModal: (unlinkModal) => dispatch(handleUnlinkModalAction(unlinkModal)),
  unlinkChild: (data, callback) => dispatch(unlinkChildStart(data, callback)),
  handleToEdit: (parent, parentBio, linkedChilds) =>
    dispatch(handleEditAction(parent, parentBio, linkedChilds)),
  handleDeleteModal: (deleteModal) => dispatch(handleDeleteModalAction(deleteModal)),
  deleteParent: (id, isProfile, callback) => dispatch(deleteParentStart(id, isProfile, callback)),
  getAllStudents: () => dispatch(fetchTotalStudentsStart()),
});

export default connect(mapStateToProps, mapDispatchToProps)(ParentProfile);
