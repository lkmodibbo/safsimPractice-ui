import React from 'react';
import { Text } from '@flexisaf/flexibull2';
import styled, { css } from 'styled-components';
import { Theme } from 'config/theme';
import { RadialProgress } from 'components/segmentedProgressbar';
import { ProfileImg } from '../../../staff-management/styles';

const Wrapper = styled.div`
  border-radius: ${Theme.SecondaryRadius};
  cursor: pointer;
  padding: 8px 12px;
  background-color: ${Theme.PrimaryBackground};
  border: 1px solid ${Theme.PrimaryBorderColor};
  color: ${Theme.PrimaryFontColor};
  display: flex;
  align-items: center;
  margin: 5px;

  ${(props) =>
    props.active &&
    css`
      background-color: ${Theme.PrimaryColor};
      color: #fff;
      font-weight: bold;
      border: none;
    `}
`;

export const StudentWrapper = styled.div`
  display: grid;
  padding: 15px;
  height: 60px;
  grid-template-columns: max-content auto 20px;
  grid-gap: 10px;
  /* border-bottom: 1px solid ${(props) => props.theme.PrimaryBorderColor}; */
  position: relative;
  align-items: center;
  /* transition: all 0.3s ease-out; */
  ${(props) =>
    !props.noHover &&
    css`
      cursor: pointer;
    `}

  & .tick {
    color: ${(props) => props.theme.PrimaryColor};
    display: flex;
    align-items: center;
    justify-content: center;
    height: 20px;
    width: 20px;
  }
  & .bland {
    height: 14px;
    width: 14px;
    border: 1px solid rgba(0, 0, 0, 0.1);
    border-radius: 50%;
  }
`;

export const StudentInfoBox = (props) => {
  return (
    <StudentWrapper>
      <ProfileImg
        src={props.photo}
        height="30px"
        width="30px"
        style={{ background: '#ececec', transition: 'all 0.3s ease-out' }}
      />
      <div>
        <Text bold block>
          {props.name}
        </Text>
        <Text size="0.8em">{props.code}</Text>
      </div>
    </StudentWrapper>
  );
};

export const Selector = (props) => {
  return (
    <Wrapper {...props}>
      <Text size="10px" style={{ marginRight: '10px' }}>
        {' '}
        {props.name}{' '}
      </Text>
      {props.active ? (
        <RadialProgress size={12} thickness={2} percent={props.percent} color="#FFF" />
      ) : (
        <RadialProgress
          size={12}
          thickness={2}
          percent={props.percent}
          color={Theme.PrimaryGreen}
        />
      )}
    </Wrapper>
  );
};
