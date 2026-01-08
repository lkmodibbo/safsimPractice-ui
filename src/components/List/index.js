import React from 'react';
import styled from 'styled-components';

export const ListWrapper = styled.ul`
  list-style-type: none;
  padding: 20px 30px 0;

  & .header {
    font-size: ${(props) => (props.headerSize ? props.headerSize : '1.2em')};
    font-weight: 700;
    color: ${(props) => (props.color ? props.color : '#1F2124')};
    margin-bottom: 35px;
  }

  & li {
    display: block;
    list-style: none;
    padding: 15px 0;

    & a {
      display: flex;
      align-items: center;
      text-decoration: none;
      color: #fff;
      text-transform: capitalize;
      font-size: 1em;

      & i {
        display: flex;
        height: inherit;
        align-items: center;
        justify-content: center;
        margin-right: 20px;
      }
    }
  }
`;

const List = (props) => {
  const { header, headerSize, color, itemSize } = props;

  return (
    <ListWrapper {...props}>
      {header && <span className="header">{header}</span>}
      {props.children}
    </ListWrapper>
  );
};

export default List;
