import { Box, Button, Modal, ModalBody, ModalClose, Table, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { Img } from 'pages/staff-management/styles';
import { lighten } from 'polished';

const ConflictModal = ({ open, close, activeConflict, sort, resolveConflict }) => {
  const { student, assessment, dbAssessment, dbAssessments, localAssessments, subject } =
    activeConflict || {};

  return (
    <Modal open={open} onClose={close}>
      <ModalBody width="90vw">
        <ModalClose onClick={close} style={{ color: '#fff', top: '4px', right: '5px' }}>
          &times;
        </ModalClose>
        <Box>
          <Box
            pad="32px"
            background={Theme.PrimaryColor}
            style={{
              borderRadius: `${Theme.SecondaryRadius} ${Theme.SecondaryRadius} 0 0`,
            }}
          >
            <Box display="flex" style={{ alignItems: 'center' }}>
              <Box>
                <Img
                  src={student?.photo || 'https://safsims.s3.us-east-2.amazonaws.com/default.svg'}
                  height="70px"
                  width="70px"
                />
              </Box>
              <Box margin="0 0 0 20px">
                <Text block bold color="#fff" size="24px">
                  {' '}
                  {student?.name}{' '}
                </Text>
                <Text color="#fff"> {student?.code} </Text>
              </Box>
            </Box>
          </Box>
          <Box>
            <Box pad="20px 32px">
              <Text block size="16px">
                {' '}
                {subject?.name}{' '}
              </Text>

              <Text block style={{ marginBottom: '20px', marginTop: '30px' }}>
                Online Record
              </Text>

              <Table striped cellPad="15px 20px">
                <table>
                  <thead>
                    <tr>
                      {dbAssessments?.sort(sort).map((x) => (
                        <th key={x.id}>
                          <Text>{x?.name}</Text>
                        </th>
                      ))}
                      <th>Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    <tr style={{ background: lighten(0.3, Theme.PrimaryGreen) }}>
                      {dbAssessments?.sort(sort).map((x) => (
                        <td key={x.id}>
                          <tr>
                            {x.breakdown.sort(sort).map((y) => (
                              <th>{y?.name}</th>
                            ))}
                          </tr>
                          <tr>
                            {x.breakdown.sort(sort).map((y) => (
                              <td>{y?.student_score}</td>
                            ))}
                          </tr>
                        </td>
                      ))}
                      <td>
                        <Button onClick={() => resolveConflict(activeConflict, 'online')}>
                          Keep Online Scores
                        </Button>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </Table>

              <Box style={{ height: '100px' }} />
              <Text style={{ marginBottom: '20px' }}>Local Record</Text>

              <Table striped cellPad="15px 20px">
                <table>
                  <thead>
                    <tr>
                      {localAssessments?.sort(sort).map((x) => (
                        <th key={x.id}>
                          <Text>{x?.name}</Text>
                        </th>
                      ))}
                      <th>Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    <tr style={{ background: lighten(0.3, Theme.PrimaryRed) }}>
                      {localAssessments?.sort(sort).map((x) => (
                        <td key={x.id}>
                          <tr>
                            {x.breakdown.sort(sort).map((y) => (
                              <th>{y?.name}</th>
                            ))}
                          </tr>
                          <tr>
                            {x.breakdown.sort(sort).map((y) => (
                              <td>{y?.student_score}</td>
                            ))}
                          </tr>
                        </td>
                      ))}
                      <td>
                        <Button onClick={() => resolveConflict(activeConflict, 'local')}>
                          Keep Local Scores
                        </Button>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </Table>
            </Box>
          </Box>
        </Box>
      </ModalBody>
    </Modal>
  );
};

export default ConflictModal;
