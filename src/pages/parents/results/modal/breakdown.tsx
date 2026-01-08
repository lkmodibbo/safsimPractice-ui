import {
  Avatar,
  Box,
  Button,
  FlexiLine,
  Grid,
  Modal,
  ModalBody,
  ModalFooter,
  Spacer,
  Table,
  Tag,
  Text,
} from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { lighten } from 'polished';
import { FIX_ANY } from 'utils/types';
import { nameOrder } from 'utils/utils';

type BreakDownProps = {
  open: boolean;
  close: (val: boolean) => void;
  childData: FIX_ANY;
  subjectResultBreakdown: FIX_ANY;
};

const BreakDown = ({ open, close, childData, subjectResultBreakdown }: BreakDownProps) => {
  const { subject_name, result, subject_comment, assessment_results = [] } = subjectResultBreakdown;

  const { class_information, term, student } = childData || {};

  const xData = assessment_results?.map((elem) => {
    return elem.result?.assessment_name;
  });
  function percentage(childScore, percentage) {
    return Math.round((100 * childScore) / percentage);
  }
  const yData = assessment_results?.map((elem) => {
    return { uv: percentage(elem.result?.score, elem.result?.percentage) };
  });

  return (
    <Modal open={open} onClose={close} center={false}>
      <ModalBody width="60vw">
        <Box pad="40px">
          <Grid default="max-content auto">
            <Box>
              <Text color={Theme.PrimaryGrey} bold block>
                {nameOrder({ data: student })}
              </Text>
              <Text size="20px" bold block style={{ margin: '10px 0' }}>{`${subject_name}`}</Text>
              <Box margin="10px 0">
                <Tag
                  solid
                  color={lighten(0.25, Theme.PrimaryGrey)}
                  fontColor={Theme.PrimaryGrey}
                  spaceRight
                >
                  {`${term?.session?.id} Session`}
                </Tag>
                <Tag
                  solid
                  color={lighten(0.25, Theme.PrimaryGrey)}
                  fontColor={Theme.PrimaryGrey}
                  spaceRight
                >
                  {`${term?.term_type} Term`}
                </Tag>
                <Tag
                  solid
                  color={lighten(0.25, Theme.PrimaryGrey)}
                  fontColor={Theme.PrimaryGrey}
                  spaceRight
                >
                  {`${class_information?.short_name} ${class_information?.arm}`}
                </Tag>
              </Box>
            </Box>
            <Box align="right">
              <Avatar
                src=""
                name={nameOrder({ data: student })}
                margin="0 10px"
                size="60px"
                round
              />
            </Box>
          </Grid>
        </Box>
        <Box pad="40px" background={Theme.PrimaryColor}>
          <Grid default="max-content max-content max-content" alignItems="baseline" gap="48px">
            <Box>
              <div>
                {' '}
                <Text color="#fff">
                  {' '}
                  <i>Total Score</i>{' '}
                </Text>{' '}
              </div>
              <div style={{ marginTop: '10px' }}>
                <Text size="37px" color="#fff" bold>
                  {`${result?.final_average}`}{' '}
                </Text>
                <Text size="18px" color="#fff" bold>
                  {' '}
                  marks{' '}
                </Text>
              </div>
            </Box>
            <Box>
              <div>
                {' '}
                <Text color="#fff">
                  {' '}
                  <i>Grade</i>{' '}
                </Text>{' '}
              </div>
              <div style={{ marginTop: '28px' }}>
                {' '}
                <Text size="18px" color="#fff" bold>{`${result?.grade}`}</Text>{' '}
              </div>
            </Box>
            <Box>
              <div>
                {' '}
                <Text color="#fff">
                  {' '}
                  <i>Subject teacher’s comment</i>{' '}
                </Text>{' '}
              </div>
              <div style={{ marginTop: '28px' }}>
                {' '}
                <Text size="18px" color="#fff">
                  {subject_comment || 'N/A'}
                </Text>{' '}
              </div>
            </Box>
          </Grid>
        </Box>

        <Box pad="40px">
          <Text>
            {' '}
            <i>Assessment Breakdown</i>{' '}
          </Text>
          <Grid default="1fr 1fr">
            {assessment_results?.map((elem, index) => {
              return (
                <Box>
                  <Table key={index} firstColBorder cellPad="15px">
                    <Box
                      colSpan="4"
                      style={{
                        borderBottom: `1px solid ${lighten(0.2, Theme.PrimaryGrey)}`,
                        padding: '15px',
                        background: `${lighten(0.3, Theme.PrimaryGrey)}`,
                        textAlign: 'center',
                      }}
                    >
                      <Text
                        bold
                        size="12px"
                        color={Theme.PrimaryGrey}
                      >{`${elem.result?.assessment_name}`}</Text>
                    </Box>
                    <table>
                      <thead>
                        <tr>
                          {elem.assessment_breakdowns?.map((data, i) => {
                            return (
                              <th key={i}>
                                {' '}
                                <Text color={Theme.PrimaryGrey}>{data.assessment_name}</Text>{' '}
                              </th>
                            );
                          })}
                          <th>
                            {' '}
                            <Text color={Theme.PrimaryGrey} uppercase>
                              {' '}
                              Total{' '}
                            </Text>{' '}
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          {elem.assessment_breakdowns?.map((data, i) => {
                            return (
                              <td key={i} style={{ textAlign: 'center' }}>
                                <Text>
                                  {data.score}
                                  <Text
                                    size="10px"
                                    color={Theme.PrimaryGrey}
                                  >{`/${data.percentage}`}</Text>
                                </Text>
                              </td>
                            );
                          })}
                          <td style={{ textAlign: 'center' }}>
                            <Text>
                              {elem.result?.score}
                              <Text
                                size="10px"
                                color={Theme.PrimaryGrey}
                              >{`/${elem.result?.percentage}`}</Text>
                            </Text>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </Table>
                </Box>
              );
            })}
          </Grid>
        </Box>

        <Box pad="40px" style={{ borderTop: `1px solid ${Theme.PrimaryGrey}` }}>
          <Text>
            {' '}
            <i>Performance across assessments</i>{' '}
          </Text>
          <Spacer />
          {xData?.length > 0 && yData?.length > 0 && (
            <FlexiLine xAxis yAxis xData={xData} yData={yData} grid="2 2" height={200} tooltip />
          )}
        </Box>

        <ModalFooter>
          <Box pad="20px 40px" align="right">
            <Button pale color={Theme.PrimaryGrey} fontColor={Theme.PrimaryGrey} onClick={close}>
              <Text>Close</Text>
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default BreakDown;
