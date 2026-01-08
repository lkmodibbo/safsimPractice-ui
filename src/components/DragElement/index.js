import { Button, DropDown } from '@flexisaf/flexibull2';
import { Badge } from 'components/Badge';
import { Theme } from 'config/theme';
import styled from 'styled-components';

const DragWrapper = styled.div`
  width: 100%;
  display: flex;
  align-items: center;
  background: #fff;
  border: 1px solid #fff;
  padding: 10px;

  &:nth-child(odd) {
    background-color: rgba(208, 213, 217, 0.2);
  }

  &:last-child {
    border-bottom: none;
  }

  & .drag-icon {
    border-radius: ${Theme.PrimaryRadius};
    display: grid;
    width: 26px;
    height: 26px;
    align-items: center;
    justify-content: center;
    font-size: 12px;
    color: ${Theme.PrimaryBorderColor};
    & i {
      display: block;
    }
  }

  & .data_col {
    width: 300px;
    padding: 0 15px;

    &:last-child {
      width: 100px;
    }
  }

  &:hover {
    border: 1px solid ${Theme.PrimaryColor};
    background: #fafafa;

    & .drag-icon {
      color: ${Theme.PrimaryGrey};
    }
  }
`;

export const DragTable = styled.div`
  background: #fff;
  border-radius: ${Theme.SecondaryRadius};
  border: 1px solid ${Theme.PrimaryBorderColor};
  padding: 1px;

  ${DragWrapper} {
  }
`;

export const DragTableHeader = styled.div`
  width: 100%;
  display: flex;
  align-items: center;
  background: #fff;
  border-bottom: 1px solid ${Theme.PrimaryBorderColor};
  padding: 10px;

  & .drag-icon_header {
    width: 26px;
  }

  & .data_col_header {
    width: 300px;
    padding: 0 15px;

    &:last-child {
      width: 100px;
    }
  }
`;

const DragElement = ({ elem, provided, snapshot, handleMenu, handleTitleClick }) => {
  let id = elem.sn;

  return (
    <DragWrapper
      ref={provided.innerRef}
      {...provided.draggableProps}
      snapshot={snapshot}
      {...provided.dragHandleProps}
    >
      <div className="drag-icon">
        <i className="saf-braille" />
      </div>
      <div className="data_col">
        <span>{elem.class_order}</span>
      </div>
      <div className="data_col">
        <span
          onClick={() => handleTitleClick(id)}
          style={{ cursor: 'pointer', color: Theme.PrimaryBlue }}
        >
          {elem.class_name}
        </span>
      </div>
      <div className="data_col">
        <span>{elem.class_code}</span>
      </div>
      <div className="data_col">
        <span>{elem.level_type}</span>
      </div>
      <div className="data_col">
        <span>{elem.no_of_arms}</span>
      </div>
      <div className="data_col">
        <span>{elem.date_created}</span>
      </div>
      <div className="data_col">
        {elem.active_status === 'ACTIVE' ? (
          <Badge color={Theme.PrimaryGreen} label="active" />
        ) : (
          <Badge color={Theme.PrimaryRed} label="inactive" />
        )}
        {/* <span>{elem.date_created}</span> */}
      </div>
      <div className="data_col">
        <DropDown
          label={
            <Button
              color={Theme.PrimaryFade}
              fontColor={Theme.PrimaryGrey}
              pad="0 10px"
              icon={<i className="saf-more" />}
            />
          }
          className="second_step"
          menuAlign="bottom right"
          menuList={handleMenu(id)}
        />
      </div>
    </DragWrapper>
  );
};

export default DragElement;
