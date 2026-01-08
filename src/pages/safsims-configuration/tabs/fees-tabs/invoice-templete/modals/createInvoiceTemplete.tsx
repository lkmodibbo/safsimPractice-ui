import {
  Box,
  Button,
  Modal,
  ModalBody,
  ModalClose,
  ModalFooter,
  Notify,
  Select,
  Spacer,
  Text,
  TextArea,
} from '@flexisaf/flexibull2';
import PermissionChecker from 'components/permissionChecker';
import { Theme } from 'config/theme';
import { createForm } from 'rc-form';
import { useEffect, useState } from 'react';
import { createStructuredSelector } from 'reselect';
import styled from 'styled-components';
import { getUrlParam, onlyNumbers, returnUpdatedList } from 'utils/utils';
import { v4 as uuidv4 } from 'uuid';

import { PrimaryInput } from 'components/Input/PrimaryInput';
import DatePicker from 'components/datepicker';
import { useOnboarding } from 'components/onboarding/hooks/useOnboarding';
import useGroupTermsBySessions from 'general-hooks/term-hooks/useGroupTermsBySessions';
import useBankAccountFetch from 'general-hooks/useBankAccountFetch';
import useCurrency from 'general-hooks/useCurrency';
import { ClassLevelDto } from 'generated';
import moment from 'moment';
import { useSelector } from 'react-redux';
import { selectSchoolInfo } from 'redux/configuration/selector';
import {
  select_safsims_fees_invoice_template_apply,
  select_safsims_fees_invoice_template_create,
} from 'redux/privileges/selectors';
import { BillingCycleEnum, SelectOptionType } from 'utils/types';

const Receipt = styled.div`
  position: relative;
  display: flex;
  flex-direction: column;
  width: 95%;
  margin: 30px auto;
  filter: drop-shadow(2px 5px 5px rgba(0, 0, 0, 0.15));

  & .header {
    position: relative;
    background-color: #fff;
    padding: 1rem;
    padding-bottom: 0;
    font-size: 1.2rem;
    font-weight: 600;
    border-radius: 5px 5px 0 0;

    &::after {
      position: absolute;
      content: '';
      height: 1px;
      border-top: 2px dashed #eee;
      left: 20px;
      right: 20px;
      bottom: -20px;
      z-index: 2;
    }
  }

  & .rip {
    position: relative;
    height: 20px;
    flex-shrink: 0;
    margin: 0 12px;
    background-color: #fff;

    &::before,
    &::after {
      position: absolute;
      content: '';
      width: 20px;
      height: 20px;
      border: 5px solid transparent;
      border-top-color: #fff;
      border-right-color: #fff;
      transform: translate(-50%, -50%) rotate(45deg);
      border-radius: 100%;
      top: 50%;
    }

    &::before {
      left: -11px;
    }

    &::after {
      right: -40px;
      transform: translate(-50%, -50%) rotate(225deg);
    }
  }

  & .body {
    background-color: #fff;
    padding: 2rem;
    border-radius: 0 0 5px 5px;

    & .class-tags {
      border: 1px solid #e5e5ec;
      padding: 20px;
      border-radius: 5px;
      margin-bottom: 30px;
    }
  }
`;

const InvoiceTable = styled.table`
  font-family: arial, sans-serif;
  border-collapse: collapse;
  width: 100%;

  & th {
    border-top: 1px solid #dddddd;
    border-bottom: 1px solid #dddddd;
    text-align: left;
    padding: 8px;
    font-weight: 500;
  }

  & td {
    padding: 15px 8px;
  }
`;

interface IProps {
  open: boolean;
  close: () => void;
  onSuccessCallback: (val?: any) => void;
  listOfItems: any[];
  listOfClassLevel: ClassLevelDto[];
  form: any;
  fetchInvoicesTerms: (sessionId: any) => void;
  buttonLoading?: boolean;
  createInvoice: (data: any, apply: any, callback: any) => void;
  listOfInvoices: any[];
  applyTemplate: boolean;
  selectedTermProp: SelectOptionType;
  selectedDateProp?: string;
}

const CreateInvoiceTemplete = ({
  open,
  close,
  listOfItems,
  listOfClassLevel,
  form,
  fetchInvoicesTerms,
  buttonLoading,
  createInvoice,
  listOfInvoices,
  applyTemplate,
  selectedTermProp,
  onSuccessCallback,
  selectedDateProp,
}: IProps) => {
  const [selectedDate, setSelectedDate] = useState<string>(moment(selectedDateProp).toISOString());
  const templateCreate = useSelector(select_safsims_fees_invoice_template_create);
  const { basic_school_information_dto } = useSelector(selectSchoolInfo);
  const currency = useCurrency();
  const billingCycle = basic_school_information_dto?.billing_cycle;
  const isTermly = billingCycle === BillingCycleEnum.TERMLY;

  const { bankAccounts } = useBankAccountFetch();

  const { getFieldProps, getFieldError, validateFields, getFieldValue, setFieldsValue } = form;

  const [items, setItems] = useState<any[]>([{ id: uuidv4(), quantity: 1 }]);
  const [optionalItems, setOptionalItems] = useState<any[]>([]);
  const [terms, setTerm] = useState<any[]>([]);
  const [class_levels, setClass_levels] = useState<any[]>([]);
  const [class_level_id, setClass_level_id] = useState<string>('');
  const [selectedLevel, setSelectedLevel] = useState<SelectOptionType>(null);
  const [apply, setApply] = useState<boolean>(false);
  const [disableSave, setDisableSave] = useState(false);

  const urlLevel = getUrlParam('level');

  useEffect(() => {
    if (urlLevel) {
      const level = listOfClassLevel.find((level) => level.id === urlLevel);
      setSelectedLevel({
        label: level?.short_name || '',
        value: level?.id,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [urlLevel, listOfClassLevel]);

  const {
    groupedTermsBySessions,
    selectedTerm,
    setSelectedTerm,
    selectTermOptions,
    setSelectTermOptions,
    sessionValue,
    setSessionValue,
  } = useGroupTermsBySessions({
    defaultSelected: selectedTermProp,
  });

  const [termId, setTermId] = useState(selectedTermProp?.value.term_id);

  const [session, setSession] = useState<string>('');

  const handleAddClick = () => {
    validateFields((err, values) => {
      if (!err) {
        setItems([...items, { id: uuidv4(), quantity: 1 }]);
      }
    });
  };

  useEffect(() => {
    if (!disableSave) return;
    validateFields((err, values) => {
      if (!err) {
        setDisableSave(false);
      } else {
        setDisableSave(true);
      }
    });
  }, [validateFields, items, class_level_id, disableSave]);

  const handleAddOptionalItemsClick = () => {
    const arr: any[] = optionalItems ? optionalItems : [];
    const startObj = arr.length > 0 ? { id: arr[arr.length - 1].id + 1 } : { id: 1 };
    setOptionalItems([...arr, startObj]);
  };

  const handleRemoveClick = (id) => {
    const list = items.filter((item) => item.id !== id);
    setItems([...list]);
  };

  const handleRemoveOptionalItemsClick = (index) => {
    const list: any[] = [...optionalItems];
    list.splice(index, 1);
    setOptionalItems(list);
  };

  const handleSession = (sessionId) => {
    setTerm([]);
    setSession(sessionId);
    fetchInvoicesTerms(sessionId);
  };

  const handleClassLevel = (e, classLevel) => {
    e.stopPropagation();

    if (e.target.checked) {
      const data = {
        class_level_id: classLevel.id,
        short_name: classLevel.short_name,
        name: classLevel.name,
      };
      setClass_levels([...class_levels, data]);
    } else {
      const filteredClass_levels = class_levels.filter((item) => {
        return item.class_level_id !== classLevel.id;
      });

      setClass_levels(filteredClass_levels);
    }
  };

  const handleTerms = (e, term) => {
    e.stopPropagation();

    if (e.target.checked) {
      const data = {
        session_id: term.session.id,
        term_id: term.term_id,
      };
      setTerm([...terms, data]);
    } else {
      const filteredTerms = terms.filter((item) => {
        return item.term_id !== term.term_id;
      });
      setTerm(filteredTerms);
    }
  };

  const handleItem = (item_id, id) => {
    const invoiceItem = listOfItems.find((item) => item.id === item_id);
    const filteredRenderItem = items.find((item) => item.id === id);
    filteredRenderItem.item = invoiceItem;
    const list = returnUpdatedList(filteredRenderItem, items, 'id');
    setItems([...list]);
  };

  const handleItemCategory = (category, id) => {
    const filteredRenderItem = items.find((item) => item.id === id);
    filteredRenderItem.item_type = category;
    const list = returnUpdatedList(filteredRenderItem, items, 'id');
    setItems([...list]);
  };

  const handleOptionalItem = (item_id, index, id) => {
    const filteredItem = listOfItems.filter((item) => {
      return item.id === item_id;
    })[0];

    const filteredRenderItem = optionalItems.filter((item) => {
      return item.id === id;
    })[0];

    filteredRenderItem.item = filteredItem;
    filteredRenderItem.quantity = 0;

    optionalItems.splice(index, 1, filteredRenderItem);
    setOptionalItems(optionalItems);
  };

  const handleItemAmount = (e, id) => {
    e.stopPropagation();
    e.target.value = Number(e.target.value.replace(/[^0-9]/gi, ''));
    const filteredRenderItem = items.find((item) => item.id === id);
    filteredRenderItem.unit_price = e.target.value;
    filteredRenderItem.total_amount = filteredRenderItem.quantity
      ? filteredRenderItem.unit_price * filteredRenderItem.quantity
      : filteredRenderItem.unit_price;
    const list = returnUpdatedList(filteredRenderItem, items, 'id');
    setItems([...list]);
  };

  const handleOptionalItemAmount = (e, index, id) => {
    e.stopPropagation();
    e.target.value = Number(e.target.value.replace(/[^0-9]/gi, ''));
    const filteredRenderItem = optionalItems.filter((item) => {
      return item.id === id;
    })[0];
    filteredRenderItem.unit_price = e.target.value;
    filteredRenderItem.quantity = 0;
    optionalItems.splice(index, 1, filteredRenderItem);
    setOptionalItems(optionalItems);
  };

  const handleItemQuantity = (e, index, id) => {
    e.stopPropagation();
    const filteredRenderItem = items.find((item) => item.id === id);
    filteredRenderItem.quantity = Number(e.target.value);
    filteredRenderItem.total_amount = filteredRenderItem.unit_price
      ? filteredRenderItem.unit_price * filteredRenderItem.quantity
      : 0;
    const list = returnUpdatedList(filteredRenderItem, items, 'id');
    setItems([...list]);
  };

  const { CheckIfFromOnboarding } = useOnboarding();

  const itemsList = listOfItems.filter(
    ({ id: id1 }) => !items.some(({ item }) => item && item.id === id1),
  );

  // const itemsList = listOfItems;

  // const optional_Items = optionalItems
  //   ? listOfItems.filter(
  //       ({ id: id1 }) =>
  //         !optionalItems.some(({ item }) => item && item.id === id1) &&
  //         !items.some(({ item }) => item && item.id === id1),
  //     )
  //   : [];
  // const optionalItemsList = optional_Items.filter(({ school_fees_item }) => !school_fees_item);
  const defaultAccount =
    bankAccounts?.find((item) => item.default_account === true) ||
    currency !== 'NGN' ||
    currency !== null;

  const handleSave = (status) => {
    setApply(status);
    validateFields((err, values) => {
      if (!err) {
        const editedItem = items.map((item) => ({
          item_id: item.item.id,
          item_type: item.item_type,
          quantity: item.quantity,
          unit_price: item.unit_price,
        }));
        // const editedOptionalItem = optionalItems
        //   ? optionalItems.map((item) => {
        //       delete item.id;
        //       return item;
        //     })
        //   : [];

        const data = {
          notes: values.description || '',
          term_id: termId || '',
          class_level_ids: [class_level_id],
          items: editedItem,
          apply: status,
          month: !isTermly ? moment(selectedDate).format('MMMM').toUpperCase() : null,
          year: !isTermly ? parseInt(moment(selectedDate).format('YYYY')) : null,
        };
        createInvoice(data, status, () => onSuccessCallback(selectedLevel?.extra));
      } else {
        setDisableSave(true);
        Notify('Please fill all fields.', { status: 'info' });
        return;
      }
    });
  };

  let errors;
  return (
    <Modal center={false} open={open} onClose={close}>
      <ModalBody width="55vw">
        <ModalClose onClick={close}> &times; </ModalClose>
        <Box>
          <Box pad="30px 30px 15px 30px">
            <Text size="16px">Create Invoice Template</Text>
          </Box>
          {!defaultAccount && (
            <Box style={{ margin: '0 30px' }}>
              <Text block style={{ color: Theme.PrimaryRed }}>
                <i>* Note: Please create a default bank account in order to apply invoices</i>
              </Text>
            </Box>
          )}
          <Box pad="20px 30px" style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}>
            {isTermly ? (
              <>
                <Select
                  label={<Text size="10px">Session</Text>}
                  spaceTop
                  value={sessionValue}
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
                />
                <Select
                  label={<Text size="10px">Term</Text>}
                  spaceTop
                  value={selectedTerm}
                  options={selectTermOptions.map((item) => ({
                    label: `${item.school_term_definition?.term_definition?.description}`,
                    value: item,
                  }))}
                  onChange={(e) => {
                    setSelectedTerm(e);
                    setTermId(e.value?.term_id);
                  }}
                />
              </>
            ) : (
              <Box style={{ display: 'flex' }} margin="20px 0">
                <DatePicker
                  label={<Text size="10px">Month/Year</Text>}
                  hideDay
                  value={selectedDate}
                  onDateChange={(date) =>
                    setSelectedDate(moment(date).startOf('month').toISOString())
                  }
                />
              </Box>
            )}
          </Box>
          <Box pad="30px">
            <div className="body" style={{ borderRadius: '5px 5px 0 0' }}>
              <Text block size="14px">
                Invoice Template Content
              </Text>
              <Spacer space={5} />
              <Text size="12px" color={Theme.PrimaryGrey}>
                Items that are set as compulsory will be available in every student's invoice in the
                level selected below. ssssssssssssss
              </Text>
              <Spacer space={20} />
              <InvoiceTable>
                <thead>
                  <tr>
                    <th style={{ width: '40%' }}>
                      <Text>Item</Text>
                    </th>
                    <th style={{ width: '15%' }}>
                      <Text>Unit Price</Text>
                    </th>
                    <th style={{ width: '10%' }}>
                      <Text>Qty</Text>
                    </th>
                    <th style={{ width: '15%' }}>
                      <Text>Total</Text>
                    </th>
                    <th style={{ width: '15%' }}>
                      <Text>Type</Text>
                    </th>
                    <th style={{ width: '5%' }}></th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item, index) => (
                    <tr>
                      <td>
                        <Select
                          placeholder="Select Item"
                          block
                          name={`item${item.id}`}
                          options={itemsList.map((item) => {
                            return {
                              label: `${item.name} ${item.collectible ? '(collectible)' : ''}`,
                              value: item.id,
                            };
                          })}
                          error={
                            (errors = getFieldError(`item${item.id}`) ? 'Item is required' : null)
                          }
                          {...getFieldProps(`item${item.id}`, {
                            name: `item${item.id}`,
                            onChange: (e) => handleItem(e.value, item.id),
                            rules: [{ required: true }],
                          })}
                          style={{ width: '100%' }}
                        />
                      </td>
                      <td>
                        <PrimaryInput
                          currency={currency ?? 'NGN'}
                          type="currency"
                          hideCurrencyLabel
                          name={`unit_price${item.id}`}
                          error={
                            (errors = getFieldError(`unit_price${item.id}`)
                              ? 'Price is required'
                              : null)
                          }
                          {...getFieldProps(`unit_price${item.id}`, {
                            name: `unit_price${item.id}`,
                            onChange: (e) => handleItemAmount(e, item.id),
                            rules: [{ required: true }],
                          })}
                          style={{ width: '100%' }}
                        />
                      </td>
                      <td>
                        <PrimaryInput
                          type="number"
                          onKeyUp={(e) => onlyNumbers(e)}
                          name={`quantity${item.id}`}
                          error={
                            (errors = getFieldError(`quantity${item.id}`)
                              ? 'Quantity is required'
                              : null)
                          }
                          {...getFieldProps(`quantity${item.id}`, {
                            name: `quantity${item.id}`,
                            onChange: (e) => handleItemQuantity(e, index, item.id),
                            rules: [{ required: true }],
                            initialValue: 1,
                          })}
                          style={{ width: '100%' }}
                        />
                      </td>
                      <td>
                        <PrimaryInput
                          type="currency"
                          hideCurrencyLabel
                          currency={currency ?? 'NGN'}
                          width="100%"
                          name={`total${item.id}`}
                          value={item.total_amount}
                        />
                      </td>
                      <td>
                        <Select
                          placeholder="Select Type"
                          block
                          name={`item_type${item.id}`}
                          options={[
                            { label: 'Compulsory', value: 'COMPULSORY' },
                            { label: 'Optional', value: 'OPTIONAL' },
                          ]}
                          error={
                            (errors = getFieldError(`item_type${item.id}`)
                              ? 'Item category is required'
                              : null)
                          }
                          {...getFieldProps(`item_type${item.id}`, {
                            name: `item_type${item.id}`,
                            onChange: (e) => handleItemCategory(e.value, item.id),
                            rules: [{ required: true }],
                          })}
                          style={{ width: '100%' }}
                        />
                      </td>
                      <td>
                        {items.length > 1 && (
                          <Button
                            color={Theme.PrimaryRed}
                            pad="0"
                            onClick={() => handleRemoveClick(item.id)}
                            icon={<i className="saf-trash" style={{ fontSize: '14px' }} />}
                            style={{ width: '100%' }}
                          ></Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </InvoiceTable>
              {/* {items.map((item, index) => (
                <Box pad="30px 0 10px 0" key={item.id}>
                  <Grid default="25% 15% 10% 15% 20% 5%">
                    <Box>
                      <Select
                        label="Item"
                        placeholder="Select Item"
                        block
                        name={`item${item.id}`}
                        options={itemsList.map((item) => {
                          return {
                            label: item.name,
                            value: item.id,
                          };
                        })}
                        error={
                          (errors = getFieldError(`item${item.id}`) ? 'Item is required' : null)
                        }
                        {...getFieldProps(`item${item.id}`, {
                          name: `item${item.id}`,
                          onChange: (e) => handleItem(e.value, item.id),
                          rules: [{ required: true }],
                        })}
                      />
                    </Box>

                    <PrimaryInput
                      type="currency"
                      label="Unit Price"
                      name={`unit_price${item.id}`}
                      error={
                        (errors = getFieldError(`unit_price${item.id}`)
                          ? 'Price is required'
                          : null)
                      }
                      {...getFieldProps(`unit_price${item.id}`, {
                        name: `unit_price${item.id}`,
                        onChange: (e) => handleItemAmount(e, item.id),
                        rules: [{ required: true }],
                      })}
                    />

                    <PrimaryInput
                      type="number"
                      onKeyUp={(e) => onlyNumbers(e)}
                      label="Qty"
                      name={`quantity${item.id}`}
                      error={
                        (errors = getFieldError(`quantity${item.id}`)
                          ? 'Quantity is required'
                          : null)
                      }
                      {...getFieldProps(`quantity${item.id}`, {
                        name: `quantity${item.id}`,
                        onChange: (e) => handleItemQuantity(e, index, item.id),
                        rules: [{ required: true }],
                        initialValue: 1,
                      })}
                    />

                    <PrimaryInput
                      type="currency"
                      label="Total"
                      name={`total${item.id}`}
                      value={item.total_amount}
                    />
                    <Box>
                      <Select
                        label="Type"
                        placeholder="Select Type"
                        block
                        name={`item_type${item.id}`}
                        options={[
                          { label: 'Compulsory', value: 'COMPULSORY' },
                          { label: 'Optional', value: 'OPTIONAL' },
                        ]}
                        error={
                          (errors = getFieldError(`item_type${item.id}`)
                            ? 'Item category is required'
                            : null)
                        }
                        {...getFieldProps(`item_type${item.id}`, {
                          name: `item_type${item.id}`,
                          onChange: (e) => handleItemCategory(e.value, item.id),
                          rules: [{ required: true }],
                        })}
                      />
                    </Box>

                    {items.length > 1 && (
                      <Button
                        color={Theme.PrimaryRed}
                        pad="0"
                        onClick={() => handleRemoveClick(item.id)}
                        icon={<i className="saf-trash" style={{ fontSize: '14px' }} />}
                      ></Button>
                    )}
                  </Grid>
                </Box>
              ))} */}

              <Button
                color={Theme.PrimaryFontColor}
                iconLeft={<i className="flexibull-plus" />}
                onClick={handleAddClick}
                spaceLeft="8px"
              >
                Add Item
              </Button>

              <Box margin="60px 0 20px 0">
                <TextArea
                  name="Additional Note"
                  label={
                    <Text size="14px" style={{ textTransform: 'capitalize', fontWeight: '500' }}>
                      Additional Note
                    </Text>
                  }
                  width="100%"
                  height="100px"
                  placeholder="Additional Note"
                  error={(errors = getFieldError('description') ? 'Item is required' : null)}
                  {...getFieldProps('description', {
                    rules: [{ required: false }],
                  })}
                />
              </Box>
            </div>
            <Spacer space={10} />
            <Box background="#f7f7f9">
              <Text block size="14px">
                Class Levelssssssssssssssss
              </Text>
              <Spacer space={5} />
              <Text size="12px" color={Theme.PrimaryGrey}>
                Select a level to apply this invoice to.
              </Text>

              <Box margin="15px 0 30px">
                <Select
                  label=""
                  placeholder="Select Class Level"
                  block
                  style={{ zIndex: '2000' }}
                  value={selectedLevel}
                  options={listOfClassLevel
                    .filter(
                      (x) => !listOfInvoices.some((y) => x.id === y.class_level.class_level_id),
                    )
                    .map((x) => ({ label: x.short_name, value: x.id, extra: x }))}
                  error={(errors = getFieldError('class_level') ? 'Class level is required' : null)}
                  {...getFieldProps('class_level', {
                    name: 'class_level',
                    onChange: (e) => {
                      setClass_level_id(e.value);
                      setSelectedLevel(e);
                    },
                    rules: [{ required: true }],
                  })}
                />
              </Box>
            </Box>
          </Box>
        </Box>
        <ModalFooter>
          <Box pad="20px 50px 20px 50px" align="right">
            <Button
              iconLeft={<i className="flexibull-angle-left" />}
              onClick={close}
              pale
              color="rgba(0,0,0,0)"
              fontColor={Theme.PrimaryGrey}
            >
              Cancel
            </Button>

            <PermissionChecker permission={templateCreate}>
              <Button
                pale
                spaceRight
                onClick={() => handleSave(false)}
                disabled={disableSave}
                progress={!apply && buttonLoading}
              >
                Save
              </Button>
            </PermissionChecker>
            <PermissionChecker permission={applyTemplate}>
              <Button
                progress={apply && buttonLoading}
                onClick={() => handleSave(true)}
                disabled={disableSave || !defaultAccount}
              >
                Save and Apply
              </Button>
            </PermissionChecker>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

const mapStateToProps = createStructuredSelector({
  applyTemplate: select_safsims_fees_invoice_template_apply,
});

export default createForm(mapStateToProps)(CreateInvoiceTemplete);
