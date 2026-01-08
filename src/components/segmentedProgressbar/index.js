import { Box, Text } from '@flexisaf/flexibull2';
import ProgressIndicator from 'components/progressIndicator';
import { Theme } from 'config/theme';
import { darken } from 'polished';
import styled, { css } from 'styled-components';

const Wrapper = styled.div`
  margin-bottom: 4px;
  width: 100%;
`;

const ProgressSegment = styled.div`
  display: flex;
  margin-bottom: 15px;
  width: 100%;
  background-color: ${Theme.PrimaryFade};
  border-radius: 3px;
`;

const Item = styled.div`
  width: ${(props) => props.width}%;
  background-color: ${(props) => props.color};
  margin-right: 2px;
  height: ${(props) => (props.height ? props.height : '8px')};
  border-radius: 3px;

  &:first-child {
    border-radius: 100px;
    /* border-top-left-radius: 3px;
    border-bottom-left-radius: 3px; */
  }

  &:last-child {
    border-radius: 100px;
    /* border-top-right-radius: 3px;
    border-bottom-right-radius: 3px; */
  }

  ${(props) =>
    props.noRadius &&
    css`
      border-radius: 0;
      &:first-child {
        border-radius: 0;
      }
      &:last-child {
        border-radius: 0;
      }
    `}
`;

const List = styled.div`
  padding: 20px 5px;
  border-bottom: 1px solid #ececec;
  display: flex;
  align-items: center;

  &:last-child {
    border-bottom: none;
  }
`;

export const Progress = (props) => {
  return (
    <Wrapper>
      <ProgressSegment>
        {props.options &&
          props.options.map((elem, index) => {
            return (
              <Item
                height={props.height}
                width={elem.percent}
                noRadius={props.noRadius}
                color={darken(0.1, elem.color)}
                key={index}
              />
            );
          })}
      </ProgressSegment>
      {props.progress ? (
        <>
          {props.options &&
            props.options.map((elem, index) => {
              return (
                <Text bold size="10px" color={elem.color} key={index}>
                  {elem.percent}% Complete{' '}
                </Text>
              );
            })}
        </>
      ) : null}

      {props.progressDetail ? (
        <Box style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
          {props.options &&
            props.options.map((elem, index) => {
              return (
                <ProgressIndicator
                  key={index}
                  percent={elem?.percent}
                  label={elem?.label}
                  color={darken(0.1, elem?.color)}
                />
              );
            })}
        </Box>
      ) : null}

      {props.noDetail ? null : (
        <>
          {props.options &&
            props.options.map((elem, index) => {
              return (
                <List key={index}>
                  <Box
                    margin="0 5px 0 0"
                    height="5px"
                    width="5px"
                    background={darken(0.1, elem.color)}
                    style={{ borderRadius: '100px' }}
                  />
                  <Box width="50%">
                    <Text size={Theme.Paragraph}> {elem.title} </Text>
                  </Box>
                  <Box width="50%" align="right">
                    <Text bold size={Theme.Paragraph} color={Theme.PrimaryFontColor}>
                      {' '}
                      {elem.percent}%
                    </Text>
                  </Box>
                </List>
              );
            })}
        </>
      )}
    </Wrapper>
  );
};

const RadialWrapper = styled.svg`
  transform: rotateZ(-90deg);
  & circle.chart-line {
    fill: none;
    stroke-linecap: round;
    stroke: ${(props) => props.color};
    stroke-width: ${(props) => props.thickness};
    stroke-dasharray: ${(props) => (((2 * 22 * props.size) / 14) * props.percent) / 100}
      ${(props) => (2 * 22 * props.size) / 14};
  }
  & circle.chart-bk {
    fill: ${(props) => (props.innerShade ? props.innerShade : 'none')};
    stroke: ${(props) => (props.outline ? props.outline : 'rgba(0,0,0,0.1)')};
    stroke-width: ${(props) => props.thickness};
  }
`;
export const RadialProgress = (props) => {
  const { size, thickness, color } = props;
  return (
    <RadialWrapper
      {...props}
      height={`${size + thickness * 2}px`}
      width={`${size + thickness * 2}px`}
      viewBox={`0 0 ${size + thickness * 2} ${size + thickness * 2}`}
    >
      <circle
        className="chart-bk"
        r={size / 2}
        cx={size / 2 + thickness}
        cy={size / 2 + thickness}
      />
      <circle
        className="chart-line"
        r={size / 2}
        cx={size / 2 + thickness}
        cy={size / 2 + thickness}
      />
    </RadialWrapper>
  );
};
