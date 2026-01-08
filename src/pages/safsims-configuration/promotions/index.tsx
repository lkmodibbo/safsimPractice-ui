import { Box, Button, Loader, PageTitle, Spacer, Text } from '@flexisaf/flexibull2';
import { ResultTable } from 'components/StyledTable';
import BreadCrumbs from 'components/breadcrumb';
import { Theme } from 'config/theme';
import useClassLevelsStudentCountFetch from 'general-hooks/useClassLevelsStudentCountFetch';
import { useNavigate } from 'react-router-dom';
import usePreviousTermGet from '../../../general-hooks/term-hooks/usePreviousTermGet';

const PromotionLevel = () => {
  const history = useNavigate();
  const { term: currentTerm } = usePreviousTermGet({
    lastOfPreviousSession: true,
  });

  const { loading, classLevelsWithStudentCount } = useClassLevelsStudentCountFetch({
    termId: currentTerm.id,
  });

  return (
    <>
      <Box pad="30px 36px">
        <PageTitle>
          <Text block size={Theme.H6}>
            Promotions
          </Text>
        </PageTitle>

        <BreadCrumbs
          links={[{ path: `/configurations`, text: 'Configurations' }]}
          last={`Promotions`}
        />
        <Spacer space={30} />

        <Box margin="50px 0 30px">
          {loading ? (
            <Box pad="150px 0">
              <Loader color={Theme.PrimaryColor} section />
            </Box>
          ) : (
            <ResultTable>
              <tbody>
                {classLevelsWithStudentCount
                  ?.sort((a, b) => (a?.class_order || 0) - (b?.class_order || 0))
                  .map((level) => (
                    <tr key={level.id}>
                      <td>
                        <Text bold block size="16px">
                          {level?.short_name}
                        </Text>
                        <Text color={Theme.PrimaryGrey}> {level?.name} </Text>
                      </td>
                      <td>
                        <Text>{currentTerm?.session} - </Text>
                        <Text>{currentTerm?.name}</Text>
                      </td>
                      <td>
                        <Text>
                          <b>{level?.student_count}</b> total students
                        </Text>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <Button
                          color={Theme.PrimaryFontColor}
                          fontColor="#fff"
                          disabled={(level.student_count || 0) < 1}
                          iconRight={
                            <i className="saf-arrow-right-1" style={{ fontSize: '15px' }} />
                          }
                          onClick={() => history(`/promotions-panel/${level.id}`)}
                        >
                          <Text> View list </Text>
                        </Button>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </ResultTable>
          )}
        </Box>
      </Box>
    </>
  );
};

export default PromotionLevel;
