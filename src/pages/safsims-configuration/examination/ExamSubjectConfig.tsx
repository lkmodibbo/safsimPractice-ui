import {
  Box,
  Button,
  DropDown,
  Input,
  Loader,
  PageTitle,
  Spacer,
  Text,
} from '@flexisaf/flexibull2';
import BreadCrumbs from 'components/breadcrumb';
import { Theme } from 'config/theme';
import { useCallback, useEffect, useMemo, useState } from 'react';

import { useNavigate, useParams } from 'react-router-dom';
import { getUrlParam } from 'utils/utils';

import TEMPLATE_PAPER from 'assets/template-paper.svg';

import { MadrasaExamLiteResponse } from 'generated';
import moment from 'moment';
import useExaminationConfig from './hooks/useExaminationConfig';
import ImportExamSubjectConfig from './modals/ImportExamSubjectConfig';

const ExamSubjectConfig = () => {
  const history = useNavigate();
  const [search, setSearch] = useState('');

  const { subjectId } = useParams();
  const subjectName = getUrlParam('name');

  const { loadingFetch, fetchExamsBySubjectId, examList, deleteExamSubjectConfig } =
    useExaminationConfig();

  useEffect(() => {
    if (subjectId) {
      fetchExamsBySubjectId({ subjectId });
    }
  }, [fetchExamsBySubjectId, search, subjectId]);

  const modiExamList = useMemo(() => {
    let newList = [...examList];

    if (search?.trim()) {
      newList = newList.filter((item) =>
        item?.title?.toUpperCase().includes(search?.trim()?.toUpperCase()),
      );
    }

    return newList;
  }, [examList, search]);

  const handleExamDelete = async (elem: MadrasaExamLiteResponse) => {
    if (elem?.id) {
      const { success } = await deleteExamSubjectConfig({ examId: elem?.id });
      if (success && subjectId) {
        fetchExamsBySubjectId({ subjectId });
      }
    }
  };

  const handleMenuClick = (elem: MadrasaExamLiteResponse) => {
    return [
      {
        onClick: () => {
          history(`/configurations/examination/${subjectId}/edit/${elem?.id}?name=${subjectName}`);
        },
        label: 'Edit',
        iconLeft: 'saf-edit-2',
      },
      {
        onClick: () => handleExamDelete(elem),
        label: 'Delete',
        iconLeft: 'saf-trash',
      },
    ];
  };

  // ##########   S T A R T   :   I M P O R T   T E M P L A T E
  const [openImportModal, setOpenImportModal] = useState(false);
  const importCallback = useCallback(() => {
    if (subjectId) {
      fetchExamsBySubjectId({ subjectId });
      setOpenImportModal(false);
    }
  }, [fetchExamsBySubjectId, subjectId]);
  // ##########   E N D   :   I M P O R T   T E M P L A T E

  return (
    <div>
      <Box pad="20px 20px 40px">
        <PageTitle>
          <Text bold title="Class Arm Broadsheet" size={Theme.H6}>
            {`Examination Configuration`}
          </Text>
        </PageTitle>
        <Spacer space="20px" />
        <BreadCrumbs
          links={[{ path: `/configurations/examination`, text: 'Exam Configuration' }]}
          last={subjectName}
        />
        <Spacer space="20px" />
        <Box display="flex">
          <Input
            name="search"
            placeholder="search by exam name..."
            value={search}
            onChange={(e) => setSearch(e?.target?.value)}
          />
          <Button pale style={{ margin: '0 0 0  auto' }} onClick={() => setOpenImportModal(true)}>
            <i className="saf-import-1" /> Import Template
          </Button>
          <Button
            style={{ margin: '0 0 0  15px' }}
            onClick={() =>
              history(`/configurations/examination/${subjectId}/create?name=${subjectName}`)
            }
          >
            Create Exam
          </Button>
        </Box>

        {loadingFetch ? (
          <Box pad="20px 0" display="flex">
            <Loader style={{ margin: 'auto' }} />
          </Box>
        ) : (
          <>
            <Box pad="10px 0" display="flex" style={{ flexWrap: 'wrap', gap: '10px' }}>
              {modiExamList?.map((exam, examIndex) => {
                return (
                  <Box margin="5px" key={examIndex} style={{ minWidth: '185px' }}>
                    <Box
                      pad="5px"
                      style={{
                        position: 'relative',
                        height: '120px',
                        background: `${Theme.PrimaryBorderColor}40`,
                        borderRadius: Theme.SecondaryRadius,
                      }}
                    >
                      <img
                        src={TEMPLATE_PAPER}
                        height="100px"
                        style={{ bottom: 0, left: '25%', position: 'absolute', width: '120px' }}
                      />
                      <span
                        style={{
                          background: `${Theme.PrimaryBorderColor}80`,
                          borderRadius: Theme.SecondaryRadius,
                          padding: '5px',
                          position: 'absolute',
                          bottom: '5px',
                          left: '5px',
                        }}
                      >
                        <i
                          className="saf-document-copy"
                          style={{ padding: '5px', fontSize: '14px' }}
                        />{' '}
                        {exam?.classes?.map(
                          (item, index) => `${index !== 0 ? `, ` : ''} ${item?.class_short_name}`,
                        )}
                      </span>
                    </Box>
                    <Box display="flex" pad="5px 0">
                      <i
                        className="saf-document-text"
                        style={{ padding: '5px', fontSize: '16px' }}
                      />
                      <Box pad="5px">
                        <Text block bold>
                          {exam?.title}
                        </Text>
                        <Text color={'#888888'}>
                          {exam?.date_created && moment(exam.date_created).format('ll')}{' '}
                        </Text>
                      </Box>
                      <Box display="flex" margin="0 0 0 auto">
                        <span
                          style={{
                            margin: 'auto 2px auto auto',
                          }}
                        >
                          <DropDown
                            label={
                              <Box
                                round
                                background={Theme.PrimaryFade}
                                fontColor={Theme.PrimaryGrey}
                                pad="2px 5px"
                              >
                                <i className="saf-more" />
                              </Box>
                            }
                            menuAlign="bottom right"
                            menuList={handleMenuClick(exam)}
                          />
                        </span>
                      </Box>
                    </Box>
                  </Box>
                );
              })}
            </Box>
          </>
        )}
      </Box>
      {subjectId && openImportModal ? (
        <ImportExamSubjectConfig
          open={openImportModal}
          onClose={() => setOpenImportModal(false)}
          targetSubjectId={subjectId}
          callback={importCallback}
        />
      ) : null}
    </div>
  );
};

export default ExamSubjectConfig;
