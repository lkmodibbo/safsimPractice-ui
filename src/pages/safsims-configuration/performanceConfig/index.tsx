import { Box, PageTitle, Spacer, Tabs, Text } from '@flexisaf/flexibull2';
import SettingLockImg from 'assets/setting-lock.svg';
import { CustomEmptyState } from 'components/EmptyState';
import BreadCrumbs from 'components/breadcrumb';
import { Theme } from 'config/theme';
import { useState } from 'react';
import Evaluators from '../Evaluators';
import Assessment from '../assessment';
import Skill from '../cognitive';
import EarlyYears from '../early-years';
import Grading from '../grading';
import GradingEvaluation from '../gradingEvaluation';
import PageSettingsModal from '../modals/PageSettingsModal';
import SubjectTraits from '../subject-traits';
import usePerformanceConfig from './hooks/usePerformanceConfig';

const PerformanceConfig = () => {
  const [pageSettingsModal, setPageSettingsModal] = useState<boolean>(false);
  const {
    isGradeEvaluation,
    isSubjectTrait,
    isEvaluators,
    isCollaborators,
    isProjections,
    isAcademicProfile,
    isSubjectScore,
    toggleGradingEvaluation,
    toggleSubjectTraits,
    toggleEvaluators,
    toggleCollaborators,
    toggleProjections,
    toggleAcademicProfile,
    toggleSubjectScores,
  } = usePerformanceConfig();

  const closeModal = () => {
    setPageSettingsModal(false);
  };

  return (
    <Box pad="30px 36px">
      <PageTitle>
        <Text size={Theme.H6}> Performance Configuration </Text>

        <span
          style={{ cursor: 'pointer', marginLeft: '10px' }}
          onClick={() => setPageSettingsModal(!pageSettingsModal)}
        >
          <Text size={Theme.H6} color={Theme.PrimaryGrey}>
            <i className="saf-setting-2" />
          </Text>
        </span>
      </PageTitle>

      <BreadCrumbs
        links={[{ path: `/configurations`, text: 'Configurations' }]}
        last={`Performance Configuration`}
      />
      <Spacer space={30} />

      {isSubjectScore ? (
        <Tabs padContent="20px 0">
          <div
            // @ts-ignore
            label="Early Years Assessment"
            persist={false}
          >
            <EarlyYears />
          </div>
          {isGradeEvaluation && (
            <div
              // @ts-ignore
              label="Grading Evaluation"
              persist={false}
            >
              <GradingEvaluation />
            </div>
          )}
          <div
            // @ts-ignore
            label="Grading"
            persist={false}
          >
            <Grading />
          </div>
          <div
            // @ts-ignore
            label="Assessments"
            persist={false}
          >
            <Assessment />
          </div>
          <div
            // @ts-ignore
            label="Skills"
            persist={false}
          >
            <Skill />
          </div>
          {isSubjectTrait && (
            <Box label="Subject Traits" persist={false}>
              <SubjectTraits />
            </Box>
          )}
          {isEvaluators && (
            <Box label="Evaluators" persist={false}>
              <Evaluators />
            </Box>
          )}
        </Tabs>
      ) : (
        <Box pad="20px">
          <CustomEmptyState
            image={SettingLockImg}
            title="Score assessment is not active"
            info="To set performance configuration, the score assessment needs to be active."
          />
        </Box>
      )}
      <PageSettingsModal
        open={pageSettingsModal}
        onclose={closeModal}
        isSubjectTrait={isSubjectTrait}
        isGradeEvaluation={isGradeEvaluation}
        isEvaluators={isEvaluators}
        isCollaborators={isCollaborators}
        isProjections={isProjections}
        isAcademicProfile={isAcademicProfile}
        isSubjectScore={isSubjectScore}
        handleSubjectTrait={toggleSubjectTraits}
        handleGradeEvaluation={toggleGradingEvaluation}
        handleEvaluators={toggleEvaluators}
        handleCollaborators={toggleCollaborators}
        handleProjections={toggleProjections}
        handleAcademicProfile={toggleAcademicProfile}
        handleSubjectScore={toggleSubjectScores}
      />
      {/* {pageSettingsModal && (
        <PageSettingsModal
          open={pageSettingsModal}
          onclose={closeModal}
          isSubjectTrait={isSubjectTrait}
          isGradeEvaluation={isGradeEvaluation}
          handleSubjectTrait={toggleSubjectTraits}
          handleGradeEvaluation={toggleGradingEvaluation}
        />
      )} */}
    </Box>
  );
};

export default PerformanceConfig;
