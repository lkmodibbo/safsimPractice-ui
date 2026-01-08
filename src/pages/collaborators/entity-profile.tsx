import { Avatar, Box, Button, Grid, Loader, Spacer, Text } from '@flexisaf/flexibull2';
import DeleteModal from 'components/DeleteModal/DeleteModal';
import BreadCrumbs from 'components/breadcrumb';
import { Theme } from 'config/theme';
import useClassLevelsFetch from 'general-hooks/useClassLevelsFetch';
import { SubCollaboratorDto } from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { selectCurrentTermDTO } from 'redux/configuration/selector';
import { select_school_admin, select_super_admin } from 'redux/privileges/selectors';
import styled, { css } from 'styled-components';
import { getUrlParam, nameOrder } from 'utils/utils';
import { CollaboratorAssessment } from './collaboratorAssessment';
import { useSubCollaborator } from './hooks/useCollaborator';
import AddModal from './modals/addModal';
import AddStudent from './modals/addStudent';

const Wrapper = styled.div`
  border-radius: ${Theme.SecondaryRadius};
  border: 1px solid transparent;
  position: relative;
  padding: 10px;
  overflow: hidden;
  transition: border 0.5s;
  cursor: pointer;
  margin-bottom: 10px;

  &:hover {
    border: 1px solid ${Theme.PrimaryFontColor};
  }

  ${(props) =>
    props.active &&
    css`
      border: 2px solid ${Theme.PrimaryColor};
      box-shadow: 0 4px 10px #bfd8fc;

      &:hover {
        border: 2px solid ${Theme.PrimaryColor};
        background-color: #fafafa;
      }
    `}

  img {
    transform: rotate(-35deg);
    position: absolute;
    top: 35px;
    right: -20px;
    filter: grayscale(100%);
    ${(props) =>
      props.active &&
      css`
        filter: grayscale(0%);
      `}
  }
`;

const SubjAssesWrapper = (props) => {
  const [isActive, setIsActive] = useState<boolean>(false);

  return (
    <Wrapper {...props} active={props.active}>
      <Grid default="auto max-content" alignItems="center">
        <Box display="flex" style={{ alignItems: 'center' }}>
          <Avatar src={props.image || ''} round size="30px" name={props.student_name} />
          <Box margin="0 0 0 10px">
            <Text block size="14px" style={{ fontWeight: '600' }}>
              {' '}
              {props.student_name}{' '}
            </Text>
            <Spacer space={5} />
            <Text block> {props.class} </Text>
          </Box>
        </Box>
        <Box>
          <Text size={Theme.H5}>
            <span className="saf-arrow-right-3" />
          </Text>
        </Box>
      </Grid>
    </Wrapper>
  );
};

const EntityProfile = () => {
  const history = useNavigate();
  const [openModal, setOpenModal] = useState<boolean>(false);
  const [openEditModal, setOpenEditModal] = useState<boolean>(false);
  const [openModalDelete, setOpenModalDelete] = useState<boolean>(false);
  const [editData, setEditData] = useState<SubCollaboratorDto>({});

  const isSuperAdmin = useSelector(select_super_admin);
  const isSchoolAdmin = useSelector(select_school_admin);

  const subCollaboratorID = getUrlParam('sc_id');

  const currentTerm = useSelector(selectCurrentTermDTO);

  const {
    loadingFetch,
    singleSubCollaborator,
    fetchSingleSubCollaboratorGet,
    loadingDelete,
    deleteSubCollaborator,
  } = useSubCollaborator();

  const { loadingClassLevels, classLevels } = useClassLevelsFetch();

  useEffect(() => {
    if (subCollaboratorID) {
      fetchSingleSubCollaboratorGet({
        subCollaboratorId: subCollaboratorID as string,
        termId: currentTerm?.term_id as string,
      });
    }
  }, [currentTerm?.term_id, fetchSingleSubCollaboratorGet, subCollaboratorID]);

  const createCallback = useCallback(() => {
    fetchSingleSubCollaboratorGet({
      subCollaboratorId: subCollaboratorID as string,
      termId: currentTerm?.term_id as string,
    });
  }, [currentTerm?.term_id, fetchSingleSubCollaboratorGet, subCollaboratorID]);

  const createActionCallback = () => {
    if (subCollaboratorID) {
      fetchSingleSubCollaboratorGet({
        subCollaboratorId: subCollaboratorID as string,
        termId: currentTerm?.term_id as string,
      });
    }
    setOpenEditModal(false);
    setEditData({});
  };

  const deleteCallback = () => {
    setOpenModalDelete(false);
    history(`/collaborators`);
  };

  return (
    <Box pad="30px 36px">
      <BreadCrumbs
        links={[{ path: `/collaborators`, text: 'Collaborators' }]}
        last={`${singleSubCollaborator?.collaborator?.title}`}
      />

      <Box
        margin="30px 0 15px"
        pad="15px 0"
        style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}
      >
        <Grid default="auto max-content" sm="1fr" alignItems="center">
          <Box>
            <Text block size={Theme.H5} style={{ fontWeight: '600' }}>
              {singleSubCollaborator?.title}
            </Text>
            <Spacer />
            <Box display="flex" style={{ alignItems: 'center' }}>
              <Text size="14px">
                {' '}
                <span className="saf-people" /> {singleSubCollaborator?.student_count} students
              </Text>

              {(isSuperAdmin || isSchoolAdmin) && (
                <>
                  <Button
                    pale
                    spaceLeft
                    spaceRight
                    color="rgba(0, 0, 0, 0)"
                    iconLeft={<i className="saf-edit-2" />}
                    onClick={() => {
                      setEditData(singleSubCollaborator);
                      setOpenEditModal(true);
                    }}
                  >
                    <Text style={{ textDecoration: 'underline' }}>
                      {' '}
                      Edit {singleSubCollaborator?.collaborator?.title}{' '}
                    </Text>
                  </Button>
                  <Button
                    pale
                    color="rgba(0, 0, 0, 0)"
                    fontColor={Theme.PrimaryRed}
                    iconLeft={<i className="saf-trash" />}
                    onClick={() => setOpenModalDelete(true)}
                  >
                    <Text style={{ textDecoration: 'underline' }}>
                      {' '}
                      Delete {singleSubCollaborator?.collaborator?.title}{' '}
                    </Text>
                  </Button>
                </>
              )}
            </Box>
          </Box>
          <Button onClick={() => setOpenModal(true)}>Add Students</Button>
        </Grid>
      </Box>
      {loadingFetch ? (
        <Box pad="20px" width="100%" display="flex">
          <Loader style={{ margin: 'auto' }} />
        </Box>
      ) : (
        <>
          {/* list of HOUSE MASTERS */}
          <Box pad="15px 0 30px" style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}>
            <Text block size="14px" style={{ fontWeight: '500' }}>
              House Masters
            </Text>
            <Spacer space={20} />
            <Box display="flex" style={{ alignItems: 'center' }}>
              <Box display="flex" margin="0 20px 0 0" style={{ alignItems: 'center' }}>
                <Avatar
                  round
                  src={singleSubCollaborator?.main_teacher?.profile_pic}
                  size="30px"
                  name="Jawcob Knwei"
                />
                <Box margin="0 0 0 10px">
                  <Text block style={{ fontWeight: '500' }}>
                    {nameOrder({ data: singleSubCollaborator?.main_teacher })}
                  </Text>
                  <Text color={Theme.PrimaryGrey}> Main Master </Text>
                </Box>
              </Box>
              {singleSubCollaborator?.assistant_teacher_one && (
                <Box display="flex" margin="0 20px 0 0" style={{ alignItems: 'center' }}>
                  <Avatar
                    round
                    src={singleSubCollaborator?.assistant_teacher_one?.profile_pic}
                    size="30px"
                    name="Jawcob Knwei"
                  />
                  <Box margin="0 0 0 10px">
                    <Text block style={{ fontWeight: '500' }}>
                      {nameOrder({ data: singleSubCollaborator?.assistant_teacher_one })}
                    </Text>
                    <Text color={Theme.PrimaryGrey}> Assistant Master </Text>
                  </Box>
                </Box>
              )}
              {singleSubCollaborator?.assistant_teacher_two && (
                <Box display="flex" style={{ alignItems: 'center' }}>
                  <Avatar
                    round
                    src={singleSubCollaborator?.assistant_teacher_two?.profile_pic}
                    size="30px"
                    name="Jawcob Knwei"
                  />
                  <Box margin="0 0 0 10px">
                    <Text block style={{ fontWeight: '500' }}>
                      {nameOrder({ data: singleSubCollaborator?.assistant_teacher_one })}
                    </Text>
                    <Text color={Theme.PrimaryGrey}> Assistant Master </Text>
                  </Box>
                </Box>
              )}
            </Box>
          </Box>

          {/* student list */}
          <Box pad="20px 0">
            <CollaboratorAssessment
              subCollaborator={singleSubCollaborator}
              classLevels={classLevels}
            />
          </Box>
        </>
      )}
      <AddStudent
        subCollaborator={singleSubCollaborator}
        open={openModal}
        close={() => setOpenModal(false)}
        callback={createCallback}
      />

      <AddModal
        collaborator={singleSubCollaborator?.collaborator}
        open={openEditModal}
        close={() => setOpenEditModal(false)}
        callBack={createActionCallback}
        editData={editData}
      />

      <DeleteModal
        isOpen={openModalDelete}
        onClose={() => setOpenModalDelete(false)}
        title="Delete Sub-Collaborator?"
        description="This action will delete the selected sub-collaborator item and all the assessments entered for the student would be lost permanently"
        isLoading={loadingDelete}
        onDelete={() =>
          deleteSubCollaborator({ id: subCollaboratorID as string, callback: deleteCallback })
        }
      />
    </Box>
  );
};

export default EntityProfile;
