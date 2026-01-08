import { Box, Grid } from '@flexisaf/flexibull2';
import PosthogFeedbackWidget from 'components/posthogFeedbackWidget';
import { Theme } from 'config/theme';
import useClassLevelsWithArmsFetch from 'general-hooks/useClassLevelsWithArmsFetch';
import usePermissions from 'general-hooks/usePermissions';
import useStudentsStatisticsGet from 'general-hooks/useStudentsStatisticsGet';
import { TermDto } from 'generated';
import { useCallback, useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { selectCurrentTermDTO } from 'redux/configuration/selector';
import { handleFeedBackAction } from 'redux/parent/actions';
import { selectFeedbackModal } from 'redux/parent/selectors';
import styled from 'styled-components';
import { NPS_ID } from 'utils/constants';
import { PRIVILEGES } from 'utils/privileges';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';
import BankConfigCard from './components/BankConfigCard';
import ClassSubjectTeacherCard from './components/ClassSubjectTeacherCard';
import FeesConfigCard from './components/FeesConfigCard';
import FinancialReportCard from './components/FinancialReportCard';
import GradingConfigCard from './components/GradingConfigCard';
import ParentCard from './components/ParentCard';
import StaffCard from './components/StaffCard';
import StudentCard from './components/StudentCard';
import Timeline from './components/Timeline';

export const StatsBox = styled.div`
  background-color: #fff;
  border: 1px solid ${Theme.PrimaryBorderColor};
  border-radius: ${Theme.SecondaryRadius};
  padding: 30px;
  position: relative;
  overflow: hidden;

  & i {
    position: absolute;
    color: ${(props) => (props.iconColor ? props.iconColor : Theme.PrimaryGrey)};
    display: block;
    top: -30px;
    left: -60px;
    font-size: 100px;
  }
`;

const SchoolSummary = () => {
  const padding = useBreakpointValue({ base: '30px 20px', md: '30px 36px' });

  const currentTerm: TermDto | undefined = useSelector(selectCurrentTermDTO);
  const { studentsStats, loadingStats } = useStudentsStatisticsGet();
  const { classLevelsWithArms, loadingClassLevels } = useClassLevelsWithArmsFetch({
    termId: currentTerm?.term_id || '',
  });

  const activeLevels = classLevelsWithArms?.filter((level) => (level.arms || []).length > 0);

  const { onOpenFeedback, FeedbackModal } = PosthogFeedbackWidget({
    id: NPS_ID,
    type: 'NPS',
    time_ms: 5000,
    question: 'How likely are you to recommend SAFSIMS to other schools?',
  });

  const dispatch = useDispatch();
  const feedbackToggle = useSelector(selectFeedbackModal);
  const handleFeedbackToggle = useCallback(
    (bool: any) => dispatch(handleFeedBackAction(bool)),
    [dispatch],
  );

  useEffect(() => {
    if (feedbackToggle) {
      onOpenFeedback();
      handleFeedbackToggle(false);
    }
  }, [feedbackToggle, onOpenFeedback, handleFeedbackToggle]);

  const mobileView = window?.screen.width < 480;

  // ####### S T A R T   :  P E R M I S S I O N
  const { checkPermission } = usePermissions();
  const dashboardFeesView_P = useMemo(
    () => checkPermission(PRIVILEGES.DASHBOARD_FEES),
    [checkPermission],
  );

  return (
    <Box>
      <Box>
        {/* timeline section */}
        <Timeline term={currentTerm} />

        {/* stats section */}
        <Box margin="40px 0 0">
          <Grid default="1fr 1fr 1fr" sm="1fr">
            <ParentCard />
            <StudentCard studentsStats={studentsStats} loading={loadingStats} />
            <StaffCard />
            <FeesConfigCard termId={currentTerm?.term_id || ''} />
            <BankConfigCard />
            <GradingConfigCard activeLevels={activeLevels} termId={currentTerm?.term_id || ''} />
          </Grid>
        </Box>

        {/* Financial report */}
        {dashboardFeesView_P ? <FinancialReportCard termId={currentTerm?.term_id || ''} /> : null}

        {/* Class, subject and form teacher */}
        <ClassSubjectTeacherCard
          classLevels={classLevelsWithArms}
          termId={currentTerm?.term_id || ''}
          studentsStats={studentsStats}
        />
        <FeedbackModal />
      </Box>
    </Box>
  );
};

export default SchoolSummary;
