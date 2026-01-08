import styled from 'styled-components';

interface FontProps {
  size?: string;
  weight?: number;
  color?: string;
}

export const StudentInfo = styled.div`
  display: flex;
  align-items: center;
  justify-content: flex-start;
  flex-wrap: wrap;
  gap: 12px;
  margin: 20px 0;
`;

export const IconWrapper = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  border-radius: 50px;
  border: 1px dashed #9d9db7;
`;

export const StudentInfoText = styled.span<FontProps>`
  display: flex;
  align-items: center;
  height: 44px;
  font-family: Inter;
  color: ${(props) => (props.color && props.color) || '#383A3F'};
  font-size: ${(props) => (props.size && props.size) || '16px'};
  font-weight: ${(props) => (props.weight && props.weight) || 500};
  line-height: 19px;
  letter-spacing: 0em;
  text-align: left;
`;

export const CandidateBubbleWrapper = styled.div`
  & .candidate-bubble {
    align-items: start !important;
  }
`;
