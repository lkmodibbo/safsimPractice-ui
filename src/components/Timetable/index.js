import { Theme } from 'config/theme';
import styled, { css } from 'styled-components';

export const MiniEventBat = styled.span`
  padding: 10px;
  background-color: ${(props) => props.bgColor};
  width: ${(props) => props.eventWidth}%;
  /* min-height: 50px; */
  height: auto;
  cursor: pointer;
  margin-left: ${(props) => props.leftMargin}%;
  margin-right: 2px;
  z-index: 1;
  border-radius: ${Theme.PrimaryRadius};
  ${(props) =>
    props.break &&
    css`
      color: ${Theme.PrimaryFontColor};
      background: repeating-linear-gradient(
        45deg,
        #ececec,
        #ececec 10px,
        #f2f2f2 10px,
        #f2f2f2 20px
      );
    `}
`;

export const EventBat = styled.span`
  position: absolute;
  padding: 5px;
  background-color: ${(props) => props?.bgColor ?? 'transparent'};
  width: ${(props) => props?.eventWidth}%;
  /* min-height: 50px; */
  height: auto;
  cursor: pointer;
  margin-left: ${(props) => props?.leftMargin}%;
  margin-right: 2px;
  z-index: 1;
  border-radius: ${Theme?.PrimaryRadius};
  ${(props) =>
    props?.break &&
    css`
      color: ${Theme.PrimaryFontColor};
      background: repeating-linear-gradient(
        45deg,
        #ececec,
        #ececec 10px,
        #f2f2f2 10px,
        #f2f2f2 20px
      );
    `}
`;

export const Timetable = styled.div`
  & .time-intvals {
    display: grid;
    grid-template-columns: repeat(15, 1fr);
    text-transform: capitalize;
    font-size: ${Theme.Paragraph};
    border-bottom: 1px solid ${Theme.PrimaryBorderColor};

    & div {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 100%;
      padding: 10px;
      /* border: 1px solid ${Theme.PrimaryBorderColor}; */
    }
  }

  & .week-day {
    display: grid;
    grid-template-columns: repeat(15, 1fr);
    text-transform: capitalize;
    font-size: ${Theme.Paragraph};
    /* border-bottom: 1px solid ${Theme.PrimaryBorderColor}; */

    & div {
      display: flex;
      align-items: center;
      justify-content: flex-start;
      width: 100%;
      height: 100px;
      padding: 5px;
      border-bottom: 1px solid ${Theme.PrimaryBorderColor};

      &.day {
        padding: 0 10px;
      }
      &.time-slot {
        border-bottom: 1px dashed ${Theme.PrimaryBorderColor};
        border-right: 1px dashed ${Theme.PrimaryBorderColor};
        position: relative;
        overflow: visible;
        display: flex;

        &:last-child {
          border-right: none;
        }

        &::before,
        &::after {
          content: '';
          position: relative;
          width: 49%;
          border-radius: ${Theme.SecondaryRadius};
          height: 80px;
          background-color: #fafafa;
          margin-left: 2%;
        }
      }
    }

    &:last-child {
      & div {
        border-bottom: none;
      }
    }
  }
`;
