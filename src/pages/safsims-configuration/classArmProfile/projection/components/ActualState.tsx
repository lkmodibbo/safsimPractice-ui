import { Text } from '@flexisaf/flexibull2';
import AtomTick from 'assets/atom-tick.svg';
import styled from 'styled-components';
const ContentWrapper = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
`;
const ActualState = ({ label }: { label?: string }) => {
  return (
    <ContentWrapper>
      <img src={AtomTick} height={14} width={14} />
      <Text>{label}</Text>
    </ContentWrapper>
  );
};

export default ActualState;
