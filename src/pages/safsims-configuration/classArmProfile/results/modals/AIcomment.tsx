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

type AICommentPropsI = {
  open: boolean;
  close: () => void;
  AImodalTitle: string;
  studentResults: any;
  studentInfo: any;
  loadingComment: boolean;
  comment: string;
  saveGeneratedComment: (comment: string) => void;
  generateAIComment?: () => void;
};

const AIcomment = (props) => {
  return (
    <div {...props}>
      <AInameWrapper>
        <Text style={{ fontWeight: '600' }}>Sims Bot</Text>
      </AInameWrapper>
      <AIcommentWrapper>
        <Text>{props.comment}</Text>
      </AIcommentWrapper>
    </div>
  );
};

const AIComments = ({
  open,
  close,
  studentResults,
  studentInfo,
  AImodalTitle,
  loadingComment,
  comment,
  saveGeneratedComment,
  generateAIComment,
}: AICommentPropsI) => {
  return (
    <Modal open={open} onClose={close}>
      <ModalBody width="60%" style={{ overflow: 'hidden' }}>
        <ModalClose onClick={close} style={{ marginTop: '10px' }}>
          {' '}
          <Text color={Theme.PrimaryWhite}>×</Text>{' '}
        </ModalClose>
        <Box pad="10px 20px" background={Theme.PrimaryColor}>
          <Text block size={Theme.H6} color={Theme.PrimaryWhite}>
            {AImodalTitle}’s Comment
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
              {studentInfo.name && <Avatar round size="32px" name={studentInfo.name} />}
              <Box margin="0 0 0 10px">
                <Text block size="14px" style={{ fontWeight: '600' }}>
                  {studentInfo.name}
                </Text>
                <Text size={Theme.Small}> {studentInfo.code}</Text>
              </Box>
            </Box>
            {studentResults?.term_result?.result?.final_average && (
              <Box pad="20px" style={{ borderLeft: `1px solid ${Theme.PrimaryBorderColor}` }}>
                <Text block size="14px">
                  Final Average
                </Text>
                <Text size={Theme.Paragraph} style={{ fontWeight: '700' }}>
                  {studentResults?.term_result?.result?.final_average}
                </Text>
              </Box>
            )}
            {studentResults?.term_result?.result?.grade && (
              <Box pad="20px" style={{ borderLeft: `1px solid ${Theme.PrimaryBorderColor}` }}>
                <Text block size="14px">
                  Final Grade
                </Text>
                <Text size={Theme.Paragraph} style={{ fontWeight: '700' }}>
                  {studentResults?.term_result?.result?.grade}
                </Text>
              </Box>
            )}
          </Grid>
        </Box>
        {/* AI generated comment section */}
        <Box pad="30px 20px" background={Theme.PrimaryWhite}>
          {loadingComment ? (
            <Loader color={Theme.PrimaryColor} section />
          ) : (
            <AIcomment comment={comment} />
          )}
        </Box>
        <ModalFooter>
          <Box background={Theme.PrimaryWhite} pad="10px 20px">
            <Grid default="max-content auto max-content" alignItems="center">
              {/* To be used when api is ready to accept tone */}
              {/* <Box display="flex" style={{ alignItems: 'center' }}>
                <Text size="18px">
                  <i className="saf-messages-1" />
                </Text>
                <Text size="14px">Select tone: </Text>
              </Box>
              <Box>
                <Tag
                  color={Theme.PrimaryGrey}
                  spaceRight
                  style={{ backgroundColor: 'transparent', cursor: 'pointer' }}
                >
                  Strong
                </Tag>

                <Tag
                  color={Theme.PrimaryFontColor}
                  spaceRight
                  style={{ backgroundColor: 'transparent', cursor: 'pointer' }}
                >
                  Gentle
                </Tag>

                <Tag
                  color={Theme.PrimaryGrey}
                  spaceRight
                  style={{ backgroundColor: 'transparent', cursor: 'pointer' }}
                >
                  Soft
                </Tag>
              </Box> */}
              <Box>
                <Button
                  pale
                  spaceRight
                  color={Theme.PrimaryFontColor}
                  fontColor={Theme.PrimaryFontColor}
                  iconLeft={<i className="saf-refresh" />}
                  onClick={generateAIComment}
                >
                  {' '}
                  Regenerate{' '}
                </Button>
                <Button
                  color={Theme.PrimaryFontColor}
                  iconLeft={<i className="saf-like-1" />}
                  onClick={() => saveGeneratedComment(comment)}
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
