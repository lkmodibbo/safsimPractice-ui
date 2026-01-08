import React from 'react';

export class Wrapper extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      filter: {
        offset: 0,
        limit: 10,
      },
      currentPage: 1,
      pageSize: 10,
    };
    this.searchInputDebounceTimer = null;
  }

  handlePagination = (page, callback) => {
    let offset = page - 1;
    this.setState({
      currentPage: page,
      filter: {
        ...this.state.filter,
        offset,
      },
    });
    let payload = {
      ...this.state.filter,
      offset,
    };
    callback(payload);
  };

  changePageSize = (size, callback) => {
    this.setState(
      {
        pageSize: size.value,
        currentPage: 1,
        filter: {
          ...this.state.filter,
          limit: size.value,
        },
      },
      () => {
        callback(this.state.filter);
      },
    );
  };

  search = (search, callback) => {
    search.stopPropagation();
    clearTimeout(this.searchInputDebounceTimer);
    this.setState(
      {
        filter: {
          ...this.state.filter,
          search: search.target.value ? search.target.value : null,
        },
      },
      () => {
        this.searchInputDebounceTimer = setTimeout(() => {
          callback(this.state.filter);
        }, 300);
      },
    );
  };

  filter = (filters, param, callback) => {
    this.setState(
      {
        filter: {
          ...this.state.filter,
          [param]: filters.value,
        },
      },
      () => {
        callback(this.state.filter);
      },
    );
  };

  removeTag = (tag, callback) => {
    let tempFilters = this.state.filter;
    delete tempFilters[tag.key];
    this.setState(
      {
        filter: tempFilters,
      },
      () => {
        callback(this.state.filter);
      },
    );
  };

  render() {
    return this.props.render(
      this.handlePagination,
      this.changePageSize,
      this.search,
      this.state.currentPage,
      this.state.pageSize,
      this.filter,
      this.state.filter,
      this.removeTag,
    );
  }
}
