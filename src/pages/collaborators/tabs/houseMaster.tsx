import {
  Avatar,
  Box,
  Button,
  DropDown,
  Grid,
  Input,
  Loader,
  Spacer,
  Text,
} from '@flexisaf/flexibull2';
import ColabSvg from 'assets/colab-svg.svg';
import DeleteModal from 'components/DeleteModal/DeleteModal';
import { CustomEmptyState } from 'components/EmptyState';
import EntityCard from 'components/EntityCard';
import { OverlappingUsers } from 'components/OverlappingImg';
import { Theme } from 'config/theme';
import { CollaboratorDto, SubCollaboratorDto } from 'generated';
import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { select_school_admin, select_super_admin } from 'redux/privileges/selectors';
import { selectCurrentUser } from 'redux/users/selectors';
import { useSubCollaborator } from '../hooks/useCollaborator';
import AddModal from '../modals/addModal';

type HouseMasterPropsI = {
  collaborator: CollaboratorDto;
};

const HouseMaster = ({ collaborator }: HouseMasterPropsI) => {
  const history = useNavigate();
  const [openModal, setOpenModal] = useState<boolean>(false);
  const [openModalDelete, setOpenModalDelete] = useState<boolean>(false);
  const [subCollaboratorId, setSubCollaboratorid] = useState<string>('');
  const [editData, setEditData] = useState<SubCollaboratorDto | undefined>(undefined);
  const [search, setSearch] = useState('');

  const isSuperAdmin = useSelector(select_super_admin);
  const isSchoolAdmin = useSelector(select_school_admin);
  const currentUser = useSelector(selectCurrentUser);

  const {
    subCollaboratorList,
    fetchSubCollaboratorGet,
    loadingFetch,
    loadingDelete,
    deleteSubCollaborator,
  } = useSubCollaborator();

  const handleMenu = (item) => {
    return [
      {
        label: 'View House',
        iconLeft: 'saf-eye',
        privilege: true,
        onClick: () => {
          history(`/collaborators/sub?sc_id=${item.id}`);
        },
      },
      {
        label: 'Edit House',
        iconLeft: 'saf-edit-2',
        color: '#0066F5',
        privilege: isSuperAdmin || isSchoolAdmin,
        onClick: () => {
          setEditData(item);
          setOpenModal(true);
        },
      },
      {
        label: 'Delete House',
        iconLeft: 'saf-trash',
        color: Theme.PrimaryRed,
        privilege: isSuperAdmin || isSchoolAdmin,
        onClick: () => {
          setSubCollaboratorid(item?.id);
          setOpenModalDelete(true);
        },
      },
    ].filter(({ privilege }) => privilege === true);
  };

  useEffect(() => {
    // Logic to fetch the sub-collaborators entity
    fetchSubCollaboratorGet();
  }, [fetchSubCollaboratorGet]);

  const createActionCallback = () => {
    fetchSubCollaboratorGet();
    setOpenModal(false);
    setEditData({});
  };

  const deleteCallback = () => {
    fetchSubCollaboratorGet();
    setOpenModalDelete(false);
    setSubCollaboratorid('');
  };

  const filteredList = subCollaboratorList?.filter((sc) => {
    if (
      !isSuperAdmin &&
      !isSchoolAdmin &&
      currentUser?.id !== sc?.main_teacher?.id &&
      currentUser?.id !== sc?.assistant_teacher_one?.id &&
      currentUser?.id !== sc?.assistant_teacher_two?.id
    ) {
      return false;
    }

    if (sc?.collaborator?.id === collaborator?.id) {
      if (search) {
        if (sc?.title?.toUpperCase().includes(search?.toUpperCase())) {
          return true;
        }
        return false;
      }
      return true;
    } else {
      return false;
    }
  });

  return (
    <Box>
      <>
        {/* <Box pad="10px 0">
          <Text block size={Theme.Paragraph}>
            {collaborator?.title}
          </Text>
        </Box> */}
        <Grid
          default="max-content max-content"
          alignItems="center"
          style={{ justifyContent: 'space-between', marginTop: '30px' }}
        >
          <Input
            placeholder="Search by name...."
            width="300px"
            value={search}
            onChange={(e) => setSearch(e?.target?.value)}
          />
          {(isSuperAdmin || isSchoolAdmin) && (
            <Button
              onClick={() => {
                setEditData({});
                setOpenModal(true);
              }}
            >
              {' '}
              Add {collaborator?.title}
            </Button>
          )}
        </Grid>
        <Spacer space={30} />
        {loadingFetch ? (
          <Box pad="20px" display="flex">
            <Loader style={{ margin: 'auto' }} />
          </Box>
        ) : (
          <>
            {filteredList?.length > 0 ? (
              <Grid default="1fr 1fr 1fr 1fr" sm="1fr" gap="20px">
                {filteredList?.map((item, index) => {
                  return (
                    <EntityCard
                      key={index}
                      color={item.color ?? Theme.PrimaryColor}
                      title={item.title}
                      // onClick={() => {
                      //   history(`/collaborators/sub?sc_id=${item.id}`);
                      // }}
                    >
                      <Grid default="auto max-content" alignItems="center">
                        <Box>
                          <Text
                            block
                            size={Theme.Paragraph}
                            onClick={() => history(`/collaborators/sub?sc_id=${item.id}`)}
                            cursor="pointer"
                          >
                            {' '}
                            {collaborator?.title} Masters{' '}
                          </Text>
                          <Spacer />
                          <OverlappingUsers>
                            {item?.main_teacher && (
                              <Avatar
                                round
                                size="25px"
                                src={item?.main_teacher?.profile_pic}
                                name={item?.main_teacher?.first_name}
                              />
                            )}
                            {item?.assistant_teacher_one && (
                              <Avatar
                                round
                                size="25px"
                                src={item?.assistant_teacher_one?.profile_pic}
                                name={item?.assistant_teacher_one?.first_name}
                                style={{ margiLeft: '-50px' }}
                              />
                            )}
                            {item?.assistant_teacher_two && (
                              <Avatar
                                round
                                size="25px"
                                src={item?.assistant_teacher_two?.profile_pic}
                                name={item?.assistant_teacher_two?.first_name}
                              />
                            )}
                          </OverlappingUsers>
                        </Box>
                        <DropDown
                          label={
                            <Button
                              color={Theme.PrimaryFade}
                              fontColor={Theme.PrimaryGrey}
                              pad="0 10px"
                              icon={<i className="saf-more" />}
                            />
                          }
                          trigger="click"
                          menuAlign="bottom right"
                          menuList={handleMenu(item)}
                        />
                      </Grid>
                    </EntityCard>
                  );
                })}
              </Grid>
            ) : (
              <CustomEmptyState
                image={ColabSvg}
                title={'No record found'}
                info={
                  isSuperAdmin || isSchoolAdmin
                    ? 'No house has been created, please click the button below to get started.'
                    : ''
                }
                action={
                  isSuperAdmin || isSchoolAdmin ? (
                    <Button onClick={() => setOpenModal(true)}> Add {collaborator?.title} </Button>
                  ) : (
                    ''
                  )
                }
              />
            )}
          </>
        )}
      </>
      {openModal && (
        <AddModal
          collaborator={collaborator}
          open={openModal}
          close={() => setOpenModal(false)}
          callBack={createActionCallback}
          editData={editData}
        />
      )}

      <DeleteModal
        isOpen={openModalDelete}
        onClose={() => setOpenModalDelete(false)}
        title="Delete Sub-Collaborator?"
        description="This action will delete the selected sub-collaborator item and all the assessments entered for the student would be lost permanently"
        isLoading={loadingDelete}
        onDelete={() => deleteSubCollaborator({ id: subCollaboratorId, callback: deleteCallback })}
      />
    </Box>
  );
};

export default HouseMaster;
