import { Theme } from 'config/theme';
import styled from 'styled-components';
import { SubjectTraitContainer } from '../../subject-traits/styles';

export const GradeItems = styled(SubjectTraitContainer)`
  border: none;
  & .trait-content {
    border-bottom: none;
    padding: 3px 0;
    & .bullet {
      &::before {
        content: '•';
        font-size: 10px;
        color: ${Theme.PrimaryGrey};
      }
    }
  }
`;
