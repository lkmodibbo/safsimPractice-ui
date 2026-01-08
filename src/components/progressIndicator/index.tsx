import { Theme } from 'config/theme';
import React from 'react';
import styled, { css } from 'styled-components';

const Wrapper = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5px;
`;

const Label = styled.div`
  display: flex;
  align-items: center;
  justify-content: flex-start;
  flex-wrap: nowrap;
  gap: 6px;
  font-weight: 400;
`;

const Pointer = styled.div<{ color?: string }>`
  width: 8px;
  height: 8px;
  border-radius: 100px;
  ${(props) =>
    props.color &&
    css`
      background-color: ${props.color};
    `};
`;

const PercentWrapper = styled.div`
  font-weight: 600;
  font-size: ${Theme.Paragraph};
`;

type PProps = {
  percent?: string | number;
  label?: string;
  color?: string;
};

const ProgressIndicator: React.FC<PProps> = ({ percent, label, color }) => {
  return (
    <Wrapper>
      <Label>
        <Pointer color={color} /> {label}
      </Label>
      <PercentWrapper>{percent}%</PercentWrapper>
    </Wrapper>
  );
};

export default ProgressIndicator;
