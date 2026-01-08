import {
  Badge,
  Box,
  Button,
  DropDown,
  Loader,
  MultiTooltip,
  MultiTooltiptext,
  Notify,
  Table,
  Text,
} from '@flexisaf/flexibull2';
import EmptyFolder from 'assets/emptyFolder.svg';
import DragElement, { DragTable, DragTableHeader } from 'components/DragElement';
import { CustomEmptyState } from 'components/EmptyState';
import JoyrideComponent from 'components/onboarding/joyride';
import { Theme } from 'config/theme';
import useCreateBulkClassLevel from 'general-hooks/useCreateBulkClassLevel';
import usePermissions from 'general-hooks/usePermissions';
import moment from 'moment';
import { Fragment, useEffect, useMemo, useState } from 'react';
import { DragDropContext, Draggable, Droppable } from 'react-beautiful-dnd';
import { connect, useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  classLevelProfileAction,
  createClassLevelStart,
  deleteClassLevelStart,
  editClassLevelStart,
  fetchClassLevelStart,
  fetchLevelsAndArmsStart,
  handleClassLevelDataAction,
  handleCreateClassLevelAction,
  handleDeactivateClassLevelModal,
  handleDeleteClassLevelAction,
  handleEditLevelAction,
  resetModalAction,
} from 'redux/configuration/actions';
import {
  selectArm,
  selectButtonLoading,
  selectClassLevelData,
  selectClassLevelsList,
  selectCreateModal,
  selectCurrentTerm,
  selectDataLoading,
  selectDeactivateModal,
  selectDeleteModal,
  selectEdit,
  selectEditData,
  selectLevelDataLoading,
  selectListOfClassLevelsWithArms,
  selectTotal,
} from 'redux/configuration/selector';
import {
  select_safsims_classlevel_create,
  select_safsims_classlevel_delete,
  select_safsims_classlevel_edit,
  select_safsims_classlevel_view,
} from 'redux/privileges/selectors';
import { selectOnboarded } from 'redux/users/selectors';
import { createStructuredSelector } from 'reselect';
import styled from 'styled-components';
import httpClient from 'utils/http-client';
import { PRIVILEGES } from 'utils/privileges';
import { handleError } from 'utils/utils';
import useGetSections from '../levels/hooks/useGetSections';
import ClassLevelTemplate from '../levels/levelTemplate';
import AssignSectionModal from '../levels/modals/assignSectionModal';
import CreateSectionModal from '../levels/modals/createSectionModal';
import DeactivateLevelModal from '../modals/DeactivateLevelModal';
import CreateClassLevel from '../modals/createLevel';
import DeleteClassModal from '../modals/deleteClassModal';

const StyledContainer = styled(Box)`
  border: 1px solid ${(props) => props.theme.PrimaryBorderColor};
  width: 20%;
  padding: 10px;
  margin-right: 20px;
  margin-top: 18px;
  border-radius: 5px;
  height: 100%;
  transition: background-color 0.3s;
`;

const SectionItem = styled(Box)`
  display: flex;
  justify-content: space-between;
  margin: 10px 0;
  background-color: ${(props) => (props.isSelected ? Theme.PrimaryFade : 'transparent')};
  color: ${(props) => (props.isSelected ? Theme.PrimaryColor : Theme.PrimaryFontColor)};
  border-radius: 3px;
  cursor: pointer;
  position: relative;
  padding: 10px;

  &:hover .icons {
    opacity: 1;
  }
`;

const InforBubble = styled.div`
  border-radius: ${Theme.SecondaryRadius};
  background-color: ${(props) => props.bgColor};
  padding: 10px;
  display: flex;
  justify-content: space-between;
  margin: ${(props) => props.margin};
`;

const Icons = styled(Box)`
  display: flex;
  opacity: 0;
  transition: opacity 0.3s;
  position: absolute;
  right: 10px;
  top: 50%;
  transform: translateY(-50%);
  z-index: 2;
`;

const IconBox = styled(Box)`
  // margin-left: 10px;
  cursor: pointer;
  z-index: 2;
`;

const ArrowIcon = styled(Box)`
  //margin-left: 10px;
  display: ${(props) => (props.isSelected ? 'inline' : 'none')};
  position: absolute;
  right: 0;
  top: 50%;
  transform: translateY(-50%);
  z-index: 1;
`;

const columns = [
  {
    title: 'Level Order',
    dataIndex: 'class_order',
    key: 'class_order',
  },
  {
    title: 'Level Name',
    dataIndex: 'class_name',
    key: 'class_name',
  },
  {
    title: 'Level Short Name',
    dataIndex: 'class_code',
    key: 'class_code',
  },
  {
    title: 'No. of arms',
    dataIndex: 'no_of_arms',
    key: 'no_of_arms',
  },
  {
    title: 'Date Created',
    dataIndex: 'date_created',
    key: 'date_created',
  },
  {
    title: 'Status',
    dataIndex: 'status',
    key: 'status',
  },
  {
    title: 'Actions',
    dataIndex: '',
    key: 'operations',
  },
];

const columns2 = [
  {
    title: 'Promotion Order',
    dataIndex: 'promotion_order',
    key: 'promotion_order',
  },
  {
    title: 'Level Name',
    dataIndex: 'class_name',
    key: 'class_name',
  },
  {
    title: 'Level Short Name',
    dataIndex: 'class_code',
    key: 'class_code',
  },
  {
    title: 'Level Type',
    dataIndex: 'level_type',
    key: 'level_type',
  },
  {
    title: 'No. of arms',
    dataIndex: 'no_of_arms',
    key: 'no_of_arms',
  },
  {
    title: 'Date Created',
    dataIndex: 'date_created',
    key: 'date_created',
  },
  {
    title: 'Status',
    dataIndex: 'status',
    key: 'status',
  },
  {
    title: 'Actions',
    dataIndex: '',
    key: 'operations',
  },
];

const step1 = [
  {
    target: '.first_step',
    content: 'Click on this button to use our already defined class level templates',
    disableBeacon: true,
  },
  {
    target: '.second_step',
    content: 'Click on this action button to create class level manually',
    disableBeacon: true,
  },
];

const step2 = [
  {
    target: '.first_step',
    content: 'Click on this button to add a new class level',
    disableBeacon: true,
  },
  {
    target: '.third_step',
    content: 'You can also click on this button to add a new class level',
    disableBeacon: true,
  },
];

const ClassLevel = ({
  createClassLevel,
  deleteModal,
  handleCreateModal,
  handleDeleteModal,
  createModal,
  buttonLoading,
  classLevelData,
  handleClassLevelData,
  handleEditAction,
  edit,
  editClassLevel,
  deleteClassLevel,
  editData,
  resetModals,
  arm,
  classlevelView,
  classlevelCreate,
  classlevelEdit,
  classlevelDelete,
  classLevelProfile,
  currentTerm,
  fetchLevelsWithArm,
  levelDataLoading,
  listOfClassLevelsWithArms,
  classLevelsList,
  fetchClassLevel,
  handleDeactivateModal,
  deactivateModal,
}) => {
  const CreateModalProps = {
    listOfClassLevelsWithArms,
    buttonLoading,
    createClassLevel,
    editData,
    edit,
    editClassLevel,
    resetModals,
    createModal,
    classLevelsList,
  };

  const onboarded = useSelector(selectOnboarded);

  const { checkPermission } = usePermissions();
  const classLevelEdit_P = useMemo(
    () => checkPermission(PRIVILEGES.CLASS_LEVEL_EDIT),
    [checkPermission],
  );

  const classLevelCreate_P = useMemo(
    () => checkPermission(PRIVILEGES.CLASS_LEVEL_CREATE),
    [checkPermission],
  );

  const levelTypes = useMemo(
    () => [
      {
        title: 'Normal Level',
        value: false,
      },
      {
        title: 'Combined Level',
        value: null,
      },
      {
        title: 'Early Years Level',
        value: true,
      },
    ],
    [],
  );

  useEffect(() => {
    if (currentTerm?.length) {
      fetchLevelsWithArm(currentTerm);
    }
    fetchClassLevel();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const history = useNavigate();
  const dispatch = useDispatch();

  const ClassLevels = classLevelsList
    ?.map((level, index) => {
      const arms = currentTerm
        ? listOfClassLevelsWithArms?.find((l) => l.id === level.id)?.arms?.length
        : 0;
      const levelType = levelTypes.find((item) => item.value === level.early_years);
      return {
        ...level,
        sn: level.id,
        class_order: level.class_order,
        class_name: level.name,
        class_code: level.short_name,
        level_type: levelType.title,
        no_of_arms: arms,
        date_created: moment(level.date_created).format('YYYY-MM-DD'),
        status: level.active_status,
        section: level.section,
      };
    })
    .sort((a, b) => a.class_order - b.class_order);

  const [levels, setLevels] = useState(ClassLevels);
  const [modal, setModal] = useState(false);
  const [sectionModal, setSectionModal] = useState(false);
  const [assignSectionModal, setAssignSectionModal] = useState(false);
  const [isEditSection, setIsEditSection] = useState(false);
  const [sectionData, setSectionData] = useState({});
  const [levelData, setLevelData] = useState({});

  const { buttonLoader, classLevelRequestList, success } = useCreateBulkClassLevel(() =>
    setModal(false),
  );

  const { sections, refetchSections } = useGetSections();

  useEffect(() => {
    setLevels(ClassLevels);
  }, [classLevelsList]);

  const handleViewClassProfile = (id) => {
    const level = listOfClassLevelsWithArms?.filter((item) => {
      return item.id === id;
    })[0];
    classLevelProfile(level);
    handleClassLevelData(level);
    history(`/class-level/${level?.id}`);
  };

  const handleMenu = (id) => {
    const level = classLevelsList?.find((item) => item.id === id);
    return [
      {
        label: 'View Class Level',
        iconLeft: 'saf-eye',
        privilege: true,
        onClick: () => handleViewClassProfile(id),
      },
      {
        label: 'Edit Class Level',
        iconLeft: 'saf-edit-2',
        onClick: () => handleEdit(id),
        privilege: classLevelEdit_P,
      },
      {
        label: 'Move to section',
        iconLeft: 'saf-programming-arrow',
        onClick: () => handleMovetoSection(id),
        privilege: classLevelEdit_P,
      },
      {
        label:
          level?.active_status === 'ACTIVE' ? 'Deactivate Class Level' : 'Activate Class Level',
        iconLeft: 'saf-info-circle',
        onClick: () => handleDeactivate(id),
        privilege: classLevelEdit_P,
      },
    ].filter(({ privilege }) => privilege === true);
  };

  const handleEdit = (id) => {
    const level = classLevelsList?.filter((item) => {
      return item.id === id;
    })[0];
    handleEditAction(level);
  };

  const handleEditSection = (id) => {
    const section = sections?.find((section) => section?.id === id);
    setSectionData(section);
    setSectionModal(true);
    setIsEditSection(true);
  };

  const handleMovetoSection = (id) => {
    const level = classLevelsList?.find((item) => {
      return item.id === id;
    });
    setLevelData(level);
    setAssignSectionModal(true);
  };

  const handleDeactivate = (id) => {
    const level = classLevelsList?.find((item) => item.id === id);
    const data = {
      ...level,
      active_status: level?.active_status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE',
    };
    handleClassLevelData(data);
    handleDeactivateModal(!deactivateModal);
  };

  const handleDelete = (id) => {
    const level = classLevelsList?.filter((item) => {
      return item.id === id;
    })[0];

    handleClassLevelData(level);
    handleDeleteModal(!deleteModal);
  };

  const [savingRearrangement, setSavingRearrangement] = useState(false);
  const [rearrangeLevels, setRearrangeLevels] = useState(false);

  const handleBatchUpdate = async (newArray) => {
    setSavingRearrangement(true);
    try {
      const payload = classLevelsList?.map((item) => ({
        ...item,
        class_order: newArray.find((x) => x.sn === item.id)?.class_order,
      }));
      await httpClient.put('/class-levels/batch', payload);
      dispatch(fetchClassLevel());
      Notify('Class order updated.', { status: 'success' });
      setRearrangeLevels(false);
      setSavingRearrangement(false);
    } catch (error) {
      setSavingRearrangement(false);
      handleError(error);
    }
  };

  const onDragEnd = (result) => {
    if (!result.destination) return;
    const items = Array.from(levels);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);
    const payload = items.map((item, index) => ({
      ...item,
      class_order: index + 1,
    }));
    setLevels(payload);

    if (!sections?.length) {
      handleBatchUpdate(payload);
    }
  };

  const [selectedSection, setSelectedSection] = useState(sections?.[0]?.id || 'ALL');

  useEffect(() => {
    if (sections?.length > 0) {
      setSelectedSection(sections?.[0]?.id);
    }
  }, [sections]);

  const handleSectionClick = (id) => {
    setSelectedSection(id);
  };

  const filteredLevels =
    selectedSection === 'ALL'
      ? levels?.filter((item) => !item?.section)
      : levels?.filter((level) => level?.section?.id === selectedSection);

  const handleSaveRearrangement = () => {
    handleBatchUpdate(levels);
  };

  return (
    <>
      <Box>
        <JoyrideComponent steps={ClassLevels.length ? step1 : step2} />
        {!rearrangeLevels && (
          <Box margin="0 0 20px">
            <Box display="flex" style={{ justifyContent: 'flex-end', gap: '0 16px' }}>
              {sections?.length ? (
                <DropDown
                  label={
                    <Button
                      color={Theme.PrimaryFade}
                      fontColor={Theme.PrimaryGrey}
                      pad="0 10px"
                      icon={<i className="saf-braille" />}
                    />
                  }
                  menuAlign="bottom right"
                  menuList={[
                    {
                      label: 'Rearrange levels',
                      iconLeft: 'saf-programming-arrows',
                      privilege: true,
                      onClick: () => setRearrangeLevels(true),
                    },
                  ]}
                />
              ) : null}
              {classLevelCreate_P && (
                <Button
                  pale
                  color={Theme.PrimaryGrey}
                  fontColor={Theme.PrimaryFontColor}
                  onClick={() => setSectionModal(true)}
                >
                  Create Level Section
                </Button>
              )}
              {classLevelCreate_P && (
                <MultiTooltip>
                  <Button
                    color={Theme.PrimaryYellow}
                    fontColor={Theme.PrimaryFontColor}
                    onClick={() => setModal(true)}
                    style={{ width: 'fit-content' }}
                    className="first_step"
                  >
                    Create Level with Template
                  </Button>
                  <MultiTooltiptext leftEnd>
                    <Text>Select from our already define templates to make things faster</Text>
                  </MultiTooltiptext>
                </MultiTooltip>
              )}
              {classLevelCreate_P && (
                <Button className="second_step" onClick={() => handleCreateModal(!createModal)}>
                  Create Level
                </Button>
              )}
            </Box>
          </Box>
        )}

        {rearrangeLevels && (
          <InforBubble bgColor="#EEDEFE" margin="0 0 20px 0">
            <Box display="flex" width="80%" style={{ alignItems: 'center' }}>
              <Box>
                <Text size={Theme.H3}>
                  {' '}
                  <i className="saf-message" />{' '}
                </Text>
              </Box>
              <Box margin="0 0 0 15px">
                <Text block>
                  <span style={{ fontWeight: '700' }}>Rearrange Class Level</span> by dragging and
                  dropping each class level in their respective promotion order
                </Text>
              </Box>
            </Box>
            <Box display="flex" style={{ justifyContent: 'flex-end', gap: '0 16px' }}>
              <Button
                color={Theme.PrimaryBackground}
                fontColor={Theme.PrimaryFontColor}
                onClick={() => {
                  setLevels(ClassLevels);
                  setRearrangeLevels(false);
                }}
              >
                Cancel
              </Button>
              <Button
                color={Theme.PrimaryFontColor}
                onClick={() => handleSaveRearrangement()}
                progress={savingRearrangement}
                disabled={savingRearrangement}
              >
                Save rearrangement
              </Button>
            </Box>
          </InforBubble>
        )}

        <Box>
          {levelDataLoading ? (
            <Box pad="150px 0">
              <Loader color={Theme.PrimaryColor} section />
            </Box>
          ) : (
            <Fragment>
              {ClassLevels.length ? (
                <Box style={{ display: 'flex', justifyContent: 'space-between' }}>
                  {sections?.length && !rearrangeLevels ? (
                    <StyledContainer>
                      <Box style={{ padding: '10px 0 0 10px' }}>
                        <Text color={Theme.PrimaryGrey}>CLASS SECTION</Text>
                      </Box>

                      {sections?.map((section) => (
                        <SectionItem
                          key={section?.id}
                          isSelected={selectedSection === section?.id}
                          onClick={() => handleSectionClick(section?.id)}
                        >
                          <Text>{section?.title}</Text>
                          <Icons className="icons">
                            <IconBox onClick={() => handleEditSection(section?.id)}>
                              <i className="saf-edit-2" />
                            </IconBox>
                          </Icons>
                          <ArrowIcon isSelected={selectedSection === section?.id}>
                            <i className="saf-arrow-right-3" />
                          </ArrowIcon>
                        </SectionItem>
                      ))}
                      <SectionItem
                        isSelected={selectedSection === 'ALL'}
                        onClick={() => handleSectionClick('ALL')}
                      >
                        <Text>Unassigned</Text>
                        <ArrowIcon isSelected={selectedSection === 'ALL'}>
                          <i className="saf-arrow-right-3" />
                        </ArrowIcon>
                      </SectionItem>
                    </StyledContainer>
                  ) : null}
                  {levels?.length && (rearrangeLevels || !sections?.length) ? (
                    <Box style={{ width: sections?.length && !rearrangeLevels ? '80%' : '100%' }}>
                      <DragDropContext onDragEnd={onDragEnd}>
                        <Droppable droppableId="droppable">
                          {(provided) => {
                            return (
                              <DragTable {...provided.droppableProps} ref={provided.innerRef}>
                                <DragTableHeader>
                                  <div className="drag-icon_header" />
                                  {columns2 &&
                                    columns2.map((elem, index) => {
                                      delete elem.class_order;
                                      return (
                                        <div
                                          className="data_col_header"
                                          key={elem.key ? elem.key : index}
                                        >
                                          {elem.title}
                                        </div>
                                      );
                                    })}
                                </DragTableHeader>

                                {levels?.map((elem, index) => {
                                  return (
                                    <Draggable key={elem.sn} draggableId={elem.sn} index={index}>
                                      {(provided, snapshot) => {
                                        return (
                                          <DragElement
                                            provided={provided}
                                            snapshot={snapshot}
                                            elem={elem}
                                            handleTitleClick={(id) => handleViewClassProfile(id)}
                                            handleMenu={handleMenu}
                                          />
                                        );
                                      }}
                                    </Draggable>
                                  );
                                })}
                              </DragTable>
                            );
                          }}
                        </Droppable>
                      </DragDropContext>
                    </Box>
                  ) : (
                    <Fragment>
                      {filteredLevels?.length ? (
                        <Box
                          style={{
                            width: sections?.length && !rearrangeLevels ? '80%' : '100%',
                            margin: '0',
                          }}
                        >
                          <Table naked striped cellPad="12px 15px">
                            <table>
                              <thead>
                                <tr>
                                  {columns2 &&
                                    columns2.map((elem, index) => {
                                      return (
                                        <th key={elem.key ? elem.key : index}>{elem.title}</th>
                                      );
                                    })}
                                </tr>
                              </thead>
                              <tbody>
                                {filteredLevels?.map((elem, index) => {
                                  return (
                                    <tr key={index}>
                                      <td key="promotion_order" data-label="promotion_order">
                                        {elem.class_order}
                                      </td>
                                      <td key="class_name" data-label="class_name">
                                        {' '}
                                        <span
                                          onClick={() => handleViewClassProfile(elem?.id)}
                                          style={{ cursor: 'pointer', color: Theme.PrimaryBlue }}
                                        >
                                          {elem.class_name}
                                        </span>
                                      </td>
                                      <td key="class_code" data-label="class_code">
                                        {elem.class_code}
                                      </td>
                                      <td key="level_type" data-label="level_type">
                                        {elem.level_type}
                                      </td>
                                      <td key="no_of_arms" data-label="no_of_arms">
                                        {elem.no_of_arms}
                                      </td>
                                      <td key="date_created" data-label="date_created">
                                        {elem.date_created}
                                      </td>
                                      <td key="status" data-label="status">
                                        {elem?.active_status === 'ACTIVE' ? (
                                          <Badge color={Theme.PrimaryGreen} label="active" />
                                        ) : (
                                          <Badge color={Theme.PrimaryRed} label="inactive" />
                                        )}
                                      </td>
                                      <td key="action" data-label="action">
                                        <DropDown
                                          label={
                                            <Box
                                              round
                                              background={Theme.PrimaryFade}
                                              fontColor={Theme.PrimaryGrey}
                                              pad="2px 5px"
                                            >
                                              <i className="saf-more" />
                                            </Box>
                                          }
                                          className="third_step"
                                          menuAlign="bottom right"
                                          menuList={handleMenu(elem?.id)}
                                        />
                                      </td>
                                    </tr>
                                  );
                                })}
                              </tbody>
                            </table>
                          </Table>
                        </Box>
                      ) : (
                        <CustomEmptyState
                          image={EmptyFolder}
                          title="There are currently no class levels assigned to this section."
                        />
                      )}
                    </Fragment>
                  )}
                </Box>
              ) : (
                <CustomEmptyState
                  image={EmptyFolder}
                  title="There are currently no records."
                  action={
                    <Box align="center">
                      <Button
                        className="third_step"
                        onClick={() => handleCreateModal(!createModal)}
                      >
                        Create Class Level
                      </Button>
                    </Box>
                  }
                />
              )}
            </Fragment>
          )}
        </Box>

        <CreateClassLevel
          open={createModal}
          close={() => handleCreateModal(false)}
          {...CreateModalProps}
        />
        <CreateSectionModal
          open={sectionModal}
          close={() => setSectionModal(false)}
          refetchSections={refetchSections}
          isEdit={isEditSection}
          sectionData={sectionData}
        />
        <AssignSectionModal
          open={assignSectionModal}
          close={() => setAssignSectionModal(false)}
          sections={sections}
          levelData={levelData}
          fetchClassLevel={() => fetchClassLevel()}
        />
        <DeleteClassModal
          open={deleteModal}
          close={() => handleDeleteModal(false)}
          data={classLevelData}
          deleteClassLevel={() => deleteClassLevel(classLevelData.id)}
          buttonLoading={buttonLoading}
          resetModal={resetModals}
          arm={arm}
        />
        <DeactivateLevelModal
          open={deactivateModal}
          close={() => handleDeactivateModal(false)}
          data={classLevelData}
          resetModal={resetModals}
          buttonLoading={buttonLoading}
          deactivateClassLevel={() => editClassLevel(classLevelData)}
        />
        <ClassLevelTemplate
          open={modal}
          close={() => setModal(false)}
          classLevelRequestList={classLevelRequestList}
          buttonLoading={buttonLoader}
          success={success}
          fetchClassLevel={() => fetchClassLevel()}
          existingClassLevels={classLevelsList}
        />
      </Box>
    </>
  );
};

const mapStateToProps = createStructuredSelector({
  buttonLoading: selectButtonLoading,
  deleteModal: selectDeleteModal,
  createModal: selectCreateModal,
  dataloading: selectDataLoading,
  classLevelData: selectClassLevelData,
  edit: selectEdit,
  editData: selectEditData,
  total: selectTotal,
  arm: selectArm,
  classlevelView: select_safsims_classlevel_view,
  classlevelCreate: select_safsims_classlevel_create,
  classlevelEdit: select_safsims_classlevel_edit,
  classlevelDelete: select_safsims_classlevel_delete,
  currentTerm: selectCurrentTerm,
  levelDataLoading: selectLevelDataLoading,
  listOfClassLevelsWithArms: selectListOfClassLevelsWithArms,
  classLevelsList: selectClassLevelsList,
  deactivateModal: selectDeactivateModal,
});

const mapDispatchToProps = (dispatch) => ({
  createClassLevel: (data) => dispatch(createClassLevelStart(data)),
  fetchClassLevel: () => dispatch(fetchClassLevelStart()),
  handleCreateModal: (createModal) => dispatch(handleCreateClassLevelAction(createModal)),
  handleDeleteModal: (deleteModal) => dispatch(handleDeleteClassLevelAction(deleteModal)),
  handleClassLevelData: (classLevelData) => dispatch(handleClassLevelDataAction(classLevelData)),
  handleEditAction: (editData) => dispatch(handleEditLevelAction(editData)),
  editClassLevel: (data) => dispatch(editClassLevelStart(data)),
  deleteClassLevel: (data) => dispatch(deleteClassLevelStart(data)),
  classLevelProfile: (data) => dispatch(classLevelProfileAction(data)),
  resetModals: () => dispatch(resetModalAction()),
  fetchLevelsWithArm: (termId) => dispatch(fetchLevelsAndArmsStart(termId)),
  handleDeactivateModal: (deactivateModal) =>
    dispatch(handleDeactivateClassLevelModal(deactivateModal)),
});

export default connect(mapStateToProps, mapDispatchToProps)(ClassLevel);
