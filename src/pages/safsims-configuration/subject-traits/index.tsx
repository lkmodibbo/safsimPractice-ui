import { Box, Button, DropDown, Grid, Input, Loader, Spacer, Text } from '@flexisaf/flexibull2';
import EmptyState from 'assets/academics.svg';
import DeleteModal from 'components/DeleteModal/DeleteModal';
import { CustomEmptyState } from 'components/EmptyState';
import { Theme } from 'config/theme';
import { SubjectTraitGroupDto } from 'generated';
import moment from 'moment';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
// import InfoBanner from './components/infoBanner';
import Chat from 'assets/Chat.svg';
import InforBubble from 'components/alert/InforBubble';
import useCurrentTermGet from 'general-hooks/useCurrentTermGet';
import useSubjectTraits from './hooks/useSubjectTraits';

const TraitBox = styled(Box)`
  background: ${Theme.PrimaryWhite};
  border: 1px solid ${Theme.PrimaryBorderColor};
  border-radius: ${Theme.SecondaryRadius};
  overflow: hidden;

  &:hover {
    background-color: #fafafa;
    border: 1px solid ${Theme.PrimaryGrey};
    box-shadow: 0 5px 5px rgba(0, 0, 0, 0.1);
    transition: border-color 0.6s linear;
  }
`;

const SubjectTraits = () => {
  const [isDeleteModal, setIsDeleteModal] = useState<boolean>(false);
  const [groupToDelete, setGroupToDelete] = useState<string>('');
  const {
    traitGroups,
    loading,
    fetchAllSubjectTraitGroups,
    setSearchText,
    deleteSubjectTraitGroup,
    buttonLoading,
  } = useSubjectTraits();

  const history = useNavigate();

  const handleMenu = (item: SubjectTraitGroupDto) => {
    return [
      {
        onClick: () => handleEditTrait(item?.id),
        label: 'Edit group',
        iconLeft: 'saf-edit-2',
      },
      {
        onClick: () => handleDelete(item?.id),
        label: 'Delete group',
        iconLeft: 'saf-trash',
      },
    ];
  };

  const handleCreateTrait = () => {
    history('/subject-trait/create');
  };

  const handleEditTrait = (groupId) => {
    history(`/subject-trait/edit/${groupId}`);
  };

  const handleDelete = (id) => {
    setGroupToDelete(id);
    setIsDeleteModal(true);
  };

  useEffect(() => {
    fetchAllSubjectTraitGroups();
  }, [fetchAllSubjectTraitGroups]);

  const { currentTerm } = useCurrentTermGet();

  return (
    <Box margin="20px 0" bgColor={Theme.PrimaryFade}>
      {/* <InfoBanner
        bgColor="#EEDEFE"
        icon="saf-information"
        infoTitle="Please Note"
        infoText="Explanation on what this feature does and stating how it affects the system"
      /> */}
      <InforBubble
        // icon="saf-information"
        img={Chat}
        header="Explainer"
        info="Subject Traits let teachers evaluate students based on various goals set at the beginning of the term. Here, you set specific targets or objectives for each subject, and teachers check how well students meet these goals."
      />
      <Box bgColor={Theme.PrimaryFade} margin="20px 0">
        <Box style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Input
            placeholder="Search traits group"
            iconLeft="saf-search-normal"
            onKeyUp={(e) => setSearchText(e.target.value)}
          />
          <Box
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'right',
              gap: '10px',
            }}
          >
            <Button
              onClick={() => history(`/term-profile/${currentTerm?.term_id}?activeTab=4`)}
              plain
            >
              Assign to Classes
            </Button>
            <Button onClick={handleCreateTrait}>Create trait group</Button>
          </Box>
        </Box>
        <Box>
          {loading ? (
            <Box pad="150px 0">
              <Loader color={Theme.PrimaryColor} section />
            </Box>
          ) : (
            <>
              {!traitGroups.length ? (
                <CustomEmptyState
                  image={EmptyState}
                  title="There are currently no traits."
                  info="You have not added any trait group"
                  action={
                    <Box align="center">
                      <Button onClick={handleCreateTrait}>Create trait group</Button>
                    </Box>
                  }
                />
              ) : (
                <Grid
                  default="1fr 1fr 1fr"
                  md="1fr 1fr"
                  sm="1fr"
                  gap="30px"
                  style={{ padding: '30px 0' }}
                >
                  {traitGroups &&
                    traitGroups.map((item: SubjectTraitGroupDto, index: number) => {
                      const date = moment(item.date_created).format('D MMMM, YYYY');
                      return (
                        <TraitBox
                          round
                          // style={{ border: `1px solid ${Theme.PrimaryBorderColor}` }}
                          pad="20px"
                          key={index}
                        >
                          <Box>
                            <Grid
                              default="auto max-content max-content"
                              alignItems="center"
                              gap="0"
                            >
                              <Grid default="auto max-content">
                                <Box>
                                  <Text size={Theme.H6} style={{ fontWeight: '500' }}>
                                    {item.group_name}
                                  </Text>
                                  <p>{item.subject_traits?.length} subject traits</p>
                                </Box>
                                <Box>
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
                                    className="second_step"
                                    trigger="click"
                                    menuList={handleMenu(item)}
                                  />
                                </Box>
                              </Grid>
                            </Grid>
                          </Box>
                          <Box>
                            <Spacer space={10} />
                            <Box>
                              <Text uppercase bold color={Theme.PrimaryGrey} size="0.7rem">
                                Date Created
                              </Text>
                              <p>{date}</p>
                            </Box>
                          </Box>
                        </TraitBox>
                      );
                    })}
                </Grid>
              )}
            </>
          )}
        </Box>
      </Box>
      {isDeleteModal && (
        <DeleteModal
          isOpen={isDeleteModal}
          onClose={() => {
            setIsDeleteModal(false);
            setGroupToDelete('');
          }}
          title="Delete trait"
          description="This action will delete the traits in the group"
          isLoading={buttonLoading}
          onDelete={() => {
            deleteSubjectTraitGroup(groupToDelete, () => {
              fetchAllSubjectTraitGroups();
              setIsDeleteModal(false);
              setGroupToDelete('');
            });
          }}
        />
      )}
    </Box>
  );
};

export default SubjectTraits;
