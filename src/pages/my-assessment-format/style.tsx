import { Theme } from 'config/theme';
import styled, { css } from 'styled-components';

export const Wrapper = styled.div`
  border-radius: ${Theme.SecondaryRadius};
  border: 1px solid ${Theme.PrimaryBorderColor};
  position: relative;
  padding: 15px;
  overflow: hidden;
  transition: border 1s;
  cursor: pointer;
  margin-bottom: 10px;

  &:hover {
    border: 1px solid ${Theme.PrimaryFontColor};
  }

  ${(props) =>
    props.Active &&
    css`
      border: 2px solid ${Theme.PrimaryColor};
      box-shadow: 0 4px 10px #bfd8fc;

      &:hover {
        border: 2px solid ${Theme.PrimaryColor};
        background-color: #fafafa;
      }
    `}

  img {
    transform: rotate(-35deg);
    position: absolute;
    top: 35px;
    right: -20px;
    filter: grayscale(100%);
    ${(props) =>
      props.Active &&
      css`
        filter: grayscale(0%);
      `}
  }
`;

export const SubBreakdown = styled.ol`
  width: 85%;
  max-width: 700px;
  margin-left: 20px;
  margin-right: auto;
  margin-top: 0px;
  display: flex;
  flex-direction: column;
  padding: 20px 0 5px 32px;
  border-left: 1px solid ${Theme.PrimaryBorderColor};
  /* font-size: 1.125rem; */
  background-color: #fafafa;

  & .timeline-item {
    display: flex;
    gap: 5px;

    & + * {
      margin-top: 24px;
    }

    & .new-comment {
      width: 100%;
    }
    & .timeline-item-icon {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 40px;
      height: 40px;
      border-radius: 50%;
      margin-left: -52px;
      flex-shrink: 0;
      overflow: hidden;
    }
  }
`;
