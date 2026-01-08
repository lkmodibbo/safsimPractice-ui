import { Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { darken } from 'polished';
import React from 'react';
import styled from 'styled-components';

type InforProps = {
  children?: React.ReactNode;
  icon?: React.ReactNode | string;
  img?: React.ReactNode | string;
  header?: React.ReactNode | string;
  info?: React.ReactNode | string;
  color?: string | 'primary' | 'infor' | 'success' | 'error' | 'danger';
  pad?: string;
} & React.HTMLAttributes<HTMLDivElement>;

const InforWrapper = styled.div<InforProps>`
  display: flex;
  align-items: flex-start;
  justify-content: flex-start;
  gap: 15px;
  padding: ${(props) => (props.pad ? props.pad : '22px 18px')};
  border-radius: 5px;
  background-color: ${(props) => props.color};
  position: relative;
  overflow: hidden;

  & .bubble {
    /* background-color: ${(props) => darken(0.4, props.color)};
    padding: 3px 5px;
    border-radius: ${Theme.PrimaryRadius};
    color: ${Theme.PrimaryWhite}; */
    letter-spacing: 1px;
    color: ${(props) => darken(0.4, props.color)};
    font-weight: 800;
    font-size: 10px;
    text-transform: uppercase;
  }
`;

const Tag = styled.div`
  font-size: 30px;
  margin-left: -10px;
`;

const Img = styled.img`
  height: ${(props) => (props.height ? props.height : '30px')};
`;

const ContentWrapper = styled.div`
  display: flex;
  flex-direction: column;
  flex-grow: 1;
  align-items: flex-start;
  justify-content: center;
  gap: 5px;
`;

const ColorToRGBA = (color: string) => {
  const r = parseInt(color.slice(1, 3), 16);
  const g = parseInt(color.slice(3, 5), 16);
  const b = parseInt(color.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${0.9})`;
};

const isValidElement = (elm: React.ReactNode | string) => {
  return React.isValidElement(elm);
};

const getColor = (color) => {
  switch (color) {
    case 'primary':
      return ColorToRGBA(Theme.PrimaryBlue);
    case 'infor':
      return ColorToRGBA(Theme.PrimaryFadedBlue);
    case 'success':
      return ColorToRGBA(Theme.PrimaryGreen);
    case 'error':
      return ColorToRGBA(Theme.PrimaryYellow);
    case 'danger':
      return ColorToRGBA(Theme.PrimaryBlue);
    default:
      return color || '#EEDEFE';
  }
};

const InforBubble: React.FC<InforProps> = ({ children, icon, header, info, color, img }) => {
  const isTagValid = isValidElement(icon);
  const isImgValid = isValidElement(img);
  const isHeaderValid = isValidElement(header);
  const isTextValid = isValidElement(info);
  const defColor = getColor(color);
  return (
    <InforWrapper color={defColor}>
      {!children ? (
        <>
          {icon ? <>{isTagValid ? icon : <Tag className={icon} />}</> : null}
          {img ? <>{isImgValid ? img : <Img src={img} />}</> : null}
          <ContentWrapper>
            {isHeaderValid ? (
              header
            ) : (
              <Text
                // bold
                block
                className="bubble"
                size={Theme.Small}
              >
                {header}
              </Text>
            )}
            {isTextValid ? (
              info
            ) : (
              <Text size={Theme.Paragraph} style={{ lineHeight: '20px' }}>
                {info}
              </Text>
            )}
          </ContentWrapper>
        </>
      ) : (
        { children }
      )}
    </InforWrapper>
  );
};

export default InforBubble;
