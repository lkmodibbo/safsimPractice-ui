import { Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import styled from 'styled-components';

type EvaluatorBubbleProps = {
  children?: React.ReactNode;
  src?: string;
  name?: string;
  role?: string;
  actionButtons?: React.ReactNode;
} & React.AllHTMLAttributes<HTMLDivElement>;

const BubbleWrapper = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
  gap: 10px;
  flex-grow: 1;
  box-shadow: 0 0 1px rgba(0, 0, 0, 0.1);
  padding-bottom: 10px;
  border: 1px solid ${Theme.PrimaryBorderColor};
  background-color: #fafafa;
  border-radius: ${Theme.SecondaryRadius};
  overflow: hidden;
`;

const BubbleHeader = styled.div`
  position: relative;
  background: linear-gradient(90deg, #0066f5 -2.35%, #84a2ff 100%);
  width: 100%;
  height: 72px;
  overflow: visible;
  margin-bottom: 24px;
`;

const ImageContainer = styled.div`
  position: absolute;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 56px;
  height: 56px;
  bottom: -28px;
  left: calc(50% - 25px);
  border-radius: 50%;
  background-color: ${Theme.PrimaryFade};
`;

const BubbleImage = styled.img`
  position: absolute;
  width: 100%;
  height: 100%;
  border-radius: 50%;
`;

const BubbleContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 5px 10px;
`;

const ActionButtonsWrapper = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  padding: 20px 10px;
`;

const EvaluatorBubble: React.FC<EvaluatorBubbleProps> = ({
  children,
  src,
  name,
  role,
  actionButtons,
  ...nativeProps
}) => {
  return (
    <BubbleWrapper {...nativeProps}>
      <BubbleHeader>
        <ImageContainer>
          {src ? (
            <BubbleImage src={src} />
          ) : (
            <i className="saf-user" style={{ fontSize: '22px' }}></i>
          )}
        </ImageContainer>
      </BubbleHeader>
      {(name || role) && (
        <BubbleContainer>
          <Text style={{ fontSize: '14px', fontWeight: 500 }}>{name}</Text>
          <Text style={{ fontSize: Theme.Paragraph }}>{role}</Text>
        </BubbleContainer>
      )}
      {actionButtons && <ActionButtonsWrapper>{actionButtons}</ActionButtonsWrapper>}
      {children}
    </BubbleWrapper>
  );
};

export default EvaluatorBubble;
