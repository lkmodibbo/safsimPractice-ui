import { Box, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import styled, { css } from 'styled-components';

const SectionWrapper = styled.div`
  ${(props) =>
    props.width &&
    css`
      width: ${(props) => (props.width ? props.width : '100%')};
    `}
  ${(props) =>
    props.margin &&
    css`
      margin: ${(props) => (props.margin ? props.margin : '100%')};
    `}
    position: relative;
`;
const SectionArea = styled.div`
  margin-top: 10px;
  width: 100%;
  border-radius: ${Theme.SecondaryRadius};
  border: 1px solid ${(props) => (props.borderColor ? props.borderColor : Theme.PrimaryGrey)};
  padding: ${(props) => props.pad};
  background: ${(props) => (props.background ? props.background : '')};
  ${(props) =>
    props.dashedBorder &&
    css`
      border: 1px dashed ${(props) => (props.borderColor ? props.borderColor : Theme.PrimaryGrey)};
    `};
`;

export const SectionCard = (props) => {
  return (
    <SectionWrapper {...props}>
      <Text size="14px" block color={Theme.PrimaryFontColor}>
        {props.title}
      </Text>
      <Box pad="5px 0">
        <Text size="12px" color={Theme.PrimaryGrey}>
          {props.description}
        </Text>
      </Box>
      <SectionArea
        pad={props.pad}
        borderColor={props.borderColor}
        dashedBorder={props.dashedBorder}
        background={props.background}
      >
        {props.children}
      </SectionArea>
    </SectionWrapper>
  );
};
