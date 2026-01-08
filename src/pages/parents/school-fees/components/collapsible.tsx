import { Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { transparentize } from 'polished';
import { useState } from 'react';
import styled, { css } from 'styled-components';

const Wrapper = styled.div`
  border-radius: ${Theme.SecondaryRadius};
  border: 1px solid ${transparentize(0.4, Theme.PrimaryBorderColor)};
  margin: ${(props) => (props.margin ? props.margin : '15px 0')};
  background-color: #fff;
  position: relative;
  ${(props) =>
    props.width &&
    css`
      width: ${(props: any) => props.width};
    `}

  & .header {
    padding: ${(props) => (props.headerPad ? props.headerPad : '15px')};
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-radius: ${Theme.SecondaryRadius} ${Theme.SecondaryRadius} 0 0;

    & .header-title {
      width: auto;
    }
    & .extras {
      width: auto;
    }
    & .header-button__toggle {
      background-color: ${Theme.PrimaryFade};
      border: 1px solid ${Theme.PrimaryBorderColor};
      color: ${Theme.PrimaryFontColor};
      width: auto;
      height: 30px;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 10px;
      /* font-size: 17px; */
      cursor: pointer;
      border-radius: ${Theme.SecondaryRadius};

      & i {
        margin-top: 2px;
      }

      &:hover {
        background-color: #fafafa;
      }
    }
  }

  & .body {
    background-color: ${(props) => (props.bodyBgColor ? props.bodyBgColor : '#f7f8fd')};
    border-radius: 0 0 ${Theme.SecondaryRadius} ${Theme.SecondaryRadius};
    padding: 20px 15px;

    ${(props) =>
      props.top &&
      css`
        padding: 10px 0;
        position: absolute;
        width: 100%;
        left: 0;
        bottom: 40px;
        border: 1px solid ${transparentize(0.4, Theme.PrimaryBorderColor)};
        border-radius: ${Theme.SecondaryRadius} ${Theme.SecondaryRadius} 0 0;
      `}
  }

  & .base-details {
    padding: 20px;
    border-radius: 0 0 ${Theme.SecondaryRadius} ${Theme.SecondaryRadius};
    background-color: ${(props) => (props.bodyBgColor ? props.bodyBgColor : '#f7f8fd')};
  }
`;

interface IProps {
  open?: boolean;
  hideToggle?: boolean;
  label?: any;
  remove?: any;
  headerPad?: string;
  children: any;
  baseDetail?: any;
  extras?: any;
  style?: any;
  bodyBgColor?: any;
}

const TermFeesGroup = (props: IProps) => {
  const [isOpen, setIsOpen] = useState(props.open);

  return (
    <Wrapper {...props}>
      <div className="header">
        <div className="header-title">{props.label}</div>
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <div style={{ margin: '0 20px 0 0' }}>{props.remove}</div>
          {!props.hideToggle && (
            <div className="header-button__toggle" onClick={() => setIsOpen(!isOpen)}>
              {isOpen ? (
                <Text size="11px">
                  <i className="saf-arrow-up-2" title="arrow" style={{ fontSize: '14px' }} /> Click
                  to hide breakdown{' '}
                </Text>
              ) : (
                <Text size="11px">
                  <i className="saf-arrow-down-1" title="arrow" style={{ fontSize: '14px' }} /> View
                  breakdown{' '}
                </Text>
              )}
            </div>
          )}
        </div>
      </div>
      <div className="extras">{props.extras}</div>
      {isOpen ? <div className="body">{props.children}</div> : null}
      {props.baseDetail && <div className="base-details"> {props.baseDetail} </div>}
    </Wrapper>
  );
};

export default TermFeesGroup;
