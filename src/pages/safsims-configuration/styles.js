import { Theme } from 'config/theme';
import styled from 'styled-components';

export const I = styled.i`
  font-size: 36px;
  color: #ea2a8a;
  text-align: left;
  align-self: left;
`;

export const NameOrderConfigContainer = styled.div`
  position: relative;
  display: flex;
  gap: 10px;
  overflow: visible;

  & .pointer {
    position: relative;
    top: -5px;
    left: 0;
    width: 26px;
    height: 26px;

    & img {
      position: absolute;
      width: 100%;
      height: 100%;
    }
  }

  & .drag_container {
    position: relative;
    display: flex;
    gap: 5px;
    padding: 5px 5px;
    background: #d5dbe5;
    border-radius: 5px;

    & .drag_item {
      display: grid;
      grid-template-columns: max-content 1fr;
      grid-gap: 5px;
      align-items: center;
      border: 1px solid ${Theme.PrimaryBorderColor};
      border-radius: 10px;
      background-color: ${Theme.PrimaryWhite};
      padding: 5px 5px;

      & img {
        position: relative;
        width: 12px;
        height: 12px;
      }
    }
  }
`;
