import { Input, Select, TextArea } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import styled from 'styled-components';

export const ModInput = styled(Input)`
  border: none;
  /* border-right: 1px solid ${Theme.PrimaryBorderColor}; */
  height: 52px;

  & .flexi-input-affix-wrapper {
    /* border-radius: none; */
    border: 0;
    height: 100%;

    & input {
      height: 100%;
      width: ${(props) => props.width};
      border-radius: 0px;
      border: none;
      border-right: 1px solid ${Theme.PrimaryBorderColor};
      outline: ${Theme.PrimaryRed};
    }
  }
`;

export const ModSelect = styled(Select)`
  &.flexi-select {
    outline: none;
    & .flexi__control {
      border-radius: 0px;
      border: 0px solid transparent;
      outline: none;
    }
  }
`;

export const ModTextArea = styled(TextArea)`
  background: transparent;
  border: none;
  outline: none;
  width: 100%;
  resize: none;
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
  /* background-color: #fafafa; */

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
