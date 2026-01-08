import { Box, Modal, ModalBody, ModalClose, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { lighten } from 'polished';
import styled from 'styled-components';

const AInameWrapper = styled.div`
  width: 100%;
  padding: 0 10px;
  border-left: 2px solid ${Theme.PrimaryColor};
`;

const AIcommentWrapper = styled.div`
  width: 100%;
  padding: 5px 10px;
  border-left: 2px solid ${lighten(0.3, Theme.PrimaryColor)};
`;

// const AIcomment = (props) => {
//   return (
//     <div {...props}>
//       <AInameWrapper>
//         <Text style={{ fontWeight: '600' }}>Sims Bot</Text>
//       </AInameWrapper>
//       <AIcommentWrapper>
//         <Text>{props.comment}</Text>
//       </AIcommentWrapper>
//     </div>
//   );
// };

const AICommentsAllStudent = ({ open, close }) => {
  return (
    <Modal open={open} onClose={close}>
      <ModalBody width="60%" style={{ overflow: 'hidden' }}>
        <ModalClose onClick={close} style={{ marginTop: '10px' }}>
          {' '}
          <Text color={Theme.PrimaryWhite}>&times;</Text>{' '}
        </ModalClose>
        <Box pad="10px 20px" background={Theme.PrimaryFontColor}>
          <Text block size={Theme.H6} color={Theme.PrimaryWhite}>
            Subject Teacher’s Comment
          </Text>
          <Text
            block
            size={Theme.Paragraph}
            color={Theme.PrimaryWhite}
            style={{ fontWeight: '400' }}
          >
            Generate and see in full the comment developed by the AI with an option to regenerate
            the comment
          </Text>
        </Box>
        {/* AI generated comment section */}
        <Box pad="30px 20px" background={Theme.PrimaryWhite}>
          <AInameWrapper>
            <Text style={{ fontWeight: '600' }}>Sims Bot</Text>
          </AInameWrapper>
          <AIcommentWrapper>
            <Text>Please wait while the Sims Bot generates comments for all your students</Text>
          </AIcommentWrapper>
        </Box>
      </ModalBody>
    </Modal>
  );
};

export default AICommentsAllStudent;
