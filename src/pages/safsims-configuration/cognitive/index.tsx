import { Box, Loader, Spacer, Tabs } from '@flexisaf/flexibull2';
import Chat from 'assets/Chat.svg';
import InforBubble from 'components/alert/InforBubble';
import { Theme } from 'config/theme';
import { useEffect, useState } from 'react';
import { connect, useSelector } from 'react-redux';
import {
  createSkillGroupStart,
  createSkillRatingStart,
  createSkillStart,
  deleteSkillGroupStart,
  deleteSkillRatingStart,
  deleteSkillStart,
  editSkillRatingStart,
  fetchCognitiveSkillsStart,
  handleCreateRatingModalAction,
  handleDeleteModalAction,
  handleDeleteRatingModalAction,
  handleEditRatingModalAction,
  setAddSkillAction,
  setAddSkillgroupAction,
  setEditSkillAction,
  setEditSkillGroupAction,
  updateSkillGroupStart,
  updateSkillStart,
} from 'redux/cognitve-skills/actions';
import {
  selectAddSkill,
  selectAddSkillGroup,
  selectAddingSkillLoading,
  selectButtonLoading,
  selectCreateRatingModal,
  selectDeleteRatingModal,
  selectDeleteSkillGroupModal,
  selectDeletingLoading,
  selectEditRatingModal,
  selectEditSkill,
  selectEditSkillGroup,
  selectIsLoading,
  selectSkillConfigurations,
  selectSkillRatingConfigurations,
} from 'redux/cognitve-skills/selectors';
import { selectSkillsActiveTab } from 'redux/users/selectors';
import { createStructuredSelector } from 'reselect';
import Ratinggroup from './tabs/rating';
import Skillgroup from './tabs/skills';

const CognitiveAssessment = ({
  fetchCognitiveSkills,
  isLoading,
  buttonLoading,
  addingSkillLoading,
  addSkillGroup,
  addSkill,
  setAddSkillgroup,
  setAddSkill,
  createSkillGroup,
  createSkill,
  skillConfigurations,
  skillRatingConfigurations,
  editSkillGroup,
  setEditSkill,
  updateSkillGroup,
  editSkill,
  setEditGroupSkill,
  updateSkill,
  deleteSkill,
  deleteSkillGroupModal,
  handleDeleteModal,
  deletingLoading,
  deleteSkillGroup,
  createRatingModal,
  handleCreateRatingModal,
  createSkillRating,
  deleteRatingModal,
  handleDeleteRatingModal,
  deleteSkillRating,
  editRatingModal,
  handleEditRatingModal,
  editSkillRating,
}) => {
  useEffect(() => {
    fetchCognitiveSkills();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const skillGroupProps = {
    isLoading,
    buttonLoading,
    addSkillGroup,
    addSkill,
    setAddSkillgroup,
    setAddSkill,
    createSkillGroup,
    skillConfigurations,
    createSkill,
    addingSkillLoading,
    editSkillGroup,
    setEditSkill,
    updateSkillGroup,
    editSkill,
    setEditGroupSkill,
    updateSkill,
    deleteSkill,
    deleteSkillGroupModal,
    handleDeleteModal,
    deletingLoading,
    deleteSkillGroup,
    fetchCognitiveSkills,
  };

  const ratingProps = {
    isLoading,
    buttonLoading,
    createRatingModal,
    handleCreateRatingModal,
    skillRatingConfigurations,
    createSkillRating,
    deleteRatingModal,
    handleDeleteRatingModal,
    deleteSkillRating,
    editRatingModal,
    handleEditRatingModal,
    editSkillRating,
  };

  const skillsActiveTab = useSelector(selectSkillsActiveTab);
  const [activeTab, setActiveTab] = useState(skillsActiveTab);
  const [reloadForOnboarding, setReload] = useState<boolean>(false);

  const handleReload = () => {
    setReload(true);
    setTimeout(() => {
      setReload(false);
    }, 1000);
  };

  useEffect(() => {
    setActiveTab(skillsActiveTab);
    if (skillsActiveTab >= 0) {
      handleReload();
    }
  }, [skillsActiveTab]);

  return (
    <Box margin="20px 0">
      <InforBubble
        // icon="saf-information"
        img={Chat}
        header="Explainer"
        info="Skills are sets of physical and behavioural attributes each student is assessed on."
      />
      <Spacer space={30} />
      {reloadForOnboarding ? (
        <Box pad="150px 0">
          <Loader color={Theme.PrimaryColor} section />
        </Box>
      ) : (
        <Tabs
          mode="segmented"
          highlightColor={Theme.PrimaryColor}
          color={Theme.PrimaryColor}
          labelColor={Theme.PrimaryColor}
          padContent="40px 0"
          activeTab={activeTab}
        >
          <div
            // @ts-ignore
            label="Skills"
            persist={false}
          >
            <Skillgroup {...skillGroupProps} />
          </div>
          <div
            // @ts-ignore
            label="Rating"
            persist={false}
          >
            <Ratinggroup {...ratingProps} />
          </div>
        </Tabs>
      )}
    </Box>
  );
};

const mapStateToProps = createStructuredSelector({
  isLoading: selectIsLoading,
  buttonLoading: selectButtonLoading,
  addingSkillLoading: selectAddingSkillLoading,
  addSkillGroup: selectAddSkillGroup,
  editSkillGroup: selectEditSkillGroup,
  addSkill: selectAddSkill,
  editSkill: selectEditSkill,
  skillConfigurations: selectSkillConfigurations,
  skillRatingConfigurations: selectSkillRatingConfigurations,
  deleteSkillGroupModal: selectDeleteSkillGroupModal,
  deletingLoading: selectDeletingLoading,
  createRatingModal: selectCreateRatingModal,
  deleteRatingModal: selectDeleteRatingModal,
  editRatingModal: selectEditRatingModal,
});

const mapDispatchToProps = (dispatch) => ({
  fetchCognitiveSkills: () => dispatch(fetchCognitiveSkillsStart()),
  setAddSkillgroup: (addSkillGroup) => dispatch(setAddSkillgroupAction(addSkillGroup)),
  setAddSkill: (addSkill) => dispatch(setAddSkillAction(addSkill)),
  createSkillGroup: (data) => dispatch(createSkillGroupStart(data)),
  createSkill: (data) => dispatch(createSkillStart(data)),
  updateSkillGroup: (data, id) => dispatch(updateSkillGroupStart(data, id)),
  updateSkill: (data, id) => dispatch(updateSkillStart(data, id)),
  setEditGroupSkill: (editSkillGroup) => dispatch(setEditSkillGroupAction(editSkillGroup)),
  setEditSkill: (editSkill) => dispatch(setEditSkillAction(editSkill)),
  deleteSkill: (id, skillId) => dispatch(deleteSkillStart(id, skillId)),
  handleDeleteModal: (deleteSkillGroupModal) =>
    dispatch(handleDeleteModalAction(deleteSkillGroupModal)),
  deleteSkillGroup: (id) => dispatch(deleteSkillGroupStart(id)),
  handleCreateRatingModal: (createRatingModal) =>
    dispatch(handleCreateRatingModalAction(createRatingModal)),
  createSkillRating: (data) => dispatch(createSkillRatingStart(data)),
  editSkillRating: (data) => dispatch(editSkillRatingStart(data)),
  handleDeleteRatingModal: (deleteRatingModal) =>
    dispatch(handleDeleteRatingModalAction(deleteRatingModal)),
  deleteSkillRating: (id) => dispatch(deleteSkillRatingStart(id)),
  handleEditRatingModal: (editRatingModal) =>
    dispatch(handleEditRatingModalAction(editRatingModal)),
});

export default connect(mapStateToProps, mapDispatchToProps)(CognitiveAssessment);
