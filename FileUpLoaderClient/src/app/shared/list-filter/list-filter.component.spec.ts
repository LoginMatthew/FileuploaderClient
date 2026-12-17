import { ListFilterComponent } from './list-filter.component';

describe('ListFilterComponent', () => {
  it('publishes the selected type, sort order and trimmed search together', () => {
    const filter = new ListFilterComponent();
    const emit = spyOn(filter.filterChanged, 'emit');
    filter.search = '  example  ';
    filter.type = 'image';
    filter.descending = true;

    filter.apply();

    expect(emit).toHaveBeenCalledOnceWith({ search: 'example', type: 'image', descending: true });
  });

  it('combines the sort field with the deleted filter', () => {
    const filter = new ListFilterComponent();
    const emit = spyOn(filter.filterChanged, 'emit');
    filter.sortOptions = [{ value: 'name', label: 'name' }, { value: 'updated', label: 'updatedAt' }];
    filter.sortBy = 'updated';
    filter.descending = true;
    filter.allowDeleted = true;
    filter.deletedOnly = true;

    filter.apply();

    expect(emit).toHaveBeenCalledOnceWith({
      search: '', type: 'all', descending: true, deletedOnly: true, sortBy: 'updated'
    });
  });
});
