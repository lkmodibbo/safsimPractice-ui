import React from 'react';
import { Text } from '@flexisaf/flexibull2';
import styled, { css } from 'styled-components';
import { transparentize, darken, lighten } from 'polished';
import PropTypes from 'prop-types';

const BadgeWrapper = styled('div').attrs({ className: 'flexi-badge' })`
  align-items: center;
  font-weight: bold;
  font-size: 11px;
  display: inline-block;
  height: auto;
  white-space: nowrap;
  width: auto;
  text-transform: uppercase;
  background: ${(props) =>
    props.color
      ? transparentize(0.85, props.color)
      : transparentize(0.85, props.theme.PrimaryGrey)};
  color: ${(props) =>
    props.color ? darken(0.2, props.color) : darken(0.2, props.theme.PrimaryGrey)};
  position: relative;
  border-radius: ${(props) => props.theme.PrimaryRadius};
  line-height: 1;
  overflow: hidden;
  padding: 0px 8px;
  text-overflow: ellipsis;
  line-height: 1rem;
  word-break: break-word;

  ${(props) =>
    props.spaceLeft &&
    css`
      margin-left: ${(props) => (props.spaceLeft.length >= 3 ? props.spaceLeft : '10px')};
    `}
  ${(props) =>
    props.spaceRight &&
    css`
      margin-right: ${(props) => (props.spaceRight.length >= 3 ? props.spaceRight : '10px')};
    `}
`;

export const Badge = (props) => {
  return (
    <BadgeWrapper {...props} color={props.color}>
      <Text bold>
        {props?.iconLeft ?? null}
        {props.label}
        {props?.iconRight ?? null}
      </Text>
    </BadgeWrapper>
  );
};

Badge.defaultProps = {};

Badge.propTypes = {
  color: PropTypes.string,
  label: PropTypes.string,
  spaceLeft: PropTypes.any,
  spaceRight: PropTypes.any,
  iconLeft: PropTypes.element,
  iconRight: PropTypes.element,
};
