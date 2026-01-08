import { Theme } from 'config/theme';
import styled from 'styled-components';

export const StudentCard = styled.div`
  /* padding: 20px; */
  border-radius: 5px;
  position: relative;
  background-color: ${(props) => (props.bgColor ? props.bgColor : '#fff')};
  border-radius: ${Theme.SecondaryRadius};
  width: ${(props) => (props.width ? props.width : '100%')};
  height: ${(props) => (props.height ? props.height : '100%')};
  overflow: hidden;
`;

export const PlainCard = (props) => {
  return <StudentCard {...props}>{props.children}</StudentCard>;
};

PlainCard.defaultProps = {
  background: '#fff',
  color: Theme.PrimaryColor,
};
