import React from 'react';
import styled, { css } from 'styled-components';
import { Theme } from 'config/theme';

const Cell = styled.div`
  width: 100%;
  background-color: ${(props) => (props.bgColor ? props.bgColor : Theme.PrimaryColor)};
  /* background-color: ${Theme.PrimaryColor}; */
  padding: ${(props) => (props.pad ? props.pad : '30px')};
  border-radius: 10px;
  position: relative;
  overflow: hidden;

  &::before {
    content: '';
    width: 120%;
    height: 120%;
    background-color: rgba(255, 255, 255, 0.1);
    position: absolute;
    top: -300px;
    left: -60px;
    transform: rotate(-15deg);
    ${(props) =>
      props.patternShadow &&
      css`
        box-shadow: 0 0 40px rgba(0, 0, 0, 0.06);
      `}
  }
  &::after {
    content: '';
    width: 120%;
    height: 120%;
    background-color: rgba(255, 255, 255, 0.1);
    position: absolute;
    top: -130px;
    left: -40px;
    transform: rotate(-8deg);
    ${(props) =>
      props.patternShadow &&
      css`
        box-shadow: 0 0 40px rgba(0, 0, 0, 0.06);
      `}
  }
`;

const BannerCard = (props) => {
  return (
    <Cell {...props}>
      {/* <Line transform="rotate(35deg)"/>
            <Line transform="rotate(58deg)"/>
            <Line transform="rotate(73deg)"/> */}
      {props.children}
    </Cell>
  );
};

export default BannerCard;
