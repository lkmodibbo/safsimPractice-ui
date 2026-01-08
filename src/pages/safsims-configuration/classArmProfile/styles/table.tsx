import { transparentize } from 'polished';
import React from 'react';
import styled from 'styled-components';

export const SimpleTable = styled.table`
  border-top: 1px solid ${(props) => props.theme.PrimaryBorderColor};
  width: 100%;
  /* border-bottom: 1px solid ${(props) => props.theme.PrimaryBorderColor}; */
  border-collapse: collapse;

  & thead {
    & th {
      border-bottom: 1px solid ${(props) => props.theme.PrimaryBorderColor};
      text-align: left;
      padding: 10px;
      border-right: 1px solid ${(props) => props.theme.PrimaryBorderColor};
      &:last-child {
        border-right: none;
      }
    }
  }
  & tbody {
    & tr {
      border-bottom: 1px solid ${(props) => props.theme.PrimaryBorderColor};
      & td {
        padding: 10px;
        border-right: 1px solid ${(props) => props.theme.PrimaryBorderColor};
        vertical-align: top;
        white-space: nowrap;
        &:last-child {
          border-right: none;
        }
      }
      &:last-child {
        border-bottom: none;
      }
      &:nth-child(odd) {
        background: ${(props) => transparentize(0.5, props.theme.PrimaryFade)};
      }
    }
  }
  & li {
    padding: 10px;
    border-bottom: 1px dotted ${(props) => props.theme.PrimaryBorderColor};
    list-style: none;
    &:last-child {
      border-bottom: none;
    }
  }
  .pd-0 {
    padding: 0;
  }
  .ct {
    text-align: center;
  }
`;
