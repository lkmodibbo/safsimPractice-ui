import { Box, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { lighten } from 'polished';
import React, { ReactElement, ReactNode, useEffect } from 'react';
import styled from 'styled-components';
import { useTermContext } from './hooks/termContext';
const StepperWrapper = styled(Box)`
  position: relative;
  display: flex;
  flex-direction: column;
  width: 100%;

  & .sp_header {
    position: relative;
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    flex-grow: 1;
    padding: 0;
    margin: 0;

    & .sp_header_item {
      position: relative;

      &:not(:last-child) {
        display: flex;
        justify-content: flex-start;
        flex-grow: 1;

        & .progress {
          position: absolute;
          top: 45%;
          left: 0;
          width: 100%;
          height: 2px;
          background-color: ${lighten(0.3, Theme.PrimaryFade)};
        }

        & .progress.active {
          background-color: ${lighten(0.01, Theme.PrimaryColor)};
        }
      }

      & .sp_indicator {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 5px;
        z-index: 10;

        background-color: ${Theme.PrimaryFade};

        border-radius: 5px;
        border: 1px dashed ${lighten(0.3, Theme.PrimaryFade)};
        padding: 10px;

        & .icon {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 24px;
          height: 24px;
          border-radius: 8px;
          background-color: ${lighten(0.01, Theme.PrimaryColor)};
          color: ${Theme.PrimaryWhite};
        }

        & .title {
          font-size: 12px;
          font-weight: 400;
        }
      }

      & .sp_indicator.active {
        border: 1px solid ${lighten(0.01, Theme.PrimaryColor)};
      }
    }
  }

  & .sp_content {
    min-height: 100px;
    height: auto;
  }
`;

interface ChildProps {
  stageName: string;
  iconName: string;
  contentHeader?: string | ReactNode | ReactElement;
  permission?: boolean;
}

interface StepperProps<T extends ChildProps> {
  children?: ReactNode | ReactElement<T>;
}

function DataImportStepper<T extends ChildProps>({ children }: StepperProps<T>) {
  const { activeStage, isCurrentTermDataImport, onLastStage } = useTermContext();

  const childrenList = React.Children.toArray(children).filter((child) => {
    if (React.isValidElement(child)) {
      return child.props?.permission && child.props?.permission === true ? true : false;
    }
    return false;
  });

  const activeChild = React.isValidElement(childrenList[activeStage])
    ? childrenList[activeStage]
    : null;

  let contentHeader: string | React.ReactNode | React.ReactElement;
  const activeChildRef = activeChild as React.ReactNode | React.ReactElement<ChildProps>;
  if (React.isValidElement(activeChildRef)) {
    contentHeader = activeChildRef?.props?.contentHeader;
  }

  useEffect(() => {
    if (activeStage === childrenList.length - 1 && isCurrentTermDataImport) {
      onLastStage();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeStage, isCurrentTermDataImport]);

  return (
    <StepperWrapper>
      {/* Stepper Header progress */}
      {childrenList.length > 1 && (
        <Box className="sp_header">
          {childrenList.map((child, index) => {
            if (React.isValidElement(child)) {
              return (
                <Box className="sp_header_item">
                  <Box className={`sp_indicator ${activeStage >= index && 'active'}`}>
                    <Box className="icon">
                      <i className={child.props?.iconName}></i>
                    </Box>
                    <Text className="title">{child.props?.stageName}</Text>
                  </Box>
                  <Box className={`progress ${activeStage >= index && 'active'}`} />
                </Box>
              );
            }
          })}
        </Box>
      )}

      {/* Stepper Content */}
      <Box>
        <Box>{contentHeader}</Box>
        <Box className="sp_content">{activeChild}</Box>
      </Box>
    </StepperWrapper>
  );
}

export default DataImportStepper;
