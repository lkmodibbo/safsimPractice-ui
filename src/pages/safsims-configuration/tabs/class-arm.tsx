import {
  Box,
  Button,
  DropDown,
  Grid,
  Loader,
  MultiTooltip,
  MultiTooltiptext,
  Table,
  Text,
} from '@flexisaf/flexibull2';
import { Wrapper } from 'components/filterWrapper/wrapper';
import { Theme } from 'config/theme';
import moment from 'moment';
import { Fragment, useEffect, useMemo, useState } from 'react';
import { connect } from 'react-redux';
import {
  selectArm,
  selectButtonLoading,
  selectClassArmData,
  selectClassArmList,
  selectClassLevelsList,
  selectCurrentSession,
  selectCurrentTerm,
  selectDataLoading,
  selectDeleteArmModal,
  selectDeleteModal,
  selectEditArm,
  selectListOfArms,
  selectModal,
  selectSessionsInfo,
  selectTermInfo,
  selectTotalArms,
} from 'redux/configuration/selector';
import { createStructuredSelector } from 'reselect';
import CreateArm from '../modals/createArmModal';

import {
  createArmStart,
  deleteArmStart,
  editArmStart,
  fetchAllArmsStart,
  fetchClassInfoStart,
  fetchClassLevelStart,
  getSessionStart,
  getTermStart,
  handleArmDataAction,
  handleCreateArmAction,
  handleDeleteArmModalAction,
  handleDeleteClassLevelAction,
  handleEditArmAction,
  resetModalAction,
  viewClassProfile,
} from 'redux/configuration/actions';

import EmptyFolder from 'assets/emptyFolder.svg';
import { Badge } from 'components/Badge';
import { CustomEmptyState } from 'components/EmptyState';
import JoyrideComponent from 'components/onboarding/joyride';
import PermissionChecker from 'components/permissionChecker';
import useCreateBulkClassArm from 'general-hooks/useCreateBulkArms';
import usePermissions from 'general-hooks/usePermissions';
import { useNavigate } from 'react-router-dom';
import { PRIVILEGES } from 'utils/privileges';
import ArmCreationTemplate from '../arms/armTemplate';
import DeleteClassModal from '../modals/deleteClassModal';
import { ColumnProps, StepProps } from './interfaces';

const columns: ColumnProps[] = [
  {
    title: 'Arm Name',
    dataIndex: 'arm_name',
    key: 'arm_name',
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

const pageOptions = [
  { value: 10, label: '10 Rows' },
  { value: 20, label: '20 Rows' },
  { value: 50, label: '50 Rows' },
];

const step1: StepProps[] = [
  {
    target: '.first_step',
    content: 'Click on this button to use our already defined class arm templates',
    disableBeacon: true,
  },
  {
    target: '.second_step',
    content: 'Click on this action button to create class arm manually',
    disableBeacon: true,
  },
];

const step2: StepProps[] = [
  {
    target: '.third_step',
    content: 'Click on this action button to see options to edit or delete a class arm',
    disableBeacon: true,
  },
];

const ClassArm = ({
  dataloading,
  modal,
  totalArms,
  editArm,
  classArmList,
  fetchClassInfo,
  handleCreateModal,
  editArmEffect,
  buttonLoading,
  deleteArm,
  arm,
  handleArmData,
  resetModal,
  handleDeleteArmModal,
  deleteArmModal,
  handleEditArm,
  classLevelsList,
  fetchClassLevel,
  createArm,
  fetchTerm,
  termInfo,
  sessionsInfo,
  getSessions,
  handleViewClassProfile,
  currentSession,
  currentTerm,
  fetchArms,
  listOfArms,
}) => {
  const [termID, setTermID] = useState(currentTerm);
  const [sessionId, setSessionId] = useState(currentSession);
  const [term, setTerm] = useState([]);
  const [classArmData, setClassArmData] = useState({} as Record<string, any>);
  const [templateModal, setModal] = useState<boolean>(false);

  useEffect(() => {
    fetchClassLevel();
    getSessions();
    fetchTerm();
    fetchArms();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const { buttonLoader, createArmRequestList, success } = useCreateBulkClassArm(() =>
    setModal(false),
  );

  const history = useNavigate();

  const Arms = listOfArms.map((item) => {
    return {
      id: item.id,
      arm_name: item.name,
      date_created: moment(item.date_created).format('YYYY-MM-DD'),
      status: item.active_status,
    };
  });

  const { arm_dto, class_level_dto, term_dto } = classArmData;
  const session_Id = term_dto ? term_dto.session?.session_id : '';
  const term_Id = term_dto ? term_dto.term_pk?.term_id : '';

  const createArmsProps = {
    buttonLoading,
    editArm,
    createArm,
    classArmList,
    editArmEffect,
    classArmData,
    classLevelsList,
    sessionsInfo,
    termInfo,
    resetModal,
    modal,
  };

  const { checkPermission } = usePermissions();
  const createArm_P = useMemo(() => checkPermission(PRIVILEGES.ARM_CREATE), [checkPermission]);

  const editArm_P = useMemo(() => checkPermission(PRIVILEGES.ARM_EDIT), [checkPermission]);

  const deleteArm_P = useMemo(() => checkPermission(PRIVILEGES.ARM_DELETE), [checkPermission]);

  const handleMenu = (id) => {
    return [
      {
        label: 'Edit Arm',
        iconLeft: 'saf-edit-2',
        onClick: () => handleEdit(id),
        privilege: editArm_P,
      },
      {
        label: 'Delete Arm',
        iconLeft: 'saf-trash',
        onClick: () => handleDelete(id),
        privilege: deleteArm_P,
        color: Theme.PrimaryRed,
      },
    ].filter(({ privilege }) => privilege === true);
  };

  const handleDelete = (id: string) => {
    const Arm = listOfArms.filter((arm) => {
      return arm.id === id;
    })[0];
    setClassArmData(Arm);
    handleDeleteArmModal(!deleteArmModal);
  };

  const handleEdit = (id: string) => {
    const Arm = listOfArms.filter((arm) => {
      return arm.id === id;
    })[0];
    handleEditArm(Arm);
    setClassArmData(Arm);
  };

  const handleClassInfo = (id: string) => {
    const Arm = listOfArms.filter((arm) => {
      return arm.id === id;
    })[0];
    handleViewClassProfile(Arm);
    const armId = Arm?.id;
    history(`/class-arm/${armId}`);
  };

  const handleClose = () => {
    setClassArmData({});
    handleCreateModal(false);
    handleDeleteArmModal(false);
  };

  const handleCreate = () => {
    setClassArmData({});
    handleCreateModal(!modal);
  };

  return (
    <>
      <Wrapper
        render={(
          handlePagination,
          changePageSize,
          currentPage,
          pageSize,
          filter,
          allFilters,
          removeTag,
        ) => {
          return (
            <Box>
              <JoyrideComponent steps={Arms.length ? step1 : step2} />
              <Box margin="0 0 18px 0">
                <Grid default="minmax(auto, 400px) auto max-content max-content">
                  <Box />

                  <Box />
                  <MultiTooltip>
                    <Button
                      color={Theme.PrimaryYellow}
                      fontColor={Theme.PrimaryFontColor}
                      className="first_step"
                      onClick={() => setModal(true)}
                    >
                      Use Template
                    </Button>
                    <MultiTooltiptext leftEnd>
                      <Text>Select from our already define templates to make things faster</Text>
                    </MultiTooltiptext>
                  </MultiTooltip>
                  <PermissionChecker permission={createArm_P}>
                    <Button className="second_step" onClick={handleCreate}>
                      Create Arm
                    </Button>
                  </PermissionChecker>
                </Grid>
              </Box>
              <Box>
                {dataloading ? (
                  <Box pad="150px 0">
                    <Loader color={Theme.PrimaryColor} section />
                  </Box>
                ) : (
                  <Fragment>
                    {Arms.length ? (
                      <Fragment>
                        <Table naked striped cellPad="12px 15px" style={{ marginBottom: '-150px' }}>
                          <table>
                            <thead>
                              <tr>
                                {columns &&
                                  columns.map((elem, index) => {
                                    return <th key={elem.key ? elem.key : index}>{elem.title}</th>;
                                  })}
                              </tr>
                            </thead>
                            <tbody>
                              {Arms.map((elem, index) => {
                                const status = elem.status;
                                const id = elem.id;

                                delete elem.status;
                                delete elem.id;

                                return (
                                  <tr key={index}>
                                    {Object.keys(elem).map((entry, index) => {
                                      return (
                                        <td key={index} data-label={entry}>
                                          {entry === 'arm_name'
                                            ? elem[entry] === '.'
                                              ? 'No Arm'
                                              : elem[entry]
                                            : elem[entry]}
                                        </td>
                                      );
                                    })}
                                    <td key="status" data-label="status">
                                      {status === 'ACTIVE' ? (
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
                                        menuList={handleMenu(id)}
                                      />
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </Table>
                        <Box pad="20px" margin="20px 0 0 0">
                          {/* <FlexiPagination
                                    pageCounts={pageOptions}
                                    itemsDisplayed
                                /> */}
                        </Box>
                      </Fragment>
                    ) : (
                      <CustomEmptyState
                        image={EmptyFolder}
                        title="There are currently no records."
                        action={
                          <PermissionChecker permission={createArm_P}>
                            <Box align="center">
                              <Button onClick={() => handleCreateModal(!modal)}>Create Arm</Button>
                            </Box>
                          </PermissionChecker>
                        }
                      />
                    )}
                  </Fragment>
                )}
              </Box>

              <CreateArm open={modal} close={handleClose} allArms={Arms} {...createArmsProps} />

              <DeleteClassModal
                open={deleteArmModal}
                close={handleClose}
                arm={arm}
                data={classArmData}
                deleteClassLevel={() => deleteArm(classArmData.id)}
                buttonLoading={buttonLoading}
                resetModal={resetModal}
              />

              <ArmCreationTemplate
                open={templateModal}
                close={() => setModal(false)}
                loading={buttonLoader}
                createArmRequestList={createArmRequestList}
                success={success}
                fetchArms={() => fetchArms()}
                allArms={Arms}
              />
            </Box>
          );
        }}
      />
    </>
  );
};

const mapStateToProps = createStructuredSelector({
  buttonLoading: selectButtonLoading,
  modal: selectModal,
  dataloading: selectDataLoading,
  classArmData: selectClassArmData,
  editArm: selectEditArm,
  totalArms: selectTotalArms,
  classArmList: selectClassArmList,
  arm: selectArm,
  deleteModal: selectDeleteModal,
  deleteArmModal: selectDeleteArmModal,
  classLevelsList: selectClassLevelsList,
  termInfo: selectTermInfo,
  sessionsInfo: selectSessionsInfo,
  currentSession: selectCurrentSession,
  currentTerm: selectCurrentTerm,
  listOfArms: selectListOfArms,
});

const mapDispatchToProps = (dispatch) => ({
  fetchArms: (data) => dispatch(fetchAllArmsStart(data)),
  handleCreateModal: (modal) => dispatch(handleCreateArmAction(modal)),
  deleteArm: (id) => dispatch(deleteArmStart(id)),
  handleArmData: (classArmData) => dispatch(handleArmDataAction(classArmData)),
  resetModal: () => dispatch(resetModalAction()),
  handleDeleteModal: (deleteModal) => dispatch(handleDeleteClassLevelAction(deleteModal)),
  handleDeleteArmModal: (deleteArmModal) => dispatch(handleDeleteArmModalAction(deleteArmModal)),
  handleEditArm: (classArmData) => dispatch(handleEditArmAction(classArmData)),
  editArmEffect: (data) => dispatch(editArmStart(data)),
  fetchClassLevel: (data) => dispatch(fetchClassLevelStart(data)),
  createArm: (data) => dispatch(createArmStart(data)),
  fetchClassInfo: (termId, sessionId, classLevelId) =>
    dispatch(fetchClassInfoStart(termId, sessionId, classLevelId)),
  fetchTerm: (data) => dispatch(getTermStart(data)),
  getSessions: (data) => dispatch(getSessionStart(data)),
  handleViewClassProfile: (classInfo) => dispatch(viewClassProfile(classInfo)),
});

export default connect(mapStateToProps, mapDispatchToProps)(ClassArm);
