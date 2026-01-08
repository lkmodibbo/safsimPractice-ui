import { Box, EmptyState, Loader, Modal, ModalBody, ModalClose, Table } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import useClassesGet from 'general-hooks/useClassesGet';
import { TermDto } from 'generated';
import ClassItem from './components/ClassItem';

const columns = [
  {
    title: 'S/N',
    dataIndex: 'serial_number',
    key: 'serial_number',
  },
  {
    title: 'Name',
    dataIndex: 'name',
    key: 'name',
  },
  {
    title: 'Students in Previous Term',
    dataIndex: 'no_of_students',
    key: 'no_of_students',
  },
  {
    title: 'Actions',
    dataIndex: '',
    key: 'operations',
  },
];

interface IProps {
  isOpen: boolean;
  onClose: () => void;
  classLevelId?: string;
  term: any;
  session?: string;
  allTerms: TermDto[];
}

const ConfigureClassMembersModal = ({ onClose, isOpen, classLevelId, term, allTerms }: IProps) => {
  const termId = term?.term_id;
  const { loading, classes } = useClassesGet({
    classLevelId,
    termId,
  });

  const termDto = allTerms.find((item) => item.term_id === term?.term_id);

  const previousTerm = allTerms.find(
    (item) =>
      item.session?.id === termDto?.session?.id &&
      item.school_term_definition?.definition_order ===
        (termDto?.school_term_definition?.definition_order || 0) - 1,
  );

  return (
    <>
      <Modal open={isOpen} onClose={onClose} center>
        <ModalBody width="45vw">
          <ModalClose onClick={onClose}>&times;</ModalClose>
          <Box pad="10px 30px">
            <h1>Configure Class Members</h1>
          </Box>
          <Box pad="10px 10px">
            {loading ? (
              <Box pad="150px 0">
                <Loader color={Theme.PrimaryColor} section />
              </Box>
            ) : (
              <>
                {classes.length > 0 ? (
                  <>
                    <Table striped cellPad="15px 20px">
                      <table>
                        <thead>
                          <tr>
                            {columns &&
                              columns.map((elem, index) => {
                                return <th key={elem.key ? elem.key : index}>{elem.title}</th>;
                              })}
                          </tr>
                        </thead>
                        <tbody>
                          {classes
                            .sort(
                              (a, b) =>
                                (a.class_level?.class_order || 0) -
                                (b.class_level?.class_order || 0),
                            )
                            .map((elem, index) => {
                              return (
                                <ClassItem
                                  previousTerm={previousTerm}
                                  classInfo={elem}
                                  index={index}
                                />
                              );
                            })}
                        </tbody>
                      </table>
                    </Table>
                  </>
                ) : (
                  <EmptyState type="users" title="There are currently no records." />
                )}
              </>
            )}
          </Box>
        </ModalBody>
      </Modal>
    </>
  );
};

export default ConfigureClassMembersModal;
