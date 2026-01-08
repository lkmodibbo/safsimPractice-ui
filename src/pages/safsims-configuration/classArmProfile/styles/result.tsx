import { transparentize } from 'polished';
import styled, { css } from 'styled-components';
import { mobileMaxWidth } from 'utils/utils';

const mobileView = window.screen.width < mobileMaxWidth;

export const ResultBookLayout = styled.div`
  width: 100%;
  background: #fff;
  border: 1px solid ${(props) => props.theme.PrimaryBorderColor};
  border-radius: ${(props) => props.theme.SecondaryRadius};

  ${(props) =>
    props.pale &&
    css`
      background: none;
      border: 0;
      border-radius: 0;
    `}

  & .gb_area {
    min-height: 100vh;
    position: relative;
    display: grid;
    grid-template-columns: minmax(170px, 280px) auto;
    box-sizing: border-box;

    .gb_leftpane {
      border-right: 1px solid ${(props) => props.theme.PrimaryBorderColor};
      border-radius: ${(props) => props.theme.SecondaryRadius} 0 0
        ${(props) => props.theme.SecondaryRadius};
    }

    .gb_title {
      height: 80px;
      display: flex;
      align-items: center;
      border-bottom: 1px solid ${(props) => props.theme.PrimaryBorderColor};
      padding: 0 15px;
    }
    .gb_search {
      height: 70px;
      display: flex;
      align-items: center;
      border-bottom: 1px solid ${(props) => props.theme.PrimaryBorderColor};
      padding: 0 15px;
    }
    & .gb_scroll {
      max-height: calc(100vh - 4vh - 280px);
      overflow-y: scroll;
    }
  }
  & .gb_assess {
    min-height: calc(100vh - 4vh - 150px);
    display: grid;
    grid-template-rows: 80px auto max-content;
    & .gb_student {
      border-bottom: 1px solid ${(props) => props.theme.PrimaryBorderColor};
      display: grid;
      padding: 0 20px;
      height: 80px;
      align-items: center;
      grid-template-columns: 60px auto max-content;
      grid-gap: 20px;
      align-items: center;
      ${() =>
        mobileView &&
        css`
          grid-gap: 10px;
          padding: 0 10px;
        `}
    }

    & .gb_button {
      border-top: 1px solid ${(props) => props.theme.PrimaryBorderColor};
      padding: 20px 30px;
    }
  }

  & .rb-subject-box {
    border-radius: ${(props) => props.theme.PrimaryRadius};
    margin: 5px 0;
    border: 1px solid ${(props) => props.theme.PrimaryBorderColor};

    & .rb-subject-title {
      padding: 8px 10px;
      background: #fff;
      border-bottom: 1px solid ${(props) => props.theme.PrimaryBorderColor};
      border-right: 1px solid ${(props) => props.theme.PrimaryBorderColor};
      font-weight: 600;
    }

    & .rb-subject-trait,
    .rb-subject-rating {
      padding: 8px 10px;
      border-bottom: 1px solid ${(props) => props.theme.PrimaryBorderColor};
      background-color: ${(props) => transparentize(0.4, props.theme.PrimaryFade)};
    }

    & .rb-subject-comment {
      font-size: 10px;
      color: #8e8e8e;
      font-weight: 600;
    }
  }

  & .gb_result {
    background-color: ${(props) => transparentize(0.4, props.theme.PrimaryFade)};
    border: 1px solid ${(props) => props.theme.PrimaryBorderColor};
    border-radius: ${(props) => props.theme.SecondaryRadius};
    overflow: hidden;
    margin: 40px;
    ${(props) =>
      props.pale &&
      css`
        margin: 0;
      `}

    ${() =>
      mobileView &&
      css`
        margin: 10px;
      `}

    & .lm-60 {
      width: 60px;
      text-align: center;
    }

    & table {
      width: 100%;
      border-collapse: collapse;
      & tbody {
        width: 100%;
        border-bottom: 1px solid ${(props) => props.theme.PrimaryBorderColor};
        &:nth-child(even) {
          background-color: #fff;
        }
        & tr {
          vertical-align: top;
          border-bottom: 1px solid ${(props) => props.theme.PrimaryBorderColor};
          & td {
            /* padding: 10px; */
          }

          &:last-child {
            border-bottom: none;
          }
        }
        &:last-child {
          border-bottom: none;
        }
      }
      .br {
        border-right: 1px solid ${(props) => props.theme.PrimaryBorderColor};
      }
    }
  }
  & .gb_comment {
    border-top: 1px solid ${(props) => props.theme.PrimaryBorderColor};
    padding: 20px 30px;
    display: grid;
    grid-template-columns: 1fr 1fr;
    grid-gap: 30px;
    & .gb_comment_label {
      margin-bottom: 10px;
      display: block;
    }
  }
`;
