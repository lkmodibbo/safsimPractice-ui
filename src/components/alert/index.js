import React from 'react';
import styled, { css } from 'styled-components';
import { Theme } from 'config/theme';

export const AlertWrapper = styled.div`
  color: ${(props) => (props.fontColor ? props.fontColor : '#fff')};
  width: 100%;
  margin: auto;
  position: ${(props) => (props.position ? props.position : 'relative')};
  background-color: ${(props) => (props.bgColor ? props.bgColor : Theme.PrimaryGrey)};
  height: 60px;
  padding: 20px;
  text-align: center;
  z-index: 999;
  font-size: ${(props) => (props.textSize ? props.textSize : '14px')};
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  display: flex;
  align-items: center;
  justify-content: center;

  ${(props) =>
    props.bottom &&
    css`
      bottom: 0;
      left: 0;
      position: absolute;
    `}

  & i {
    margin-right: 5px;
    font-size: 16px;
  }

  & .status_title {
    font-weight: 700;
    margin-right: 5px;
  }

  & .close {
    top: 25%;
    right: -200px;
  }
`;
export const BannerAlert = (props) => {
  return (
    <AlertWrapper {...props}>
      {props.icon && <i className={props.icon} />}
      {props.title && <span className="status_title">{props.title}</span>}
      {props.message && <span className="message">{props.message}</span>}
      {props.close && <span className="close"> &times; </span>}
    </AlertWrapper>
  );
};
