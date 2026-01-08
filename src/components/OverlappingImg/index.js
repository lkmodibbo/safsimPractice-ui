import styled from 'styled-components';
import { Theme } from 'config/theme';

export const OverlappingUsers = styled.div`
  display: inline-flex;
  align-items: center;
  max-width: 350px;
  background-color: #ececec;
  padding: 3px;
  border-radius: 50px;

  & .member-overlap-item {
    /* margin-right: -10px; */
    border: 2px solid #fff;
    cursor: pointer;
    position: relative;

    :hover {
      z-index: 5;
    }

    :not(:first-child) {
      margin-left: -10px;
    }

    &:hover::before {
      content: attr(data-title);
      position: relative;
      top: -18px;
      right: -40px;
      display: inline-block;
      padding: 3px 6px 2px;
      border-radius: 3px;
      background: ${Theme.PrimaryFontColor};
      color: #fff;
      font-size: 12px;
      font-family: sans-serif;
      white-space: nowrap;
    }
    /* &:hover::after {
            content: '';
            position: absolute;
            bottom: -10px;
            left: 8px;
            display: inline-block;
            color: #fff;
            border: 8px solid transparent;	
            border-bottom: 8px solid #000;
        } */
  }

  /* &:hover {
        & .member-overlap-item {
            :not(:first-child) {
                margin-left: 3px;
            }
        }  
    } */
`;
