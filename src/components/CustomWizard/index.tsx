import { Box, Button, Grid, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { forwardRef, ReactNode, useImperativeHandle, useState } from 'react';

interface Step {
  title: string;
  component: ReactNode;
}

export interface CustomWizardRef {
  next: () => void;
  previous: () => void;
  goToStep: (index: number) => void;
  currentStep: number;
}

interface CustomWizardProps {
  steps: Step[];
  onFinish?: () => void;
  onClose?: () => void;
  showLabels?: boolean;
  navButtons?: boolean;
  initialStep?: number;
}

const CustomWizard = forwardRef<CustomWizardRef, CustomWizardProps>(
  ({ steps, onFinish, onClose, showLabels = false, navButtons = false, initialStep = 0 }, ref) => {
    const [currentStep, setCurrentStep] = useState(initialStep);

    const handleNext = () => {
      if (currentStep < steps.length - 1) {
        setCurrentStep((prev) => prev + 1);
      } else {
        onFinish?.();
      }
    };

    const handlePrevious = () => {
      if (currentStep > 0) setCurrentStep((prev) => prev - 1);
    };

    // Expose navigation methods to parent
    useImperativeHandle(ref, () => ({
      next: handleNext,
      previous: handlePrevious,
      goToStep: (index: number) => {
        if (index >= 0 && index < steps.length) setCurrentStep(index);
      },
      currentStep,
    }));

    return (
      <Box pad="20px">
        {/* ===== Header Section ===== */}
        <Box display="flex" justify="space-between" align="center">
          <Text size="16px">{steps[currentStep].title}</Text>
          {onClose && (
            <Button pale iconLeft={<i className="flexibull-times" />} onClick={onClose} height={36}>
              Close
            </Button>
          )}
        </Box>

        {/* ===== Progress Bar ===== */}
        <Box>
          <Box style={{ margin: '10px 0', width: '300px' }}>
            <Grid gap="5px">
              {steps.map((_, index) => {
                const isCompleted = index < currentStep;
                const isActive = index === currentStep;
                return (
                  <Box
                    key={index}
                    flex="1"
                    height="3px"
                    background={isCompleted || isActive ? Theme.PrimaryColor : '#E0E0E0'}
                    style={{
                      transition: 'background-color 0.4s ease-in-out',
                      borderRadius: '6px',
                    }}
                  />
                );
              })}
            </Grid>
          </Box>

          {showLabels && (
            <Box display="flex" justify="space-between" mt="8px">
              {steps.map((step, index) => (
                <Text
                  key={index}
                  size="12px"
                  color={index === currentStep ? '#0056D2' : '#777'}
                  bold={index === currentStep}
                >
                  {step.title}
                </Text>
              ))}
            </Box>
          )}
        </Box>

        {/* ===== Step Content ===== */}
        <Box margin="20px 0">{steps[currentStep].component}</Box>

        {/* ===== Navigation Buttons ===== */}
        {navButtons && (
          <Box display="flex" justify="space-between">
            <Button
              pale
              disabled={currentStep === 0}
              onClick={handlePrevious}
              height={44}
              width={120}
            >
              <i className="flexibull-angle-left" /> Previous
            </Button>

            <Box>
              {currentStep < steps.length - 1 ? (
                <Button
                  iconRight={<i className="flexibull-angle-right" />}
                  onClick={handleNext}
                  height={44}
                  width={120}
                >
                  Next
                </Button>
              ) : (
                <Button height={44} width={120} onClick={onFinish} background="#00B050">
                  Finish
                </Button>
              )}
            </Box>
          </Box>
        )}
      </Box>
    );
  },
);

export default CustomWizard;
