import { Box, Button, EmptyState, Grid, Loader, Select, Spacer, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { useCallback, useEffect, useMemo, useState } from 'react';
import useAcademicProfileConfig from '../hooks/useAcademicProfileConfig';
import AcademicProfileConfig from './AcademicProfileConfig';

import TEMPLATE_PAPER from 'assets/template-paper.svg';
import useGroupTermsBySessions from 'general-hooks/term-hooks/useGroupTermsBySessions';
import { useSelector } from 'react-redux';
import { selectCurrentSession } from 'redux/configuration/selector';
import ImportAcademicProfileConfigModal from './ImportAcademicProfileConfigModal';

const borderValue = `0.5px solid ${Theme.PrimaryBorderColor}`;

const AcademicProfileTable = ({ classLevelId }) => {
  const [mode, setMode] = useState<{ edit: string; templateId: string | undefined } | null>(null);

  const currentSession = useSelector(selectCurrentSession);
  const { sessionValue, loading, groupedTermsBySessions, setSessionValue } =
    useGroupTermsBySessions({});
  const sessionList = useMemo(
    () =>
      Object?.entries(groupedTermsBySessions)?.map(([sessionId, session]) => ({
        label: sessionId,
        value: session ? session[0] : {},
      })),
    [groupedTermsBySessions],
  );

  // ######   S T A R T  : F E T C H   T E M P L A T E   L O G I C
  const { loadingFetch, fetchClassLevelAcademicProfileConfig, allAcademicProfile } =
    useAcademicProfileConfig();

  useEffect(() => {
    if (classLevelId && sessionValue?.value?.session?.id) {
      fetchClassLevelAcademicProfileConfig({
        classLevelId: classLevelId,
        sessionId: sessionValue?.value?.session?.id,
      });
    }
  }, [
    classLevelId,
    currentSession,
    fetchClassLevelAcademicProfileConfig,
    sessionValue?.value?.session?.id,
  ]);
  // ######   E N  D  : F E T C H   T E M P L A T E   L O G I C

  // ######   S T A R T  : I M P O R T   T E M P L A T E   L O G I C
  const [openImportModal, setOpenImportModal] = useState('');
  const importCallback = useCallback(() => {
    if (classLevelId && sessionValue?.value?.session?.id) {
      fetchClassLevelAcademicProfileConfig({
        classLevelId: classLevelId,
        sessionId: sessionValue?.value?.session?.id,
      });
      setOpenImportModal('');
    }
  }, [classLevelId, fetchClassLevelAcademicProfileConfig, sessionValue?.value?.session?.id]);
  // ######   E N  D  : F E T C H   T E M P L A T E   L O G I C

  const goBack = (refresh: any) => {
    setMode(null);
    if (refresh) {
      if (classLevelId && sessionValue?.value?.session?.id) {
        fetchClassLevelAcademicProfileConfig({
          classLevelId: classLevelId,
          sessionId: sessionValue?.value?.session?.id,
        });
      }
    }
  };

  return (
    <Box pad="0">
      {mode?.edit ? (
        <Box>
          <Text>
            <span
              onClick={() => goBack(false)}
              style={{ cursor: 'pointer', color: Theme.PrimaryBlue }}
            >
              Back
            </span>{' '}
            / {mode?.edit === 'EDIT' ? 'Edit' : 'Create'} Template
          </Text>
          <Spacer />
          <AcademicProfileConfig
            classLevelId={classLevelId}
            sessionId={sessionValue?.value?.session?.id}
            mode={mode}
            goBack={goBack}
          />
        </Box>
      ) : (
        <Box>
          {loadingFetch ? (
            <Box pad="20px" display="flex">
              <Loader style={{ margin: 'auto' }} />
            </Box>
          ) : (
            <Box>
              <Box pad="0 0 10px 0" display="flex">
                <Box>
                  <Select
                    label="Session"
                    placeholder="Select session..."
                    loading={loading}
                    options={sessionList}
                    value={sessionValue}
                    onChange={(value) => setSessionValue(value)}
                  />
                </Box>
                <Button
                  pale
                  style={{ marginLeft: 'auto' }}
                  onClick={() => setOpenImportModal(sessionValue?.value?.session?.id)}
                >
                  <i className="saf-import-1" /> Import Template
                </Button>

                <Button
                  style={{ marginLeft: '15px' }}
                  onClick={() => setMode({ edit: 'NEW', templateId: '' })}
                >
                  Add Template
                </Button>
              </Box>
              {allAcademicProfile?.length > 0 ? (
                <Grid default="repeat(4, 1fr)" md="repeat(3, 1fr)" sm="repeat(1, 1fr)">
                  {allAcademicProfile?.map((template, index) => {
                    return (
                      <Box key={index} margin="5px">
                        <Box
                          pad="5px"
                          style={{
                            position: 'relative',
                            height: '120px',
                            background: `${Theme.PrimaryBorderColor}40`,
                            border: borderValue,
                            borderRadius: Theme.SecondaryRadius,
                          }}
                        >
                          <img
                            src={TEMPLATE_PAPER}
                            height="100px"
                            style={{ bottom: 0, left: '25%', position: 'absolute' }}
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
                            {template?.section_count} Sections,
                          </span>
                        </Box>
                        <Box display="flex" pad="5px 0">
                          <i
                            className="saf-document-text"
                            style={{ padding: '5px', fontSize: '16px' }}
                          />
                          <Box pad="5px">
                            <Text block bold>
                              {template?.title}
                            </Text>
                            <Spacer />
                            <Text color={Theme.PrimaryBorderColor}>
                              {template?.section_count} Sections, {template?.question_count}{' '}
                              Questions
                            </Text>
                          </Box>
                          <Box display="flex">
                            <span
                              style={{
                                margin: 'auto 2px auto auto',
                                cursor: 'pointer',
                                color: Theme.PrimaryBlue,
                              }}
                              onClick={() => setMode({ edit: 'EDIT', templateId: template.id })}
                            >
                              <i className="saf-edit-2" /> Edit
                            </span>
                          </Box>
                        </Box>
                      </Box>
                    );
                  })}
                </Grid>
              ) : (
                <Box>
                  <EmptyState type="documents" title="There are no records." />
                </Box>
              )}
            </Box>
          )}
        </Box>
      )}

      {openImportModal && (
        <ImportAcademicProfileConfigModal
          open={openImportModal ? true : false}
          onClose={() => setOpenImportModal('')}
          currentSession={openImportModal}
          targetClassLevel={classLevelId}
          callback={importCallback}
          sessionList={sessionList?.map((s) => ({ label: s?.label, value: s?.value?.session?.id }))}
        />
      )}
    </Box>
  );
};

export default AcademicProfileTable;
