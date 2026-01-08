import { Box, Button } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { useTermContext } from './hooks/termContext';

interface IProps {
  save: () => void;
  isDisabled?: boolean;
  data?: any;
}

const TermModalButtons = ({ save, isDisabled, data }: IProps) => {
  const {
    goToNext,
    goBack,
    goToNextStage,
    isLastStage,
    showNextStageButton,
    showNextButton,
    showBackButton,
    showSetCurrentTerm,
    isCurrentTermDataImport,
    setAsCurrent,
    startTermInitialization,
  } = useTermContext();

  return (
    <Box margin="20px 0" style={{ display: 'flex', justifyContent: 'flex-end' }}>
      {showBackButton && !showNextStageButton && (
        <Button
          pale
          spaceRight
          onClick={() => {
            save();
            goBack();
          }}
        >
          Back
        </Button>
      )}

      {showNextButton && !showNextStageButton && (
        <Button
          disabled={isDisabled}
          onClick={() => {
            save();
            goToNext();
          }}
        >
          Next
        </Button>
      )}

      {showNextStageButton && isCurrentTermDataImport && !isLastStage && (
        <Button
          disabled={isDisabled}
          onClick={() => {
            save();
            goToNextStage();
          }}
        >
          Next Stage
        </Button>
      )}

      {!showNextButton && !showNextStageButton && (
        <Button
          onClick={() => {
            save();
            startTermInitialization(data);
          }}
          color={Theme.PrimaryGreen}
          disabled={isDisabled}
        >
          Initialize Term
        </Button>
      )}

      {(isCurrentTermDataImport ? isLastStage : showSetCurrentTerm) && (
        <Button onClick={setAsCurrent} color={Theme.PrimaryGreen} disabled={isDisabled}>
          Set As Current Term
        </Button>
      )}
    </Box>
  );
};

export default TermModalButtons;
