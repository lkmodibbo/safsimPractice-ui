import { Button } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import styled from 'styled-components';
export const LinkButton = styled(Button)<{ color?: string }>`
  background-color: transparent;
  min-width: 80px;
  width: auto !important;
  height: auto;
  padding: 0 !important;
  font-size: 12px;
  font-weight: 400;
  text-decoration: underline;
  color: ${(props) => (props?.color ? props?.color : Theme.PrimaryBlue)};

  &:hover {
    background-color: transparent !important;
  }
`;
