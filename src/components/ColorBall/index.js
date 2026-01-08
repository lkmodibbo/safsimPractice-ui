import React from 'react';
import styled from 'styled-components';
import { Theme } from 'config/theme';
import { lighten } from 'polished';

const Wrapper = styled.div`
  border-radius: ${Theme.PrimaryRadius};
  background-color: ${(props) => (props.color ? props.color : Theme.PrimaryGrey)};
  border-radius: 50%;
  height: 15px;
  width: 15px;
  position: relative;

  & div {
    border: 3px solid
      ${(props) => (props.color ? lighten(0.3, props.color) : lighten(0.3, Theme.PrimaryGrey))};
    background: transparent;
    position: absolute;
    border-radius: 50%;
    height: 15px;
    width: 15px;
  }
`;

export const ColorBall = (props) => {
  return (
    <Wrapper {...props}>
      <div color={props.color} />
    </Wrapper>
  );
};
