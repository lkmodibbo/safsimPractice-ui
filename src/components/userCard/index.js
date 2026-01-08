import { Theme } from 'config/theme';
import styled, { css } from 'styled-components';

const UserWrapper = styled.div`
  ${(props) =>
    props.pad &&
    css`
      padding: ${(props) => (props.pad ? props.pad : '15px')};
    `}
  ${(props) =>
    props.bgColor &&
    css`
      background-color: ${(props) => (props.bgColor ? props.bgColor : '#FFF')};
    `}
    
    width: 100%;
  display: block;
  text-align: center;
  border-radius: 10px;
  border: 1px solid ${Theme.PrimaryBorderColor};
  ${(props) =>
    props.dashedBorder &&
    css`
      border: 1px dashed #cacfd9;
    `}
  ${(props) =>
    props.noBorder &&
    css`
      border: none;
    `}
  margin-bottom: 20px;
  position: relative;

  &:hover {
    border: 1px solid ${Theme.PrimaryColor};
  }
`;
const RemoveBtn = styled.div`
  width: 40px;
  height: 40px;
  border-radius: 100%;
  right: 20px;
  top: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #fff;
  color: #cacfd9;
  position: absolute;
  cursor: pointer;

  &:hover {
    border: 1px solid ${Theme.PrimaryColor};
  }
`;

export const UserCard = (props) => {
  return (
    <UserWrapper {...props}>
      {props.remove && (
        <RemoveBtn onClick={props.remove ? props.onClose : () => {}}>
          <i className="saf-close-circle" style={{ fontSize: '22px' }} />
        </RemoveBtn>
      )}
      {props.children}
    </UserWrapper>
  );
};
