import styled from 'styled-components';
import React, { useState } from 'react';
import { Theme } from 'config/theme';

const TooltipWrapper = styled.span`
  position: relative;
  font-family: ${Theme.PrimaryFontFamily};
  text-decoration: underline;
  cursor: pointer;

  &:hover {
    text-decoration: none;
  }

  & .tooltip-message {
    content: attr(data-tool-tip);
    position: absolute;
    color: #fff;
    text-transform: capitalize;
    background-color: ${Theme.PrimaryFontColor};
    padding: 10px 15px;
    border-radius: 4px;
    font-size: 12px;
    white-space: nowrap;
    z-index: 1;

    &.on-top {
      top: -44px;
      left: 50%;
      transform: translateX(-50%);

      &::after {
        content: '';
        border-left: 5px solid transparent;
        border-right: 5px solid transparent;
        border-top: 8px solid ${Theme.PrimaryFontColor};
        position: absolute;
        bottom: -12px;
        right: 50%;
        transform: translate(50%, -50%);
      }
    }

    &.on-right {
      top: 50%;
      left: 100%;
      margin-left: 11px;
      transform: translateY(-50%);

      &::after {
        content: '';
        border-top: 5px solid transparent;
        border-right: 8px solid ${Theme.PrimaryFontColor};
        border-bottom: 5px solid transparent;
        position: absolute;
        top: 50%;
        left: -8px;
        transform: translateY(-50%);
      }
    }

    &.on-bottom {
      bottom: -45px;
      left: 50%;
      transform: translateX(-50%);

      &::after {
        content: '';
        border-left: 5px solid transparent;
        border-right: 5px solid transparent;
        border-bottom: 8px solid ${Theme.PrimaryFontColor};
        position: absolute;
        top: -8px;
        right: 50%;
        transform: translate(50%, 0%);
      }
    }

    &.on-left {
      top: 50%;
      right: 100%;
      margin-right: 11px;
      transform: translateY(-50%);

      &::after {
        content: '';
        border-bottom: 5px solid transparent;
        border-top: 5px solid transparent;
        border-left: 8px solid ${Theme.PrimaryFontColor};
        position: absolute;
        top: 50%;
        right: -8px;
        transform: translateY(-50%);
      }
    }
  }
`;

export const Tooltip = ({ tooltipContent, position, children }) => {
  const [show, setShow] = useState(false);

  const toggleTooltip = () => {
    setShow(!show);
  };

  return (
    <TooltipWrapper onMouseOver={toggleTooltip} onMouseLeave={toggleTooltip}>
      {show && tooltipContent && (
        <span
          className={`tooltip-message
 on-${position ? position : 'top'}`}
          dangerouslySetInnerHTML={{ __html: tooltipContent }}
        />
      )}
      {children}
    </TooltipWrapper>
  );
};
