import {
  Avatar,
  Box,
  Button,
  Grid,
  Loader,
  Modal,
  ModalBody,
  ModalClose,
  ModalFooter,
  Text,
} from '@flexisaf/flexibull2';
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

const AIComments = ({
  open,
  close,
  studElem,
  calculateTotal,
  calculateMaxTotal,
  generateSingleAIComment,
  loadingComment,
  comment,
  saveComment,
}) => {
  return (
    <Modal open={open} onClose={close}>
      <ModalBody width="60%" style={{ overflow: 'hidden' }}>
        <ModalClose onClick={close} style={{ marginTop: '10px' }}>
          {' '}
          <Text color={Theme.PrimaryWhite}>&times;</Text>{' '}
        </ModalClose>
        <Box pad="10px 20px" background={Theme.PrimaryColor}>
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
        {/* student details section */}
        <Box pad="0 20px" style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}>
          <Grid default="auto max-content max-content" alignItems="center">
            <Box display="flex" style={{ alignItems: 'center' }}>
              <Avatar round size="32px" name="Jon Snow" />
              <Box margin="0 0 0 10px">
                <Text block size="14px" style={{ fontWeight: '600' }}>
                  {studElem.name}
                </Text>
                <Text size={Theme.Small}> {studElem.code} </Text>
              </Box>
            </Box>
            <Box pad="20px" style={{ borderLeft: `1px solid ${Theme.PrimaryBorderColor}` }}>
              <Text block size="14px">
                Total
              </Text>
              <Text size={Theme.Paragraph} style={{ fontWeight: '700' }}>
                <b>{calculateTotal()}</b> /{calculateMaxTotal()}
              </Text>
            </Box>
          </Grid>
        </Box>
        {/* AI generated comment section */}
        <Box pad="30px 20px" background={Theme.PrimaryWhite}>
          <AInameWrapper>
            <Text style={{ fontWeight: '600' }}>Sims Bot</Text>
          </AInameWrapper>
          <AIcommentWrapper>
            {loadingComment ? (
              <Loader color={Theme.PrimaryColor} section />
            ) : (
              <Text style={{ textWrap: 'wrap' }}>{comment}</Text>
            )}
          </AIcommentWrapper>
        </Box>
        <ModalFooter>
          <Box background={Theme.PrimaryWhite} pad="10px 20px">
            <Grid default="max-content auto max-content" alignItems="center">
              <Box>
                <Button
                  pale
                  spaceRight
                  color={Theme.PrimaryFontColor}
                  fontColor={Theme.PrimaryFontColor}
                  iconLeft={<i className="saf-refresh" />}
                  onClick={() => generateSingleAIComment(studElem.id)}
                >
                  {' '}
                  Regenerate{' '}
                </Button>
                <Button
                  color={Theme.PrimaryFontColor}
                  iconLeft={<i className="saf-like-1" />}
                  onClick={() => saveComment(comment)}
                >
                  {' '}
                  Use this comment{' '}
                </Button>
              </Box>
            </Grid>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default AIComments;
