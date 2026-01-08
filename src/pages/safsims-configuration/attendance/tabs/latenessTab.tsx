import { Box, Button, Loader, PageTitle, Table, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { useState } from 'react';
import useAbsenceReasonDataGet from '../hooks/useAbsenceReasonsGet';
import useLatenessPeriodDataGet from '../hooks/useLatenessPeriodGate';
import AbsenceReasonModal from '../modals/absenceReasonModal';
import AbsenceReasonUpdateModal from '../modals/absenceReasonUpdateModal';
import LatenessPeriodDeleteModal from '../modals/latenessPeriodDeleteModal';
import LatenessPeriodModal from '../modals/LatenessPeriodModal';
import LatenessReasonDeleteModal from '../modals/latenessReasonDeleteModal';

const columns = [
  {
    title: 'S/N',
    dataIndex: 'serial number',
    key: 'serial number',
  },
  {
    title: 'Name',
    dataIndex: 'name',
    key: 'name',
  },
  {
    title: 'Actions',
    dataIndex: 'actions',
    key: 'actions',
  },
];

const LatenessTab = () => {
  const [openAbsenceUpdateModal, setOpenAbsenceUpdateModal] = useState(false);
  const [openLatenessDeleteModal, setOpenLatenessDeleteModal] = useState(false);
  const [openAbsenceModal, setOpenAbsenceModal] = useState(false);
  const [openLatenessPeriodModal, setOpenLatenessPeriodModal] = useState(false);
  const [openLatenessPeriodDeleteModal, setOpenLatenessPeriodDeleteModal] = useState(false);
  const [type, setType] = useState<'LATENESS' | 'ABSENCE' | undefined>('LATENESS');
  const [reasonId, setReasonId] = useState<string | undefined>('');
  const [latenessPeriodId, setLatenessPeriodId] = useState<string | undefined>('');

  const { loading, absenceData, refetch } = useAbsenceReasonDataGet();
  const {
    loading: latenessLoading,
    latenessData,
    refetch: latenessRefetch,
  } = useLatenessPeriodDataGet();

  return (
    <div>
      <PageTitle>
        <Text bold title="Attendance" size={Theme.H6}>
          Attendance
        </Text>
      </PageTitle>

      {/* Lateness Section */}
      {/* Header Section */}
      <div style={{ display: 'flex', flexDirection: 'column', borderBottom: '1px solid #D8D8E3' }}>
        <Text bold title="Lateness Reasons" size={Theme.H6}>
          Lateness Reasons
        </Text>
        <Text size="14px" style={{ paddingTop: '10px' }}>
          Create for why a student is late, this will show when marking a student late
        </Text>
        <div style={{ paddingTop: '16px' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '16px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div>
                <Text bold>Lateness Start Time:</Text>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                {latenessLoading ? (
                  <Box>
                    <Loader color={Theme.PrimaryColor} section />
                  </Box>
                ) : (
                  latenessData?.map((period, index) => {
                    return (
                      <Button
                        key={index}
                        onClick={() => {
                          setLatenessPeriodId(period?.id);
                          setOpenLatenessPeriodDeleteModal(true);
                        }}
                        style={{
                          backgroundColor: '#F3F4F6',
                          color: 'black',
                          borderRadius: '999px',
                          fontWeight: '500',
                        }}
                      >
                        {new Date(`2000-01-01T${period?.lateness_duration}Z`).toLocaleTimeString(
                          [],
                          {
                            hour: '2-digit',
                            minute: '2-digit',
                            hour12: true,
                          },
                        )}{' '}
                        <i className="saf-close-circle" />
                      </Button>
                    );
                  })
                )}
                <Button
                  onClick={() => setOpenLatenessPeriodModal(true)}
                  style={{ backgroundColor: '#DFE8F780', color: '#0066F5', height: '28px' }}
                >
                  Add Time <i className="saf-element-plus" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Body Section */}

      <Button
        onClick={() => {
          setType('LATENESS');
          setOpenAbsenceModal(true);
        }}
        color="#383A3F"
      >
        Add reason
      </Button>

      <div>
        {loading ? (
          <Box pad="150px 0">
            <Loader color={Theme.PrimaryColor} section />
          </Box>
        ) : (
          <Table naked hasShadow striped cellPad="12px 15px">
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
                {absenceData
                  ?.filter((item) => item?.reason_type === 'LATENESS')
                  .map((item, index) => {
                    return (
                      <tr key={index}>
                        <td key="serial number" data-label="serial number">
                          {index + 1}
                        </td>
                        <td key="name" data-label="name">
                          <Text style={{ fontWeight: '500' }}>{item?.name}</Text>
                        </td>
                        <td key="actions" data-label="actions">
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <Button
                              onClick={() => {
                                setType('LATENESS');
                                setReasonId(item?.id);
                                setOpenAbsenceUpdateModal(true);
                              }}
                              iconLeft={<i className="saf-edit" />}
                              color="#0066F5"
                            >
                              Edit
                            </Button>
                            <Button
                              onClick={() => {
                                setReasonId(item?.id);
                                setOpenLatenessDeleteModal(true);
                              }}
                              iconLeft={<i className="saf-trash" />}
                              color="#D81E5B"
                            >
                              Delete
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </Table>
        )}
      </div>

      {/* Absence Section */}
      {/* Header Section */}
      <div style={{ display: 'flex', flexDirection: 'column', borderBottom: '1px solid #D8D8E3' }}>
        <Text bold title="Lateness Reasons" size={Theme.H6}>
          Absence Reasons
        </Text>
        <Text size="14px" style={{ paddingTop: '10px' }}>
          Create for why a student is absent, this will show when marking a student absent
        </Text>

        {/* Body Section */}
        <div style={{ marginTop: '16px' }}>
          <Button
            onClick={() => {
              setType('ABSENCE');
              setOpenAbsenceModal(true);
            }}
            color="#383A3F"
          >
            Add reason
          </Button>
        </div>

        <div>
          {loading ? (
            <Box pad="150px 0">
              <Loader color={Theme.PrimaryColor} section />
            </Box>
          ) : (
            <Table naked hasShadow striped cellPad="12px 15px">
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
                  {absenceData
                    ?.filter((item) => item?.reason_type === 'ABSENCE')
                    .map((item, index) => {
                      return (
                        <tr key={index}>
                          <td key="serial number" data-label="serial number">
                            {index + 1}
                          </td>
                          <td key="name" data-label="name">
                            <Text style={{ fontWeight: '500' }}>{item?.name}</Text>
                          </td>
                          <td key="actions" data-label="actions">
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                              <Button
                                onClick={() => {
                                  setType('ABSENCE');
                                  setReasonId(item?.id);
                                  setOpenAbsenceUpdateModal(true);
                                }}
                                iconLeft={<i className="saf-edit" />}
                                color="#0066F5"
                              >
                                Edit
                              </Button>
                              <Button
                                onClick={() => {
                                  setReasonId(item?.id);
                                  setOpenLatenessDeleteModal(true);
                                }}
                                iconLeft={<i className="saf-trash" />}
                                color="#D81E5B"
                              >
                                Delete
                              </Button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </Table>
          )}
        </div>
      </div>

      <LatenessReasonDeleteModal
        open={openLatenessDeleteModal}
        close={() => setOpenLatenessDeleteModal(false)}
        id={reasonId}
        refetch={refetch}
      />
      <AbsenceReasonModal
        type={type}
        open={openAbsenceModal}
        close={() => setOpenAbsenceModal(false)}
        refetch={refetch}
      />
      <AbsenceReasonUpdateModal
        open={openAbsenceUpdateModal}
        close={() => setOpenAbsenceUpdateModal(false)}
        id={reasonId}
        type={type}
        refetch={refetch}
      />
      <LatenessPeriodModal
        open={openLatenessPeriodModal}
        close={() => setOpenLatenessPeriodModal(false)}
        refetch={latenessRefetch}
      />
      <LatenessPeriodDeleteModal
        open={openLatenessPeriodDeleteModal}
        close={() => setOpenLatenessPeriodDeleteModal(false)}
        id={latenessPeriodId}
        refetch={latenessRefetch}
      />
    </div>
  );
};

export default LatenessTab;
