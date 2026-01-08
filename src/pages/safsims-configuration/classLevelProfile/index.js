import { Box, Button, Grid, Loader, PageTitle, Tabs, Text } from '@flexisaf/flexibull2';
import BannerCard from 'components/BannerCard';
import BreadCrumbs from 'components/breadcrumb';
import { Theme } from 'config/theme';
import { useEffect, useMemo } from 'react';
import { connect } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import {
  classLevelProfileAction,
  deleteClassLevelStart,
  editClassLevelStart,
  fetchClassInformationByArmIDStart,
  handleClassLevelDataAction,
  handleCreateClassLevelAction,
  handleDeactivateClassLevelModal,
  handleDeleteClassLevelAction,
  handleEditLevelAction,
  resetModalAction,
  viewClassProfile,
} from 'redux/configuration/actions';
import {
  selectButtonLoading,
  selectClassLevelProfileData,
  selectClassLevelsList,
  selectCreateModal,
  selectCurrentSession,
  selectCurrentTerm,
  selectCurrentTermUUID,
  selectDataLoading,
  selectDeactivateModal,
  selectDeleteModal,
  selectEdit,
  selectEditData,
} from 'redux/configuration/selector';
import {
  select_safsims_classlevel_create,
  select_safsims_classlevel_delete,
  select_safsims_classlevel_edit,
} from 'redux/privileges/selectors';
import { createStructuredSelector } from 'reselect';
import DeactivateLevelModal from '../modals/DeactivateLevelModal';
import EditClassLevel from '../modals/createLevel';
import DeleteClassModal from '../modals/deleteClassModal';
import ArmsTab from './arms';
import ClassSignature from './classSignature';
import useClassLevel from './hooks/useClassLevel';
import ResultConfigTab from './resultConfig';
import SubjectTab from './subjects';

import usePermissions from 'general-hooks/usePermissions';
import useSchoolType from 'general-hooks/useSchoolType';
import { PRIVILEGES } from 'utils/privileges';
import CreateProjectionConfig from '../classArmProfile/projection/create-projection/create-projection';
import AcademicProfileConfig from './academicProfileConfig/index';

const ClassLevelProfile = ({
  classLevelData,
  classLevelList,
  buttonLoading,
  editClassLevel,
  resetModals,
  createModal,
  handleCreateModal,
  deleteModal,
  handleDeleteModal,
  deleteClassLevel,
  handleEditAction,
  handleViewArmProfile,
  currentSession,
  currentTermUUID,
  currentTerm,
  fetchClassInformationByArmID,
  handleDeactivateModal,
  deactivateModal,
  classLevelProfile,
  handleClassLevelData,
}) => {
  const editModalProps = {
    classLevelList,
    buttonLoading,
    editData: classLevelData,
    edit: true,
    editClassLevel,
    resetModals,
    createModal,
  };

  let history = useNavigate();
  const { isProjection, isScoreAssessment, isAcademicProfileActive } = useSchoolType();

  const { id } = useParams();

  const { checkPermission } = usePermissions();
  const classLevelEdit_P = useMemo(
    () => checkPermission(PRIVILEGES.CLASS_LEVEL_EDIT),
    [checkPermission],
  );

  const { loadingClassLevel, classLevelInfo } = useClassLevel({ id });

  const callback = () => {
    history('/class-level');
  };

  useEffect(() => {
    classLevelProfile(classLevelInfo);
    handleClassLevelData(classLevelInfo);
  }, [classLevelInfo]);

  const handleDeactivate = () => {
    const data = {
      ...classLevelData,
      active_status: classLevelData?.active_status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE',
    };
    classLevelProfile(data);
    handleDeactivateModal(!deactivateModal);
  };

  return (
    <div>
      <Box pad="30px 36px" bgColor={Theme.PrimaryFade}>
        <PageTitle>
          {' '}
          <Text bold title="Class Level Profile" size={Theme.H6}>
            Class Level Profile
          </Text>{' '}
        </PageTitle>
        <BreadCrumbs
          links={[{ path: '/class-level', text: 'Class Level' }]}
          last="Class Level Profile"
        />
        {loadingClassLevel ? (
          <Box pad="150px 0">
            <Loader color={Theme.PrimaryColor} section />
          </Box>
        ) : (
          <>
            <Box>
              <BannerCard>
                <Grid default="minmax(auto, 400px) auto max-content">
                  <Box margin="12px 0 0 0">
                    <Text
                      block
                      bold
                      size="15px"
                      color="#FFF"
                      style={{ margin: '12px 20px 12px 0' }}
                    >
                      {' '}
                      Class Information{' '}
                    </Text>
                    <Text
                      block
                      bold
                      size="38px"
                      color="#FFF"
                      style={{ margin: '12px 20px 12px 0' }}
                    >
                      {classLevelData.short_name}
                    </Text>
                    <Text block size="18px" color="#FFF" style={{ margin: '12px 20px 12px 0' }}>
                      {' '}
                      {classLevelData.name}
                    </Text>
                  </Box>
                  <Box />
                  {classLevelEdit_P ? (
                    <Box>
                      <Box pad="10px 0">
                        <Button
                          block
                          height={50}
                          width={200}
                          color="#FFF"
                          onClick={() => handleEditAction(classLevelData)}
                          fontColor={Theme.PrimaryColor}
                        >
                          {' '}
                          Edit Class Level{' '}
                        </Button>
                      </Box>
                      <Box pad="10px 0">
                        <Button
                          block
                          height={50}
                          width={200}
                          onClick={() => handleDeactivate()}
                          color={Theme.PrimaryRed}
                          fontColor="#FFF"
                        >
                          {' '}
                          {classLevelInfo?.active_status === 'ACTIVE'
                            ? 'Deactivate Class Level'
                            : 'Activate Class Level'}
                        </Button>
                      </Box>
                    </Box>
                  ) : null}
                </Grid>
              </BannerCard>
            </Box>

            <Box margin="45px 0 0 0">
              <Tabs padContent="35px 0 0 0" style={{ position: 'relative' }}>
                <div label="Class Arms" persist={false}>
                  <ArmsTab
                    arms={classLevelData.arms}
                    fetchClassInformationByArmID={fetchClassInformationByArmID}
                    classLevelData={classLevelData}
                    currentSession={currentSession}
                    currentTermUUID={currentTerm}
                    currentTerm={currentTerm}
                  />
                </div>
                {isScoreAssessment && (
                  <div label="Result Configuration" persist={false}>
                    <ResultConfigTab currentTermUUID={currentTerm} canEdit={classLevelEdit_P} />
                  </div>
                )}
                {/* commented out for later use */}
                {isScoreAssessment && (
                  <div
                    label="Subjects"
                    style={{ position: 'absolute', right: '20px', top: '0px' }}
                    persist={false}
                  >
                    <SubjectTab
                      currentTerm={currentTerm}
                      classLevelData={classLevelData}
                      canEdit={classLevelEdit_P}
                    />
                  </div>
                )}

                {isProjection ? (
                  <div label="Projection Configuration" persist={false}>
                    <CreateProjectionConfig />
                  </div>
                ) : null}

                {isAcademicProfileActive ? (
                  <div label="Academic Profile Config" persist={false}>
                    <AcademicProfileConfig classLevelId={id} />
                  </div>
                ) : null}
                {/*  */}
                <div label="Class signature" persist={false}>
                  <ClassSignature classLevelData={classLevelData} />
                </div>
                {/* commented out for later use
                        {/* 
                        <div label="Assessment">
                            <Assessment />
                        </div> */}
              </Tabs>
            </Box>

            <EditClassLevel
              open={createModal}
              close={() => handleCreateModal(false)}
              {...editModalProps}
            />
            <DeleteClassModal
              open={deleteModal}
              close={() => handleDeleteModal(false)}
              data={classLevelData}
              deleteClassLevel={() => deleteClassLevel(classLevelData.id, true, callback)}
              buttonLoading={buttonLoading}
              resetModal={resetModals}
            />
            <DeactivateLevelModal
              open={deactivateModal}
              close={() => handleDeactivateModal(false)}
              data={classLevelData}
              resetModal={resetModals}
              buttonLoading={buttonLoading}
              deactivateClassLevel={() => editClassLevel(classLevelData)}
            />
          </>
        )}
      </Box>
    </div>
  );
};

const mapStateToProps = createStructuredSelector({
  buttonLoading: selectButtonLoading,
  deleteModal: selectDeleteModal,
  createModal: selectCreateModal,
  dataloading: selectDataLoading,
  classLevelList: selectClassLevelsList,
  classLevelData: selectClassLevelProfileData,
  edit: selectEdit,
  editData: selectEditData,
  classlevelCreate: select_safsims_classlevel_create,
  classlevelEdit: select_safsims_classlevel_edit,
  classlevelDelete: select_safsims_classlevel_delete,
  currentTerm: selectCurrentTerm,
  currentTermUUID: selectCurrentTermUUID,
  currentSession: selectCurrentSession,
  deactivateModal: selectDeactivateModal,
});

const mapDispatchToProps = (dispatch) => ({
  handleDeleteModal: (deleteModal) => dispatch(handleDeleteClassLevelAction(deleteModal)),
  deleteClassLevel: (data, isProfile, callback) =>
    dispatch(deleteClassLevelStart(data, isProfile, callback)),
  resetModals: () => dispatch(resetModalAction()),
  handleCreateModal: (createModal) => dispatch(handleCreateClassLevelAction(createModal)),
  handleEditAction: (editData) => dispatch(handleEditLevelAction(editData)),
  editClassLevel: (data) => dispatch(editClassLevelStart(data)),
  handleViewArmProfile: (classInfo) => dispatch(viewClassProfile(classInfo)),
  fetchClassInformationByArmID: (data, path) =>
    dispatch(fetchClassInformationByArmIDStart(data, path)),
  handleDeactivateModal: (deactivateModal) =>
    dispatch(handleDeactivateClassLevelModal(deactivateModal)),
  classLevelProfile: (data) => dispatch(classLevelProfileAction(data)),
  handleClassLevelData: (classLevelData) => dispatch(handleClassLevelDataAction(classLevelData)),
});

export default connect(mapStateToProps, mapDispatchToProps)(ClassLevelProfile);
