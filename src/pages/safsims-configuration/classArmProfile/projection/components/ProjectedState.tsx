import { Text } from '@flexisaf/flexibull2';
import AtomCycle from 'assets/atom-cycle.svg';
import styled from 'styled-components';
const ContentWrapper = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
`;

const ProjectedState = ({ label }: { label?: string }) => {
  return (
    <ContentWrapper>
      <img src={AtomCycle} height={14} width={14} />
      <Text>{label}</Text>
    </ContentWrapper>
  );
};

export default ProjectedState;
