import { Theme } from 'config/theme';
import styled from 'styled-components';

export const ProjectionStyleCard = styled.div`
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  border: 1px solid ${Theme.PrimaryBorderColor};
  border-radius: 5px;
  min-width: 340px;
  width: auto;
  min-height: 125px;
  height: auto;
  padding: 10px;

  & .pc_icon {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 24px;
    height: 24px;
    padding: 5px;
    border-radius: 10px;
    background-color: ${Theme.PrimaryFade};
  }

  & .pc_section {
    position: relative;
    display: flex;
    flex-direction: row;
    gap: 30px;

    & .pc_item_sperator {
      position: relative;
      top: 0;
      width: 1px;
      height: 100%;
      background-color: ${Theme.PrimaryBorderColor};
    }

    & .pc_item {
      position: relative;
      display: flex;
      flex-direction: column;
      flex-grow: 1;
      gap: 10px;
      min-height: 50px;
      height: auto;

      & .pc_item_header {
        font-weight: 700;
        font-size: 22px;
      }

      & .pc_item_content {
        font-weight: 400;
        font-size: 14px;
      }
    }
  }
`;
