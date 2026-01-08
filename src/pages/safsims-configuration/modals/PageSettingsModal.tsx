import { Box, SideSheet, Spacer, Switch, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';

type Props = {
  open: boolean;
  onclose: () => void;
  isSubjectTrait: boolean | undefined;
  handleSubjectTrait: () => void;
  isGradeEvaluation: boolean | undefined;
  handleGradeEvaluation: () => void;
  isEvaluators: boolean | undefined;
  handleEvaluators: () => void;
  isCollaborators: boolean | undefined;
  handleCollaborators: () => void;
  isProjections: boolean | undefined;
  handleProjections: () => void;
  isAcademicProfile: boolean | undefined;
  handleAcademicProfile: () => void;
  isSubjectScore: boolean | undefined;
  handleSubjectScore: () => void;
};

const PageSettingsModal = ({
  open,
  onclose,
  isSubjectTrait,
  handleSubjectTrait,
  isGradeEvaluation,
  handleGradeEvaluation,
  isEvaluators,
  handleEvaluators,
  isCollaborators,
  handleCollaborators,
  isProjections,
  handleProjections,
  isAcademicProfile,
  handleAcademicProfile,
  isSubjectScore,
  handleSubjectScore,
}: Props) => {
  return (
    <SideSheet open={open} onClose={onclose} width="500px" style={{ position: 'relative' }}>
      <Box pad="24px">
        <Text block bold size={Theme.H6} style={{ fontSize: '700' }}>
          Page Settings
        </Text>
        <Spacer space={40} />
        <Box pad="15px 0" style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}>
          <Switch
            size={10}
            label={
              <>
                <Box>
                  <Text bold size=".75rem">
                    Use Score Assessment
                  </Text>
                </Box>
                <Spacer />
                <Box>
                  <Text size=".75rem">
                    {' '}
                    This will display the option of using subject score for assessment{' '}
                  </Text>
                </Box>
              </>
            }
            elevate="high"
            checked={isSubjectScore}
            onChange={(e) => {
              e.stopPropagation();
              handleSubjectScore();
            }}
          />
        </Box>
        <Box pad="15px 0" style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}>
          <Switch
            size={10}
            label={
              <>
                <Box>
                  <Text bold size=".75rem">
                    Use subject traits
                  </Text>
                </Box>
                <Spacer />
                <Box>
                  <Text size=".75rem">
                    {' '}
                    This will display the option of using subject traits for assessment{' '}
                  </Text>
                </Box>
              </>
            }
            elevate="high"
            checked={isSubjectTrait}
            onChange={(e) => {
              e.stopPropagation();
              handleSubjectTrait();
            }}
          />
        </Box>
        <Box pad="15px 0" style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}>
          <Switch
            size={10}
            label={
              <>
                <Box>
                  <Text bold size=".75rem">
                    Use grade evaluation
                  </Text>
                </Box>
                <Spacer />
                <Box>
                  <Text size=".75rem">
                    This will display the option of using grade evaluation for assessment
                  </Text>
                </Box>
              </>
            }
            elevate="high"
            checked={isGradeEvaluation}
            onChange={(e) => {
              e.stopPropagation();
              handleGradeEvaluation();
            }}
          />
        </Box>
        <Box pad="15px 0" style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}>
          <Switch
            size={10}
            label={
              <>
                <Box>
                  <Text bold size=".75rem">
                    Evaluators
                  </Text>
                </Box>
                <Spacer />
                <Box>
                  <Text size=".75rem">
                    This will display the option of Evaluator tab under performance config
                  </Text>
                </Box>
              </>
            }
            elevate="high"
            checked={isEvaluators}
            onChange={(e) => {
              e.stopPropagation();
              handleEvaluators();
            }}
          />
        </Box>
        <Box pad="15px 0" style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}>
          <Switch
            size={10}
            label={
              <>
                <Box>
                  <Text bold size=".75rem">
                    Collaborators
                  </Text>
                </Box>
                <Spacer />
                <Box>
                  <Text size=".75rem">This will display Collaborators menu on side navigation</Text>
                </Box>
              </>
            }
            elevate="high"
            checked={isCollaborators}
            onChange={(e) => {
              e.stopPropagation();
              handleCollaborators();
            }}
          />
        </Box>
        <Box pad="15px 0" style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}>
          <Switch
            size={10}
            label={
              <>
                <Box>
                  <Text bold size=".75rem">
                    Projections
                  </Text>
                </Box>
                <Spacer />
                <Box>
                  <Text size=".75rem">This will display projection asssessment.</Text>
                </Box>
              </>
            }
            elevate="high"
            checked={isProjections}
            onChange={(e) => {
              e.stopPropagation();
              handleProjections();
            }}
          />
        </Box>
        <Box pad="15px 0" style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}>
          <Switch
            size={10}
            label={
              <>
                <Box>
                  <Text bold size=".75rem">
                    Academic Profile
                  </Text>
                </Box>
                <Spacer />
                <Box>
                  <Text size=".75rem">This will display Academic Profile asssessment.</Text>
                </Box>
              </>
            }
            elevate="high"
            checked={isAcademicProfile}
            onChange={(e) => {
              e.stopPropagation();
              handleAcademicProfile();
            }}
          />
        </Box>
      </Box>
    </SideSheet>
  );
};

export default PageSettingsModal;
