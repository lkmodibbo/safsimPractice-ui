import {
  Box,
  Button,
  Grid,
  Input,
  Notify,
  PageTitle,
  Select,
  Spacer,
  Text,
} from '@flexisaf/flexibull2';
import Currency from 'components/Currency';
import { SunTextEditor } from 'components/Editor/SunEditor';
import BreadCrumbs from 'components/breadcrumb';
import DatePicker from 'components/datepicker';
import PermissionChecker from 'components/permissionChecker';
import { Theme } from 'config/theme';
import useGroupTermsBySessions from 'general-hooks/term-hooks/useGroupTermsBySessions';
import useBankAccountFetch from 'general-hooks/useBankAccountFetch';
import useClassLevelsWithArmsFetch from 'general-hooks/useClassLevelsWithArmsFetch';
import useCurrency from 'general-hooks/useCurrency';
import useIsTermlySetup from 'general-hooks/useIsTermlySetup';
import usePayableItemsGet from 'general-hooks/usePayableItemsGet';
import usePermissions from 'general-hooks/usePermissions';
import moment from 'moment';
import { createForm } from 'rc-form';
import { useEffect, useState } from 'react';
import Media from 'react-media';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  select_safsims_fees_invoice_template_apply,
  select_safsims_fees_invoice_template_create,
} from 'redux/privileges/selectors';
import styled from 'styled-components';
import { PRIVILEGES } from 'utils/privileges';
import { MonthType } from 'utils/types';
import { currencySymbols, getUrlParam, onlyNumbers, returnUpdatedList } from 'utils/utils';
import { v4 as uuidv4 } from 'uuid';
import useInvoiceTemplatesFetch from '../tabs/fees-tabs/invoice-templete/hooks/useInvoiceTemplatesFetch';
import useCreateInvoice from './hooks/useCreateInvoice';
import useEditInvoice from './hooks/useEditInvoice';

const InvoiceItemsTable = styled.div`
  width: 100%;
  margin: 20px 0;
  border-radius: 3px;
  border: 1px solid #d1d1d1;

  & .item_name {
    width: 35%;
    border-right: 1px solid #d1d1d1;
  }

  & .price {
    width: 15%;
    border-right: 1px solid ${Theme.PrimaryBorderColor};
  }

  & .quantity {
    width: 15%;
    border-right: 1px solid ${Theme.PrimaryBorderColor};
  }
  & .sub_total {
    width: 15%;
    border-right: 1px solid ${Theme.PrimaryBorderColor};
  }
  & .item_type {
    width: 15%;
    border-right: 1px solid ${Theme.PrimaryBorderColor};
  }
`;
const MobileInvoiceCard = styled.div`
  position: relative;
  border: 1px solid #d1d1d1;
  border-radius: 8px;
  margin-bottom: 20px;
  background-color: white;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  & .item_name {
    border-bottom: 1px solid #d1d1d1;
  }
`;

const MobileTotalRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  border: 1px solid #d1d1d1;
  border-radius: 8px;
  padding: 15px;
  background-color: ${Theme.PrimaryFade};
  font-weight: bold;
`;

const ModInput = styled(Input)`
  border: none;
  /* border-right: 1px solid ${Theme.PrimaryBorderColor}; */
  height: 52px;

  & .flexi-input-affix-wrapper {
    /* border-radius: none; */
    border: 0;
    height: 100%;

    & input {
      height: 100%;
      width: ${(props) => props.width};
      border-radius: 0px;
      border: none;
      border-right: 1px solid ${Theme.PrimaryBorderColor};
      outline: ${Theme.PrimaryRed};
      padding-right: 15px;

      ${(props) =>
        props.error &&
        `
        border: 0.5px solid ${Theme.PrimaryRed};
      `}
    }
  }
`;

export const ModSelect = styled(Select)`
  &.flexi-select {
    outline: none;
    & .flexi__control {
      border-radius: 0px;
      border: 0px solid transparent;
      outline: none;
    }
  }
`;

const InvoiceTemplatePage = ({ form }) => {
  const {
    selectTermOptions,
    selectedTerm,
    sessionValue,
    setSelectTermOptions,
    setSelectedTerm,
    setSessionValue,
    groupedTermsBySessions,
  } = useGroupTermsBySessions({});

  const urlLevel = getUrlParam('level');
  const urlTerm = getUrlParam('term');
  const urlMonth = getUrlParam('month');
  const urlYear = getUrlParam('year');

  const [total, setTotal] = useState(0);
  const [apply, setApply] = useState<boolean>(false);
  const [classLevelId, setClassLevelId] = useState<string>('');

  const isEdit = urlLevel ? true : false;

  const { getFieldProps, getFieldError, validateFields } = form;

  const monthNumber = urlMonth
    ? moment()
        ?.month(urlMonth as string)
        ?.month()
    : undefined;
  const year = urlYear ? parseInt(urlYear as string, 10) : undefined;

  const urlDate = urlMonth && urlYear && moment({ year, month: monthNumber });

  const [selectedDate, setSelectedDate] = useState(urlDate ? urlDate : moment().toISOString());

  const { invoiceTemplates, refetchTemplates } = useInvoiceTemplatesFetch({
    termId: urlTerm ? urlTerm : selectedTerm?.value?.term_id,
    month: urlMonth
      ? (urlMonth as MonthType)
      : (moment(selectedDate).format('MMMM').toUpperCase() as MonthType),
    year: urlYear ? (urlYear as any) : parseInt(moment(selectedDate).format('YYYY')),
  });

  const currentInvoice = invoiceTemplates?.find(
    (invoice) => invoice.class_level?.class_level_id === urlLevel,
  );

  const [items, setItems] = useState<any>(
    isEdit ? currentInvoice?.invoice_items : [{ id: uuidv4(), quantity: 1 }],
  );
  const [description, setDescription] = useState(isEdit ? currentInvoice?.notes : '');

  useEffect(() => {
    if (isEdit) {
      setItems(currentInvoice?.invoice_items);
      setDescription(currentInvoice?.notes);
    } else {
      setItems([{ id: uuidv4(), quantity: 1 }]);
      setDescription('');
    }
  }, [currentInvoice, isEdit]);

  const templateCreate = useSelector(select_safsims_fees_invoice_template_create);
  const applyTemplate = useSelector(select_safsims_fees_invoice_template_apply);

  const isTermly = useIsTermlySetup();

  const history = useNavigate();

  const { classLevelsWithArms: listOfClassLevel } = useClassLevelsWithArmsFetch({
    termId: selectedTerm?.value.term_id,
  });

  const { createInvoice, loading: creatingInvoice } = useCreateInvoice();
  const { editInvoice, loading: editingInvoice } = useEditInvoice();
  const { bankAccounts } = useBankAccountFetch();

  const { payableItems } = usePayableItemsGet();
  const currency = useCurrency();

  const currencySymbol = currencySymbols[currency]?.symbol ?? '₦';

  const defaultAccount =
    bankAccounts?.find((item) => item.default_account === true) ||
    currency !== 'NGN' ||
    currency !== null;

  useEffect(() => {
    const newTotal = items?.reduce((accumulator, currentItem) => {
      return accumulator + (currentItem?.unit_price * currentItem?.quantity || 0);
    }, 0);
    setTotal(newTotal);
  }, [items]);

  const addItem = () => {
    validateFields((err) => {
      if (!err) {
        setItems([...items, { id: uuidv4(), quantity: 1 }]);
      }
    });
  };

  const handleRemoveItem = (id) => {
    if (items?.length > 1) {
      const list = items?.filter((item) => item.id !== id);
      setItems([...list]);
    }
  };

  const handleItem = (item_id, id) => {
    const invoiceItem = payableItems?.find((item) => item.id === item_id);
    const currentItem = items?.find((item) => item.id === id);
    currentItem.payable_item = invoiceItem;
    const list = returnUpdatedList(currentItem, items, 'id');
    setItems([...list]);
  };

  const handleItemAmount = (e, id) => {
    e.stopPropagation();

    const cleaned = e?.target?.value?.replace(/[^0-9.]/g, '');

    let newValue = Number(cleaned);
    if (cleaned?.includes('.')) {
      newValue = Number(newValue.toFixed(2));
    }

    const currentItem = items?.find((item) => item.id === id);

    currentItem.unit_price = Number(newValue);
    currentItem.total_amount = currentItem.quantity
      ? currentItem.unit_price * currentItem.quantity
      : currentItem.unit_price;

    const list = returnUpdatedList(currentItem, items, 'id');
    setItems([...list]);
  };

  const handleItemQuantity = (e, id) => {
    e.stopPropagation();
    e.target.value = Number(e.target.value.replace(/[^0-9]/gi, ''));

    const currentItem = items?.find((item) => item.id === id);
    currentItem.quantity = Number(e.target.value);
    currentItem.total_amount = currentItem.unit_price
      ? currentItem.unit_price * currentItem.quantity
      : 0;

    const list = returnUpdatedList(currentItem, items, 'id');
    setItems([...list]);
  };

  const handleItemCategory = (category, id) => {
    const currentItem = items.find((item) => item.id === id);
    currentItem.item_type = category;
    const list = returnUpdatedList(currentItem, items, 'id');
    setItems([...list]);
  };

  const onSuccessCallback = () => {
    history(`/fees-configuration`);
    refetchTemplates?.();
  };

  const handleSave = (status) => {
    setApply(status);
    validateFields((err, values) => {
      if (!err) {
        const editedItem = items?.map((item) => ({
          item_id: item.payable_item.id,
          item_type: item.item_type,
          quantity: item.quantity,
          unit_price: item.unit_price,
        }));

        if (!isEdit) {
          const data = {
            notes: description,
            term_id: selectedTerm?.value?.term_id || '',
            class_level_ids: values?.item_class_level?.map((level) => level?.value),
            items: editedItem,
            apply: status,
            month: !isTermly
              ? (moment(selectedDate).format('MMMM').toUpperCase() as MonthType)
              : undefined,
            year: !isTermly ? parseInt(moment(selectedDate).format('YYYY')) : undefined,
          };

          createInvoice(data, onSuccessCallback);
        } else {
          const data = {
            notes: description,
            term_id: currentInvoice?.term?.term_id,
            class_level_id: currentInvoice?.class_level?.class_level_id ?? '',
            items: [...editedItem],
            apply: status,
            month: !isTermly ? currentInvoice?.month : undefined,
            year: !isTermly ? currentInvoice?.year : undefined,
          };

          editInvoice(data, onSuccessCallback);
        }
      } else {
        Notify('Please fill all fields.', { status: 'info' });
        return;
      }
    });
  };

  const { checkPermission } = usePermissions();

  return (
    <Box pad="30px 36px">
      <PageTitle>
        <Text size={Theme.H6}>School Fees</Text>
      </PageTitle>
      <BreadCrumbs
        links={[{ path: `/fees-configuration`, text: 'School Fees' }]}
        last={`${isEdit ? 'Edit Invoice' : 'Create Invoice'}`}
      />
      <Spacer space={20} />
      <Box padContent="35px 0 0 0" bgColor={Theme.PrimaryWhite}>
        <Grid default="1fr auto" sm="1fr" gap="20px" alignItems="center">
          <Text size={Theme.H6} style={{ fontWeight: '400' }}>
            {isEdit ? 'Edit' : 'Create'} invoice template
          </Text>

          <Box pad="0" align="right">
            <Grid default="auto auto auto" sm="1fr" gap="10px" style={{ width: '100%' }}>
              <Button
                iconLeft={<i className="flexibull-angle-left" />}
                onClick={() => history(`/fees-configuration`)}
                pale
                color="rgba(0,0,0,0)"
                fontColor={Theme.PrimaryGrey}
              >
                Cancel
              </Button>

              <PermissionChecker
                permission={checkPermission([
                  PRIVILEGES.INVOICE_TEMPLATE_CREATE,
                  PRIVILEGES.INVOICE_TEMPLATE_CREATE2,
                  PRIVILEGES.INVOICE_TEMPLATE_EDIT,
                  PRIVILEGES.INVOICE_TEMPLATE_EDIT2,
                ])}
              >
                <Button
                  pale
                  spaceRight
                  onClick={() => handleSave(false)}
                  progress={!apply && (creatingInvoice || editingInvoice)}
                >
                  Save
                </Button>
              </PermissionChecker>

              <PermissionChecker
                permission={checkPermission([
                  PRIVILEGES.INVOICE_TEMPLATE_ASSIGN,
                  PRIVILEGES.INVOICE_TEMPLATE_ASSIGN2,
                ])}
              >
                <Button
                  progress={apply && (creatingInvoice || editingInvoice)}
                  onClick={() => handleSave(true)}
                  disabled={!defaultAccount}
                >
                  Save and Apply
                </Button>
              </PermissionChecker>
            </Grid>
          </Box>
        </Grid>
      </Box>
      <Box>
        <Box margin="20px 0">
          <Grid default="minmax(auto, 300px) auto max-content" alignItems="center">
            <Box>
              {isTermly ? (
                <Box style={{ display: 'flex' }} margin="0 0 10px">
                  <Select
                    label="Session"
                    spaceTop
                    value={sessionValue}
                    disable={isEdit}
                    spaceRight
                    options={Object.keys(groupedTermsBySessions).map((item) => ({
                      label: item,
                      value: groupedTermsBySessions[item],
                    }))}
                    onChange={(e) => {
                      setSessionValue(e);
                      setSelectedTerm(null);
                      setSelectTermOptions(e.value);
                    }}
                    style={{ width: '100%' }}
                  />
                  <Select
                    label="Term"
                    spaceTop
                    disable={isEdit}
                    value={selectedTerm}
                    options={selectTermOptions.map((item) => ({
                      label: `${item.school_term_definition?.term_definition?.description}`,
                      value: item,
                    }))}
                    onChange={(e) => {
                      setSelectedTerm(e);
                    }}
                    style={{ width: '100%' }}
                  />
                </Box>
              ) : (
                <Box style={{ display: 'flex' }} margin="20px 0">
                  <DatePicker
                    label={<Text size="10px">Month/Year</Text>}
                    hideDay
                    disabled={isEdit}
                    value={urlDate ? urlDate : selectedDate}
                    onDateChange={(date) =>
                      setSelectedDate(moment(date).startOf('month').toISOString())
                    }
                  />
                </Box>
              )}
            </Box>
          </Grid>

          <Box
            style={{
              height: '1px',
              backgroundColor: Theme.PrimaryBorderColor,
              marginTop: '20px',
              marginBottom: '30px',
            }}
          />
          <Box>
            <Box style={{ marginBottom: '40px' }}>
              <Text block size={Theme.H6} style={{ fontWeight: '400', marginBottom: '10px' }}>
                Invoice template content
              </Text>
              <Text>
                Items that are set as compulsory will be available in every student's invoice in the
                level selected below.
              </Text>
            </Box>
            <Media query="(max-width: 768px)">
              {(matches) => (
                <Box>
                  <Text block style={{ fontWeight: '500', marginBottom: '10px' }}>
                    CLASS LEVEL
                  </Text>
                  <Text style={{ fontSize: '13px' }}>Select a level to apply this invoice to.</Text>

                  <Box
                    margin="10px 0"
                    style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap' }}
                  >
                    <Select
                      label=""
                      placeholder="Select class level"
                      block={matches}
                      isMulti
                      disable={isEdit}
                      closeMenuOnSelect={false}
                      style={
                        !matches
                          ? { width: '30%', zIndex: '2000' }
                          : { width: '50%', zIndex: '2000' }
                      }
                      options={listOfClassLevel
                        ?.filter(
                          (x) =>
                            !invoiceTemplates?.some(
                              (y) => x?.id === y?.class_level?.class_level_id,
                            ),
                        )
                        ?.map((x) => ({
                          label: x?.short_name,
                          value: x?.id,
                        }))}
                      error={getFieldError(`item_class_level`) ? 'Class level is required' : null}
                      {...getFieldProps(`item_class_level`, {
                        name: `item_class_level`,
                        initialValue: isEdit
                          ? {
                              label: currentInvoice?.class_level?.short_name,
                              value: currentInvoice?.class_level?.class_level_id,
                            }
                          : [],
                        onChange: (e) => setClassLevelId(e.value),
                        rules: [{ required: true }],
                      })}
                    />
                    {matches && (
                      <Button
                        onClick={addItem}
                        style={{
                          marginLeft: '10px',
                          width: '30%',
                        }}
                        pale
                      >
                        <i className="saf-add" />
                        <p>Add item</p>
                      </Button>
                    )}
                  </Box>
                </Box>
              )}
            </Media>
            <Media query="(max-width: 768px)">
              {(matches) => {
                return matches ? (
                  <div>
                    {items?.map((item) => (
                      <MobileInvoiceCard key={item.id}>
                        <Box
                          style={{
                            position: 'absolute',
                            top: '15px',
                            right: '15px',
                          }}
                        >
                          <i
                            className="saf-trash"
                            onClick={() => handleRemoveItem(item.id)}
                            style={{
                              color: `${Theme.PrimaryRed}`,
                              fontSize: '14px',
                              cursor: 'pointer',
                            }}
                          />
                        </Box>

                        <Box pad="15px" style={{ borderBottom: '1px solid #d1d1d1' }}>
                          <Text size={Theme.Paragraph} weight="bold">
                            Item Details
                          </Text>
                        </Box>

                        <Box pad="5px 15px 15px">
                          <Box
                            mb="10px"
                            className="item_name"
                            style={{
                              borderBottom: '1px solid #d1d1d1',
                              display: 'flex',
                              alignItems: 'center',
                            }}
                          >
                            <Text
                              size={Theme.small}
                              style={{
                                minWidth: '120px',
                                marginRight: '10px',
                                flexShrink: 0,
                              }}
                            >
                              Item Name
                            </Text>
                            <ModSelect
                              placeholder="Select item"
                              pale={false}
                              style={{
                                width: '100%',
                                border: '13px',
                                position: 'relative',
                                flex: 1,
                              }}
                              options={payableItems
                                ?.filter((x) => !items?.some((y) => x?.id === y?.payable_item?.id))
                                ?.map((item) => {
                                  return {
                                    label: `${item.name} ${
                                      item.collectible ? '(collectible)' : ''
                                    }`,
                                    value: item.id,
                                  };
                                })}
                              error={getFieldError(`item${item.id}`) ? 'Item is required' : null}
                              {...getFieldProps(`item${item.id}`, {
                                name: `item${item.id}`,
                                initialValue: item.payable_item
                                  ? {
                                      label: item.payable_item?.name,
                                      value: item.payable_item?.id,
                                    }
                                  : [],
                                onChange: (e) => handleItem(e.value, item.id),
                                rules: [{ required: true }],
                              })}
                            />
                          </Box>

                          <Box
                            mb="10px"
                            style={{
                              borderBottom: '1px solid #d1d1d1',
                              display: 'flex',
                              alignItems: 'center',
                            }}
                          >
                            <Text
                              size={Theme.small}
                              style={{
                                minWidth: '120px',
                                marginRight: '10px',
                                flexShrink: 0,
                              }}
                            >
                              Unit Price [{currencySymbol}]
                            </Text>
                            <ModInput
                              type="number"
                              name={`unit_price${item?.id}`}
                              onKeyUp={(e) => onlyNumbers(e)}
                              style={{
                                width: '100%',
                                textAlign: 'right',
                                fontFamily: 'monospace',
                                flex: 1,
                              }}
                              error={
                                getFieldError(`unit_price${item?.id}`) ? 'Price is required' : null
                              }
                              {...getFieldProps(`unit_price${item.id}`, {
                                name: `unit_price${item.id}`,
                                initialValue: isEdit ? item.unit_price : '',
                                onChange: (e) => handleItemAmount(e, item?.id),
                                rules: [{ required: true }],
                              })}
                            />
                          </Box>

                          <Box
                            mb="10px"
                            style={{
                              borderBottom: '1px solid #d1d1d1',
                              display: 'flex',
                              alignItems: 'center',
                            }}
                          >
                            <Text
                              size={Theme.small}
                              style={{
                                minWidth: '120px',
                                marginRight: '10px',
                                flexShrink: 0,
                              }}
                            >
                              Quantity
                            </Text>
                            <ModInput
                              type="number"
                              name={`quantity${item?.id}`}
                              onKeyUp={(e) => onlyNumbers(e)}
                              style={{
                                width: '100%',
                                textAlign: 'right',
                                fontFamily: 'monospace',
                                flex: 1,
                              }}
                              error={
                                getFieldError(`quantity${item?.id}`) ? 'Quantity is required' : null
                              }
                              {...getFieldProps(`quantity${item?.id}`, {
                                name: `quantity${item?.id}`,
                                initialValue: item?.quantity,
                                onChange: (e) => handleItemQuantity(e, item?.id),
                                rules: [{ required: true }],
                              })}
                            />
                          </Box>

                          <Box
                            mb="10px"
                            style={{
                              borderBottom: '1px solid #d1d1d1',
                              display: 'flex',
                              alignItems: 'center',
                            }}
                          >
                            <Text
                              size={Theme.small}
                              style={{
                                minWidth: '120px',
                                marginRight: '10px',
                                flexShrink: 0,
                              }}
                            >
                              Sub Total [{currencySymbol}]
                            </Text>
                            <ModInput
                              type="number"
                              style={{
                                width: '100%',
                                textAlign: 'right',
                                border: 'none',
                                fontFamily: 'monospace',
                                flex: 1,
                              }}
                              name={`total${item.id}`}
                              value={item?.total_amount}
                              readOnly
                            />
                          </Box>

                          <Box style={{ display: 'flex', alignItems: 'center' }}>
                            <Text
                              size={Theme.small}
                              style={{
                                minWidth: '120px',
                                marginRight: '10px',
                                flexShrink: 0,
                              }}
                            >
                              Item Type
                            </Text>
                            <ModSelect
                              placeholder="Select type"
                              pale={false}
                              style={{
                                width: '100%',
                                border: '13px',
                                flex: 1,
                              }}
                              name={`item_type${item.id}`}
                              options={[
                                { label: 'Compulsory', value: 'COMPULSORY' },
                                { label: 'Optional', value: 'OPTIONAL' },
                              ]}
                              error={
                                getFieldError(`item_type${item.id}`)
                                  ? 'Item category is required'
                                  : null
                              }
                              {...getFieldProps(`item_type${item.id}`, {
                                name: `item_type${item.id}`,
                                initialValue: item.item_type
                                  ? { label: item.item_type, value: item.item_type }
                                  : [],
                                onChange: (e) => handleItemCategory(e.value, item.id),
                                rules: [{ required: true }],
                              })}
                            />
                          </Box>
                        </Box>
                      </MobileInvoiceCard>
                    ))}
                    <Button
                      onClick={addItem}
                      style={{
                        width: '100%',
                        marginBottom: '20px',
                      }}
                      pale
                    >
                      <i className="saf-add" />
                      <p>Add item</p>
                    </Button>

                    <MobileTotalRow>
                      <Text weight="bold" textTransform="uppercase">
                        Total
                      </Text>
                      <Text family="monospace" weight="bold" letterSpacing="1%">
                        <Currency amount={total} />
                      </Text>
                    </MobileTotalRow>
                  </div>
                ) : (
                  <InvoiceItemsTable>
                    <div style={{ display: 'flex', backgroundColor: `${Theme.PrimaryFade}` }}>
                      <Box pad="0 15px" className="item_name">
                        <p>Item Name</p>
                      </Box>
                      <Box align="right" pad="0 5px" className="price">
                        <p>Unit Price [{currencySymbol}]</p>
                      </Box>
                      <Box align="right" pad="0 5px" className="quantity">
                        <p>Qty</p>
                      </Box>
                      <Box align="right" pad="0 5px" className="sub_total">
                        <p>Sub Total [{currencySymbol}]</p>
                      </Box>
                      <Box pad="0 5px" className="item_type">
                        <p>Item Type</p>
                      </Box>
                      <div></div>
                    </div>
                    {items?.map((item) => (
                      <div
                        style={{
                          display: 'flex',
                          borderTop: `1px solid #d1d1d1`,
                        }}
                      >
                        <div className="item_name">
                          <ModSelect
                            placeholder="Select item"
                            pale={false}
                            style={{ width: '100%', border: '13px', zIndex: '1000' }}
                            options={payableItems
                              ?.filter((x) => !items?.some((y) => x?.id === y?.payable_item?.id))
                              ?.map((item) => {
                                return {
                                  label: `${item.name} ${item.collectible ? '(collectible)' : ''}`,
                                  value: item.id,
                                };
                              })}
                            error={getFieldError(`item${item.id}`) ? 'Item is required' : null}
                            {...getFieldProps(`item${item.id}`, {
                              name: `item${item.id}`,
                              initialValue: item.payable_item
                                ? {
                                    label: item.payable_item?.name,
                                    value: item.payable_item?.id,
                                  }
                                : [],
                              onChange: (e) => handleItem(e.value, item.id),
                              rules: [{ required: true }],
                            })}
                          />
                        </div>
                        <Box align="right" className="price">
                          <ModInput
                            type="number"
                            name={`unit_price${item?.id}`}
                            // onKeyUp={(e) => onlyNumbers(e)}
                            style={{
                              width: '100%',
                              height: '100%',
                              textAlign: 'right',
                              fontFamily: 'monospace',
                            }}
                            value={item?.unit_price}
                            error={
                              getFieldError(`unit_price${item?.id}`) ? 'Price is required' : null
                            }
                            {...getFieldProps(`unit_price${item?.id}`, {
                              name: `unit_price${item.id}`,
                              initialValue: isEdit ? item.unit_price : '',
                              onChange: (e) => handleItemAmount(e, item?.id),
                              rules: [{ required: true }],
                            })}
                          />
                        </Box>
                        <Box align="right" className="quantity">
                          <ModInput
                            type="number"
                            name={`quantity${item?.id}`}
                            onKeyUp={(e) => onlyNumbers(e)}
                            style={{
                              width: '100%',
                              height: '100%',
                              textAlign: 'right',
                              fontFamily: 'monospace',
                            }}
                            error={
                              getFieldError(`quantity${item?.id}`) ? 'Quantity is required' : null
                            }
                            {...getFieldProps(`quantity${item?.id}`, {
                              name: `quantity${item?.id}`,
                              initialValue: item?.quantity,
                              onChange: (e) => handleItemQuantity(e, item?.id),

                              rules: [{ required: true }],
                            })}
                          />
                        </Box>
                        <Box align="right" className="sub_total">
                          <ModInput
                            type="number"
                            style={{
                              width: '100%',
                              height: '100%',
                              textAlign: 'right',
                              border: 'none',
                              fontFamily: 'monospace',
                            }}
                            name={`total${item.id}`}
                            value={item?.total_amount}
                          />
                        </Box>
                        <div className="item_type">
                          <ModSelect
                            placeholder="Select type"
                            pale={false}
                            style={{ width: '100%', border: '13px' }}
                            name={`item_type${item.id}`}
                            options={[
                              { label: 'Compulsory', value: 'COMPULSORY' },
                              { label: 'Optional', value: 'OPTIONAL' },
                            ]}
                            error={
                              getFieldError(`item_type${item.id}`)
                                ? 'Item category is required'
                                : null
                            }
                            {...getFieldProps(`item_type${item.id}`, {
                              name: `item_type${item.id}`,
                              initialValue: item.item_type
                                ? { label: item.item_type, value: item.item_type }
                                : [],
                              onChange: (e) => handleItemCategory(e.value, item.id),
                              rules: [{ required: true }],
                            })}
                          />
                        </div>
                        <Box align="center" style={{ width: '5%' }}>
                          <p>
                            <i
                              className="saf-trash"
                              onClick={() => handleRemoveItem(item.id)}
                              style={{
                                color: `${Theme.PrimaryRed}`,
                                fontSize: '14px',
                                cursor: 'pointer',
                              }}
                            />
                          </p>
                        </Box>
                      </div>
                    ))}
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        borderTop: `1px solid #d1d1d1`,
                        padding: '0 10px',
                        backgroundColor: `${Theme.PrimaryFadedBlue}`,
                        color: `${Theme.PrimaryColor}`,
                        cursor: 'pointer',
                      }}
                      onClick={addItem}
                    >
                      <i className="saf-add" />
                      <p>Add item</p>
                    </div>
                    <div
                      style={{
                        borderTop: `1px solid #d1d1d1`,
                        display: 'flex',
                        padding: '0 15px',
                        justifyContent: 'space-between',
                      }}
                    >
                      <p style={{ fontWeight: 'bold', textTransform: 'uppercase' }}>Total</p>
                      <p
                        style={{ fontFamily: 'monospace', fontWeight: 'bold', letterSpacing: '1%' }}
                      >
                        <Currency amount={total} />
                      </p>
                    </div>
                  </InvoiceItemsTable>
                );
              }}
            </Media>
          </Box>

          <Box style={{ width: '50%' }}>
            <Box style={{ margin: '30px 0 10px' }}>
              <Text>Additional Note</Text>
            </Box>
            {/* <Editor
                apiKey={editorApiKey}
                onInit={(evt, editor) => (editorRef.current = editor)}
                value={description}
                onEditorChange={(newValue, editor) => {
                  setDescription(newValue);
                }}
                init={{
                  height: 200,
                  menubar: false,
                  plugins: [
                    'advlist',
                    'lists',
                    'charmap',
                    'anchor',
                    'searchreplace',
                    'visualblocks',
                    'insertdatetime',
                    'table',
                    'wordcount',
                    'link',
                  ],
                  toolbar:
                    'undo redo | blocks | ' +
                    'bold underline italic link forecolor | alignleft aligncenter' +
                    'alignright alignjustify | bullist numlist outdent indent | ' +
                    'removeformat | help',
                  content_style: 'body { font-family:Helvetica,Arial,sans-serif; font-size:14px }',
                }}
              /> */}

            <Media query="(max-width: 768px)">
              {(matches) => (
                <>
                  {!matches && (
                    <SunTextEditor
                      value={description}
                      onChange={(newValue) => setDescription(newValue)}
                      height="100px"
                    />
                  )}
                  {matches && (
                    <SunTextEditor
                      value={description}
                      onChange={(newValue) => setDescription(newValue)}
                      height="150px"
                      setOptions={{
                        width: '100%',
                        minWidth: '280px',
                        maxWidth: '100%',
                        buttonList: [
                          ['bold', 'italic', 'underline'],
                          ['fontColor', 'hiliteColor'],
                          ['align', 'list'],
                        ],
                        resizingBar: true,
                        showPathLabel: false,
                        placeholder: 'Enter additional note ...',
                      }}
                      style={{
                        fontSize: '16px',
                      }}
                    />
                  )}
                </>
              )}
            </Media>
          </Box>

          <Box pad="20px 0 20px 50px" align="right">
            <Button
              iconLeft={<i className="flexibull-angle-left" />}
              onClick={() => history(`/fees-configuration`)}
              pale
              color="rgba(0,0,0,0)"
              fontColor={Theme.PrimaryGrey}
            >
              Cancel
            </Button>

            {!currentInvoice?.apply && (
              <PermissionChecker
                permission={checkPermission([
                  PRIVILEGES.INVOICE_TEMPLATE_CREATE,
                  PRIVILEGES.INVOICE_TEMPLATE_CREATE2,
                  PRIVILEGES.INVOICE_TEMPLATE_EDIT,
                  PRIVILEGES.INVOICE_TEMPLATE_EDIT2,
                ])}
              >
                <Button
                  pale
                  spaceRight
                  onClick={() => handleSave(false)}
                  progress={!apply && (creatingInvoice || editingInvoice)}
                >
                  Save
                </Button>
              </PermissionChecker>
            )}

            <PermissionChecker
              permission={checkPermission([
                PRIVILEGES.INVOICE_TEMPLATE_ASSIGN,
                PRIVILEGES.INVOICE_TEMPLATE_ASSIGN2,
              ])}
            >
              <Button
                progress={apply && (creatingInvoice || editingInvoice)}
                onClick={() => handleSave(true)}
                disabled={!defaultAccount}
              >
                Save and Apply
              </Button>
            </PermissionChecker>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default createForm()(InvoiceTemplatePage);
