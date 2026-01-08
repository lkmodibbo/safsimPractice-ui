import { Theme } from 'config/theme';
import styled from 'styled-components';

export const SubjectTraitContainer = styled.div`
  border: 1px solid ${Theme.PrimaryBorderColor};
  border-radius: 3px;
  & .trait-content {
    border-bottom: 1px solid ${Theme.PrimaryBorderColor};
    &:only-child,
    :last-child {
      border-bottom: none;
    }
  }
`;
